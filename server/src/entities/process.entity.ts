import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from '@entities/user.entity';
import { Application } from '@entities/application.entity';

@Entity('processes')
export class Process {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@ManyToOne(() => User, (user: User) => user.processes, { onDelete: 'CASCADE' })
	owner: User;

	@ManyToOne(() => Application, (application) => application.processes, { onDelete: 'CASCADE' })
	application: Application;

	@Column({ default: 'running' })
	status: 'running' | 'stopped' | 'sleeping' | 'zombie';

	@Column({ type: 'int', nullable: true })
	pid?: number;

	@Column('json', { nullable: true })
	metadata?: any;

	@CreateDateColumn()
	createdAt: Date;

	@UpdateDateColumn()
	updatedAt: Date;
}
