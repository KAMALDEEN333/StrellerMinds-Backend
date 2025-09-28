import { Injectable, Logger } from '@nestjs/common';
import { MetricData } from '../interfaces/monitoring-config.interface';
import { MetricsCollectorService } from './metrics-collector.service';

@Injectable()
export class BusinessMetricsService {
  private readonly logger = new Logger(BusinessMetricsService.name);
  private enrollmentCount = 0;
  private completionCount = 0;
  private activeUsersCount = 0;

  constructor(private readonly metricsCollector: MetricsCollectorService) {
    // Initialize with some default metrics
    this.recordEnrollment();
    this.recordCompletion();
    this.recordActiveUser();
  }

  /**
   * Record a new enrollment
   */
  recordEnrollment(): void {
    this.enrollmentCount++;
    this.metricsCollector.storeMetric('business_enrollments_total', this.enrollmentCount, { type: 'business' });
    this.logger.debug(`Enrollment recorded. Total enrollments: ${this.enrollmentCount}`);
  }

  /**
   * Record a course completion
   */
  recordCompletion(): void {
    this.completionCount++;
    this.metricsCollector.storeMetric('business_completions_total', this.completionCount, { type: 'business' });
    this.logger.debug(`Completion recorded. Total completions: ${this.completionCount}`);
  }

  /**
   * Record an active user
   */
  recordActiveUser(): void {
    this.activeUsersCount++;
    this.metricsCollector.storeMetric('business_active_users', this.activeUsersCount, { type: 'business' });
    this.logger.debug(`Active user recorded. Total active users: ${this.activeUsersCount}`);
  }

  /**
   * Decrement active users (when a user becomes inactive)
   */
  recordInactiveUser(): void {
    this.activeUsersCount = Math.max(0, this.activeUsersCount - 1);
    this.metricsCollector.storeMetric('business_active_users', this.activeUsersCount, { type: 'business' });
    this.logger.debug(`User became inactive. Total active users: ${this.activeUsersCount}`);
  }

  /**
   * Get current business metrics
   */
  getBusinessMetrics(): Record<string, number> {
    return {
      enrollments: this.enrollmentCount,
      completions: this.completionCount,
      activeUsers: this.activeUsersCount
    };
  }

  /**
   * Get enrollment rate (enrollments per hour)
   */
  getEnrollmentRate(hours: number = 1): number {
    // In a real implementation, you would calculate this based on historical data
    // For now, we'll return a mock value
    return this.enrollmentCount / hours;
  }

  /**
   * Get completion rate (completions per enrollment)
   */
  getCompletionRate(): number {
    if (this.enrollmentCount === 0) return 0;
    return (this.completionCount / this.enrollmentCount) * 100;
  }
}