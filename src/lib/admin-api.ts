/**
 * STWAPY ADMIN UNIFIED API CLIENT
 * Supports Central Super-Admin (Port 4000) & State-Specific Data Planes (Port 4001+)
 * Operated by Stwapy Technologies Pvt LTD
 */

const CENTRAL_API_URL = process.env.NEXT_PUBLIC_CENTRAL_API_URL || 'http://localhost:4000/api/v1';
const ODISHA_API_URL = process.env.NEXT_PUBLIC_ODISHA_API_URL || 'http://localhost:4001/api/v1';

export interface AdminUser {
  id: string;
  email: string;
  phone?: string;
  fullName: string;
  avatarUrl?: string;
  role: 'STUDENT' | 'STATE_ADMIN' | 'SUPER_ADMIN';
  status: 'ACTIVE' | 'SUSPENDED';
  primaryState: string;
  createdAt: string;
}

export interface StateServiceInfo {
  id?: string;
  stateCode: string;
  stateName: string;
  isActive: boolean;
  status: 'ONLINE' | 'DEGRADED' | 'OFFLINE' | 'COMING_SOON';
  serviceUrl?: string;
  latencyMs?: number;
  activeUsers?: number;
  totalListings?: number;
  supportedFeatures?: string[];
}

export interface HealthMonitorData {
  centralService: {
    status: 'ONLINE' | 'OFFLINE';
    uptimeSeconds: number;
    timestamp: string;
  };
  stateServices: {
    stateCode: string;
    stateName: string;
    endpoint: string;
    status: 'ONLINE' | 'DEGRADED' | 'OFFLINE' | 'UNCONFIGURED';
    latencyMs: number;
    statusCode?: number;
    lastChecked: string;
    error?: string;
  }[];
}

export interface ModerationListing {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerEmail: string;
  sellerPhone?: string;
  sellerVerificationStatus: 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'REJECTED';
  title: string;
  description: string;
  price: number;
  isNegotiable: boolean;
  condition: 'NEW' | 'LIKE_NEW' | 'GOOD' | 'FAIR' | 'FOR_PARTS';
  categoryId: string;
  categoryName: string;
  stateCode: string;
  district: string;
  city: string;
  institutionId?: string;
  institutionName?: string;
  meetingArea: string;
  status: 'ACTIVE' | 'PENDING_MODERATION' | 'RESERVED' | 'SOLD' | 'PAUSED' | 'REJECTED';
  images: { id: string; url: string; isPrimary: boolean; order: number }[];
  viewCount: number;
  moderationNotes?: string;
  createdAt: string;
}

export interface VerificationRequest {
  id: string;
  studentId: string;
  globalUserId: string;
  studentName: string;
  studentEmail: string;
  studentPhone?: string;
  institutionName: string;
  enrollmentNumber: string;
  idCardUrl: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  createdAt: string;
}

export interface SafetyReport {
  id: string;
  reporterId: string;
  reporterName: string;
  targetType: 'LISTING' | 'USER' | 'MESSAGE';
  targetId: string;
  reason: string;
  details?: string;
  status: 'PENDING' | 'INVESTIGATING' | 'RESOLVED' | 'DISMISSED';
  actionTaken?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  userId?: string;
  userEmail?: string;
  action: string;
  resource: string;
  details?: any;
  ipAddress?: string;
  timestamp: string;
}

export interface SheetsAnalytics {
  configured: boolean;
  transactionCount: number;
  revenue: number;
  buyCount: number;
  sellCount: number;
  topBuyingAreas: { name: string; orders: number; amount: number }[];
  topCollegeBuyers: { name: string; orders: number; amount: number }[];
  lastSyncedAt: string;
}

const TOKEN_KEY = 'stwapy_admin_token';
const USER_KEY = 'stwapy_admin_user';

export const getStoredToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
};

