import { Injectable } from '@nestjs/common';
import { Response } from 'express';

@Injectable()
export class SseService {
	private subscribers = new Map<string, Response[]>();

	/**
	 * SSE 채널에 구독자를 추가합니다.
	 * - 해당 채널의 구독자 배열에 Response 객체를 추가합니다.
	 * - SSE 헤더를 설정합니다.
	 * - 연결 종료 시 자동으로 구독자를 제거합니다.
	 *
	 * @param userName - 구독할 유저명
	 * @param res - Response 객체
	 */
	addSubscriber(userName: string, res: Response): void {
		// 채널의 구독자 배열 가져오기
		const userNameSubscribers = this.subscribers.get(userName) || [];

		userNameSubscribers.push(res);
		this.subscribers.set(userName, userNameSubscribers);

		// SSE 연결 시, 꼭 필요한 헤더들
		res.setHeader('Content-Type', 'text/event-stream');
		res.setHeader('Cache-Control', 'no-cache');
		res.setHeader('Connection', 'keep-alive');

		// 초기 연결 확인 메시지 전송
		res.write(`data: ${JSON.stringify({ type: 'connected', message: 'SSE connection established' })}\n\n`);

		console.log(`✅ SSE 구독자 추가됨: ${userName} (총 ${userNameSubscribers.length}명)`);

		res.on('close', () => {
			this.removeSubscriber(userName, res);
		});
	}

	/**
	 * SSE 채널에서 구독자를 제거합니다.
	 * - 해당 Response 객체만 필터링하여 제거합니다.
	 * - 구독자가 없으면 채널 자체를 삭제합니다.
	 *
	 * @param userName - 구독 해제할 유저명
	 * @param res - 제거할 Express Response 객체
	 */
	removeSubscriber(userName: string, res: Response): void {
		const userNameSubscribers = this.subscribers.get(userName);
		if (!userNameSubscribers) return;

		const filtered = userNameSubscribers.filter((subscriber) => subscriber !== res);

		if (filtered.length === 0) {
			this.subscribers.delete(userName);
		} else {
			this.subscribers.set(userName, filtered);
		}
	}

	/**
	 * 특정 채널의 모든 구독자에게 메시지를 브로드캐스트합니다.
	 * - SSE 포맷("data: {JSON}\n\n")으로 메시지를 전송합니다.
	 * - 전송 실패 시 해당 구독자를 자동으로 제거합니다.
	 *
	 * @param userName - 메시지를 전송할 유저명
	 * @param data - 전송할 데이터 (JSON으로 직렬화됨)
	 */
	broadcast(userName: string, data: any): void {
		const userNameSubscribers = this.subscribers.get(userName);
		if (!userNameSubscribers || userNameSubscribers.length === 0) return;

		const message = `data: ${JSON.stringify(data)}\n\n`;

		userNameSubscribers.forEach((res) => {
			try {
				res.write(message);
			} catch (error) {
				console.error('SSE message 보내기에 실패했습니다.', error);

				// 전송 실패 시 구독자 제거
				this.removeSubscriber(userName, res);
			}
		});
	}
}
