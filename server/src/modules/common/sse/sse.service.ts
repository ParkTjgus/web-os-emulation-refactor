import { Injectable } from '@nestjs/common';
import { Response } from 'express';

@Injectable()
export class SseService {
	private subscribers = new Map<string, Response[]>();

	addSubscriber(channel: string, res: Response): void {
		// 1. 해당 채널의 구독자 배열 가져오기 (없으면 빈 배열)
		const channelSubscribers = this.subscribers.get(channel) || [];

		// 2. 현재 res 추가
		channelSubscribers.push(res);
		this.subscribers.set(channel, channelSubscribers);

		// 3. SSE 헤더 설정
		res.setHeader('Content-Type', 'text/event-stream');
		res.setHeader('Cache-Control', 'no-cache');
		res.setHeader('Connection', 'keep-alive');

		// 4. 연결 종료 시 자동 제거
		res.on('close', () => {
			this.removeSubscriber(channel, res);
		});
	}

	removeSubscriber(channel: string, res: Response): void {
		const channelSubscribers = this.subscribers.get(channel);
		if (!channelSubscribers) return;

		// 해당 res만 필터링해서 제거
		const filtered = channelSubscribers.filter((subscriber) => subscriber !== res);

		if (filtered.length === 0) {
			// 구독자 없으면 채널 자체 삭제
			this.subscribers.delete(channel);
		} else {
			this.subscribers.set(channel, filtered);
		}
	}

	broadcast(channel: string, data: any): void {
		const channelSubscribers = this.subscribers.get(channel);
		if (!channelSubscribers || channelSubscribers.length === 0) return;

		// SSE 포맷: "data: {JSON}\n\n"
		const message = `data: ${JSON.stringify(data)}\n\n`;

		channelSubscribers.forEach((res) => {
			try {
				res.write(message);
			} catch (error) {
				console.error('SSE message 보내기에 실패했습니다.', error);

				// 전송 실패 시 해당 구독자 제거
				this.removeSubscriber(channel, res);
			}
		});
	}
}
