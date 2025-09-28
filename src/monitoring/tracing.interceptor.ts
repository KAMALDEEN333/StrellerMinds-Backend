import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { TracingService } from './tracing.service';

@Injectable()
export class TracingInterceptor implements NestInterceptor {
  constructor(private readonly tracingService: TracingService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const method = request.method;
    const url = request.url;
    const userAgent = request.get('User-Agent');
    const ip = request.ip;

    // Start a span for this request
    const span = this.tracingService.startSpan(`HTTP ${method} ${url}`, {
      'http.method': method,
      'http.url': url,
      'http.user_agent': userAgent,
      'http.client_ip': ip,
    });

    // Add the span to the request for other services to use
    request.tracingSpan = span;

    return next.handle().pipe(
      tap(() => {
        // End the span when the request is complete
        span.end();
      }),
    );
  }
}