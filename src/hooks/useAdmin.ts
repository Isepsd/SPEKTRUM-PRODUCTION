import { useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

export function useAdmin() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        try {
          const adminDoc = await getDoc(doc(db, 'admins', user.uid));
          const normalizedEmail = user.email?.toLowerCase().trim() || '';
          const isAdminEmail = normalizedEmail === 'fredyjuniawan71@gmail.com';
          
          if (isAdminEmail) {
            console.log("Super Admin recognized:", normalizedEmail);
            setIsAdmin(true);
          } else {
            setIsAdmin(adminDoc.exists());
          }
        } catch (e) {
          console.error("Admin check failed", e);
          const normalizedEmail = user.email?.toLowerCase().trim() || '';
          setIsAdmin(normalizedEmail === 'fredyjuniawan71@gmail.com');
        }
      } else {
        setIsAdmin(false);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  return { user, isAdmin, loading };
}
