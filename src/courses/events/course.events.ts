import { DomainEvent } from '../../events/event-bus.service';

export class CourseCreatedEvent implements DomainEvent {
  aggregateType = 'Course';
  eventType = 'CourseCreated';
  version: number;
  timestamp: Date;

  constructor(
    public readonly aggregateId: string,
    public readonly eventData: {
      title: string;
      description: string;
      instructorId: string;
      price: number;
      duration: number;
    },
    version: number = 1,
    public readonly correlationId?: string,
    public readonly causationId?: string,
    public readonly metadata?: Record<string, any>,
  ) {
    this.version = version;
    this.timestamp = new Date();
  }
}

export class CourseEnrollmentEvent implements DomainEvent {
  aggregateType = 'Course';
  eventType = 'CourseEnrollment';
  version: number;
  timestamp: Date;

  constructor(
    public readonly aggregateId: string,
    public readonly eventData: {
      userId: string;
      enrolledAt: Date;
      paymentId?: string;
    },
    version: number,
    public readonly correlationId?: string,
    public readonly causationId?: string,
    public readonly metadata?: Record<string, any>,
  ) {
    this.version = version;
    this.timestamp = new Date();
  }
}

export class CourseCompletedEvent implements DomainEvent {
  aggregateType = 'Course';
  eventType = 'CourseCompleted';
  version: number;
  timestamp: Date;

  constructor(
    public readonly aggregateId: string,
    public readonly eventData: {
      userId: string;
      completedAt: Date;
      score: number;
      certificateId?: string;
    },
    version: number,
    public readonly correlationId?: string,
    public readonly causationId?: string,
    public readonly metadata?: Record<string, any>,
  ) {
    this.version = version;
    this.timestamp = new Date();
  }
}