// src/types/guiEvent.ts (새 파일 또는 기존 타입 파일)
// TODO: 임시방편 타입이라 수정 가능
/**
 * GUI 이벤트 데이터의 공통 구조
 * - 이벤트 타입에 따라 필요한 필드만 포함됩니다.
 */
export interface GuiEventData {
	x?: number;
	y?: number;
	key?: string;
	deltaX?: number;
	deltaY?: number;
	width?: number;
	height?: number;
	// ... 필요한 다른 모든 이벤트 관련 데이터 필드 추가
}
