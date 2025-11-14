
'use client';
import {
  User,
  onAuthStateChanged,
  getAuth,
} from 'firebase/auth';
import {
  useState,
  useEffect,
} from 'react';
import { useFirebaseApp } from '@/firebase/provider';

const useUser = () => {
  const firebaseApp = useFirebaseApp();
  const auth = getAuth(firebaseApp);
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [isUserLoading, setIsUserLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setIsUserLoading(false);
    });

    return () => unsubscribe();
  }, [auth]);

  return { user, isUserLoading };
};

export default useUser;
