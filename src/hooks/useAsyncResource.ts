/**
 * Shared loading/error state for one-shot or dependency-driven async fetches.
 * Pass `deps` like useEffect — when they change, `loader` runs again.
 */
import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '../types/coingecko';

export function useAsyncResource<T>(
  loader: () => Promise<T>,
  deps: React.DependencyList,
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errorKind, setErrorKind] = useState<ApiError['kind'] | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setErrorKind(null);
    try {
      const result = await loader();
      setData(result);
    } catch (e) {
      if (e instanceof ApiError) {
        setError(e.message);
        setErrorKind(e.kind);
      } else {
        setError('Unexpected error. Please try again.');
        setErrorKind('unknown');
      }
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [loader]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, loading, error, errorKind, reload: load };
}