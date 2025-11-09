import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { File } from '@entities/file.entity';
import { Window } from '@entities/window.entity';
import { Process } from '@entities/process.entity';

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

	@OneToMany(() => File, (file) => file.owner)
	files: File[];

	@OneToMany(() => Process, (process) => process.owner)
	processes: Process[];

	@OneToMany(() => Window, (window) => window.owner)
	windows: Window[];
}
