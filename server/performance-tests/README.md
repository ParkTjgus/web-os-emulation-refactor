# 백엔드 서버 성능 테스트

NestJS 기반 Web OS 에뮬레이션 백엔드 서버의 성능 테스트 및 최적화를 위한 도구 모음입니다.

## 목표

- **P95 응답 시간 < 200ms**
- **처리량 (TPS) > 100**
- **에러율 < 1%**
- **SSE 연결 안정성 > 99%**

## 디렉토리 구조

```
performance-tests/
├── package.json              # Node.js 의존성
├── scenarios/                # 테스트 시나리오
│   ├── load-test-basic.js          # 기본 부하 테스트 (Window CRUD)
│   ├── load-test-syscall.js        # Syscall API 테스트
│   ├── stress-test.js              # 스트레스 테스트
│   ├── spike-test.js               # 스파이크 테스트
│   └── sse-connection-test.js      # SSE 연결 테스트
├── results/                  # 테스트 결과 (gitignore됨)
│   ├── baseline/
│   ├── after-db-optimization/
│   └── after-sse-optimization/
├── scripts/                  # 실행 스크립트
│   ├── run-baseline.sh             # 베이스라인 측정
│   ├── run-after-refactor.sh       # 리팩토링 후 재테스트
│   └── compare-results.sh          # 결과 비교
└── docs/                     # 문서
    ├── test-scenarios.md           # 테스트 시나리오 상세 문서
    ├── performance-baseline.md     # 베이스라인 측정 결과
    └── refactoring-results.md      # 리팩토링 결과
```

## 사전 요구사항

### 1. k6 설치

#### Mac
```bash
brew install k6
```

#### Ubuntu/WSL
```bash
sudo gpg -k
sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg \
  --keyserver hkp://keyserver.ubuntu.com:80 \
  --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | \
  sudo tee /etc/apt/sources.list.d/k6.list
sudo apt-get update
sudo apt-get install k6
```

### 2. Node.js 의존성 설치

```bash
cd performance-tests
npm install
```

### 3. 서버 실행

**Docker 환경 (권장):**
```bash
cd ../server
docker-compose up -d
```

**로컬 개발 환경:**
```bash
cd ../server
pnpm start:dev
```

서버가 완전히 시작될 때까지 약 10초 대기하세요.

## 빠른 시작

### 1. 베이스라인 측정

```bash
cd performance-tests
./scripts/run-baseline.sh
```

**소요 시간:** 약 45분
- Test 1 (기본 부하 테스트): 19분
- Test 2 (Syscall API): 9분
- Test 3 (스트레스 테스트): 16분
- Test 4 (스파이크 테스트): 3.5분
- Test 5 (SSE 연결): 1분

### 2. 결과 확인

```bash
# k6 요약 확인
cat results/baseline/load-test-basic-summary.json | jq '.metrics'

# SSE 테스트 결과 확인
cat results/baseline/sse-connection-test.log
```

### 3. 베이스라인 문서 작성

`docs/performance-baseline.md` 파일을 열고 측정 결과를 기록하세요.

### 4. 리팩토링 수행

계획에 따라 코드를 리팩토링합니다.

### 5. 리팩토링 후 재테스트

```bash
./scripts/run-after-refactor.sh after-db-optimization
```

### 6. 결과 비교

```bash
./scripts/compare-results.sh baseline after-db-optimization
```

## 테스트 시나리오

### 1. 기본 부하 테스트 (`load-test-basic.js`)

- **대상**: Window CRUD 작업
- **부하**: 50명 동시 사용자
- **시간**: 10분 유지
- **목표**: P95 < 200ms, 에러율 < 1%

```bash
k6 run scenarios/load-test-basic.js
```

### 2. Syscall API 테스트 (`load-test-syscall.js`)

- **대상**: 파일시스템 명령 (pwd, ls, write, cat, rm)
- **부하**: 20명 동시 사용자
- **시간**: 5분 유지
- **목표**: P95 < 300ms

```bash
k6 run scenarios/load-test-syscall.js
```

### 3. 스트레스 테스트 (`stress-test.js`)

- **대상**: 시스템 임계점 탐색
- **부하**: 50 → 400명 점진적 증가
- **목표**: 최소 200명 지원

```bash
k6 run scenarios/stress-test.js
```

### 4. 스파이크 테스트 (`spike-test.js`)

- **대상**: 급격한 부하 변화 대응
- **부하**: 10 → 200 → 10명
- **목표**: 복원력 확인

```bash
k6 run scenarios/spike-test.js
```

