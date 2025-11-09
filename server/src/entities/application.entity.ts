import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Process } from '@entities/process.entity';
import { Window } from '@entities/window.entity';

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

	@OneToMany(() => Process, (process) => process.application)
	processes: Process[];

	@OneToMany(() => Window, (window) => window.application)
	windows: Window[];
}
