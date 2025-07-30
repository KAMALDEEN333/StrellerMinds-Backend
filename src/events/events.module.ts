import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { BullModule } from '@nestjs/bull';

import { EventBusService } from './event-bus.service';
import { EventStore } from './entities/event-store.entity';
import { EventSnapshot } from './entities/event-snapshot.entity';
import { EventReplayController } from './controllers/event-replay.controller';

// Event Handlers
import { 
  UserCreatedEmailHandler, 
  CourseEnrollmentEmailHandler, 
  CourseCompletedEmailHandler 
} from '../email/handlers/email-event.handlers';
import { 
  UserCreatedWebhookHandler, 
  CourseEnrollmentWebhookHandler 
} from '../webhook/handlers/webhook-event.handlers';

const EventHandlers = [
  UserCreatedEmailHandler,
  CourseEnrollmentEmailHandler,
  CourseCompletedEmailHandler,
  UserCreatedWebhookHandler,
  CourseEnrollmentWebhookHandler,
];

@Module({
  imports: [
    CqrsModule,
    EventEmitterModule.forRoot({
      wildcard: true,
      delimiter: '.',
      newListener: false,
      removeListener: false,
      maxListeners: 20,
      verboseMemoryLeak: true,
    }),
    TypeOrmModule.forFeature([EventStore, EventSnapshot]),
    BullModule.registerQueue({ name: 'email' }),
  ],
  controllers: [EventReplayController],
  providers: [
    EventBusService,
    ...EventHandlers,
  ],
  exports: [EventBusService, CqrsModule],
})
export class EventsModule {}
