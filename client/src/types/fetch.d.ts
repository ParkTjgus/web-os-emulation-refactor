export interface ApiFn<T, P = unknown> {
	(params?: P): Promise<T>; // P타입의 params를 입력하여 나오는 응답값 형식이 T
}
