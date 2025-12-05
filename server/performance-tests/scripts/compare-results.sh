#!/bin/bash

# 성능 테스트 결과 비교 스크립트

set -e

# 인자 확인
if [ "$#" -ne 2 ]; then
    echo "사용법: $0 <baseline_dir> <comparison_dir>"
    echo "예시: $0 baseline after-db-optimization"
    exit 1
fi

BASELINE_DIR="./results/$1"
COMPARISON_DIR="./results/$2"

echo "========================================="
echo "  성능 테스트 결과 비교"
echo "========================================="
echo ""
echo "베이스라인: $BASELINE_DIR"
echo "비교 대상: $COMPARISON_DIR"
echo ""

# 디렉토리 존재 확인
if [ ! -d "$BASELINE_DIR" ]; then
    echo "❌ 베이스라인 디렉토리가 존재하지 않습니다: $BASELINE_DIR"
    exit 1
fi

if [ ! -d "$COMPARISON_DIR" ]; then
    echo "❌ 비교 대상 디렉토리가 존재하지 않습니다: $COMPARISON_DIR"
    exit 1
fi

# jq 설치 확인
if ! command -v jq &> /dev/null; then
    echo "❌ jq가 설치되어 있지 않습니다."
    echo "   Mac: brew install jq"
    echo "   Ubuntu: sudo apt-get install jq"
    exit 1
fi

# 결과 비교 함수
compare_metric() {
    local test_name=$1
    local baseline_file=$2
    local comparison_file=$3
    local metric_path=$4
    local metric_name=$5
    local unit=$6

    if [ ! -f "$baseline_file" ] || [ ! -f "$comparison_file" ]; then
        echo "  ⚠️  $test_name: 파일이 존재하지 않습니다."
        return
    fi

    local baseline_value=$(jq -r "$metric_path" "$baseline_file" 2>/dev/null || echo "0")
    local comparison_value=$(jq -r "$metric_path" "$comparison_file" 2>/dev/null || echo "0")

    # null 체크
    if [ "$baseline_value" == "null" ] || [ "$comparison_value" == "null" ]; then
        echo "  ⚠️  $metric_name: 데이터 없음"
        return
    fi

    # 개선율 계산 (bc 사용)
    local improvement=$(echo "scale=2; (($baseline_value - $comparison_value) / $baseline_value) * 100" | bc 2>/dev/null || echo "0")

    echo "  $metric_name:"
    echo "    Before: ${baseline_value}${unit}"
    echo "    After:  ${comparison_value}${unit}"
    echo "    Improvement: ${improvement}%"
    echo ""
}

# Test 1: 기본 부하 테스트 비교
echo "========================================="
echo "  Test 1: 기본 부하 테스트 (Window CRUD)"
echo "========================================="
echo ""

BASELINE_FILE="$BASELINE_DIR/load-test-basic-summary.json"
COMPARISON_FILE="$COMPARISON_DIR/load-test-basic-summary.json"

compare_metric "기본 부하 테스트" "$BASELINE_FILE" "$COMPARISON_FILE" \
    ".metrics.http_req_duration.values.\"p(95)\"" "P95 응답 시간" "ms"

compare_metric "기본 부하 테스트" "$BASELINE_FILE" "$COMPARISON_FILE" \
    ".metrics.http_req_duration.values.\"p(99)\"" "P99 응답 시간" "ms"

compare_metric "기본 부하 테스트" "$BASELINE_FILE" "$COMPARISON_FILE" \
    ".metrics.http_req_duration.values.avg" "평균 응답 시간" "ms"

# Test 2: Syscall API 테스트 비교
echo "========================================="
echo "  Test 2: Syscall API 테스트"
echo "========================================="
echo ""

BASELINE_FILE="$BASELINE_DIR/load-test-syscall-summary.json"
COMPARISON_FILE="$COMPARISON_DIR/load-test-syscall-summary.json"

compare_metric "Syscall API 테스트" "$BASELINE_FILE" "$COMPARISON_FILE" \
    ".metrics.http_req_duration.values.\"p(95)\"" "P95 응답 시간" "ms"

# Test 3: 스트레스 테스트 비교
echo "========================================="
echo "  Test 3: 스트레스 테스트"
echo "========================================="
echo ""

BASELINE_FILE="$BASELINE_DIR/stress-test-summary.json"
COMPARISON_FILE="$COMPARISON_DIR/stress-test-summary.json"

compare_metric "스트레스 테스트" "$BASELINE_FILE" "$COMPARISON_FILE" \
    ".metrics.http_req_duration.values.\"p(95)\"" "P95 응답 시간" "ms"

compare_metric "스트레스 테스트" "$BASELINE_FILE" "$COMPARISON_FILE" \
    ".metrics.http_req_failed.values.rate" "실패율" ""

# SSE 테스트 비교
echo "========================================="
echo "  Test 4: SSE 연결 테스트"
echo "========================================="
echo ""

BASELINE_LOG="$BASELINE_DIR/sse-connection-test.log"
COMPARISON_LOG="$COMPARISON_DIR/sse-connection-test.log"

if [ -f "$BASELINE_LOG" ] && [ -f "$COMPARISON_LOG" ]; then
    baseline_conn_time=$(grep "평균 연결 시간:" "$BASELINE_LOG" | awk '{print $3}' | sed 's/ms//' || echo "0")
    comparison_conn_time=$(grep "평균 연결 시간:" "$COMPARISON_LOG" | awk '{print $3}' | sed 's/ms//' || echo "0")

    baseline_prop_time=$(grep "평균 메시지 전파 시간:" "$BASELINE_LOG" | awk '{print $4}' | sed 's/ms//' || echo "0")
    comparison_prop_time=$(grep "평균 메시지 전파 시간:" "$COMPARISON_LOG" | awk '{print $4}' | sed 's/ms//' || echo "0")

    conn_improvement=$(echo "scale=2; (($baseline_conn_time - $comparison_conn_time) / $baseline_conn_time) * 100" | bc 2>/dev/null || echo "0")
    prop_improvement=$(echo "scale=2; (($baseline_prop_time - $comparison_prop_time) / $baseline_prop_time) * 100" | bc 2>/dev/null || echo "0")

    echo "  평균 연결 시간:"
    echo "    Before: ${baseline_conn_time}ms"
    echo "    After:  ${comparison_conn_time}ms"
    echo "    Improvement: ${conn_improvement}%"
    echo ""

    echo "  평균 메시지 전파 시간:"
    echo "    Before: ${baseline_prop_time}ms"
    echo "    After:  ${comparison_prop_time}ms"
    echo "    Improvement: ${prop_improvement}%"
    echo ""
else
    echo "  ⚠️  SSE 테스트 로그 파일을 찾을 수 없습니다."
fi

# 종합 평가
echo "========================================="
echo "  종합 평가"
echo "========================================="
echo ""
echo "✅ 비교 완료!"
echo ""
echo "결과를 docs/refactoring-results.md에 문서화하세요."
echo ""
