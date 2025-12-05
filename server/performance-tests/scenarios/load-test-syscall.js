import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';
import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.1/index.js';

// 커스텀 메트릭
const errorRate = new Rate('errors');

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

// 테스트 설정
export const options = {
  stages: [
    { duration: '2m', target: 20 },   // 워밍업: 20명으로 증가
    { duration: '5m', target: 20 },   // 유지: 20명 유지
    { duration: '2m', target: 0 },    // 램프다운: 0명으로 감소
  ],
  thresholds: {
    'http_req_duration': ['p(95)<300'],  // 95%는 300ms 이하
    'http_req_failed': ['rate<0.01'],     // 에러율 1% 미만
  },
};

// Syscall API 호출 헬퍼 함수
function callSyscall(command, data, sessionId, tags = {}) {
  const payload = {
    command: command,
    data: data,
    sessionId: sessionId,
  };

  const requestTags = { name: `Syscall_${command}` };
  Object.keys(tags).forEach(key => {
    requestTags[key] = tags[key];
  });

  return http.post(`${BASE_URL}/syscall`, JSON.stringify(payload), {
    headers: { 'Content-Type': 'application/json' },
    tags: requestTags,
  });
}

export default function () {
  const sessionId = `session_${__VU}_${Date.now()}`;
  const testFileName = `test_${__VU}.txt`;
  const testContent = `Hello from k6 VU ${__VU}`;

  // 1. pwd 명령 - 현재 디렉토리 확인
  let res = callSyscall('pwd', '', sessionId);

  let pwdCheck = check(res, {
    'pwd command success': (r) => r.status === 200 || r.status === 201
  });

  if (!pwdCheck) {
    console.error(`[VU ${__VU}] pwd failed: ${res.status}, ${res.body}`);
    errorRate.add(1);
  }

  sleep(1);

  // 2. ls 명령 - 디렉토리 목록 조회
  res = callSyscall('ls', '', sessionId);

  let lsCheck = check(res, {
    'ls command success': (r) => r.status === 200 || r.status === 201
  });

  if (!lsCheck) {
    console.error(`[VU ${__VU}] ls failed: ${res.status}`);
    errorRate.add(1);
  }

  sleep(1);

  // 3. write 명령 - 파일 생성
  res = callSyscall('write', `${testFileName} ${testContent}`, sessionId);

  let writeCheck = check(res, {
    'write command success': (r) => r.status === 200 || r.status === 201
  });

  if (!writeCheck) {
    console.error(`[VU ${__VU}] write failed: ${res.status}, ${res.body}`);
    errorRate.add(1);
    // 파일 생성 실패 시 나머지 단계 스킵
    sleep(3);
    return;
  }

  sleep(1);

  // 4. cat 명령 - 파일 읽기
  res = callSyscall('cat', testFileName, sessionId);

  let catCheck = check(res, {
    'cat command success': (r) => r.status === 200 || r.status === 201,
    'cat returns correct content': (r) => {
      try {
        const body = JSON.parse(r.body);
        return body.output && body.output.includes(testContent);
      } catch (e) {
        return false;
      }
    }
  });

  if (!catCheck) {
    console.error(`[VU ${__VU}] cat failed: ${res.status}`);
    errorRate.add(1);
  }

  sleep(1);

  // 5. rm 명령 - 파일 삭제
  res = callSyscall('rm', testFileName, sessionId);

  let rmCheck = check(res, {
    'rm command success': (r) => r.status === 200 || r.status === 201
  });

  if (!rmCheck) {
    console.error(`[VU ${__VU}] rm failed: ${res.status}, ${res.body}`);
    errorRate.add(1);
  }

  sleep(2);
}

export function setup() {
  console.log('=== Load Test - Syscall API 시작 ===');
  console.log(`Target URL: ${BASE_URL}`);
  console.log(`Test Scenario: File system operations (pwd, ls, write, cat, rm)`);
  console.log(`Goal: P95 < 300ms, Error Rate < 1%`);
  return { startTime: new Date().toISOString() };
}

export function teardown(data) {
  console.log('=== Load Test - Syscall API 종료 ===');
  console.log(`시작 시간: ${data.startTime}`);
  console.log(`종료 시간: ${new Date().toISOString()}`);
}

export function handleSummary(data) {
  return {
    'results/baseline/load-test-syscall-report.html': htmlReport(data, {
      title: 'Load Test Syscall - File System Operations (Phase 1 베이스라인)',
      theme: 'default'
    }),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}
