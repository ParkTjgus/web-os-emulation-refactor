import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '@entities/user.entity';
import { File } from '@entities/file.entity';
import { Window } from '@entities/window.entity';
import { Application } from '@entities/application.entity';
import { Process } from '@entities/process.entity';
import { SystemStatus } from '@entities/system-status.entity';
import { ConfigService } from '@nestjs/config';

@Module({
  imports: [
    // TypeOrmModule.forRoot 대신 TypeOrmModule.forRootAsync 사용
    TypeOrmModule.forRootAsync({
      inject: [ConfigService], // ConfigService 주입

      // useFactory에서 ConfigService를 사용하여 데이터베이스 설정 객체를 반환
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get<string>('DB_HOST', 'localhost'), // 기본값 설정 가능
        port: configService.get<number>('DB_PORT', 3306), // get<number>로 타입 지정
        username: configService.get<string>('DB_USERNAME', 'root'),
        password: configService.get<string>('DB_PASSWORD', ''), // <--- 안전한 접근
        database: configService.get<string>('DB_DATABASE', 'web_os_emulation'),
        entities: [User, File, Window, Application, Process, SystemStatus], // 실제 엔티티 목록
        synchronize: configService.get<string>('NODE_ENV') !== 'production',
        logging: configService.get<string>('NODE_ENV') === 'development',
      }),
    }),
  ],
})
export class DatabaseModule {}
