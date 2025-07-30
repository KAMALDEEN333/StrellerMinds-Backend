import { Controller, Post, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { EventBusService } from '../event-bus.service';
import { AdminGuard } from '../../common/guards/admin.guard';

@ApiTags('Event Replay')
@Controller('admin/events')
@UseGuards(AdminGuard)
export class EventReplayController {
  constructor(private readonly eventBusService: EventBusService) {}

  @Post('replay/:aggregateId')
  @ApiOperation({ summary: 'Replay events for an aggregate' })
  @ApiResponse({ status: 200, description: 'Events replayed successfully' })
  async replayEvents(
    @Param('aggregateId') aggregateId: string,
    @Query('fromVersion') fromVersion?: number,
  ) {
    await this.eventBusService.replayEvents(aggregateId, fromVersion);
    return { message: 'Events replayed successfully' };
  }

  @Post('history/:aggregateId')
  @ApiOperation({ summary: 'Get event history for an aggregate' })
  @ApiResponse({ status: 200, description: 'Event history retrieved' })
  async getEventHistory(
    @Param('aggregateId') aggregateId: string,
    @Query('fromVersion') fromVersion?: number,
  ) {
    const events = await this.eventBusService.getEventHistory(aggregateId, fromVersion);
    return { events };
  }
}