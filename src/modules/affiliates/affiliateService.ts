import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  serverTimestamp,
  getCountFromServer
} from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Affiliate, AffiliateLead, AffiliateStats } from './types';

const AFFILIATES_COLLECTION = 'affiliates';
const LEADS_COLLECTION = 'leads';
const CLICKS_COLLECTION = 'affiliateClicks';

/**
 * Format Firestore timestamp or Date to readable string
 */
export function formatAffiliateDate(timestamp: any): string {
  if (!timestamp) return '—';
  try {
    const d = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  } catch {
    return '—';
  }
}

/**
 * Normalizes code string to slug format (e.g. "João Silva" -> "joao-silva")
 */
export function slugifyAffiliateCode(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove accents
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-_]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Get affiliate by ID
 */
export async function getAffiliateById(id: string): Promise<Affiliate | null> {
  try {
    const snap = await getDoc(doc(db, AFFILIATES_COLLECTION, id));
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data() } as Affiliate;
  } catch (err) {
    console.error('[AffiliateService] getAffiliateById error:', err);
    return null;
  }
}

/**
 * Get affiliate by Auth userId or email
 */
export async function getAffiliateByAuth(userId: string, email?: string | null): Promise<Affiliate | null> {
  try {
    // 1. Search by userId
    if (userId) {
      const qUser = query(collection(db, AFFILIATES_COLLECTION), where('userId', '==', userId));
      const snapUser = await getDocs(qUser);
      if (!snapUser.empty) {
        return { id: snapUser.docs[0].id, ...snapUser.docs[0].data() } as Affiliate;
      }
    }

    // 2. Search by normalized email if not found
    if (email) {
      const cleanEmail = email.trim().toLowerCase();
      const qEmail = query(collection(db, AFFILIATES_COLLECTION), where('email', '==', cleanEmail));
      const snapEmail = await getDocs(qEmail);
      if (!snapEmail.empty) {
        const foundDoc = snapEmail.docs[0];
        // If userId was missing or different, link it now
        if (userId && foundDoc.data().userId !== userId) {
          await updateDoc(doc(db, AFFILIATES_COLLECTION, foundDoc.id), { userId });
        }
        return { id: foundDoc.id, ...foundDoc.data(), userId } as Affiliate;
      }
    }
  } catch (err) {
    console.error('[AffiliateService] getAffiliateByAuth error:', err);
  }
  return null;
}

/**
 * Checks if a referral code is already taken by another affiliate
 */
export async function isAffiliateCodeTaken(code: string, currentAffiliateId?: string): Promise<boolean> {
  const normalized = slugifyAffiliateCode(code);
  const q = query(collection(db, AFFILIATES_COLLECTION), where('code', '==', normalized));
  const snap = await getDocs(q);
  if (snap.empty) return false;
  if (!currentAffiliateId) return true;
  return snap.docs.some(d => d.id !== currentAffiliateId);
}

/**
 * Admin: List all affiliates
 */
export async function getAllAffiliates(): Promise<Affiliate[]> {
  try {
    const q = query(collection(db, AFFILIATES_COLLECTION), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Affiliate));
  } catch (err) {
    console.warn('[AffiliateService] Fallback reading all affiliates without sort index:', err);
    const snap = await getDocs(collection(db, AFFILIATES_COLLECTION));
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Affiliate));
  }
}

/**
 * Admin: Create or update an affiliate
 */
