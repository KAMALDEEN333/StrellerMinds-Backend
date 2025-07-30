import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity('event_snapshots')
@Index(['aggregateId'], { unique: true })
export class EventSnapshot {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  aggregateId: string;

  @Column({ type: 'varchar', length: 100 })
  aggregateType: string;

  @Column({ type: 'jsonb' })
  data: any;

  @Column({ type: 'int' })
  version: number;

  @CreateDateColumn()
  timestamp: Date;
}