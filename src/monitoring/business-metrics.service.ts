import { Injectable } from '@nestjs/common';
import { MetricsService } from './metrics-service';

@Injectable()
export class BusinessMetricsService {
  constructor(private readonly metricsService: MetricsService) {}

  /**
   * Track a new enrollment
   */
  trackEnrollment(courseId: string, userId: string): void {
    this.metricsService.incrementBusinessOperation('enrollment', true);
    
    // Add custom attributes for this metric
    // In a real implementation, you would send this to your metrics backend
    console.log(`Enrollment tracked: Course ${courseId}, User ${userId}`);
  }

  /**
   * Track a course completion
   */
  trackCompletion(courseId: string, userId: string): void {
    this.metricsService.incrementBusinessOperation('completion', true);
    
    // Add custom attributes for this metric
    console.log(`Completion tracked: Course ${courseId}, User ${userId}`);
  }

  /**
   * Track a new user registration
   */
  trackUserRegistration(userId: string): void {
    this.metricsService.incrementBusinessOperation('user_registration', true);
    
    console.log(`User registration tracked: User ${userId}`);
  }

  /**
   * Track a payment
   */
  trackPayment(amount: number, currency: string, userId: string): void {
    this.metricsService.incrementBusinessOperation('payment', true);
    
    console.log(`Payment tracked: ${amount} ${currency}, User ${userId}`);
  }

  /**
   * Track an error in a business operation
   */
  trackBusinessError(operation: string, error: string): void {
    this.metricsService.incrementBusinessOperation(operation, false);
    
    console.log(`Business error tracked: ${operation} - ${error}`);
  }
}