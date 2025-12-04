import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';
import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.1/index.js';

// 커스텀 메트릭
const errorRate = new Rate('errors');

// 환경 변수에서 베이스 URL 가져오기 (기본값: localhost:3000)
const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

// 테스트 설정
export const options = {
  stages: [
    { duration: '2m', target: 10 },   // 워밍업: 10명으로 증가
    { duration: '5m', target: 50 },   // 램프업: 50명으로 증가
    { duration: '10m', target: 50 },  // 유지: 50명 유지
    { duration: '2m', target: 0 },    // 램프다운: 0명으로 감소
  ],
  thresholds: {
    'http_req_duration': ['p(95)<200', 'p(99)<500'],  // 95%는 200ms, 99%는 500ms 이하
    'http_req_failed': ['rate<0.01'],                  // 에러율 1% 미만
    'errors': ['rate<0.01'],                           // 커스텀 에러율 1% 미만
  },
};

// 각 VU(Virtual User)마다 실행되는 메인 함수
export default function () {
  const username = `user_${__VU}`;  // __VU는 k6의 Virtual User ID
  const sessionId = `session_${__VU}_${Date.now()}`;

  // 1. 시스템 상태 조회
  let res = http.post(`${BASE_URL}/system/status`, JSON.stringify({}), {
    headers: { 'Content-Type': 'application/json' },
    tags: { name: 'SystemStatus' },
  });

  const statusCheck = check(res, {
    'system status is 200 or 201': (r) => r.status === 200 || r.status === 201
  });

  if (!statusCheck) {
    console.error(`[${username}] System status failed: ${res.status}, ${res.body}`);
    errorRate.add(1);
  }

  sleep(1);

  // 2. 윈도우 목록 조회
  res = http.get(`${BASE_URL}/windows?username=${username}`, {
    tags: { name: 'GetWindows' },
  });

  const getCheck = check(res, {
    'get windows success': (r) => r.status === 200 || r.status === 404  // 사용자가 없을 수도 있음
  });

  if (!getCheck) {
    console.error(`[${username}] Get windows failed: ${res.status}`);
    errorRate.add(1);
  }

  sleep(2);

  // 3. 윈도우 생성
  const windowId = `win_${__VU}_${Date.now()}`;
  const createPayload = {
    username: username,
    sessionId: sessionId,
    windows: [{
      windowId: windowId,
      content: `Test Window ${__VU}`,
      type: 'terminal',
      position: { x: 100 + (__VU % 10) * 50, y: 100 + (__VU % 10) * 50 },
      size: { width: 800, height: 600 },
    }],
  };

  res = http.post(`${BASE_URL}/windows`, JSON.stringify(createPayload), {
    headers: { 'Content-Type': 'application/json' },
    tags: { name: 'CreateWindow' },
  });

  const createCheck = check(res, {
    'create window success': (r) => r.status === 201 || r.status === 200
  });

  if (!createCheck) {
    console.error(`[${username}] Create window failed: ${res.status}, ${res.body}`);
    errorRate.add(1);
    // 생성에 실패하면 나머지 단계 스킵
    sleep(5);
    return;
  }

  // 응답에서 실제 생성된 windowId 추출 시도
  let actualWindowId = windowId;
  try {
    const responseData = JSON.parse(res.body);
    if (responseData.data && responseData.data.window && responseData.data.window[0]) {
      actualWindowId = responseData.data.window[0].id;
    } else if (responseData.data && responseData.data.openedWindowId) {
      actualWindowId = responseData.data.openedWindowId;
    }
  } catch (e) {
    // JSON 파싱 실패 시 기본 windowId 사용
  }

  sleep(2);

  // 4. 윈도우 업데이트 (위치 변경)
  const updatePayload = {
    windowId: actualWindowId,
    username: username,
    sessionId: sessionId,
    position: { x: 200 + (__VU % 10) * 50, y: 200 + (__VU % 10) * 50 },
  };

  res = http.put(`${BASE_URL}/windows`, JSON.stringify(updatePayload), {
    headers: { 'Content-Type': 'application/json' },
    tags: { name: 'UpdateWindow' },
  });

  const updateCheck = check(res, {
    'update window success': (r) => r.status === 200
  });

  if (!updateCheck) {
    console.error(`[${username}] Update window failed: ${res.status}, ${res.body}`);
    errorRate.add(1);
  }

  sleep(1);

  // 5. 윈도우 삭제
  res = http.del(`${BASE_URL}/windows?windowId=${actualWindowId}&username=${username}`, {
    tags: { name: 'DeleteWindow' },
  });

  const deleteCheck = check(res, {
    'delete window success': (r) => r.status === 200
  });

  if (!deleteCheck) {
    console.error(`[${username}] Delete window failed: ${res.status}, ${res.body}`);
    errorRate.add(1);
  }

  sleep(3);
}

// 테스트 시작 시 실행 (선택사항)
export function setup() {
  console.log('=== Load Test - Basic 시작 ===');
  console.log(`Target URL: ${BASE_URL}`);
  console.log(`Test Scenario: Window CRUD cycle`);
  console.log(`Goal: P95 < 200ms, P99 < 500ms, Error Rate < 1%`);
  return { startTime: new Date().toISOString() };
}

// 테스트 종료 시 실행 (선택사항)
export function teardown(data) {
  console.log('=== Load Test - Basic 종료 ===');
  console.log(`시작 시간: ${data.startTime}`);
  console.log(`종료 시간: ${new Date().toISOString()}`);
}

export function handleSummary(data) {
  return {
    'results/baseline/load-test-basic-report.html': htmlReport(data, {
      title: 'Load Test Basic - Window CRUD (Phase 1 베이스라인)',
      theme: 'default'
    }),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}
