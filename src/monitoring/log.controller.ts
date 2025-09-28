import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { LogAggregationService } from './log-aggregation.service';

@ApiTags('Logs')
@Controller('logs')
export class LogController {
  constructor(private readonly logAggregationService: LogAggregationService) {}

  @Get('analysis')
  @ApiOperation({ summary: 'Get log analysis' })
  @ApiResponse({ status: 200, description: 'Log analysis results' })
  async getLogAnalysis(@Query('timeWindow') timeWindow?: number) {
    return {
      timestamp: new Date().toISOString(),
      analysis: await this.logAggregationService.analyzeLogs(timeWindow),
    };
  }

  @Get('errors')
  @ApiOperation({ summary: 'Get recent error logs' })
  @ApiResponse({ status: 200, description: 'Recent error logs' })
  async getRecentErrors(@Query('limit') limit?: number) {
    return {
      timestamp: new Date().toISOString(),
      errors: await this.logAggregationService.getRecentErrors(limit),
    };
  }

  @Get('health')
  @ApiOperation({ summary: 'Get logging system health' })
  @ApiResponse({ status: 200, description: 'Logging system health status' })
  async getLoggingHealth() {
    return {
      timestamp: new Date().toISOString(),
      status: 'healthy',
      message: 'Logging system is operational',
    };
  }
}