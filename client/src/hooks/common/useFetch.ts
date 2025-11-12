import { ApiFn } from '@/types/fetch';
import { useState } from 'react';

export const useFetch = <T = unknown, P = unknown>() => {
	const [loading, setLoading] = useState<boolean>(false);
	const [error, setError] = useState<Error | null>(null);

	const execute = async (apiFn: ApiFn<T, P>, params?: P) => {
		setLoading(true);
		setError(null);

		try {
			const result = params !== undefined ? await apiFn(params) : await apiFn();
			return result;
		} catch (err) {
			setError(err as Error);
		} finally {
			setLoading(false);
		}
	};

	return { loading, error, execute };
};
