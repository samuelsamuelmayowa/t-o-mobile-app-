import { useCallback, useEffect, useRef, useState } from 'react';
import { request } from './api';
export function useRemote<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const generation = useRef(0);
  const refresh = useCallback(async () => {
    const id = ++generation.current;
    if (!path) { setData(null); setLoading(false); return; }
    setLoading(true); setError('');
    try { const value = await request<T>(path); if (id === generation.current) setData(value); }
    catch (e) { if (id === generation.current) setError(e instanceof Error ? e.message : 'Something went wrong.'); }
    finally { if (id === generation.current) setLoading(false); }
  }, [path]);
  useEffect(() => { setData(null); void refresh(); return () => { generation.current++; }; }, [refresh]);
  return { data, error, loading, refresh };
}
