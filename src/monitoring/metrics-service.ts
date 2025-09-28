import { Injectable, Logger } from '@nestjs/common';
import { InjectConnection } from '@nestjs/typeorm';
import { InjectMetric } from '@willsoto/nestjs-prometheus';
import { Connection } from 'typeorm';
import { Counter, Histogram, Gauge, Summary } from 'prom-client';

@Injectable()
export class MetricsService {
  private readonly logger = new Logger(MetricsService.name);

  constructor(
    @InjectConnection()
    private readonly connection: Connection,
    @InjectMetric('http_requests_total')
    private readonly httpRequestsCounter: Counter<string>,
    @InjectMetric('http_request_duration_ms')
    private readonly httpRequestDuration: Histogram<string>,
    @InjectMetric('database_connections_active')
    private readonly dbConnectionsGauge: Gauge<string>,
    @InjectMetric('memory_usage_bytes')
    private readonly memoryUsageGauge: Gauge<string>,
    @InjectMetric('business_operations_total')
    private readonly businessOperationsCounter: Counter<string>,
    @InjectMetric('error_rate')
    private readonly errorRateGauge: Gauge<string>,
    // Add business metrics
    @InjectMetric('enrollments_total')
    private readonly enrollmentsCounter: Counter<string>,
    @InjectMetric('completions_total')
    private readonly completionsCounter: Counter<string>,
    @InjectMetric('active_users')
    private readonly activeUsersGauge: Gauge<string>,
    @InjectMetric('revenue_total')
    private readonly revenueCounter: Counter<string>,
    // Additional business KPI metrics
    @InjectMetric('user_engagement_score')
    private readonly userEngagementGauge: Gauge<string>,
    @InjectMetric('course_progress_total')
    private readonly courseProgressCounter: Counter<string>,
    @InjectMetric('user_retention_rate')
    private readonly userRetentionGauge: Gauge<string>,
    @InjectMetric('conversion_events_total')
    private readonly conversionEventsCounter: Counter<string>,
    @InjectMetric('customer_satisfaction_score')
    private readonly customerSatisfactionGauge: Gauge<string>,
    @InjectMetric('support_tickets_total')
    private readonly supportTicketsCounter: Counter<string>,
    @InjectMetric('response_time_ms')
    private readonly responseTimeGauge: Gauge<string>,
  ) {}

  // HTTP Metrics
  incrementHttpRequests(method: string, route: string, statusCode: string): void {
    this.httpRequestsCounter.inc({
      method,
      route,
      status_code: statusCode,
    });
  }

  recordHttpRequestDuration(
    method: string,
    route: string,
    statusCode: string,
    duration: number,
  ): void {
    this.httpRequestDuration.observe(
      {
        method,
        route,
        status_code: statusCode,
      },
      duration,
    );
  }

  // Database Metrics
  async updateDatabaseMetrics(): Promise<void> {
    try {
      // Update active connections
      const activeConnections = this.connection.isConnected ? 1 : 0;
      this.dbConnectionsGauge.set(activeConnections);

      // You can extend this to get actual connection pool metrics
      // if using a connection pool
    } catch (error) {
      this.logger.error('Failed to update database metrics:', error);
    }
  }

  // Memory Metrics
  updateMemoryMetrics(): void {
    const memoryUsage = process.memoryUsage();
    this.memoryUsageGauge.set({ type: 'heap_used' }, memoryUsage.heapUsed);
    this.memoryUsageGauge.set({ type: 'heap_total' }, memoryUsage.heapTotal);
    this.memoryUsageGauge.set({ type: 'rss' }, memoryUsage.rss);
    this.memoryUsageGauge.set({ type: 'external' }, memoryUsage.external);
  }

  // Business Metrics
  incrementBusinessOperation(operation: string, success: boolean): void {
    this.businessOperationsCounter.inc({
      operation,
      success: success.toString(),
    });
  }

  // Track enrollments
  trackEnrollment(courseId: string, userId: string): void {
    this.enrollmentsCounter.inc({
      course_id: courseId,
      user_id: userId,
    });
  }

  // Track completions
  trackCompletion(courseId: string, userId: string): void {
    this.completionsCounter.inc({
      course_id: courseId,
      user_id: userId,
    });
  }

  // Track active users
  trackActiveUser(userId: string): void {
    this.activeUsersGauge.inc({
      user_id: userId,
    });
  }

  // Track revenue
  trackRevenue(amount: number, currency: string): void {
    this.revenueCounter.inc({
      currency: currency,
    }, amount);
  }

