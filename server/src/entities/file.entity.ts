import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import type { User } from '@entities/user.entity';
import * as UserEntity from '@entities/user.entity';
import type { Relation } from 'typeorm';

@Entity('files')
export class File {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ default: '/' })
  path: string;

  @Column({ type: 'enum', enum: ['file', 'dir', 'app'], default: 'file' })
  type: 'file' | 'dir' | 'app';

  @Column({ type: 'text', nullable: true })
  content?: string;

  @Column({ default: false })
  isSystem: boolean;

  @Column({ type: 'varchar', nullable: true })
  lockedBy?: string; // 파일을 잠근 세션 ID

  @Column({ type: 'timestamp', nullable: true })
  lockedAt?: Date;

  @Column({ default: 0 })
  version: number; // CRDT 대비 버전 관리

  @ManyToOne(() => UserEntity.User, (user: User) => user.files, { onDelete: 'CASCADE' })
  owner: Relation<User>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
