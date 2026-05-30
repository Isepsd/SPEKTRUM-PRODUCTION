import { useState, useEffect, useRef } from 'react';
import { localApi } from '../lib/api';

export function useSettings<T>(docId: string, initialData: T) {
  const [data, setData] = useState<T>(initialData);
  const [loading, setLoading] = useState(true);
  const lastJsonRef = useRef<string>('');

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      try {
        const allData = await localApi.getData();
        if (cancelled) return;
        const settings = allData.settings as any;
        if (settings && settings[docId]) {
          const next = settings[docId];
          const nextJson = JSON.stringify(next);
          // Skip setState if the server payload is identical — avoids
          // re-render cascades and clobbering admin form state.
          if (nextJson !== lastJsonRef.current) {
            lastJsonRef.current = nextJson;
            setData(next);
          }
        }
      } catch (error) {
        console.error(`Error fetching settings/${docId}:`, error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchData();
    // Poll every 5 seconds for "pseudo-realtime" updates.
    const interval = setInterval(fetchData, 5000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [docId]);

  return { data, loading };
}

export function useCollection<T>(collectionName: string, _sortBy: string = 'order') {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const lastJsonRef = useRef<string>('');

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      try {
        const allData = await localApi.getData();
        if (cancelled) return;
        const collection = (allData as any)[collectionName];
        if (collection) {
          const sorted = [...collection].sort((a: any, b: any) => (a.order || 0) - (b.order || 0));
          const nextJson = JSON.stringify(sorted);
          if (nextJson !== lastJsonRef.current) {
            lastJsonRef.current = nextJson;
            setData(sorted);
          }
        }
      } catch (error) {
        console.error(`Error fetching collection ${collectionName}:`, error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [collectionName]);

  return { data, loading };
}
