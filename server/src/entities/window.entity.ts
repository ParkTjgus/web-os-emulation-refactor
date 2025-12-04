import { Column, CreateDateColumn, Entity, Index, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import type { User } from '@entities/user.entity';
import type { Application } from '@entities/application.entity';
import * as UserEntity from '@entities/user.entity';
import * as ApplicationEntity from '@entities/application.entity';
import type { Relation } from 'typeorm';

@Entity('windows')
@Index(['owner', 'zIndex'])
export class Window {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => UserEntity.User, (user: User) => user.windows, { onDelete: 'CASCADE' })
  owner: Relation<User>;

  @ManyToOne(() => ApplicationEntity.Application, (application: Application) => application.windows, {
    onDelete: 'CASCADE',
  })
  application: Relation<Application>;

  @Column({ type: 'text', nullable: true })
  title?: string;

  @Column('json') // TODO: 기본값 컬럼 오류로 service계층에서 기본값 주입하기로
  geometry: { x: number; y: number; width: number; height: number };

  @Column({ default: false })
  isFocused: boolean;

  @Column({ type: 'int', default: 0 })
  @Index()
  zIndex: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
