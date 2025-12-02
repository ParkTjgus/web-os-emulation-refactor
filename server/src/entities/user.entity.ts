import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import type { File } from '@entities/file.entity';
import type { Process } from '@entities/process.entity';
import type { Window } from '@entities/window.entity';
import * as FileEntity from '@entities/file.entity';
import * as ProcessEntity from '@entities/process.entity';
import * as WindowEntity from '@entities/window.entity';
import type { Relation } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  username: string;

  @Column()
  passwordHash?: string;

  @Column({ default: 'user' })
  role: 'user' | 'admin';

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => FileEntity.File, (file: File) => file.owner)
  files: Relation<File>[];

  @OneToMany(() => ProcessEntity.Process, (process: Process) => process.owner)
  processes: Relation<Process>[];

  @OneToMany(() => WindowEntity.Window, (window: Window) => window.owner)
  windows: Relation<Window>[];
}
