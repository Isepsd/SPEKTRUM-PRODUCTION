import { useState, useEffect } from 'react';
import { collection, doc, onSnapshot, query } from 'firebase/firestore';
import { db } from '../lib/firebase';

export function useSettings<T>(docId: string, initialData: T) {
  const [data, setData] = useState<T>(initialData);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'settings', docId),
      (snap) => {
        if (snap.exists()) {
          setData(snap.data() as T);
        } else {
          // Document was removed (or never existed) — fall back to defaults
          // instead of serving stale data.
          setData(initialData);
        }
        setLoading(false);
      },
      (error) => {
        console.error(`Error subscribing settings/${docId}:`, error);
        setLoading(false);
      },
    );
    return unsub;
  }, [docId]);

  return { data, loading };
}

export function useCollection<T>(collectionName: string, _sortBy: string = 'order') {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(
      query(collection(db, collectionName)),
      (snap) => {
        const items = snap.docs.map((d) => ({ id: d.id, ...d.data() })) as T[];
        items.sort((a: any, b: any) => (a.order || 0) - (b.order || 0));
        setData(items);
        setLoading(false);
      },
      (error) => {
        console.error(`Error subscribing collection ${collectionName}:`, error);
        setLoading(false);
      },
    );
    return unsub;
  }, [collectionName]);

  return { data, loading };
}