  // Track user engagement
  trackUserEngagement(userId: string, score: number): void {
    this.userEngagementGauge.set({
      user_id: userId,
    }, score);
  }

  // Track course progress
  trackCourseProgress(courseId: string, userId: string, progress: number): void {
    this.courseProgressCounter.inc({
      course_id: courseId,
      user_id: userId,
    }, progress);
  }

  // Track user retention
  trackUserRetention(rate: number): void {
    this.userRetentionGauge.set(rate);
  }

  // Track conversion events
  trackConversionEvent(action: string, converted: boolean): void {
    this.conversionEventsCounter.inc({
      action,
      converted: converted.toString(),
    });
  }

  // Track customer satisfaction
  trackCustomerSatisfaction(userId: string, score: number): void {
    this.customerSatisfactionGauge.set({
      user_id: userId,
    }, score);
  }

  // Track support tickets
  trackSupportTicket(type: string, priority: string): void {
    this.supportTicketsCounter.inc({
      type,
      priority,
    });
  }

  // Track response time
  trackResponseTime(duration: number): void {
    this.responseTimeGauge.set(duration);
  }

  // Error Metrics
  updateErrorRate(rate: number): void {
    this.errorRateGauge.set(rate);
  }

  // Custom Metrics Collection
  async getCustomMetrics(): Promise<Record<string, any>> {
    const memoryUsage = process.memoryUsage();
    const cpuUsage = process.cpuUsage();

    return {
      memory: {
        heapUsed: memoryUsage.heapUsed,
        heapTotal: memoryUsage.heapTotal,
        rss: memoryUsage.rss,
        external: memoryUsage.external,
        arrayBuffers: memoryUsage.arrayBuffers,
      },
      cpu: {
        user: cpuUsage.user,
        system: cpuUsage.system,
      },
      uptime: process.uptime(),
      version: process.version,
      platform: process.platform,
      arch: process.arch,
    };
  }

  async getPerformanceMetrics(): Promise<Record<string, any>> {
    const startTime = Date.now();
    
    // Database response time
    let dbResponseTime = 0;
    try {
      const dbStart = Date.now();
      await this.connection.query('SELECT 1');
      dbResponseTime = Date.now() - dbStart;
    } catch (error) {
      this.logger.error('Database performance check failed:', error);
    }

    return {
      database: {
        responseTime: dbResponseTime,
        isConnected: this.connection.isConnected,
      },
      application: {
        responseTime: Date.now() - startTime,
        uptime: process.uptime(),
      },
    };
  }

  async getBusinessMetrics(): Promise<Record<string, any>> {
    try {
      // Example business metrics - customize based on your application
      const userCount = await this.connection.query(
        'SELECT COUNT(*) as count FROM users',
      );
      
      const courseCount = await this.connection.query(
        'SELECT COUNT(*) as count FROM courses',
      );
      
      const enrollmentCount = await this.connection.query(
        'SELECT COUNT(*) as count FROM enrollments',
      );

      return {
        users: {
          total: parseInt(userCount[0]?.count || '0'),
        },
        courses: {
          total: parseInt(courseCount[0]?.count || '0'),
        },
        enrollments: {
          total: parseInt(enrollmentCount[0]?.count || '0'),
        },
        // Add more business-specific metrics here
      };
    } catch (error) {
      this.logger.error('Failed to collect business metrics:', error);
      return {
        error: 'Failed to collect business metrics',
      };
    }
  }

  // Metric aggregation helpers
  async getMetricsSummary(): Promise<Record<string, any>> {
    const [custom, performance, business] = await Promise.all([
      this.getCustomMetrics(),
      this.getPerformanceMetrics(),
      this.getBusinessMetrics(),
    ]);

    return {
      timestamp: new Date().toISOString(),
      custom,
      performance,
      business,
    };
  }

  // Reset metrics (useful for testing or periodic cleanup)
  resetMetrics(): void {
    this.httpRequestsCounter.reset();
    this.httpRequestDuration.reset();
    this.businessOperationsCounter.reset();
    this.enrollmentsCounter.reset();
    this.completionsCounter.reset();
    this.revenueCounter.reset();
    this.userEngagementGauge.reset();
    this.courseProgressCounter.reset();
    this.userRetentionGauge.reset();
    this.conversionEventsCounter.reset();
    this.customerSatisfactionGauge.reset();
    this.supportTicketsCounter.reset();
    this.responseTimeGauge.reset();
    this.logger.log('Metrics have been reset');
  }
}