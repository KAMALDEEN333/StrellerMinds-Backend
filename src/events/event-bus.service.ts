import { Injectable, Logger } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { CommandBus, EventBus, IEvent, IEventHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventStore } from './entities/event-store.entity';
import { EventSnapshot } from './entities/event-snapshot.entity';

export interface DomainEvent extends IEvent {
  aggregateId: string;
  aggregateType: string;
  eventType: string;
  eventData: any;
  metadata?: Record<string, any>;
  version: number;
  timestamp: Date;
  correlationId?: string;
  causationId?: string;
}

@Injectable()
export class EventBusService {
  private readonly logger = new Logger(EventBusService.name);

  constructor(
    private readonly eventEmitter: EventEmitter2,
    private readonly eventBus: EventBus,
    @InjectRepository(EventStore)
    private readonly eventStoreRepo: Repository<EventStore>,
    @InjectRepository(EventSnapshot)
    private readonly snapshotRepo: Repository<EventSnapshot>,
  ) {}

  async publishEvent(event: DomainEvent): Promise<void> {
    try {
      // Store event in event store
      await this.storeEvent(event);
      
      // Publish to CQRS event bus
      this.eventBus.publish(event);
      
      // Emit for real-time listeners
      this.eventEmitter.emit(event.eventType, event);
      
      this.logger.debug(`Event published: ${event.eventType} for ${event.aggregateType}:${event.aggregateId}`);
    } catch (error) {
      this.logger.error(`Failed to publish event: ${error.message}`, error.stack);
      throw error;
    }
  }

  async publishEvents(events: DomainEvent[]): Promise<void> {
    for (const event of events) {
      await this.publishEvent(event);
    }
  }

  async getEventHistory(aggregateId: string, fromVersion?: number): Promise<EventStore[]> {
    const query = this.eventStoreRepo
      .createQueryBuilder('event')
      .where('event.aggregateId = :aggregateId', { aggregateId })
      .orderBy('event.version', 'ASC');

    if (fromVersion !== undefined) {
      query.andWhere('event.version >= :fromVersion', { fromVersion });
    }

    return query.getMany();
  }

  async replayEvents(aggregateId: string, fromVersion?: number): Promise<void> {
    const events = await this.getEventHistory(aggregateId, fromVersion);
    
    for (const storedEvent of events) {
      const event = this.deserializeEvent(storedEvent);
      this.eventBus.publish(event);
      this.eventEmitter.emit(event.eventType, event);
    }
    
    this.logger.log(`Replayed ${events.length} events for aggregate ${aggregateId}`);
  }

  private async storeEvent(event: DomainEvent): Promise<EventStore> {
    const eventStore = this.eventStoreRepo.create({
      aggregateId: event.aggregateId,
      aggregateType: event.aggregateType,
      eventType: event.eventType,
      eventData: event.eventData,
      metadata: event.metadata || {},
      version: event.version,
      timestamp: event.timestamp,
      correlationId: event.correlationId,
      causationId: event.causationId,
    });

    return this.eventStoreRepo.save(eventStore);
  }

  private deserializeEvent(storedEvent: EventStore): DomainEvent {
    return {
      aggregateId: storedEvent.aggregateId,
      aggregateType: storedEvent.aggregateType,
      eventType: storedEvent.eventType,
      eventData: storedEvent.eventData,
      metadata: storedEvent.metadata,
      version: storedEvent.version,
      timestamp: storedEvent.timestamp,
      correlationId: storedEvent.correlationId,
      causationId: storedEvent.causationId,
    };
  }
}