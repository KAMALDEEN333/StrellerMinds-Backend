import { DomainEvent } from '../../events/event-bus.service';

export class UserCreatedEvent implements DomainEvent {
  aggregateType = 'User';
  eventType = 'UserCreated';
  version: number;
  timestamp: Date;

  constructor(
    public readonly aggregateId: string,
    public readonly eventData: {
      email: string;
      firstName: string;
      lastName: string;
      role: string;
      stellarAddress?: string;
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

export class UserUpdatedEvent implements DomainEvent {
  aggregateType = 'User';
  eventType = 'UserUpdated';
  version: number;
  timestamp: Date;

  constructor(
    public readonly aggregateId: string,
    public readonly eventData: {
      changes: Record<string, any>;
      previousValues: Record<string, any>;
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

export class UserEmailVerifiedEvent implements DomainEvent {
  aggregateType = 'User';
  eventType = 'UserEmailVerified';
  version: number;
  timestamp: Date;

  constructor(
    public readonly aggregateId: string,
    public readonly eventData: {
      email: string;
      verifiedAt: Date;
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