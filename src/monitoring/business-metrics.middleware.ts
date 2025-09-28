import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { BusinessMetricsService } from './business-metrics.service';

@Injectable()
export class BusinessMetricsMiddleware implements NestMiddleware {
  constructor(private readonly businessMetricsService: BusinessMetricsService) {}

  use(req: Request, res: Response, next: NextFunction) {
    // Capture the start time for request duration tracking
    const startTime = Date.now();

    // Listen for the response finish event to track metrics
    res.on('finish', () => {
      const duration = Date.now() - startTime;
      const statusCode = res.statusCode;
      
      // Track HTTP request metrics
      console.log(`HTTP ${req.method} ${req.originalUrl} - ${statusCode} - ${duration}ms`);
      
      // Track specific business operations based on routes
      this.trackBusinessOperation(req, res);
    });

    next();
  }

  private trackBusinessOperation(req: Request, res: Response) {
    const { method, originalUrl } = req;
    const statusCode = res.statusCode;
    
    // Track enrollments
    if (method === 'POST' && originalUrl.includes('/enrollments')) {
      if (statusCode >= 200 && statusCode < 300) {
        // Extract course and user info from request if available
        const courseId = req.body?.courseId || 'unknown';
        const userId = req.body?.userId || 'unknown';
        this.businessMetricsService.trackEnrollment(courseId, userId);
      } else {
        this.businessMetricsService.trackBusinessError('enrollment', `Status: ${statusCode}`);
      }
    }
    
    // Track completions
    if (method === 'POST' && originalUrl.includes('/completions')) {
      if (statusCode >= 200 && statusCode < 300) {
        // Extract course and user info from request if available
        const courseId = req.body?.courseId || 'unknown';
        const userId = req.body?.userId || 'unknown';
        this.businessMetricsService.trackCompletion(courseId, userId);
      } else {
        this.businessMetricsService.trackBusinessError('completion', `Status: ${statusCode}`);
      }
    }
    
    // Track user registrations
    if (method === 'POST' && originalUrl.includes('/users')) {
      if (statusCode >= 200 && statusCode < 300) {
        // Extract user info from request if available
        const userId = req.body?.id || 'unknown';
        this.businessMetricsService.trackUserRegistration(userId);
      } else {
        this.businessMetricsService.trackBusinessError('user_registration', `Status: ${statusCode}`);
      }
    }
    
    // Track payments
    if (method === 'POST' && originalUrl.includes('/payments')) {
      if (statusCode >= 200 && statusCode < 300) {
        // Extract payment info from request if available
        const amount = req.body?.amount || 0;
        const currency = req.body?.currency || 'USD';
        const userId = req.body?.userId || 'unknown';
        this.businessMetricsService.trackPayment(amount, currency, userId);
      } else {
        this.businessMetricsService.trackBusinessError('payment', `Status: ${statusCode}`);
      }
    }
  }
}