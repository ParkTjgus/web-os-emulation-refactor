#!/bin/bash

# 리팩토링 후 성능 테스트 실행 스크립트

set -e

# 첫 번째 인자로 결과 디렉토리 이름 받기
REFACTOR_PHASE="${1:-after-refactor}"
RESULTS_DIR="./results/$REFACTOR_PHASE"
BASE_URL="${BASE_URL:-http://localhost:3000}"

echo "========================================="
echo "  리팩토링 후 성능 테스트"
echo "========================================="
echo ""
echo "리팩토링 단계: $REFACTOR_PHASE"
echo "Target URL: $BASE_URL"
echo "Results Directory: $RESULTS_DIR"
echo ""

# 결과 디렉토리 생성
mkdir -p "$RESULTS_DIR"

# 서버 연결 확인
echo "1. 서버 연결 확인 중..."
if ! curl -s -o /dev/null -w "%{http_code}" "$BASE_URL" | grep -q "200\|404"; then
    echo "❌ 서버에 연결할 수 없습니다."
    exit 1
fi
echo "✅ 서버 연결 성공"
echo ""

# 테스트 시작
echo "========================================="
echo "  테스트 시작"
echo "========================================="
echo ""

# Test 1: 기본 부하 테스트
echo "📊 Test 1: 기본 부하 테스트 - 약 19분 소요"
k6 run --out json="$RESULTS_DIR/load-test-basic.json" \
  --summary-export="$RESULTS_DIR/load-test-basic-summary.json" \
  -e BASE_URL="$BASE_URL" \
  scenarios/load-test-basic.js

echo ""
echo "✅ Test 1 완료"
echo ""

# Test 2: Syscall API 테스트
echo "📊 Test 2: Syscall API 테스트 - 약 9분 소요"
k6 run --out json="$RESULTS_DIR/load-test-syscall.json" \
  --summary-export="$RESULTS_DIR/load-test-syscall-summary.json" \
  -e BASE_URL="$BASE_URL" \
  scenarios/load-test-syscall.js

echo ""
echo "✅ Test 2 완료"
echo ""

# Test 3: 스트레스 테스트
echo "📊 Test 3: 스트레스 테스트 - 약 16분 소요"
k6 run --out json="$RESULTS_DIR/stress-test.json" \
  --summary-export="$RESULTS_DIR/stress-test-summary.json" \
  -e BASE_URL="$BASE_URL" \
  scenarios/stress-test.js

echo ""
echo "✅ Test 3 완료"
echo ""

# Test 4: SSE 연결 테스트
echo "📊 Test 4: SSE 연결 테스트 - 약 1분 소요"
NUM_CONNECTIONS=50 TEST_DURATION_MS=60000 BASE_URL="$BASE_URL" \
  node scenarios/sse-connection-test.js | tee "$RESULTS_DIR/sse-connection-test.log"

echo ""
echo "✅ Test 4 완료"
echo ""

# 완료 메시지
echo "========================================="
echo "  모든 테스트 완료!"
echo "========================================="
echo ""
echo "결과 파일 위치: $RESULTS_DIR"
echo ""
echo "다음 단계:"
echo "  1. 베이스라인과 비교: ./scripts/compare-results.sh baseline $REFACTOR_PHASE"
echo "  2. 결과 문서 업데이트: docs/refactoring-results.md"
echo ""
