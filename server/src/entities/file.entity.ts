import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from '@entities/user.entity';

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

	@ManyToOne(() => User, (user: User) => user.files, { onDelete: 'CASCADE' })
	owner: User;

	@CreateDateColumn()
	createdAt: Date;

	@UpdateDateColumn()
	updatedAt: Date;
}
