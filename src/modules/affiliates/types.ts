export interface Affiliate {
  id: string;
  code: string; // unique referral code, e.g. "joao-silva"
  name: string;
  email: string;
  status: 'active' | 'inactive';
  userId?: string; // Firebase Auth UID if associated with a user
  phone?: string;
  notes?: string;
  createdAt: string; // ISO string
  updatedAt?: string;
  totalLeads?: number;
  totalClicks?: number;
  lastLeadAt?: string;
}

export interface AffiliateLead {
  id: string;
  name: string;
  createdAt: string; // formatted date or ISO string
}

export interface AffiliateClickLog {
  id?: string;
  affiliateId: string;
  affiliateCode: string;
  page: string;
  referrer: string;
  userAgent?: string;
  createdAt: string;
}

export interface AffiliateStats {
  totalLeads: number;
  totalClicks: number;
  lastLeadDate: string | null;
  conversionRate: string;
}

export interface StoredAffiliateRef {
  affiliateId: string;
  code: string;
  name: string;
  timestamp: number;
  expiresAt: number;
}
