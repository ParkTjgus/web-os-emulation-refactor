# 🖋️ 서버 로깅 사용 가이드

Nest.js 애플리케이션에서 winston 기반 로깅을 활용하기 위한 안내입니다.  
전역 인터셉터가 HTTP 요청/응답을 자동으로 기록하며, 필요 시 서비스/컨트롤러에서도 직접 로그를 남길 수 있습니다.

---

## 구조 개요

| 경로                        | 파일명                 | 상세 설명                                                                                             |
| --------------------------- | ---------------------- | ----------------------------------------------------------------------------------------------------- |
| src/config/logging/         | winston.config.ts      | - 로그 포맷 정의 (timestamp, colorize 등)<br>- 로그 레벨 정규화<br>- 색상 지정 (info, warn, error 등) |
| src/config/logging/         | winston.transport.ts   | - 콘솔/파일 트랜스포트 생성<br>- 로그 디렉터리 존재 여부 확인 및 자동 생성<br>- 환경별 로그 출력 제어 |
| src/config/logging/         | index.ts               | - createLoggerOptions() 함수로 설정 통합<br>- Winston 로거 구성 객체 생성 및 export                   |
| src/modules/common/logging/ | logging.module.ts      | - WinstonModule.forRoot(...) 사용해 로거 등록<br>- 전역 LoggingInterceptor 바인딩                     |
| src/modules/common/logging/ | logging.interceptor.ts | - HTTP 요청 정보 기록<br>- 응답 시간 및 상태 코드 로깅<br>- 예외 발생 시 에러 로그 처리               |

```
AppModule
 └─ LoggingModule
     ├─ WinstonModule (싱글턴 로그 인스턴스 주입)
     └─ LoggingInterceptor (전역 HTTP 로깅)
```

---

## 로그 포맷

```
[INFO] 2025-11-10T21:22:04 AppTestController.getPing GET /test/ping 200 4ms {"method":"GET","path":"/test/ping","statusCode":200,"durationMs":4,"responseBody":{"ok":true,"message":"pong"}}
```

### 구성 요소 설명

- `[LEVEL]`: 대문자 레벨, 콘솔에서는 색상 적용 (info=파랑, warn=노랑 등)
- `타임스탬프`: `YYYY-MM-DDTHH:mm:ss` 포맷
- `컨텍스트`: `Controller.method` 형태
- 메시지: 기본적으로 `"{method} {path} {status} {durationMs}ms"`
- 메타데이터(JSON): `method`, `path`, `statusCode`, `durationMs`, 응답 요약 등

> [!NOTE]
> 에러 로그(`error`)는 스택을 포함하며, <br>`resolveErrorStatus()`를 통해 가능한 HTTP 상태를 추론합니다.

---

## 로그 위치 및 보관

- 콘솔 로그: 개발/운영 환경 모두 활성화 (개발 모드는 `debug`까지 표시)
- 파일 로그: `server/logs/` 디렉터리에 일자별 회전 파일(`application-%DATE%.log`)로 저장
  - `winston-daily-rotate-file` 사용, 기본 보관 `14일`, 최대 `20MB`, gzip 압축
  - `.gitignore`에 `logs/` 전체를 제외하고 `.gitkeep`으로 디렉터리 구조만 공유

> [!NOTE]
> 필요 시 `createLoggerOptions({ logDirectory, maxFiles, maxSize })`로 override할 수 있습니다.

---

## 로그 레벨 활용

전역 인터셉터는 기본적으로 아래와 같이 레벨을 사용합니다.

- `info`: 요청 수신 / 응답 완료
- `error`: 예외 발생
- `warn`, `debug`: 직접 호출 시에만 사용 (인터셉터 내부 조건 분기에도 응용 가능)

컨트롤러·서비스에서 직접 로그를 남기려면 winston 인스턴스를 주입하세요.

