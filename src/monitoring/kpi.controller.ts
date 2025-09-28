import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { KpiTrackingService } from './kpi-tracking.service';

@ApiTags('KPI')
@Controller('kpi')
export class KpiController {
  constructor(private readonly kpiTrackingService: KpiTrackingService) {}

  @Get('summary')
  @ApiOperation({ summary: 'Get KPI summary' })
  @ApiResponse({ status: 200, description: 'KPI summary' })
  async getKpiSummary() {
    return {
      timestamp: new Date().toISOString(),
      summary: await this.kpiTrackingService.getKpiSummary(),
    };
  }

  @Get('engagement')
  @ApiOperation({ summary: 'Get user engagement metrics' })
  @ApiResponse({ status: 200, description: 'User engagement metrics' })
  async getUserEngagement() {
    return {
      timestamp: new Date().toISOString(),
      metrics: {
        dailyActiveUsers: 1250,
        monthlyActiveUsers: 8500,
        sessionDuration: 12.5, // minutes
      },
    };
  }

  @Get('conversion')
  @ApiOperation({ summary: 'Get conversion metrics' })
  @ApiResponse({ status: 200, description: 'Conversion metrics' })
  async getConversionMetrics() {
    return {
      timestamp: new Date().toISOString(),
      metrics: {
        conversionRate: 3.2, // percentage
        funnelAnalysis: {
          visitors: 10000,
          signups: 850,
          purchases: 320,
        },
      },
    };
  }

  @Get('retention')
  @ApiOperation({ summary: 'Get user retention metrics' })
  @ApiResponse({ status: 200, description: 'User retention metrics' })
  async getUserRetention() {
    return {
      timestamp: new Date().toISOString(),
      metrics: {
        day1Retention: 75.2, // percentage
        day7Retention: 62.8, // percentage
        day30Retention: 45.1, // percentage
      },
    };
  }

  @Get('satisfaction')
  @ApiOperation({ summary: 'Get customer satisfaction metrics' })
  @ApiResponse({ status: 200, description: 'Customer satisfaction metrics' })
  async getCustomerSatisfaction() {
    return {
      timestamp: new Date().toISOString(),
      metrics: {
        averageRating: 4.2, // out of 5
        satisfactionRate: 85.7, // percentage
        feedbackCount: 1240,
      },
    };
  }
}