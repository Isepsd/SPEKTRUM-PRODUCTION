import { useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

export function useAdmin() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const SUPER_ADMINS = ['fredyjuniawan71@gmail.com', 'daniqwert4@gmail.com'];
    let active = true;
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!active) return;
      setUser(user);
      if (user) {
        const normalizedEmail = user.email?.toLowerCase().trim() || '';
        const isSuperAdmin = SUPER_ADMINS.includes(normalizedEmail);
        if (isSuperAdmin) {
          console.log("Super Admin recognized:", normalizedEmail);
          if (active) setIsAdmin(true);
        } else {
          try {
            const adminDoc = await getDoc(doc(db, 'admins', user.uid));
            if (active) setIsAdmin(adminDoc.exists());
          } catch (e) {
            console.error("Admin check failed", e);
            if (active) setIsAdmin(false);
          }
        }
      } else {
        if (active) setIsAdmin(false);
      }
      if (active) setLoading(false);
    });
    return () => {
      active = false;
      unsub();
    };
  }, []);

  return { user, isAdmin, loading };
}
