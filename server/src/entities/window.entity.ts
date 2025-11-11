import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from '@entities/user.entity';
import { Application } from '@entities/application.entity';

@Entity('windows')
export class Window {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@ManyToOne(() => User, (user) => user.windows, { onDelete: 'CASCADE' })
	owner: User;

	@ManyToOne(() => Application, (application) => application.windows, { onDelete: 'CASCADE' })
	application: Application;

	@Column({ type: 'text', nullable: true })
	title?: string;

	@Column('json') // TODO: service layer에서 기본값 주입 window.geometry = data.geometry || { x: 100, y: 100, width: 800, height: 600 };
	geometry: { x: number; y: number; width: number; height: number };

	@Column({ default: false })
	isFocused: boolean;

	@Column({ type: 'int', default: 0 })
	zIndex: number;

	@CreateDateColumn()
	createdAt: Date;

	@UpdateDateColumn()
	updatedAt: Date;
}
