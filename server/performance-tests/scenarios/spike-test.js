import http from 'k6/http';
import { check, sleep } from 'k6';
import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.1/index.js';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

// 스파이크 테스트 설정 - 급격한 부하 변화
export const options = {
  stages: [
    { duration: '1m', target: 10 },    // 평상시: 10명
    { duration: '10s', target: 200 },  // 스파이크: 10초 만에 200명으로 급증
    { duration: '1m', target: 200 },   // 유지: 200명 유지
    { duration: '10s', target: 10 },   // 급감: 10초 만에 10명으로 급감
    { duration: '1m', target: 10 },    // 복귀: 평상시로 복귀
  ],
  thresholds: {
    'http_req_duration': ['p(95)<500'],  // 95%는 500ms 이하
    'http_req_failed': ['rate<0.1'],      // 스파이크 시 10% 에러 허용
  },
};

export default function () {
  const username = `user_${__VU}`;

  // 간단한 윈도우 목록 조회 (가벼운 작업)
  const res = http.get(`${BASE_URL}/windows?username=${username}`);

  check(res, {
    'status is 200 or 404': (r) => r.status === 200 || r.status === 404,
    'response time < 1000ms': (r) => r.timings.duration < 1000,
  });

  sleep(1);
}

export function setup() {
  console.log('=== Spike Test 시작 ===');
  console.log(`Target URL: ${BASE_URL}`);
  console.log(`Test Scenario: Sudden load spike (10 → 200 → 10 users)`);
  console.log(`Goal: System resilience to sudden traffic changes`);
  console.log('Stages:');
  console.log('  - 1min: 10 users (normal)');
  console.log('  - 10sec: SPIKE to 200 users');
  console.log('  - 1min: 200 users (sustained)');
  console.log('  - 10sec: DROP to 10 users');
  console.log('  - 1min: 10 users (recovery)');
  return { startTime: new Date().toISOString() };
}

export function teardown(data) {
  console.log('=== Spike Test 종료 ===');
  console.log(`시작 시간: ${data.startTime}`);
  console.log(`종료 시간: ${new Date().toISOString()}`);
  console.log('급격한 부하 변화에 대한 시스템 복원력을 확인하세요.');
}

export function handleSummary(data) {
  return {
    'results/baseline/spike-test-report.html': htmlReport(data, {
      title: 'Spike Test Report - Phase 1 베이스라인',
      theme: 'default'
    }),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}
