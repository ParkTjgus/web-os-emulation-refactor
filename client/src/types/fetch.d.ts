export interface ApiFn<T, P = unknown> {
  (params?: P): Promise<T | Response> | T | Response; // P타입의 params를 입력하여 나오는 응답값 형식이 Promise<T>
}

export interface ExecuteFn {
  <T, P>(apiFn: ApiFn<T, P>, params?: P): Promise<T | undefined>;
} // <T, P> execute 함수의 제너릭 타입

export interface ServerError {
  statusCode: number;
  message: string;
  error: string;
}

export interface UseFetchResult<T> {
  data: T | null;
  error: ServerError | null;
}