export async function saveAffiliate(data: {
  id?: string;
  name: string;
  email: string;
  code: string;
  status: 'active' | 'inactive';
  phone?: string;
  notes?: string;
  userId?: string;
}): Promise<string> {
  const code = slugifyAffiliateCode(data.code);
  if (!code) throw new Error('O código de afiliado é obrigatório.');

  const isTaken = await isAffiliateCodeTaken(code, data.id);
  if (isTaken) {
    throw new Error(`O código "${code}" já está em uso por outro afiliado. Escolha outro código.`);
  }

  const cleanEmail = data.email.trim().toLowerCase();
  const affiliateId = data.id || `aff_${code}_${Date.now().toString(36)}`;

  const payload: any = {
    name: data.name.trim(),
    email: cleanEmail,
    code,
    status: data.status,
    phone: data.phone?.trim() || '',
    notes: data.notes?.trim() || '',
    updatedAt: new Date().toISOString()
  };

  if (data.userId) {
    payload.userId = data.userId;
  }

  if (!data.id) {
    payload.createdAt = new Date().toISOString();
    payload.totalLeads = 0;
    payload.totalClicks = 0;
  }

  await setDoc(doc(db, AFFILIATES_COLLECTION, affiliateId), payload, { merge: true });
  return affiliateId;
}

/**
 * Admin: Toggle status
 */
export async function setAffiliateStatus(id: string, status: 'active' | 'inactive'): Promise<void> {
  await updateDoc(doc(db, AFFILIATES_COLLECTION, id), { 
    status, 
    updatedAt: new Date().toISOString() 
  });
}

/**
 * Admin: Delete affiliate
 */
export async function deleteAffiliate(id: string): Promise<void> {
  await deleteDoc(doc(db, AFFILIATES_COLLECTION, id));
}

/**
 * Affiliate Area: Get list of leads attributed to this affiliate
 * PRIVACY RESTRICTION: Returns ONLY Name and Date!
 * Email, WhatsApp and other sensitive personal info are stripped!
 */
export async function getAffiliateLeads(affiliateId: string): Promise<AffiliateLead[]> {
  try {
    const q = query(
      collection(db, LEADS_COLLECTION),
      where('affiliateId', '==', affiliateId),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => {
      const data = d.data();
      return {
        id: d.id,
        name: data.name || 'Lead Anônimo',
        createdAt: formatAffiliateDate(data.createdAt || data.affiliateAttributionDate)
      };
    });
  } catch (err) {
    // If index is pending or fallback needed:
    console.warn('[AffiliateService] Leads query with orderBy failed, running fallback filter:', err);
    const qFallback = query(collection(db, LEADS_COLLECTION), where('affiliateId', '==', affiliateId));
    const snap = await getDocs(qFallback);
    return snap.docs.map(d => {
      const data = d.data();
      return {
        id: d.id,
        name: data.name || 'Lead Anônimo',
        createdAt: formatAffiliateDate(data.createdAt || data.affiliateAttributionDate)
      };
    });
  }
}

/**
 * Affiliate Area: Get dashboard metrics
 */
export async function getAffiliateStats(affiliateId: string): Promise<AffiliateStats> {
  let totalLeads = 0;
  let totalClicks = 0;
  let lastLeadDate: string | null = null;

  try {
    // Leads count & last date
    const leadsQ = query(
      collection(db, LEADS_COLLECTION),
      where('affiliateId', '==', affiliateId),
      orderBy('createdAt', 'desc'),
      limit(1)
    );
    const leadsSnap = await getDocs(leadsQ);
    if (!leadsSnap.empty) {
      lastLeadDate = formatAffiliateDate(leadsSnap.docs[0].data().createdAt);
    }

    // Leads count
    const totalLeadsQ = query(collection(db, LEADS_COLLECTION), where('affiliateId', '==', affiliateId));
    const countLeadsSnap = await getCountFromServer(totalLeadsQ);
    totalLeads = countLeadsSnap.data().count;

    // Clicks count
    const clicksQ = query(collection(db, CLICKS_COLLECTION), where('affiliateId', '==', affiliateId));
    const countClicksSnap = await getCountFromServer(clicksQ);
    totalClicks = countClicksSnap.data().count;
  } catch (err) {
    console.warn('[AffiliateService] Aggregation error, fallbacking:', err);
  }

  const conversion = totalClicks > 0 
    ? ((totalLeads / totalClicks) * 100).toFixed(1) + '%' 
    : totalLeads > 0 ? '100%' : '0%';

  return {
    totalLeads,
    totalClicks,
    lastLeadDate,
    conversionRate: conversion
  };
}
