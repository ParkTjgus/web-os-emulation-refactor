import { ApiFn, ExecuteFn, ServerError } from '@/types/fetch';

export interface CreatePollingOptions<T, P = unknown> {
	execute: ExecuteFn;
	apiFn: ApiFn<T, P>;
	params?: P;
	interval?: number;
	condition?: (data: T) => boolean;
	onUpdate?: (data: T) => void;
	onError?: (error: Error) => void;
	stopOnError?: boolean;
}

export interface PollingControl {
	start: () => void;
	stop: () => void;
}

/**
 * 폴링 유틸 함수: API를 주기적으로 호출하는 함수를 생성
 *
 * @example
 * ```ts
 * const polling = createPolling({
 *   execute,
 *   apiFn: fetchSystemStatus,
 *   interval: 1000,
 *   condition: (data) => !data.isBooted,
 *   onUpdate: (data) => console.log('Status updated:', data),
 *   onError: (error) => console.error('Polling error:', error),
 * });
 *
 * polling.start(); // 폴링 시작
 * polling.stop();  // 폴링 중지
 * ```
 */
export const createPolling = <T = unknown, P = unknown>(options: CreatePollingOptions<T, P>): PollingControl => {
	const { execute, apiFn, params, interval = 1000, condition, onUpdate, onError, stopOnError = true } = options;

	let intervalId: NodeJS.Timeout | null = null;
	let isPolling = false;

	const stop = () => {
		isPolling = false;
		if (intervalId) {
			clearInterval(intervalId);
			intervalId = null;
		}
	};

	const executePolling = async () => {
		if (!isPolling) return; /* 중지된 상태면 실행하지 않음 */

		try {
			const { data: resultData, error: fetchError } = await callApi();

			if (fetchError) {
				handleError(fetchError);
				return;
			}

			if (resultData) {
				handleSuccess(resultData);
				checkCondition(resultData);
			}
		} catch (err) {
			handleException(err);
		}
	};

	const callApi = async () => {
		const result = await execute(apiFn as ApiFn<unknown, unknown>, params);
		return result as { data: T | null; error: ServerError | null };
	};

	const handleError = (fetchError: ServerError) => {
		const error = new Error(fetchError.message);
		onError?.(error);

		if (stopOnError) {
			stop();
		}
	};

	const handleSuccess = (resultData: T) => {
		onUpdate?.(resultData);
	};

	const checkCondition = (resultData: T) => {
		if (condition && !condition(resultData)) {
			stop();
		}
	};

	const handleException = (err: unknown) => {
		const error = err instanceof Error ? err : new Error(String(err));
		onError?.(error);

		if (stopOnError) {
			stop();
		}
	};

	const start = async () => {
		if (isPolling) return; /* 이미 실행 중이면 중복 실행 방지 */

		isPolling = true;
		await executePolling();

		intervalId = setInterval(() => {
			executePolling();
		}, interval);
	};

	return { start, stop };
};
