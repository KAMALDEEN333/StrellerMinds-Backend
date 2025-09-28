import { Module } from '@nestjs/common';
import { IntentGossipService } from './intent-gossip.service';
import { GossipController } from './gossip.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IntentLog } from './entities/intent-log.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([IntentLog]),
    AuthModule,
  ],
  controllers: [GossipController],
  providers: [IntentGossipService],
  exports: [IntentGossipService],
})
export class GossipModule {}