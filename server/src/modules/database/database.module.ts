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

        // === 성능 최적화: 커넥션 풀 튜닝 ===
        // RPS 병목의 주요 원인인 커넥션 풀 부족 문제 해결
        // 기본값 10 → 50으로 증가하여 동시 처리 능력 향상
        extra: {
          connectionLimit: configService.get<number>('DB_POOL_SIZE', 50),
          queueLimit: 0, // 무제한 큐 (대기 중인 요청 제한 없음)
          waitForConnections: true, // 커넥션 대기 허용
          acquireTimeout: 30000, // 커넥션 획득 타임아웃 30초
          timeout: 60000, // 쿼리 타임아웃 60초
        },
        poolSize: configService.get<number>('DB_POOL_SIZE', 50),
      }),
    }),
  ],
})
export class DatabaseModule {}
