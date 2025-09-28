import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { BusinessMetricsService } from './business-metrics.service';

@Injectable()
export class BusinessMetricsInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly businessMetricsService: BusinessMetricsService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const metricMetadata = this.reflector.get('business_metric', context.getHandler());
    
    // If no metric metadata is found, proceed without tracking
    if (!metricMetadata) {
      return next.handle();
    }

    const startTime = Date.now();
    const operation = metricMetadata.operation;

    return next.handle().pipe(
      tap((result: any) => {
        const duration = Date.now() - startTime;
        
        // Check if the operation was successful
        const isSuccess = metricMetadata.successCondition 
          ? metricMetadata.successCondition(result)
          : true;
        
        // Extract labels if provided
        const args = context.getArgs();
        const labels = metricMetadata.extractLabels 
          ? metricMetadata.extractLabels(args, result)
          : {};
        
        // Track the business operation
        console.log(`Business metric tracked: ${operation} - Success: ${isSuccess} - Duration: ${duration}ms`, labels);
      }),
      catchError((error: Error) => {
        const duration = Date.now() - startTime;
        
        // Track the business operation error
        console.log(`Business metric error: ${operation} - Error: ${error.message} - Duration: ${duration}ms`);
        
        return throwError(() => error);
      }),
    );
  }
}