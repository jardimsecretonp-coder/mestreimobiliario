import { doc, getDocs, collection, query, where, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { StoredAffiliateRef } from './types';

// Default application base URL - adapts dynamically to current domain
export const DEFAULT_APP_DOMAIN = typeof window !== 'undefined' 
  ? window.location.origin 
  : 'https://www.mestrealtopadrao.com.br';

export const AFFILIATE_COOKIE_KEY = 'ma_aff_ref';
export const AFFILIATE_STORAGE_KEY = 'mestre_abelheiro_affiliate_ref';
export const ATTRIBUTION_DAYS = 60; // 60 days persistence

/**
 * Builds a personalized affiliate referral link
 */
export function buildAffiliateLink(code: string, baseUrl?: string): string {
  const base = baseUrl || DEFAULT_APP_DOMAIN;
  return `${base.replace(/\/+$/, '')}/?ref=${encodeURIComponent(code.trim().toLowerCase())}`;
}

/**
 * Saves affiliate reference to both localStorage and cookie
 */
function persistAffiliateRef(data: StoredAffiliateRef): void {
  try {
    localStorage.setItem(AFFILIATE_STORAGE_KEY, JSON.stringify(data));
    
    // Also save in cookie as fallback across subdomains / sessions
    const maxAge = ATTRIBUTION_DAYS * 24 * 60 * 60;
    document.cookie = `${AFFILIATE_COOKIE_KEY}=${encodeURIComponent(JSON.stringify(data))}; path=/; max-age=${maxAge}; SameSite=Lax`;
  } catch (err) {
    console.warn('[AffiliateTracker] Could not persist reference:', err);
  }
}

/**
 * Retrieves the currently active affiliate attribution, or null if expired or missing
 */
export function getActiveAffiliateRef(): StoredAffiliateRef | null {
  try {
    // 1. Try localStorage
    const local = localStorage.getItem(AFFILIATE_STORAGE_KEY);
    if (local) {
      const parsed: StoredAffiliateRef = JSON.parse(local);
      if (parsed.expiresAt && Date.now() < parsed.expiresAt) {
        return parsed;
      }
      localStorage.removeItem(AFFILIATE_STORAGE_KEY);
    }

    // 2. Try Cookie fallback
    const match = document.cookie.match(new RegExp('(^|; )' + AFFILIATE_COOKIE_KEY + '=([^;]+)'));
    if (match && match[2]) {
      const parsed: StoredAffiliateRef = JSON.parse(decodeURIComponent(match[2]));
      if (parsed.expiresAt && Date.now() < parsed.expiresAt) {
        // Refresh localStorage
        localStorage.setItem(AFFILIATE_STORAGE_KEY, JSON.stringify(parsed));
        return parsed;
      }
    }
  } catch (err) {
    console.warn('[AffiliateTracker] Error reading affiliate ref:', err);
  }
  return null;
}

/**
 * Detects '?ref=' in current URL, validates the affiliate in Firestore,
 * and saves attribution if valid and active.
 */
export async function processAffiliateReferral(): Promise<StoredAffiliateRef | null> {
  if (typeof window === 'undefined') return null;

  const urlParams = new URLSearchParams(window.location.search);
  const refCode = (urlParams.get('ref') || urlParams.get('afiliado') || urlParams.get('af'))?.trim().toLowerCase();

  if (!refCode) {
    return getActiveAffiliateRef();
  }

  try {
    // Lookup affiliate with this code in Firestore
    const q = query(
      collection(db, 'affiliates'),
      where('code', '==', refCode),
      where('status', '==', 'active')
    );
    
    const snapshot = await getDocs(q);
    if (snapshot.empty) {
      console.warn(`[AffiliateTracker] Referral code "${refCode}" not found or inactive.`);
      return getActiveAffiliateRef();
    }

    const docData = snapshot.docs[0].data();
    const affiliateId = snapshot.docs[0].id;
    const now = Date.now();
    const expiresAt = now + (ATTRIBUTION_DAYS * 24 * 60 * 60 * 1000);

    const storedRef: StoredAffiliateRef = {
      affiliateId,
      code: refCode,
      name: docData.name || 'Afiliado',
      timestamp: now,
      expiresAt
    };

    persistAffiliateRef(storedRef);

    // Prevent duplicate click log in the same browser session (sessionStorage guard)
    const sessionClickKey = `aff_click_${affiliateId}_${new Date().toISOString().slice(0, 10)}`;
    if (!sessionStorage.getItem(sessionClickKey)) {
      sessionStorage.setItem(sessionClickKey, '1');
      
      // Asynchronously log the click
      addDoc(collection(db, 'affiliateClicks'), {
        affiliateId,
        affiliateCode: refCode,
        page: window.location.pathname,
        referrer: document.referrer || '',
        createdAt: serverTimestamp()
      }).catch((e) => console.warn('[AffiliateTracker] Click log silent error:', e));
    }

    return storedRef;
  } catch (err) {
    console.error('[AffiliateTracker] Error resolving referral code:', err);
    return getActiveAffiliateRef();
  }
}
