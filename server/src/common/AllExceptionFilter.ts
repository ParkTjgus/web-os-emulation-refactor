import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from '@nestjs/common';
import type { Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response: Response = ctx.getResponse();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const responseBody = exception.getResponse();

      const resBody = typeof responseBody === 'string' ? { statusCode: status, message: responseBody } : responseBody;

      response.status(status).json(resBody);
    } else {
      // 일반 Error 처리
      const message = exception instanceof Error ? exception.message : '알 수 없는 오류입니다';
      response.status(500).json({ statusCode: 500, message, error: 'Internal Server Error' });
    }
  }
}