### 5. SSE 연결 테스트 (`sse-connection-test.js`)

- **대상**: SSE 연결 안정성
- **부하**: 50개 동시 연결
- **시간**: 60초 유지
- **목표**: 연결 시간 < 500ms, 전파 시간 < 300ms

```bash
NUM_CONNECTIONS=50 TEST_DURATION_MS=60000 node scenarios/sse-connection-test.js
```

## 환경 변수

### k6 테스트

```bash
# 서버 URL 변경
k6 run -e BASE_URL=http://localhost:3000 scenarios/load-test-basic.js
```

### SSE 테스트

```bash
# 연결 수 변경
NUM_CONNECTIONS=100 node scenarios/sse-connection-test.js

# 테스트 지속 시간 변경 (밀리초)
TEST_DURATION_MS=120000 node scenarios/sse-connection-test.js

# 이벤트 전송 간격 변경 (밀리초)
EVENT_INTERVAL_MS=500 node scenarios/sse-connection-test.js
```

## 결과 분석

### k6 주요 메트릭

| 메트릭 | 설명 |
|--------|------|
| `http_req_duration{p(50)}` | P50 응답 시간 (50% 요청 완료 시간) |
| `http_req_duration{p(95)}` | P95 응답 시간 (95% 요청 완료 시간) |
| `http_req_duration{p(99)}` | P99 응답 시간 (99% 요청 완료 시간) |
| `http_req_duration{avg}` | 평균 응답 시간 |
| `http_reqs` | 초당 요청 수 (RPS) |
| `http_req_failed` | HTTP 요청 실패율 |

### 결과 파일

- `*-summary.json`: k6 요약 결과 (jq로 파싱 가능)
- `*.json`: 상세 테스트 로그
- `*.log`: SSE 테스트 결과

### jq를 사용한 결과 조회

```bash
# P95 응답 시간 확인
jq '.metrics.http_req_duration.values."p(95)"' results/baseline/load-test-basic-summary.json

# 에러율 확인
jq '.metrics.http_req_failed.values.rate' results/baseline/load-test-basic-summary.json

# 처리량 (RPS) 확인
jq '.metrics.http_reqs.values.rate' results/baseline/load-test-basic-summary.json
```

## 배포 제외 설정

성능 테스트 디렉토리는 CI/CD 파이프라인에서 자동으로 제외됩니다:

- **`.dockerignore`**: Docker 이미지 빌드 시 제외
- **`.gitignore`**: 테스트 결과 파일 Git 제외 (`results/`, `node_modules/`)

## 리팩토링 계획

### Phase 1: DB 쿼리 최적화

1. **window.service.ts:createWindows** - N+1 쿼리 제거
2. **window.entity.ts** - 인덱스 추가
3. **window.service.ts:deleteWindow** - WHERE 조건 개선

**예상 효과:**
- 쿼리 수 66% 감소
- 응답 시간 30-50% 개선

### Phase 2: SSE 최적화

1. **sse.service.ts:broadcast** - 비동기 병렬 처리
2. **sse.service.ts** - 정기 정리 메커니즘 추가

**예상 효과:**
- 메시지 전파 시간 50-70% 감소
- 메모리 누수 방지

## 트러블슈팅

### k6가 설치되어 있지 않습니다

```bash
# Mac
brew install k6

# Ubuntu
sudo apt-get install k6
```

### 서버에 연결할 수 없습니다

```bash
# 서버 실행 확인
curl http://localhost:3000

# Docker 컨테이너 상태 확인
docker ps

# 로그 확인
docker logs [container-name]
```

### jq가 설치되어 있지 않습니다

```bash
# Mac
brew install jq

# Ubuntu
sudo apt-get install jq
```

### 테스트가 너무 오래 걸립니다

테스트 지속 시간을 줄이려면 스크립트 파일의 `stages` 설정을 수정하세요:

```javascript
// load-test-basic.js
export const options = {
  stages: [
    { duration: '1m', target: 10 },   // 원래: 2m
    { duration: '2m', target: 50 },   // 원래: 5m
    { duration: '5m', target: 50 },   // 원래: 10m
    { duration: '1m', target: 0 },    // 원래: 2m
  ],
};
```

## 추가 자료

- [k6 공식 문서](https://k6.io/docs/)
- [k6 메트릭 가이드](https://k6.io/docs/using-k6/metrics/)
- [성능 테스트 모범 사례](https://k6.io/docs/testing-guides/api-load-testing/)

## 라이선스

이 프로젝트의 일부로 제공됩니다.
