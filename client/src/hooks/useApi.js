import { useCallback, useEffect, useRef, useState } from "react";

/**
 * useApi - custom hook that wraps the useEffect + useState pattern for API calls.
 *
 *   const { data, loading, error, refetch, setData } = useApi(() => emergencyApi.mine(status), [status]);
 *
 * - `deps` is the dependency array: when a value in it changes (e.g. the filter tab),
 *   the effect runs again and fetches fresh data.
 * - Stale responses are ignored if the deps changed before the request finished.
 */
export default function useApi(fetcher, deps = [], { initialData = null, skip = false } = {}) {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(!skip);
  const [error, setError] = useState(null);
  const callId = useRef(0);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const run = useCallback(async () => {
    const id = ++callId.current;
    setLoading(true);
    setError(null);
    try {
      const result = await fetcherRef.current();
      if (id === callId.current) setData(result);
    } catch (err) {
      if (id === callId.current) setError(err.message || "Something went wrong");
    } finally {
      if (id === callId.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!skip) run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, skip]);

  return { data, loading, error, refetch: run, setData };
}
