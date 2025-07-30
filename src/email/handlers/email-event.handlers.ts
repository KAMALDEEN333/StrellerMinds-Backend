import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { UserCreatedEvent, UserEmailVerifiedEvent } from '../../users/events/user.events';
import { CourseEnrollmentEvent, CourseCompletedEvent } from '../../courses/events/course.events';
import { EmailOptions } from '../email.service';

@Injectable()
@EventsHandler(UserCreatedEvent)
export class UserCreatedEmailHandler implements IEventHandler<UserCreatedEvent> {
  private readonly logger = new Logger(UserCreatedEmailHandler.name);

  constructor(@InjectQueue('email') private emailQueue: Queue) {}

  async handle(event: UserCreatedEvent) {
    this.logger.debug(`Handling UserCreatedEvent for user ${event.aggregateId}`);

    const emailOptions: EmailOptions = {
      to: event.eventData.email,
      subject: 'Welcome to StrellerMinds!',
      templateName: 'welcome',
      context: {
        firstName: event.eventData.firstName,
        lastName: event.eventData.lastName,
      },
    };

    await this.emailQueue.add('send', emailOptions, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 5000 },
      delay: 1000, // 1 second delay for welcome email
    });
  }
}

@Injectable()
@EventsHandler(CourseEnrollmentEvent)
export class CourseEnrollmentEmailHandler implements IEventHandler<CourseEnrollmentEvent> {
  private readonly logger = new Logger(CourseEnrollmentEmailHandler.name);

  constructor(@InjectQueue('email') private emailQueue: Queue) {}

  async handle(event: CourseEnrollmentEvent) {
    this.logger.debug(`Handling CourseEnrollmentEvent for course ${event.aggregateId}`);

    const emailOptions: EmailOptions = {
      to: event.eventData.userId, // Will be resolved to email in processor
      subject: 'Course Enrollment Confirmation',
      templateName: 'course-enrollment',
      context: {
        courseId: event.aggregateId,
        enrolledAt: event.eventData.enrolledAt,
      },
    };

    await this.emailQueue.add('send', emailOptions, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 5000 },
      delay: 2000, // 2 second delay for enrollment confirmation
    });
  }
}

@Injectable()
@EventsHandler(CourseCompletedEvent)
export class CourseCompletedEmailHandler implements IEventHandler<CourseCompletedEvent> {
  private readonly logger = new Logger(CourseCompletedEmailHandler.name);

  constructor(@InjectQueue('email') private emailQueue: Queue) {}

  async handle(event: CourseCompletedEvent) {
    this.logger.debug(`Handling CourseCompletedEvent for course ${event.aggregateId}`);

    const emailOptions: EmailOptions = {
      to: event.eventData.userId,
      subject: 'Congratulations on Course Completion!',
      templateName: 'course-completion',
      context: {
        courseId: event.aggregateId,
        completedAt: event.eventData.completedAt,
        score: event.eventData.score,
        certificateId: event.eventData.certificateId,
      },
    };

    await this.emailQueue.add('send', emailOptions, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 5000 },
      priority: 5, // Higher priority for completion emails
    });
  }
}