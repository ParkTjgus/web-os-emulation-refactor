import { ApiFn, ServerError, UseFetchResult } from '@/types/fetch';
import { useCallback, useState } from 'react';

export const useFetch = <T = unknown, P = unknown>() => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<ServerError | null>(null);

  const execute = useCallback(async (apiFn: ApiFn<T, P>, params?: P): Promise<UseFetchResult<T>> => {
    setLoading(true);
    setError(null);

    try {
      const result = params !== undefined ? await apiFn(params) : await apiFn();

      if (!(result instanceof Response)) {
        return { data: result as T, error: null };
      }

      const res = result as Response;
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const error: ServerError = {
          statusCode: data?.statusCode ?? res.status,
          message: data?.message ?? 'Unknown error',
          error: data?.error ?? 'Error',
        };
        setError(error);

        return { data: null, error };
      }

      return { data: data as T, error: null };
    } catch (err) {
      const error: ServerError = {
        statusCode: 0,
        message: err instanceof Error ? err.message : 'Network error',
        error: 'NetworkError',
      };
      setError(error);

      return { data: null, error };
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, error, execute };
};
