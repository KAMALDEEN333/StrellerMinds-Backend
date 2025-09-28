import { Module, Global } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { HttpModule } from '@nestjs/axios';
import { ScheduleModule } from '@nestjs/schedule';
import { MetricsController } from './metrics-controller';
import { HealthController } from './health-controller';
import { HealthService } from './health-service';
import { MetricsService } from './metrics-service';
import { AlertingService } from './alerting-service';
import { MonitoringService } from './monitoring-service';
import { DatabaseHealthIndicator } from './database-health-indicator';
import { CustomHealthIndicator } from './custom_health_indicator';
import { MetricsCollectorService } from './metrics_collector_service';
import { MetricsProviders } from './metrics.providers';
import { PerformanceMonitoringService } from './performance-monitoring.service';
import { PerformanceController } from './performance.controller';
import { PerformanceInterceptor } from './performance.interceptor';
import { BaselineService } from './baseline.service';
import { Registry } from 'prom-client';
import { PrometheusModule } from '@willsoto/nestjs-prometheus';
import { TracingModule } from './tracing.module';
import { TracingService } from './tracing.service';
import { TracingInterceptor } from './tracing.interceptor';
import { BusinessMetricsService } from './business-metrics.service';
import { LogAggregationService } from './log-aggregation.service';
import { LogController } from './log.controller';
import { KpiTrackingService } from './kpi-tracking.service';
import { KpiController } from './kpi.controller';
import { BusinessMetricsInterceptor } from './business-metrics.interceptor';

@Global()
@Module({
  imports: [
    TerminusModule,
    HttpModule,
    PrometheusModule.register({
      defaultMetrics: {
        enabled: true,
        config: {
          prefix: 'nestjs_app_',
        },
      },
    }),
    ScheduleModule.forRoot(),
    TracingModule,
  ],
  controllers: [HealthController, MetricsController, PerformanceController, LogController, KpiController],
  providers: [
    HealthService,
    MetricsService,
    {
      provide: 'PROM_REGISTRY',
      useFactory: () => {
        return require('prom-client').register;
      },
    },
    AlertingService,
    MonitoringService,
    DatabaseHealthIndicator,
    CustomHealthIndicator,
    MetricsCollectorService,
    PerformanceMonitoringService,
    PerformanceInterceptor,
    BaselineService,
    TracingService,
    TracingInterceptor,
    BusinessMetricsService,
    BusinessMetricsInterceptor,
    LogAggregationService,
    KpiTrackingService,
    ...MetricsProviders,
  ],
  exports: [
    HealthService,
    MetricsService,
    AlertingService,
    MonitoringService,
    PerformanceMonitoringService,
    PerformanceInterceptor,
    BaselineService,
    TracingService,
    TracingInterceptor,
    BusinessMetricsService,
    BusinessMetricsInterceptor,
    LogAggregationService,
    KpiTrackingService,
  ],
})
export class MonitoringModule {}