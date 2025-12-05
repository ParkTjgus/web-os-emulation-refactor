#!/bin/bash

# 베이스라인 성능 테스트 실행 스크립트

set -e  # 에러 발생 시 즉시 종료

RESULTS_DIR="./results/baseline"
BASE_URL="${BASE_URL:-http://localhost:3000}"

echo "========================================="
echo "  백엔드 서버 베이스라인 성능 테스트"
echo "========================================="
echo ""
echo "Target URL: $BASE_URL"
echo "Results Directory: $RESULTS_DIR"
echo ""

# 결과 디렉토리 생성
mkdir -p "$RESULTS_DIR"

# 서버 연결 확인
echo "1. 서버 연결 확인 중..."
if ! curl -s -o /dev/null -w "%{http_code}" "$BASE_URL" | grep -q "200\|404"; then
    echo "❌ 서버에 연결할 수 없습니다. 서버가 실행 중인지 확인하세요."
    echo "   서버 시작 명령: cd ../server && pnpm start:dev"
    exit 1
fi
echo "✅ 서버 연결 성공"
echo ""

# k6 설치 확인
echo "2. k6 설치 확인 중..."
if ! command -v k6 &> /dev/null; then
    echo "❌ k6가 설치되어 있지 않습니다."
    echo "   Mac: brew install k6"
    echo "   Ubuntu: https://k6.io/docs/getting-started/installation/"
    exit 1
fi
echo "✅ k6 버전: $(k6 version | head -n 1)"
echo ""

# Node.js 의존성 확인
echo "3. Node.js 의존성 확인 중..."
if [ ! -d "node_modules" ]; then
    echo "⚠️  node_modules가 없습니다. npm install 실행 중..."
    npm install
fi
echo "✅ Node.js 의존성 확인 완료"
echo ""

# 테스트 시작
echo "========================================="
echo "  테스트 시작"
echo "========================================="
echo ""

# Test 1: 기본 부하 테스트
echo "📊 Test 1: 기본 부하 테스트 (Window CRUD) - 약 19분 소요"
echo "   - 50명 동시 사용자, 10분 유지"
echo "   - 목표: P95 < 200ms"
echo ""
k6 run --out json="$RESULTS_DIR/load-test-basic.json" \
  --summary-export="$RESULTS_DIR/load-test-basic-summary.json" \
  -e BASE_URL="$BASE_URL" \
  scenarios/load-test-basic.js

echo ""
echo "✅ Test 1 완료"
echo ""

# Test 2: Syscall API 테스트
echo "📊 Test 2: Syscall API 테스트 (파일시스템) - 약 9분 소요"
echo "   - 20명 동시 사용자, 5분 유지"
echo "   - 목표: P95 < 300ms"
echo ""
k6 run --out json="$RESULTS_DIR/load-test-syscall.json" \
  --summary-export="$RESULTS_DIR/load-test-syscall-summary.json" \
  -e BASE_URL="$BASE_URL" \
  scenarios/load-test-syscall.js

echo ""
echo "✅ Test 2 완료"
echo ""

# Test 3: 스트레스 테스트
echo "📊 Test 3: 스트레스 테스트 (임계점 탐색) - 약 16분 소요"
echo "   - 50 → 400명으로 점진적 증가"
echo "   - 목표: 최소 200명 지원"
echo ""
k6 run --out json="$RESULTS_DIR/stress-test.json" \
  --summary-export="$RESULTS_DIR/stress-test-summary.json" \
  -e BASE_URL="$BASE_URL" \
  scenarios/stress-test.js

echo ""
echo "✅ Test 3 완료"
echo ""

# Test 4: 스파이크 테스트
echo "📊 Test 4: 스파이크 테스트 (급격한 부하 변화) - 약 3.5분 소요"
echo "   - 10 → 200 → 10명 급변"
echo "   - 목표: 복원력 확인"
echo ""
k6 run --out json="$RESULTS_DIR/spike-test.json" \
  --summary-export="$RESULTS_DIR/spike-test-summary.json" \
  -e BASE_URL="$BASE_URL" \
  scenarios/spike-test.js

echo ""
echo "✅ Test 4 완료"
echo ""

# Test 5: SSE 연결 테스트
echo "📊 Test 5: SSE 연결 테스트 (실시간 통신) - 약 1분 소요"
echo "   - 50개 동시 SSE 연결"
echo "   - 목표: 연결 시간 < 500ms, 전파 시간 < 300ms"
echo ""
NUM_CONNECTIONS=50 TEST_DURATION_MS=60000 BASE_URL="$BASE_URL" \
  node scenarios/sse-connection-test.js | tee "$RESULTS_DIR/sse-connection-test.log"

echo ""
echo "✅ Test 5 완료"
echo ""

# 완료 메시지
echo "========================================="
echo "  모든 테스트 완료!"
echo "========================================="
echo ""
echo "결과 파일 위치: $RESULTS_DIR"
echo ""
echo "다음 단계:"
echo "  1. 결과 분석: docs/performance-baseline.md 파일에 결과 기록"
echo "  2. 병목 지점 식별"
echo "  3. 리팩토링 계획 수립"
echo ""
echo "요약 보기:"
echo "  cat $RESULTS_DIR/load-test-basic-summary.json | jq '.metrics'"
echo ""