export const getStoredAdminUser = (): AdminUser | null => {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const setStoredAuth = (token: string, user: AdminUser) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const clearStoredAuth = () => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

async function adminFetch(endpoint: string, options: RequestInit = {}): Promise<any> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = endpoint.startsWith('http') ? endpoint : `${CENTRAL_API_URL}${endpoint}`;

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data?.message || data?.error?.details || `HTTP error ${res.status}`);
  }

  return data;
}

export const adminApi = {
  // Authentication
  async login(email: string, pass: string): Promise<{ user: AdminUser; tokens: { accessToken: string } }> {
    const res = await adminFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password: pass }),
    });
    setStoredAuth(res.data.tokens.accessToken, res.data.user);
    return res.data;
  },

  async getMe(): Promise<{ user: AdminUser }> {
    const res = await adminFetch('/auth/me');
    return res.data;
  },

  logout() {
    clearStoredAuth();
  },

  // Central Super-Admin Endpoints
  async getCentralAnalytics() {
    const res = await adminFetch('/admin/analytics');
    return res.data;
  },

  async getSheetsAnalytics(): Promise<SheetsAnalytics> {
    const res = await adminFetch('/admin/analytics/sheets');
    return res.data;
  },

  async setupSheetsAnalytics() {
    return adminFetch('/admin/analytics/sheets/setup', { method: 'POST' });
  },

  async getCentralHealth(): Promise<HealthMonitorData> {
    const res = await adminFetch('/admin/health');
    return res.data;
  },

  async getCentralUsers(search?: string, role?: string, status?: string): Promise<AdminUser[]> {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (role) params.append('role', role);
    if (status) params.append('status', status);

    const query = params.toString() ? `?${params.toString()}` : '';
    const res = await adminFetch(`/admin/users${query}`);
    return res.data;
  },

  async updateUserRole(userId: string, role: string, stateCode?: string) {
    return adminFetch(`/admin/users/${userId}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role, stateCode }),
    });
  },

  async updateUserStatus(userId: string, status: string) {
    return adminFetch(`/admin/users/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  async getCentralAuditLogs(): Promise<AuditLog[]> {
    const res = await adminFetch('/admin/audit-logs');
    return res.data;
  },

  async getStates(): Promise<StateServiceInfo[]> {
    const res = await adminFetch('/states');
    return res.data;
  },

  async registerOrUpdateState(stateData: {
    stateCode: string;
    stateName: string;
    serviceUrl: string;
    isActive: boolean;
    supportedFeatures?: string[];
  }) {
    return adminFetch('/admin/states', {
      method: 'POST',
      body: JSON.stringify(stateData),
    });
  },

  // State-Level Admin Endpoints (Routed through Central Reverse Proxy or directly to State Data Plane)
  async getStateAnalytics(stateCode: string = 'odisha') {
    const endpoint = stateCode.toLowerCase() === 'od' || stateCode.toLowerCase() === 'odisha'
      ? '/odisha/admin/analytics'
      : `/states/${stateCode.toUpperCase()}/admin/analytics`;
    const res = await adminFetch(endpoint);
    return res.data;
  },

  async getStatePendingListings(stateCode: string = 'odisha'): Promise<ModerationListing[]> {
    const endpoint = stateCode.toLowerCase() === 'od' || stateCode.toLowerCase() === 'odisha'
      ? '/odisha/admin/listings/pending'
      : `/states/${stateCode.toUpperCase()}/admin/listings/pending`;
    const res = await adminFetch(endpoint);
    return res.data;
  },

  async getAllStateListings(stateCode: string = 'odisha', filters: any = {}): Promise<ModerationListing[]> {
    const endpoint = stateCode.toLowerCase() === 'od' || stateCode.toLowerCase() === 'odisha'
      ? '/odisha/listings'
      : `/states/${stateCode.toUpperCase()}/listings`;
    const res = await adminFetch(endpoint);
    return res.data;
  },

  async moderateListing(id: string, status: 'ACTIVE' | 'REJECTED', notes?: string, stateCode: string = 'odisha') {
    const endpoint = stateCode.toLowerCase() === 'od' || stateCode.toLowerCase() === 'odisha'
      ? `/odisha/admin/listings/${id}/moderate`
      : `/states/${stateCode.toUpperCase()}/admin/listings/${id}/moderate`;
    return adminFetch(endpoint, {
      method: 'PATCH',
      body: JSON.stringify({ status, moderationNotes: notes }),
    });
  },

  async getStatePendingVerifications(stateCode: string = 'odisha'): Promise<VerificationRequest[]> {
    const endpoint = stateCode.toLowerCase() === 'od' || stateCode.toLowerCase() === 'odisha'
      ? '/odisha/admin/verifications'
      : `/states/${stateCode.toUpperCase()}/admin/verifications`;
    const res = await adminFetch(endpoint);
    return res.data;
  },

  async reviewVerification(id: string, status: 'VERIFIED' | 'REJECTED', notes?: string, stateCode: string = 'odisha') {
    const endpoint = stateCode.toLowerCase() === 'od' || stateCode.toLowerCase() === 'odisha'
      ? `/odisha/admin/verifications/${id}/review`
      : `/states/${stateCode.toUpperCase()}/admin/verifications/${id}/review`;
    return adminFetch(endpoint, {
      method: 'PATCH',
      body: JSON.stringify({ status, reviewNotes: notes }),
    });
  },

  async getStateReports(stateCode: string = 'odisha', status?: string): Promise<SafetyReport[]> {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    const endpoint = stateCode.toLowerCase() === 'od' || stateCode.toLowerCase() === 'odisha'
      ? `/odisha/admin/reports${query}`
      : `/states/${stateCode.toUpperCase()}/admin/reports${query}`;
    const res = await adminFetch(endpoint);
    return res.data;
  },

  async resolveReport(id: string, actionTaken: string, stateCode: string = 'odisha') {
    const endpoint = stateCode.toLowerCase() === 'od' || stateCode.toLowerCase() === 'odisha'
      ? `/odisha/admin/reports/${id}/resolve`
      : `/states/${stateCode.toUpperCase()}/admin/reports/${id}/resolve`;
    return adminFetch(endpoint, {
      method: 'PATCH',
      body: JSON.stringify({ actionTaken }),
    });
  },

  async getDistricts(stateCode: string = 'odisha') {
    const endpoint = stateCode.toLowerCase() === 'od' || stateCode.toLowerCase() === 'odisha'
      ? '/odisha/locations/districts'
      : `/states/${stateCode.toUpperCase()}/locations/districts`;
    const res = await adminFetch(endpoint);
    return res.data;
  },

  async getInstitutions(stateCode: string = 'odisha', district?: string) {
    const query = district ? `?district=${encodeURIComponent(district)}` : '';
    const endpoint = stateCode.toLowerCase() === 'od' || stateCode.toLowerCase() === 'odisha'
      ? `/odisha/locations/institutions${query}`
      : `/states/${stateCode.toUpperCase()}/locations/institutions${query}`;
    const res = await adminFetch(endpoint);
    return res.data;
  },

  async getReceivedOrders(stateCode: string = 'odisha') {
    const endpoint = stateCode.toLowerCase() === 'od' || stateCode.toLowerCase() === 'odisha'
      ? '/odisha/orders/received-orders'
      : `/states/${stateCode.toUpperCase()}/orders/received-orders`;
    const res = await adminFetch(endpoint).catch(() => ({ data: [] }));
    return res.data || [];
  },

  async getPendingColleges() {
    const res = await adminFetch('/admin/colleges/pending').catch(() => ({ data: [] }));
    return res.data || [];
  },

  async approveCollege(id: string) {
    return adminFetch(`/admin/colleges/${id}/approve`, {
      method: 'POST',
    });
  },

  async rejectCollege(id: string, reason: string) {
    return adminFetch(`/admin/colleges/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  },
};
