import { Controller, Post, Body, UseGuards, Request, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { IntentGossipService } from './intent-gossip.service';
import { IntentGossipDto } from './dto/intent-gossip.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Gossip')
@Controller('api/gossip')
export class GossipController {
  private readonly logger = new Logger(GossipController.name);

  constructor(private readonly intentGossipService: IntentGossipService) {}

  @Post('intents')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Broadcast user intents to multichain networks' })
  @ApiResponse({ status: 201, description: 'Intent broadcasted successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async broadcastIntent(
    @Request() req: any,
    @Body() intentGossipDto: IntentGossipDto,
  ) {
    this.logger.log(`Broadcasting intent for user ${req.user.id}`);
    
    const result = await this.intentGossipService.broadcastIntent(
      req.user.id,
      intentGossipDto.type,
      intentGossipDto.payload,
      intentGossipDto.chains,
    );

    return {
      message: 'Intent broadcasted successfully',
      result,
    };
  }
}