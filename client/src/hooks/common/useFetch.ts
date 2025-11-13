import { ApiFn, ServerError } from '@/types/fetch';
import { useState } from 'react';

export const useFetch = <T = unknown, P = unknown>() => {
	const [loading, setLoading] = useState<boolean>(false);
	const [error, setError] = useState<ServerError | null>(null);

	const execute = async (apiFn: ApiFn<T, P>, params?: P) => {
		setLoading(true);
		setError(null);

		try {
			const result = params !== undefined ? await apiFn(params) : await apiFn();
			if (!(result instanceof Response)) {
				return result as T;
			}

			const res = result as Response;
			const data = await res.json().catch(() => ({}));

			if (!res.ok) {
				setError({
					statusCode: data?.statusCode ?? res.status,
					message: data?.message ?? 'Unknown error',
					error: data?.error ?? 'Error',
				});
				return null;
			}

			return data;
		} catch (err) {
			setError({
				statusCode: 0,
				message: err instanceof Error ? err.message : 'Network error',
				error: 'NetworkError',
			});

			return null;
		} finally {
			setLoading(false);
		}
	};

	return { loading, error, execute };
};
