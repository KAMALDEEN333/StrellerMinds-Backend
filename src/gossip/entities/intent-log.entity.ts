import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('intent_logs')
export class IntentLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  type: string;

  @Column('jsonb')
  payload: any;

  @Column('jsonb')
  chains: string[];

  @CreateDateColumn()
  timestamp: Date;

  @Column({ nullable: true })
  broadcastResult: string;
}