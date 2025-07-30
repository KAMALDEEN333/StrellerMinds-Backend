import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { Injectable, Logger } from '@nestjs/common';
import { UserCreatedEvent, UserUpdatedEvent } from '../../users/events/user.events';
import { CourseCreatedEvent, CourseEnrollmentEvent } from '../../courses/events/course.events';
import { WebhookEventService } from '../services/webhook-event.service';

@Injectable()
@EventsHandler(UserCreatedEvent)
export class UserCreatedWebhookHandler implements IEventHandler<UserCreatedEvent> {
  private readonly logger = new Logger(UserCreatedWebhookHandler.name);

  constructor(private readonly webhookEventService: WebhookEventService) {}

  async handle(event: UserCreatedEvent) {
    this.logger.debug(`Triggering webhooks for UserCreatedEvent: ${event.aggregateId}`);

    await this.webhookEventService.emitUserCreated(event.aggregateId, {
      id: event.aggregateId,
      email: event.eventData.email,
      firstName: event.eventData.firstName,
      lastName: event.eventData.lastName,
      role: event.eventData.role,
      createdAt: event.timestamp,
    });
  }
}

@Injectable()
@EventsHandler(CourseEnrollmentEvent)
export class CourseEnrollmentWebhookHandler implements IEventHandler<CourseEnrollmentEvent> {
  private readonly logger = new Logger(CourseEnrollmentWebhookHandler.name);

  constructor(private readonly webhookEventService: WebhookEventService) {}

  async handle(event: CourseEnrollmentEvent) {
    this.logger.debug(`Triggering webhooks for CourseEnrollmentEvent: ${event.aggregateId}`);

    await this.webhookEventService.emitEvent('course.enrollment', {
      courseId: event.aggregateId,
      userId: event.eventData.userId,
      enrolledAt: event.eventData.enrolledAt,
      paymentId: event.eventData.paymentId,
    }, {
      entityId: event.aggregateId,
      entityType: 'course',
      correlationId: event.correlationId,
    });
  }
}