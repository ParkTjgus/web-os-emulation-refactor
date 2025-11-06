import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '@entities/user.entity';
import { File } from '@entities/file.entity';
import { Window } from '@entities/window.entity';
import { Application } from '@entities/application.entity';
import { Process } from '@entities/process.entity';
import { SystemStatus } from '@entities/system-status.entity';

@Module({
	imports: [
		TypeOrmModule.forRoot({
			type: 'mysql',
			host: process.env.DB_HOST || 'localhost',
			port: parseInt(process.env.DB_PORT || '3306'),
			username: process.env.DB_USERNAME || 'root',
			password: process.env.DB_PASSWORD || '',
			database: process.env.DB_DATABASE || 'web_os_emulation',
			entities: [User, File, Window, Application, Process, SystemStatus],
			synchronize: process.env.NODE_ENV !== 'production',
			logging: process.env.NODE_ENV === 'development',
		}),
	],
})
export class DatabaseModule {}
