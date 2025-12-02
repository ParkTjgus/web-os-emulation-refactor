import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import type { User } from '@entities/user.entity';
import type { Application } from '@entities/application.entity';
import * as UserEntity from '@entities/user.entity';
import * as ApplicationEntity from '@entities/application.entity';
import type { Relation } from 'typeorm';

@Entity('processes')
export class Process {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => UserEntity.User, (user: User) => user.processes, { onDelete: 'CASCADE' })
  owner: Relation<User>;

  @ManyToOne(() => ApplicationEntity.Application, (application: Application) => application.processes, {
    onDelete: 'CASCADE',
  })
  application: Relation<Application>;

  @Column({ default: 'running' })
  status: 'running' | 'stopped' | 'sleeping' | 'zombie';

  @Column({ type: 'int', nullable: true })
  pid?: number;

  @Column('json', { nullable: true })
  metadata?: Record<string, unknown>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
