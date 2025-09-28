// src/monitoring/metrics.providers.ts
import { makeCounterProvider, makeHistogramProvider, makeGaugeProvider } from '@willsoto/nestjs-prometheus';

export const MetricsProviders = [
  makeCounterProvider({
    name: 'http_requests_total',
    help: 'Total number of HTTP requests',
    labelNames: ['method', 'route', 'status_code'],
  }),
  makeHistogramProvider({
    name: 'http_request_duration_ms',
    help: 'Duration of HTTP requests in ms',
    labelNames: ['method', 'route', 'status_code'],
    buckets: [50, 100, 200, 300, 400, 500, 1000],
  }),
  makeGaugeProvider({
    name: 'database_connections_active',
    help: 'Number of active DB connections',
  }),
  makeGaugeProvider({
    name: 'memory_usage_bytes',
    help: 'Memory usage in bytes',
    labelNames: ['type'],
  }),
  makeCounterProvider({
    name: 'business_operations_total',
    help: 'Total number of business operations',
    labelNames: ['operation', 'success'],
  }),
  makeGaugeProvider({
    name: 'error_rate',
    help: 'Application error rate',
  }),
  // Business metrics
  makeCounterProvider({
    name: 'enrollments_total',
    help: 'Total number of course enrollments',
    labelNames: ['course_id', 'user_id'],
  }),
  makeCounterProvider({
    name: 'completions_total',
    help: 'Total number of course completions',
    labelNames: ['course_id', 'user_id'],
  }),
  makeGaugeProvider({
    name: 'active_users',
    help: 'Number of active users',
    labelNames: ['user_id'],
  }),
  makeCounterProvider({
    name: 'revenue_total',
    help: 'Total revenue generated',
    labelNames: ['currency'],
  }),
  // Additional business KPI metrics
  makeGaugeProvider({
    name: 'user_engagement_score',
    help: 'User engagement score',
    labelNames: ['user_id'],
  }),
  makeCounterProvider({
    name: 'course_progress_total',
    help: 'Total course progress tracked',
    labelNames: ['course_id', 'user_id'],
  }),
  makeGaugeProvider({
    name: 'user_retention_rate',
    help: 'User retention rate',
  }),
  makeCounterProvider({
    name: 'conversion_events_total',
    help: 'Total conversion events',
    labelNames: ['action', 'converted'],
  }),
  makeGaugeProvider({
    name: 'customer_satisfaction_score',
    help: 'Customer satisfaction score',
    labelNames: ['user_id'],
  }),
  makeCounterProvider({
    name: 'support_tickets_total',
    help: 'Total support tickets created',
    labelNames: ['type', 'priority'],
  }),
  makeGaugeProvider({
    name: 'response_time_ms',
    help: 'Average response time in milliseconds',
  }),
];