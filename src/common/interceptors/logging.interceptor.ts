import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { LoggingService } from '../services/logging.service';
import { ErrorTrackingService } from '../services/error-tracking.service';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  constructor(
    private readonly loggingService: LoggingService,
    private readonly errorTrackingService: ErrorTrackingService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const startTime = Date.now();
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    
    const method = request.method;
    const url = request.url;
    const handler = context.getHandler().name;
    const controller = context.getClass().name;
    const correlationId = request.headers['x-correlation-id'] || this.generateCorrelationId();
    const traceId = request.headers['x-trace-id'] || this.generateTraceId();

    // Add correlation and trace IDs to request for downstream use
    request.correlationId = correlationId;
    request.traceId = traceId;

    // Set response headers
    response.setHeader('X-Correlation-ID', correlationId);
    response.setHeader('X-Trace-ID', traceId);

    // Add breadcrumb for error tracking
    this.errorTrackingService.addBreadcrumb({
      message: `${controller}.${handler}`,
      category: 'request',
      level: 'info',
      data: {
        method,
        url,
        controller,
        handler,
      },
    });

    return next.handle().pipe(
      tap(async (data) => {
        const duration = Date.now() - startTime;
        const statusCode = response.statusCode;

        // Log successful request
        await this.loggingService.logRequest(request, response, duration);

        // Log performance if slow
        if (duration > 1000) {
          await this.loggingService.logPerformance(`${controller}.${handler}`, duration, {
            method,
            url,
            statusCode,
          });
        }

        // Log business operation
        await this.loggingService.logBusinessOperation(
          `${controller}.${handler}`,
          true,
          {
            method,
            url,
            statusCode,
            duration,
            correlationId,
            traceId,
          },
        );
      }),
      catchError(async (error) => {
        const duration = Date.now() - startTime;
        
        // Enhanced error logging
        await this.loggingService.error(
          `Error in ${controller}.${handler}`,
          error,
          {
            request: {
              method,
              url,
              correlationId,
              traceId,
              userId: request.user?.id,
              ip: request.ip,
              userAgent: request.get('User-Agent'),
            },
            performance: {
              duration,
            },
            controller,
            handler,
          },
        );

        // Track error with additional context
        await this.errorTrackingService.captureException(error, {
          tags: {
            controller,
            handler,
            method,
            url: request.url,
          },
          user: request.user ? {
            id: request.user.id,
            email: request.user.email,
          } : undefined,
          extra: {
            correlationId,
            traceId,
            duration,
            requestBody: this.sanitizeRequestBody(request.body),
            query: request.query,
            params: request.params,
          },
        });

        throw error;
      }),
    );
  }

  private generateCorrelationId(): string {
    return `corr_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateTraceId(): string {
    return `trace_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private sanitizeRequestBody(body: any): any {
    if (!body) return body;
    
    const sensitiveFields = ['password', 'token', 'secret', 'key'];
    const sanitized = { ...body };
    
    for (const field of sensitiveFields) {
      if (sanitized[field]) {
        sanitized[field] = '[REDACTED]';
      }
    }
    
    return sanitized;
  }
}