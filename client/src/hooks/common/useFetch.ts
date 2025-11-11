import { ApiFn } from '@/types/fetch';
import { useState } from 'react';

export const useFetch = <T = unknown, P = unknown>() => {
	const [data, setData] = useState<T | null>(null);
	const [loading, setLoading] = useState<boolean>(false);
	const [error, setError] = useState<Error | null>(null);

	const execute = async (apiFn: ApiFn<T, P>, params?: P) => {
		setLoading(true);
		setError(null);

		try {
			const result = await apiFn(params);
			setData(result);
		} catch (err) {
			setError(err as Error);
		} finally {
			setLoading(false);
		}
	};

	return { data, loading, error, execute };
};
