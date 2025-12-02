import { ApiFn, ExecuteFn } from '@/types/fetch';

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

export interface PollingHelpers {
  createPolling?: <T, P = unknown>(
    apiFn: ApiFn<T, P>,
    condition: (data: T) => boolean,
    onUpdate?: (data: T) => void,
    onError?: (error: Error) => void,
  ) => { start: () => void; stop: () => void };
}
