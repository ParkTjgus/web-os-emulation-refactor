import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SystemStatusService } from '@/modules/system/system-status.service';
import { AllExceptionsFilter } from './common/AllExceptionFilter';

import 'reflect-metadata';

async function osEmulation() {
	const app = await NestFactory.create(AppModule);

	// CORS 설정
	app.enableCors({
		origin:
			process.env.NODE_ENV === 'production'
				? process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:5173']
				: true /* 개발 환경에서는 모든 origin 허용 */,
		credentials: true,
		methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
		allowedHeaders: ['Content-Type', 'Authorization'],
	});

	app.useGlobalFilters(new AllExceptionsFilter());
	// global 예외 필터로 Exception catch를 못해도 nest가 정지하지 않게 함
	// 에러는 winston 로그 파일을 참조해서 고치기

	const systemStatusService = app.get(SystemStatusService);
	try {
		await systemStatusService.initializeSystemStatus();
	} catch (error) {
		console.error('SystemStatus이 초기화되지 않았습니다.', error);
	}

	await app.listen(process.env.PORT ?? 3000);
	console.log(`🚀 Server running on http://localhost:${process.env.PORT ?? 3000}`);
}

osEmulation().catch((err) => {
	console.error('서버 실행 실패', err);
	process.exit(1);
});
