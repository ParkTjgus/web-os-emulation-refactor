import http from 'k6/http';
import { check, sleep } from 'k6';
import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.1/index.js';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

// 스트레스 테스트 설정 - 점진적 부하 증가
export const options = {
  stages: [
    { duration: '2m', target: 50 },    // Stage 1: 50명
    { duration: '3m', target: 100 },   // Stage 2: 100명
    { duration: '3m', target: 200 },   // Stage 3: 200명
    { duration: '3m', target: 300 },   // Stage 4: 300명
    { duration: '3m', target: 400 },   // Stage 5: 400명 (임계점 탐색)
    { duration: '2m', target: 0 },     // 램프다운
  ],
  thresholds: {
    'http_req_duration': ['p(95)<1000'],  // 스트레스 테스트에서는 더 느슨한 임계값
    'http_req_failed': ['rate<0.05'],      // 에러율 5% 미만
  },
};

export default function () {
  const username = `user_${__VU}`;
  const sessionId = `session_${__VU}_${Date.now()}`;

  // 간단한 윈도우 생성 및 삭제 사이클
  const createPayload = {
    username: username,
    sessionId: sessionId,
    windows: [{
      windowId: `win_${__VU}_${Date.now()}`,
      content: `Stress Test Window ${__VU}`,
      type: 'browser',
      position: { x: Math.floor(Math.random() * 1000), y: Math.floor(Math.random() * 1000) },
      size: { width: 600, height: 400 },
    }],
  };

  const res = http.post(`${BASE_URL}/windows`, JSON.stringify(createPayload), {
    headers: { 'Content-Type': 'application/json' },
  });

  const success = check(res, {
    'status < 500': (r) => r.status < 500,  // 서버 에러가 아니면 OK
    'response time < 2000ms': (r) => r.timings.duration < 2000,
  });

  if (!success && res.status >= 500) {
    console.error(`[VU ${__VU}] Server error: ${res.status}`);
  }

  // 랜덤 대기 (1-4초) - 실제 사용자 패턴 시뮬레이션
  sleep(Math.random() * 3 + 1);
}

export function setup() {
  console.log('=== Stress Test 시작 ===');
  console.log(`Target URL: ${BASE_URL}`);
  console.log(`Test Scenario: Progressive load increase (50 → 400 users)`);
  console.log(`Goal: Find system breaking point`);
  console.log('Stages:');
  console.log('  - 2min: 50 users');
  console.log('  - 3min: 100 users');
  console.log('  - 3min: 200 users');
  console.log('  - 3min: 300 users');
  console.log('  - 3min: 400 users');
  return { startTime: new Date().toISOString() };
}

export function teardown(data) {
  console.log('=== Stress Test 종료 ===');
  console.log(`시작 시간: ${data.startTime}`);
  console.log(`종료 시간: ${new Date().toISOString()}`);
  console.log('결과를 분석하여 시스템 임계점을 확인하세요.');
}

export function handleSummary(data) {
  return {
    'results/baseline/stress-test-report.html': htmlReport(data, {
      title: 'Stress Test - Progressive Load 50→400 (Phase 1 베이스라인)',
      theme: 'default'
    }),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}