```ts
import { Inject, Injectable } from '@nestjs/common';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import type { Logger } from 'winston';

@Injectable()
export class ExampleService {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER)
    private readonly logger: Logger,
  ) {}

  doSomething(): void {
    this.logger.debug('Working in ExampleService', {
      context: ExampleService.name,
      action: 'doSomething',
    });

    try {
      // 업무 로직 수행
    } catch (error) {
      this.logger.error('Failed to complete doSomething', {
        context: ExampleService.name,
        action: 'doSomething',
        error,
      });
      throw error;
    }
  }
}
```

> [!TIP]
> 컨텍스트를 직접 넘기면 포맷터가 `[LEVEL] timestamp context ...` 형태로 표현합니다.
>
> ```js
> [INFO] 2025-11-10T21:45:02 UserService.getUser GET /users/42 200 12ms {"userId":42}
> ```
>
> ```js
> this.logger.info('유저 프로필 로딩', {
>   context: 'UserService.getUser',
>   userId: 42,
>   cacheHit: true,
> });
> ```

예시 컨트롤러에서 서비스 메서드를 호출하면 다음과 같이 연동됩니다.

```ts
import { Controller, Get } from '@nestjs/common';
import { ExampleService } from './example.service';

@Controller('example')
export class ExampleController {
  constructor(private readonly exampleService: ExampleService) {}

  @Get()
  getExample() {
    return this.exampleService.doSomething();
  }
}
```

서비스 내부에서 남긴 `debug`/`error` 로그는 전역 설정을 그대로 사용하며, 컨트롤러는 별도로 로거를 주입하지 않아도 됩니다. <br>물론, 필요한 경우 컨트롤러에서도 추가 레벨을 직접 호출할 수 있습니다.

---

### 컨트롤러에서 사용 예시

```ts
import { Controller, Get, Inject } from '@nestjs/common';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import type { Logger } from 'winston';

@Controller('example')
export class ExampleController {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER)
    private readonly logger: Logger,
  ) {}

  @Get()
  getExample() {
    this.logger.info('Handling example endpoint', {
      context: ExampleController.name,
      method: 'GET /example',
    });

    const response = { message: 'example' };

    this.logger.debug('Response payload', {
      context: ExampleController.name,
      payload: response,
    });

    return response;
  }
}
```

---

## 환경별 설정

`createLoggerOptions()`는 아래 우선순위로 레벨을 결정합니다.

1. 명시적으로 전달된 `level`
2. `LOG_LEVEL` 환경 변수
3. 운영 모드(`NODE_ENV=production`) → `info`, 그 외 → `debug`

콘솔 전용 레벨은 `consoleLevel`로 제어하며,
파일 트랜스포트는 `enableFileTransport: false`로 비활성화할 수 있습니다.

```ts
import { WinstonModule } from 'nest-winston';
import { createLoggerOptions } from '@/config/logging';

WinstonModule.forRoot(
  createLoggerOptions({
    level: 'info',
    consoleLevel: 'debug',
    enableFileTransport: process.env.NODE_ENV !== 'test',
  }),
);
```

---

## 에러 스택 및 Nest 기본 로그

- 인터셉터는 `errors({ stack: true })` 설정을 통해 스택을 포함해서 기록합니다.
- 예외는 인터셉터에서 다시 throw 되므로 Nest 기본 로그가 함께 출력됩니다.

> [!NOTE]
> 스택을 숨기고 싶다면 포맷 옵션에서 제거하면 됩니다.

---

## 자주 묻는 질문

### 🙋 스택이 너무 자세하게 나와요!

> [!TIP]
> `createLogFormat()` 옵션으로 `errors({ stack: false })`를 적용하거나, <br>인터셉터에서 `stack` 필드를 조건부로 제거하면 됩니다!

### 🙋‍♂️ 파일 로그를 끄고 싶어요!

> [!TIP]
> `createLoggerOptions({ enableFileTransport: false })`로 설정하면 콘솔 로그만 남아요!
