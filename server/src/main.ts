import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SystemStatusService } from '@/modules/system/system-status.service';
import { AllExceptionsFilter } from './common/AllExceptionFilter';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import compression from 'compression';

import 'reflect-metadata';

async function osEmulation() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  // === 성능 최적화: HTTP 압축 미들웨어 ===
  // 네트워크 오버헤드 20-30% 감소, RPS 5-10% 향상 예상
  // SSE 스트리밍은 제외 (실시간 전송 지연 방지)
  app.use(
    compression({
      filter: (req, res) => {
        // SSE 엔드포인트는 압축 제외
        if (req.path === '/system/gui/stream') {
          return false;
        }

        return compression.filter(req, res);
      },
      threshold: 1024, // 1KB 이상만 압축
    }),
  );

  // CORS 설정
  app.enableCors({
    origin:
      process.env.NODE_ENV === 'production'
        ? process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:5173']
        : true /* 개발 환경에서는 모든 origin 허용 */,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 86400, // Preflight 캐싱 24시간
  });

  app.useGlobalFilters(new AllExceptionsFilter());
  // global 예외 필터로 Exception catch를 못해도 nest가 정지하지 않게 함
  // 에러는 winston 로그 파일을 참조해서 고치기

  const config = new DocumentBuilder()
    .setTitle('Web OS Emulation API')
    .setDescription('Web OS Emulation 시스템 API 문서')
    .setVersion('1.0')
    .addTag('app', '애플리케이션 기본 API')
    .addTag('syscall', '시스템 콜 관련 API')
    .addTag('system', '시스템 상태 및 명령어 관련 API')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const systemStatusService = app.get(SystemStatusService);

  try {
    await systemStatusService.initializeSystemStatus();
  } catch (error) {
    logger.error('SystemStatus이 초기화되지 않았습니다.', error);
  }

  await app.listen(process.env.PORT ?? 3000);
  logger.log(`🚀 Server running on http://localhost:${process.env.PORT ?? 3000}`);
  logger.log(`📚 Swagger UI: http://localhost:${process.env.PORT ?? 3000}/api`);
}

osEmulation().catch((err) => {
  const logger = new Logger('Bootstrap');
  logger.error('서버 실행 실패', err);
  process.exit(1);
});
