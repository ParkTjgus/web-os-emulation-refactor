import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import type { Process } from '@entities/process.entity';
import type { Window } from '@entities/window.entity';
import * as ProcessEntity from '@entities/process.entity';
import * as WindowEntity from '@entities/window.entity';
import type { Relation } from 'typeorm';

@Entity('applications')
export class Application {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  name: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ default: false })
  isSystemApp: boolean;

  @OneToMany(() => ProcessEntity.Process, (process: Process) => process.application)
  processes: Relation<Process>[];

  @OneToMany(() => WindowEntity.Window, (window: Window) => window.application)
  windows: Relation<Window>[];
}
