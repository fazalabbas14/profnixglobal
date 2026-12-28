import { useEffect, useState, useCallback, useRef } from 'react';

/**
 * Connects to the Express backend market feed via REST + real-time Server-Sent Events.
 * Never fabricates prices; propagates exact backend statuses and timestamps.
 */
export function useMarkets() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [connection, setConnection] = useState('connecting'); // 'sse' | 'polling' | 'connecting' | 'offline'
  const [refreshing, setRefreshing] = useState(false);
  const eventSourceRef = useRef(null);
  const pollTimerRef = useRef(null);

  const fetchSnapshot = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setRefreshing(true);
    try {
      const res = await fetch('/api/markets', { headers: { Accept: 'application/json' } });
      if (!res.ok) {
        throw new Error(`Market API returned HTTP ${res.status}`);
      }
      const json = await res.json();
      setData(json);
      setError(null);
    } catch (err) {
      setError(err.message || 'Unable to reach market data API.');
      setConnection('offline');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchSnapshot({ silent: true });

    const startPolling = () => {
      if (pollTimerRef.current) return;
      setConnection('polling');
      pollTimerRef.current = setInterval(() => {
        if (!cancelled) fetchSnapshot({ silent: true });
      }, 20_000);
    };

    const stopPolling = () => {
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current);
        pollTimerRef.current = null;
      }
    };

    if (typeof window !== 'undefined' && 'EventSource' in window) {
      const es = new EventSource('/api/markets/stream');
      eventSourceRef.current = es;

      es.addEventListener('open', () => {
        if (!cancelled) {
          stopPolling();
          setConnection('sse');
          setError(null);
        }
      });

      es.addEventListener('snapshot', (evt) => {
        if (cancelled) return;
        try {
          const payload = JSON.parse(evt.data);
          setData(payload);
          setLoading(false);
          setError(null);
          setConnection('sse');
        } catch {
          // ignore malformed event payload
        }
      });

      es.addEventListener('error', () => {
        if (cancelled) return;
        // Fallback gracefully to REST polling while EventSource retries
        startPolling();
      });
    } else {
      startPolling();
    }

    return () => {
      cancelled = true;
      stopPolling();
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
    };
  }, [fetchSnapshot]);

  return {
    snapshot: data,
    instruments: data?.instruments || [],
    categories: data?.categories || [],
    providers: data?.providers || {},
    updatedAt: data?.updatedAt || null,
    summary: data?.summary || null,
    loading,
    refreshing,
    error,
    connection,
    refresh: () => fetchSnapshot({ silent: false })
  };
}
