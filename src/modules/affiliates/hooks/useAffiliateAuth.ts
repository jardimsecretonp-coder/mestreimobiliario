import { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { auth, db } from '../../../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Affiliate } from '../types';
import { getAffiliateByAuth } from '../affiliateService';

export function useAffiliateAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [affiliate, setAffiliate] = useState<Affiliate | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (currentUser: any) => {
      setIsLoading(true);
      setError(null);
      setUser(currentUser);

      if (!currentUser) {
        setAffiliate(null);
        setIsAdmin(false);
        setIsLoading(false);
        return;
      }

      try {
        const email = (currentUser.email || '').toLowerCase().trim();
        const isMasterAdmin = email === 'jardimsecretonp@gmail.com';

        let adminStatus = isMasterAdmin;
        if (!adminStatus) {
          try {
            const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
            if (adminDoc.exists()) adminStatus = true;
          } catch (e) {
            // ignore
          }
        }
        setIsAdmin(adminStatus);

        // Find affiliate profile for this user
        const aff = await getAffiliateByAuth(currentUser.uid, currentUser.email);
        setAffiliate(aff);

        if (!aff && !adminStatus) {
          setError('Sua conta Google não está cadastrada como afiliado.');
        }
      } catch (err: any) {
        console.error('[useAffiliateAuth] Error:', err);
        setError('Erro ao validar permissões de afiliado.');
      } finally {
        setIsLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  return {
    user,
    affiliate,
    isAdmin,
    isLoading,
    error,
    isAuthenticated: !!user,
    isAffiliate: !!affiliate && affiliate.status === 'active'
  };
}
