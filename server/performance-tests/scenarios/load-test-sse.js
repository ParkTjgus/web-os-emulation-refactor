import sse from 'k6/x/sse';
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter, Trend } from 'k6/metrics';
import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.1/index.js';

// 커스텀 메트릭
const sseConnections = new Counter('sse_connections');
const sseMessages = new Counter('sse_messages_received');
const sseErrors = new Counter('sse_errors');
const sseConnectionTime = new Trend('sse_connection_time');
const ssePropagationTime = new Trend('sse_message_propagation_time');

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

// SSE 로드 테스트 설정 - 실시간 연결 테스트
export const options = {
  stages: [
    { duration: '1m', target: 10 },   // 워밍업: 10명으로 증가
    { duration: '2m', target: 30 },   // 램프업: 30명으로 증가
    { duration: '3m', target: 30 },   // 유지: 30명 유지
    { duration: '1m', target: 0 },    // 램프다운: 0명으로 감소
  ],
  thresholds: {
    'sse_connection_time': ['p(95)<500'],      // 95% 연결 시간 500ms 이하
    'sse_message_propagation_time': ['p(95)<300'],  // 95% 전파 시간 300ms 이하
    'sse_errors': ['count<10'],                // 총 에러 10개 미만
  },
};

export default function () {
  const username = `user_${__VU}`;
  const url = `${BASE_URL}/system/gui/stream?userName=${username}`;

  let sessionId = null;
  let messagesReceived = 0;
  let connectionStartTime = Date.now();

  const params = {
    method: 'GET',
    tags: { name: 'SSE_Connection' },
  };

  const response = sse.open(url, params, function (client) {

    // 연결 성공 핸들러
    client.on('open', function () {
      const connectionTime = Date.now() - connectionStartTime;
      sseConnectionTime.add(connectionTime);
      sseConnections.add(1);
      console.log(`[VU ${__VU}] SSE 연결 완료 (${connectionTime}ms)`);
    });

    // 메시지 수신 핸들러
    client.on('event', function (event) {
      try {
        const data = JSON.parse(event.data);

        // 초기 연결 메시지에서 sessionId 추출
        if (data.type === 'connected' && data.sessionId) {
          sessionId = data.sessionId;
          console.log(`[VU ${__VU}] SessionId: ${sessionId}`);
        } else {
          messagesReceived++;
          sseMessages.add(1);

          // 메시지 전파 시간 측정
          if (data.timestamp) {
            const propagationTime = Date.now() - data.timestamp;
            ssePropagationTime.add(propagationTime);

            if (messagesReceived % 5 === 0) {
              console.log(
                `[VU ${__VU}] 메시지 ${messagesReceived}개 수신 (전파: ${propagationTime}ms)`
              );
            }
          }
        }
      } catch (error) {
        console.error(`[VU ${__VU}] 파싱 에러: ${error.message}`);
        sseErrors.add(1);
      }
    });

    // 에러 핸들러
    client.on('error', function (e) {
      console.error(`[VU ${__VU}] SSE 에러: ${e.error()}`);
      sseErrors.add(1);
    });
  });

  // SSE 연결 결과 체크
  const connectionCheck = check(response, {
    'SSE connection established': (r) => r && r.status === 200,
  });

  if (!connectionCheck) {
    console.error(`[VU ${__VU}] SSE 연결 실패: ${response ? response.status : 'no response'}`);
    sseErrors.add(1);
    sleep(5);
    return;
  }

  // 연결 유지 시간 (5-10초 랜덤)
  const holdTime = 5 + Math.random() * 5;
  sleep(holdTime);

  // 일부 VU는 GUI 이벤트를 전송하여 브로드캐스트 테스트
  if (__VU % 3 === 0 && sessionId) {
    const eventPayload = {
      userName: username,
      eventType: 'MOUSE_MOVE',
      windowId: `win_${__VU}`,
      sessionId: sessionId,
      data: {
        x: Math.floor(Math.random() * 1920),
        y: Math.floor(Math.random() * 1080),
      },
      timestamp: Date.now(),
    };

    const eventRes = http.post(
      `${BASE_URL}/system/gui/event`,
      JSON.stringify(eventPayload),
      {
        headers: { 'Content-Type': 'application/json' },
        tags: { name: 'SSE_SendEvent' },
      }
    );

    check(eventRes, {
      'event sent successfully': (r) => r.status === 200 || r.status === 201,
    });
  }

  sleep(2);
}

export function setup() {
  console.log('=== Load Test - SSE Connections 시작 ===');
  console.log(`Target URL: ${BASE_URL}`);
  console.log(`Test Scenario: SSE connection stability and message propagation`);
  console.log(`Goal: P95 connection < 500ms, P95 propagation < 300ms`);
  return { startTime: new Date().toISOString() };
}

export function teardown(data) {
  console.log('=== Load Test - SSE Connections 종료 ===');
  console.log(`시작 시간: ${data.startTime}`);
  console.log(`종료 시간: ${new Date().toISOString()}`);
}

export function handleSummary(data) {
  return {
    'results/baseline/load-test-sse-report.html': htmlReport(data, {
      title: 'Load Test SSE - Real-time Connections (Phase 1 베이스라인)',
      theme: 'default'
    }),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}
