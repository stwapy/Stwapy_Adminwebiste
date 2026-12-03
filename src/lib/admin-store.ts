/**
 * STWAPY ENTERPRISE ADMIN STORE & AUTH SYSTEM
 * Self-contained, zero-dependency data store with full persistence.
 * Operates standalone without requiring external Java backends.
 * Operated by Stwapy Technologies Pvt LTD
 */

export type AdminRole = 
  | 'SUPER_ADMIN' 
  | 'VERIFIER' 
  | 'MODERATOR' 
  | 'COLLECTIONS_MANAGER' 
  | 'CAMPUS_ADMIN';

export type AdminPermission =
  | 'verify_students'
  | 'moderate_listings'
  | 'manage_collections'
  | 'manage_admins'
  | 'manage_users'
  | 'view_analytics';

export interface AdminAccount {
  id: string;
  username: string;
  password: string; // Plaintext for simple admin store demonstration
  fullName: string;
  email: string;
  phone?: string;
  role: AdminRole;
  roleLabel: string;
  permissions: AdminPermission[];
  stateOrCampus: string;
  primaryState?: string;
  status: 'ACTIVE' | 'SUSPENDED';
  createdAt: string;
  lastLogin?: string;
}

export interface StudentVerification {
  id: string;
  studentName: string;
  college: string;
  enrollmentNumber: string;
  course: string;
  yearOfStudy: string;
  email: string;
  phone: string;
  state: string;
  idCardImageUrl: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  isCustomCollege?: boolean;
  collegeAddress?: string;
  district?: string;
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  rejectionReason?: string;
}

export interface MarketplaceListing {
  id: string;
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  collectionId?: string;
  condition: 'BRAND_NEW' | 'LIKE_NEW' | 'GOOD' | 'FAIR';
  college: string;
  sellerName: string;
  sellerEnrollment: string;
  sellerVerified: boolean;
  imageUrl: string;
  status: 'PENDING' | 'APPROVED' | 'FLAGGED' | 'REJECTED';
  flagReason?: string;
  createdAt: string;
  views: number;
  featured?: boolean;
  aiRiskScore?: number;
  aiSafetyTag?: string;
  isProhibited?: boolean;
}

export interface CollectionItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  badge: string;
  colorTheme: 'purple' | 'orange' | 'emerald' | 'blue' | 'amber';
  icon: string;
  itemCount: number;
  isActive: boolean;
  isFeatured: boolean;
  bannerUrl: string;
  createdAt: string;
}

export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  college: string;
  state: string;
  isVerified: boolean;
  listingsCount: number;
  ordersCount: number;
  status: 'ACTIVE' | 'BANNED';
  joinedDate: string;
  trustScore?: number; // Reputation Score out of 100
  fraudRisk?: 'LOW' | 'MEDIUM' | 'HIGH';
  strikes?: number;
  isFrozen?: boolean;
  forceReKyc?: boolean;
}

export interface DisputeTicket {
  id: string;
  ticketNumber: string;
  listingId: string;
  listingTitle: string;
  listingPrice: number;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  sellerName: string;
  sellerEmail: string;
  sellerPhone: string;
  college: string;
  amount: number;
  issueType: 'CONDITION_MISMATCH' | 'NON_DELIVERY' | 'PAYMENT_DISPUTE' | 'SUSPECTED_FRAUD';
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED_REFUND' | 'RESOLVED_PAYOUT' | 'DISMISSED';
  buyerClaim: string;
  sellerClaim: string;
  evidencePhotoUrl?: string;
  chatSnippet?: string;
  createdAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
  resolutionNote?: string;
}

export interface SafetyAlert {
  id: string;
  listingId: string;
  listingTitle: string;
  sellerName: string;
  sellerEmail: string;
  college: string;
  price: number;
  riskLevel: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  triggerRule: 'PROHIBITED_KEYWORD' | 'PRICE_ANOMALY' | 'SUSPECTED_COUNTERFEIT' | 'DUPLICATE_SPAM';
  violationReason: string;
  detectedAt: string;
  status: 'FLAGGED' | 'QUARANTINED' | 'DISMISSED';
}

export interface CampusCampaign {
  id: string;
  title: string;
  tagline: string;
  targetCampus: string;
  badge: string;
  colorTheme: 'purple' | 'orange' | 'emerald' | 'blue';
  bannerUrl: string;
  ctaText: string;
  ctaLink: string;
  isActive: boolean;
  startDate: string;
  endDate: string;
  clicksCount: number;
}

export interface PromoCode {
  id: string;
  code: string;
  discountPercent: number;
  maxDiscount: number;
  campus: string;
  ambassadorName?: string;
  ambassadorPhone?: string;
  usesCount: number;
  maxUses: number;
  isActive: boolean;
  expiresAt: string;
}

export interface FeatureToggle {
  key: string;
  title: string;
  description: string;
  enabled: boolean;
  category: 'MARKETPLACE' | 'SECURITY' | 'PAYMENTS' | 'CAMPUS';
}

export interface AuditLog {
  id: string;
  adminUsername: string;
  action: string;
  target: string;
  details: string;
  timestamp: string;
}

// ========================================================
// PLATFORM FEE MANAGEMENT INTERFACES
// ========================================================
export interface PlatformFeeSlab {
  id: string;
  name: string;
  minPrice: number;
  maxPrice: number;
  fee: number;
  isActive: boolean;
  description: string;
  updatedAt: string;
}

export interface FeeTransaction {
  id: string;
  txnNumber: string;
  listingId: string;
  listingTitle: string;
  sellerName: string;
  sellerCollege: string;
  productPrice: number;
  feeCharged: number;
  paymentMethod: 'UPI' | 'CARD' | 'NETBANKING';
  status: 'PAID' | 'WAIVED' | 'REFUNDED';
  paidAt: string;
}

// ========================================================
// MEMBERSHIP MANAGEMENT INTERFACES
// ========================================================
export interface MembershipPlan {
  id: string;
  name: string;
  slug: string;
  price: number;
  billingPeriod: 'SEMESTER' | 'YEAR' | 'MONTH' | 'FREE';
  badgeText: string;
  badgeColor: string;
  benefits: string[];
  isPopular?: boolean;
  activeMembersCount: number;
  status: 'ACTIVE' | 'ARCHIVED';
  description: string;
}

export interface MembershipMember {
  id: string;
  userId: string;
  userName: string;
  email: string;
  phone: string;
  college: string;
  planId: string;
  planName: string;
  status: 'ACTIVE' | 'RENEWAL_DUE' | 'EXPIRED' | 'COMPLIMENTARY';
  startDate: string;
  expiryDate: string;
  feesSaved: number;
  adsPosted: number;
}

// ========================================================
// FINE MANAGEMENT INTERFACES
// ========================================================
export type FineRole = 'SELLER' | 'BUYER' | 'USER' | 'EMPLOYEE';

export interface FineRecord {
  id: string;
  fineNumber: string;
  targetRole: FineRole;
  targetName: string;
  targetEmail: string;
  targetPhone?: string;
  collegeOrBranch: string;
  violationType: string;
  fineAmount: number;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  reason: string;
  status: 'PENDING' | 'PAID' | 'WAIVED' | 'OVERDUE';
  issuedAt: string;
  dueDate: string;
  paidAt?: string;
  waivedReason?: string;
  actionTaken: string;
  issuedBy: string;
}

// STORAGE KEYS
const STORAGE_KEYS = {
  ADMINS: 'stwapy_admin_accounts_v2',
  VERIFICATIONS: 'stwapy_admin_verifications_v3',
  LISTINGS: 'stwapy_admin_listings_v3',
  COLLECTIONS: 'stwapy_admin_collections_v3',
  USERS: 'stwapy_admin_users_v3',
  AUDIT_LOGS: 'stwapy_admin_audit_v3',
  SESSION: 'stwapy_active_admin_session_v2',
  DISPUTES: 'stwapy_admin_disputes_v3',
  SAFETY_ALERTS: 'stwapy_admin_safety_v3',
  CAMPAIGNS: 'stwapy_admin_campaigns_v3',
  PROMOS: 'stwapy_admin_promos_v3',
  FEATURE_TOGGLES: 'stwapy_admin_toggles_v3',
  PLATFORM_FEE_SLABS: 'stwapy_admin_fee_slabs_v3',
  FEE_TRANSACTIONS: 'stwapy_admin_fee_txns_v3',
  MEMBERSHIP_PLANS: 'stwapy_admin_member_plans_v3',
  MEMBERSHIP_MEMBERS: 'stwapy_admin_member_users_v3',
  FINES: 'stwapy_admin_fines_v3',
};

// INITIAL SEED DATA
const SEED_ADMINS: AdminAccount[] = [
  {
    id: 'admin_super_1',
    username: 'Indrajit308',
    password: 'Sonu@8018',
    fullName: 'Indrajit Jena',
    email: 'indrajit@stwapy.com',
    phone: '+91 98765 43210',
    role: 'SUPER_ADMIN',
    roleLabel: 'Central Super Admin',
    permissions: [
      'verify_students',
      'moderate_listings',
      'manage_collections',
      'manage_admins',
      'manage_users',
      'view_analytics',
    ],
    stateOrCampus: 'Global Control Plane (All India)',
    primaryState: 'GLOBAL',
    status: 'ACTIVE',
    createdAt: '2026-01-15T10:00:00Z',
    lastLogin: '2026-10-24T18:40:00Z',
  },
  {
    id: 'admin_verifier_1',
    username: 'priya_verifier',
    password: 'Priya@2026',
    fullName: 'Priya Mahapatra',
    email: 'priya.verifier@stwapy.com',
    phone: '+91 94371 11223',
    role: 'VERIFIER',
    roleLabel: 'Student KYC Verification Lead',
    permissions: ['verify_students', 'view_analytics'],
    stateOrCampus: 'Odisha - KIIT, ITER & OUTR',
    primaryState: 'ODISHA',
    status: 'ACTIVE',
    createdAt: '2026-02-10T11:30:00Z',
    lastLogin: '2026-10-24T12:15:00Z',
  },
  {
    id: 'admin_mod_1',
    username: 'rohit_moderator',
    password: 'Rohit@2026',
    fullName: 'Rohit Pattnaik',
    email: 'rohit.mod@stwapy.com',
    phone: '+91 97782 55441',
    role: 'MODERATOR',
    roleLabel: 'Marketplace Content Moderator',
    permissions: ['moderate_listings', 'view_analytics'],
    stateOrCampus: 'Odisha - VSSUT & NIT Rourkela',
    primaryState: 'ODISHA',
    status: 'ACTIVE',
    createdAt: '2026-03-01T09:00:00Z',
    lastLogin: '2026-10-23T16:20:00Z',
  },
  {
    id: 'admin_collections_1',
    username: 'ananya_collections',
    password: 'Ananya@2026',
    fullName: 'Ananya Dash',
    email: 'ananya.collections@stwapy.com',
    phone: '+91 98533 77889',
    role: 'COLLECTIONS_MANAGER',
    roleLabel: 'Collections & Merchandising Lead',
    permissions: ['manage_collections', 'moderate_listings', 'view_analytics'],
    stateOrCampus: 'All State Campuses',
    primaryState: 'ODISHA',
    status: 'ACTIVE',
    createdAt: '2026-04-12T14:45:00Z',
    lastLogin: '2026-10-24T09:10:00Z',
  },
];

const SEED_VERIFICATIONS: StudentVerification[] = [];

const SEED_LISTINGS: MarketplaceListing[] = [];

const SEED_COLLECTIONS: CollectionItem[] = [];

const SEED_USERS: PlatformUser[] = [];

const SEED_DISPUTES: DisputeTicket[] = [];

const SEED_SAFETY_ALERTS: SafetyAlert[] = [];

const SEED_CAMPAIGNS: CampusCampaign[] = [];

const SEED_PROMOS: PromoCode[] = [];

const SEED_FEATURE_TOGGLES: FeatureToggle[] = [
  {
    key: 'instant_domain_kyc',
    title: 'Instant Academic Domain KYC (.ac.in / .edu / .edu.in)',
    description: 'Instantly grants verified student seller rights to university email holders without requiring manual ID photo review.',
    enabled: true,
    category: 'SECURITY',
  },
  {
    key: 'direct_phone_contact',
    title: 'Direct Seller Phone & In-App Chat Contact',
    description: 'Allows verified students to contact sellers directly via phone call, WhatsApp, or in-app chat for campus meetups (no delivery).',
    enabled: true,
    category: 'MARKETPLACE',
  },
  {
    key: 'ai_content_safety_shield',
    title: 'Automated AI Keyword & Price Anomaly Shield',
    description: 'Flags prohibited academic materials, contraband, and unrealistic prices (< 50% below market value) instantly.',
    enabled: true,
    category: 'MARKETPLACE',
  },
  {
    key: 'holiday_campus_lockdown',
    title: 'Semester Break / Vacation Handoff Lockdown',
    description: 'Notifies buyers when campus hostels are closed for semester breaks, preventing stranded handoff attempts.',
    enabled: false,
    category: 'CAMPUS',
  },
  {
    key: 'strict_trust_score_filter',
    title: 'Trust Score Threshold Enforcement (Min 70/100 to Sell Electronics)',
    description: 'Restricts high-value electronics and laptop listings to student sellers with a proven trust score >= 70.',
    enabled: true,
    category: 'SECURITY',
  },
];

const SEED_AUDIT_LOGS: AuditLog[] = [];

// INITIAL SEED DATA: PLATFORM FEE SLABS
const SEED_PLATFORM_FEE_SLABS: PlatformFeeSlab[] = [
  {
    id: 'slab_1',
    name: 'Micro Budget Tier (₹0 - ₹100)',
    minPrice: 0,
    maxPrice: 100,
    fee: 5,
    isActive: true,
    description: 'Flat ₹5 platform fee for micro items, lab manuals & pens up to ₹100',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'slab_2',
    name: 'Standard Textbooks & Stationery (₹101 - ₹500)',
    minPrice: 101,
    maxPrice: 500,
    fee: 10,
    isActive: true,
    description: 'Flat ₹10 platform fee for core semester textbooks & stationery kits',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'slab_3',
    name: 'Engineering & Lab Instruments (₹501 - ₹1,000)',
    minPrice: 501,
    maxPrice: 1000,
    fee: 15,
    isActive: true,
    description: 'Flat ₹15 fee for drafters, scientific calculators & lab aprons',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'slab_4',
    name: 'Bicycles & Study Furniture (₹1,001 - ₹5,000)',
    minPrice: 1001,
    maxPrice: 5000,
    fee: 20,
    isActive: true,
    description: 'Flat ₹20 fee for campus bicycles, chairs, mattresses & audio gear',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'slab_5',
    name: 'High-Value Electronics (₹5,001 - ₹10,000)',
    minPrice: 5001,
    maxPrice: 10000,
    fee: 30,
    isActive: true,
    description: 'Flat ₹30 fee for monitors, tablets, smartwatches & audio amps',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'slab_6',
    name: 'Premium Laptops & Assets (₹10,001+ Onwards)',
    minPrice: 10001,
    maxPrice: 999999,
    fee: 50,
    isActive: true,
    description: 'Flat ₹50 fee for engineering laptops, gaming rigs & motorized assets',
    updatedAt: new Date().toISOString(),
  },
];

// INITIAL SEED DATA: RECENT FEE TRANSACTIONS
const SEED_FEE_TRANSACTIONS: FeeTransaction[] = [];

// INITIAL SEED DATA: MEMBERSHIP PLANS
const SEED_MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    id: 'plan_free',
    name: 'Student Explorer (Free)',
    slug: 'free',
    price: 0,
    billingPeriod: 'FREE',
    badgeText: 'Free Student',
    badgeColor: 'bg-slate-100 text-slate-700 border-slate-200',
    benefits: [
      'Standard per-ad platform fee applies (₹5 to ₹50)',
      'Max 5 active concurrent campus listings',
      'Standard 24-48h KYC document review',
      'Standard marketplace feed ranking',
    ],
    activeMembersCount: 0,
    status: 'ACTIVE',
    description: 'Default free account tier available to every college student across India.',
  },
  {
    id: 'plan_prime',
    name: 'Stwapy Campus Prime (Gold Member)',
    slug: 'prime',
    price: 99,
    billingPeriod: 'SEMESTER',
    badgeText: 'Campus Prime Gold',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
    isPopular: true,
    benefits: [
      'ZERO (₹0) Platform Listing Fees on ALL item listings',
      'Verified Gold Prime Badge on profile & listings',
      'Instant 1-Hour priority KYC & ad approval SLA',
      '1 Free Monthly Featured Placement at top of campus feed',
      'Instant WhatsApp & In-App buyer lead notifications',
      'Priority campus dispute resolution assistance',
    ],
    activeMembersCount: 0,
    status: 'ACTIVE',
    description: 'Most popular among college students who trade textbooks, gear, and hostel items regularly.',
  },
  {
    id: 'plan_star_merchant',
    name: 'Campus Star Seller (Pro Merchant)',
    slug: 'pro_seller',
    price: 299,
    billingPeriod: 'YEAR',
    badgeText: 'Pro Merchant Star',
    badgeColor: 'bg-purple-100 text-purple-800 border-purple-300',
    benefits: [
      'ZERO (₹0) Platform Listing Fees with UNLIMITED active listings',
      'Dedicated Campus Storefront Showcase with custom banner',
      'Bulk CSV & Live camera multi-photo batch uploader',
      'Highlighted hero spotlight across college campus homepages',
      'Direct WhatsApp helpline with Stwapy Campus Lead',
      'Complimentary official Stwapy campus merchant swag kit',
    ],
    activeMembersCount: 0,
    status: 'ACTIVE',
    description: 'Designed for student entrepreneurs, senior lab reps, and high-volume campus pass-down sellers.',
  },
];

// INITIAL SEED DATA: MEMBERSHIP MEMBERS
const SEED_MEMBERSHIP_MEMBERS: MembershipMember[] = [];

// INITIAL SEED DATA: FINES
const SEED_FINES: FineRecord[] = [];

// HELPER: LOCAL STORAGE GET / SET
function getStored<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function setStored<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Storage write error:', e);
  }
}

// ADMIN STORE SINGLETON
export const adminStore = {
  // 1. AUTH & SESSIONS
  login(username: string, password: string): { success: boolean; account?: AdminAccount; error?: string } {
    const admins = this.getAdmins();
    const cleanUser = username.trim().toLowerCase();
    const found = admins.find(
      (a) => a.username.toLowerCase() === cleanUser && a.password === password
    );

    if (!found) {
      return { success: false, error: 'Invalid Administrator Username or Password.' };
    }

    if (found.status === 'SUSPENDED') {
      return { success: false, error: 'This administrator account has been suspended by Super Admin.' };
    }

    // Update lastLogin
    found.lastLogin = new Date().toISOString();
    this.saveAdmins(admins);
    setStored(STORAGE_KEYS.SESSION, found);

    this.addAuditLog(found.username, 'LOGIN', 'Admin Portal', 'Successful authentication.');
    return { success: true, account: found };
  },

  getCurrentSession(): AdminAccount | null {
    return getStored<AdminAccount | null>(STORAGE_KEYS.SESSION, null);
  },

  logout(): void {
    const current = this.getCurrentSession();
    if (current) {
      this.addAuditLog(current.username, 'LOGOUT', 'Admin Portal', 'Admin signed out.');
    }
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEYS.SESSION);
    }
  },

  // 2. ADMIN ACCOUNTS (ROLE-BASED)
  getAdmins(): AdminAccount[] {
    return getStored<AdminAccount[]>(STORAGE_KEYS.ADMINS, SEED_ADMINS);
  },

  saveAdmins(admins: AdminAccount[]): void {
    setStored(STORAGE_KEYS.ADMINS, admins);
  },

  createAdmin(newAdmin: {
    username: string;
    password: string;
    fullName: string;
    email: string;
    phone?: string;
    role: AdminRole;
    permissions: AdminPermission[];
    stateOrCampus: string;
  }): { success: boolean; error?: string; account?: AdminAccount } {
    const admins = this.getAdmins();
    const cleanUsername = newAdmin.username.trim();

    if (!cleanUsername) return { success: false, error: 'Username is required.' };
    if (!newAdmin.password || newAdmin.password.length < 5) {
      return { success: false, error: 'Password must be at least 5 characters long.' };
    }
    if (admins.some((a) => a.username.toLowerCase() === cleanUsername.toLowerCase())) {
      return { success: false, error: `Username "${cleanUsername}" already exists.` };
    }

    const roleLabels: Record<AdminRole, string> = {
      SUPER_ADMIN: 'Central Super Admin',
      VERIFIER: 'Student KYC Verification Lead',
      MODERATOR: 'Marketplace Content Moderator',
      COLLECTIONS_MANAGER: 'Collections & Merchandising Lead',
      CAMPUS_ADMIN: 'Campus Safety & Ops Lead',
    };

    const created: AdminAccount = {
      id: `admin_${Date.now()}`,
      username: cleanUsername,
      password: newAdmin.password,
      fullName: newAdmin.fullName.trim() || cleanUsername,
      email: newAdmin.email.trim(),
      phone: newAdmin.phone?.trim(),
      role: newAdmin.role,
      roleLabel: roleLabels[newAdmin.role],
      permissions: newAdmin.permissions,
      stateOrCampus: newAdmin.stateOrCampus.trim() || 'Odisha Central',
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };

    admins.push(created);
    this.saveAdmins(admins);

    const active = this.getCurrentSession();
    this.addAuditLog(
      active?.username || 'Indrajit308',
      'CREATE_ROLE_ADMIN',
      created.username,
      `Created role-based admin with role ${created.role} and ${created.permissions.length} permissions.`
    );

    return { success: true, account: created };
  },

  updateAdminStatus(adminId: string, status: 'ACTIVE' | 'SUSPENDED'): void {
    const admins = this.getAdmins();
    const found = admins.find((a) => a.id === adminId);
    if (found && found.username !== 'Indrajit308') {
      found.status = status;
      this.saveAdmins(admins);
      const active = this.getCurrentSession();
      this.addAuditLog(
        active?.username || 'Indrajit308',
        'UPDATE_ADMIN_STATUS',
        found.username,
        `Status changed to ${status}`
      );
    }
  },

  deleteAdmin(adminId: string): { success: boolean; error?: string } {
    const admins = this.getAdmins();
    const target = admins.find((a) => a.id === adminId);
    if (!target) return { success: false, error: 'Admin account not found.' };
    if (target.username === 'Indrajit308') {
      return { success: false, error: 'Super Admin "Indrajit308" cannot be deleted.' };
    }

    const filtered = admins.filter((a) => a.id !== adminId);
    this.saveAdmins(filtered);

    const active = this.getCurrentSession();
    this.addAuditLog(
      active?.username || 'Indrajit308',
      'DELETE_ADMIN',
      target.username,
      `Admin account deleted.`
    );
    return { success: true };
  },

  // 3. STUDENT VERIFICATION
  getVerifications(): StudentVerification[] {
    return getStored<StudentVerification[]>(STORAGE_KEYS.VERIFICATIONS, SEED_VERIFICATIONS);
  },

  saveVerifications(list: StudentVerification[]): void {
    setStored(STORAGE_KEYS.VERIFICATIONS, list);
  },

  async syncWithMainSite(): Promise<StudentVerification[]> {
    if (typeof window === 'undefined') return this.getVerifications();
    try {
      const res = await fetch('http://localhost:3000/api/kyc-sync');
      const json = await res.json();
      if (json?.success && Array.isArray(json?.data)) {
        const localList = this.getVerifications();
        const remoteList: StudentVerification[] = json.data;
        
        // Merge map by email
        const mergedMap = new Map<string, StudentVerification>();
        localList.forEach((v) => mergedMap.set(v.email.toLowerCase(), v));
        remoteList.forEach((v) => {
          const key = v.email.toLowerCase();
          const existing = mergedMap.get(key);
          if (existing) {
            // Merge remote attributes
            mergedMap.set(key, { ...existing, ...v });
          } else {
            mergedMap.set(key, v);
          }
        });

        const merged = Array.from(mergedMap.values());
        this.saveVerifications(merged);

        // Also ensure registered users are reflected in platform users list
        const users = this.getUsers();
        remoteList.forEach((rv) => {
          if (!users.some((u) => u.email.toLowerCase() === rv.email.toLowerCase())) {
            users.push({
              id: `user_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
              name: rv.studentName,
              email: rv.email,
              phone: rv.phone,
              college: rv.college,
              state: rv.state || 'Odisha',
              isVerified: rv.status === 'VERIFIED',
              listingsCount: 0,
              ordersCount: 0,
              status: 'ACTIVE',
              joinedDate: new Date().toISOString().split('T')[0],
            });
          }
        });
        this.saveUsers(users);

        return merged;
      }
    } catch {
      // Standalone fallback
    }
    return this.getVerifications();
  },

  approveVerification(id: string): void {
    const list = this.getVerifications();
    const found = list.find((v) => v.id === id);
    if (found) {
      found.status = 'VERIFIED';
      found.reviewedAt = new Date().toISOString();
      const active = this.getCurrentSession();
      found.reviewedBy = active?.username || 'Indrajit308';
      this.saveVerifications(list);

      // Also mark platform user as verified if present
      const users = this.getUsers();
      const user = users.find((u) => u.email.toLowerCase() === found.email.toLowerCase());
      if (user) {
        user.isVerified = true;
        this.saveUsers(users);
      }

      this.addAuditLog(
        active?.username || 'Indrajit308',
        'APPROVE_KYC',
        found.studentName,
        `Approved student ID for ${found.college} (${found.enrollmentNumber})`
      );

      // Sync across to main website API
      if (typeof window !== 'undefined') {
        fetch('http://localhost:3000/api/kyc-sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'APPROVE_KYC',
            payload: { id: found.id, email: found.email, reviewedBy: found.reviewedBy },
          }),
        }).catch(() => {});
      }
    }
  },

  rejectVerification(id: string, reason: string): void {
    const list = this.getVerifications();
    const found = list.find((v) => v.id === id);
    if (found) {
      found.status = 'REJECTED';
      found.reviewedAt = new Date().toISOString();
      found.rejectionReason = reason;
      const active = this.getCurrentSession();
      found.reviewedBy = active?.username || 'Indrajit308';
      this.saveVerifications(list);

      this.addAuditLog(
        active?.username || 'Indrajit308',
        'REJECT_KYC',
        found.studentName,
        `Rejected KYC: ${reason}`
      );

      // Sync across to main website API
      if (typeof window !== 'undefined') {
        fetch('http://localhost:3000/api/kyc-sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'REJECT_KYC',
            payload: { id: found.id, email: found.email, reason, reviewedBy: found.reviewedBy },
          }),
        }).catch(() => {});
      }
    }
  },

  // 4. LISTINGS & REVIEWS
  getListings(): MarketplaceListing[] {
    return getStored<MarketplaceListing[]>(STORAGE_KEYS.LISTINGS, SEED_LISTINGS);
  },

  saveListings(list: MarketplaceListing[]): void {
    setStored(STORAGE_KEYS.LISTINGS, list);
  },

  approveListing(id: string): void {
    const list = this.getListings();
    const found = list.find((l) => l.id === id);
    if (found) {
      found.status = 'APPROVED';
      found.flagReason = undefined;
      this.saveListings(list);

      const active = this.getCurrentSession();
      this.addAuditLog(active?.username || 'Indrajit308', 'APPROVE_LISTING', found.title, 'Listing verified & published');
    }
  },

  flagListing(id: string, reason: string): void {
    const list = this.getListings();
    const found = list.find((l) => l.id === id);
    if (found) {
      found.status = 'FLAGGED';
      found.flagReason = reason;
      this.saveListings(list);

      const active = this.getCurrentSession();
      this.addAuditLog(active?.username || 'Indrajit308', 'FLAG_LISTING', found.title, `Flagged: ${reason}`);
    }
  },

  rejectListing(id: string, reason: string): void {
    const list = this.getListings();
    const found = list.find((l) => l.id === id);
    if (found) {
      found.status = 'REJECTED';
      found.flagReason = reason;
      this.saveListings(list);

      const active = this.getCurrentSession();
      this.addAuditLog(active?.username || 'Indrajit308', 'REJECT_LISTING', found.title, `Rejected: ${reason}`);
    }
  },

  deleteListing(id: string): void {
    const list = this.getListings();
    const target = list.find((l) => l.id === id);
    const filtered = list.filter((l) => l.id !== id);
    this.saveListings(filtered);

    const active = this.getCurrentSession();
    this.addAuditLog(
      active?.username || 'Indrajit308',
      'DELETE_LISTING',
      target?.title || id,
      'Listing permanently removed from marketplace'
    );
  },

  toggleListingFeatured(id: string): void {
    const list = this.getListings();
    const found = list.find((l) => l.id === id);
    if (found) {
      found.featured = !found.featured;
      this.saveListings(list);
    }
  },

  // 5. COLLECTIONS
  getCollections(): CollectionItem[] {
    return getStored<CollectionItem[]>(STORAGE_KEYS.COLLECTIONS, SEED_COLLECTIONS);
  },

  saveCollections(list: CollectionItem[]): void {
    setStored(STORAGE_KEYS.COLLECTIONS, list);
  },

  createCollection(data: {
    title: string;
    description: string;
    category: string;
    badge: string;
    colorTheme: 'purple' | 'orange' | 'emerald' | 'blue' | 'amber';
    icon: string;
    bannerUrl: string;
  }): CollectionItem {
    const list = this.getCollections();
    const slug = data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const newCol: CollectionItem = {
      id: `col_${Date.now()}`,
      title: data.title,
      slug,
      description: data.description,
      category: data.category,
      badge: data.badge || 'New',
      colorTheme: data.colorTheme,
      icon: data.icon || 'Folder',
      itemCount: 0,
      isActive: true,
      isFeatured: true,
      bannerUrl: data.bannerUrl || 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600&auto=format&fit=crop&q=80',
      createdAt: new Date().toISOString(),
    };

    list.unshift(newCol);
    this.saveCollections(list);

    const active = this.getCurrentSession();
    this.addAuditLog(active?.username || 'Indrajit308', 'CREATE_COLLECTION', newCol.title, 'New collection curated.');
    return newCol;
  },

  toggleCollectionStatus(id: string): void {
    const list = this.getCollections();
    const found = list.find((c) => c.id === id);
    if (found) {
      found.isActive = !found.isActive;
      this.saveCollections(list);
    }
  },

  deleteCollection(id: string): void {
    const list = this.getCollections();
    const target = list.find((c) => c.id === id);
    const filtered = list.filter((c) => c.id !== id);
    this.saveCollections(filtered);

    const active = this.getCurrentSession();
    this.addAuditLog(active?.username || 'Indrajit308', 'DELETE_COLLECTION', target?.title || id, 'Collection deleted.');
  },

  // 6. PLATFORM USERS
  getUsers(): PlatformUser[] {
    return getStored<PlatformUser[]>(STORAGE_KEYS.USERS, SEED_USERS);
  },

  saveUsers(list: PlatformUser[]): void {
    setStored(STORAGE_KEYS.USERS, list);
  },

  toggleUserStatus(id: string): void {
    const list = this.getUsers();
    const found = list.find((u) => u.id === id);
    if (found) {
      found.status = found.status === 'ACTIVE' ? 'BANNED' : 'ACTIVE';
      this.saveUsers(list);
      const active = this.getCurrentSession();
      this.addAuditLog(
        active?.username || 'Indrajit308',
        'TOGGLE_USER_STATUS',
        found.name,
        `User account set to ${found.status}`
      );
    }
  },

  // 7. AUDIT LOGS
  getAuditLogs(): AuditLog[] {
    return getStored<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, SEED_AUDIT_LOGS);
  },

  addAuditLog(adminUsername: string, action: string, target: string, details: string): void {
    const logs = this.getAuditLogs();
    const entry: AuditLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      adminUsername,
      action,
      target,
      details,
      timestamp: new Date().toISOString(),
    };
    logs.unshift(entry);
    // Keep last 100 entries
    setStored(STORAGE_KEYS.AUDIT_LOGS, logs.slice(0, 100));
  },

  // 8. DISPUTE RESOLUTION HUB
  getDisputes(): DisputeTicket[] {
    return getStored<DisputeTicket[]>(STORAGE_KEYS.DISPUTES, SEED_DISPUTES);
  },

  saveDisputes(list: DisputeTicket[]): void {
    setStored(STORAGE_KEYS.DISPUTES, list);
  },

  resolveDispute(
    id: string,
    action: 'RESOLVED_REFUND' | 'RESOLVED_PAYOUT' | 'DISMISSED',
    note: string
  ): void {
    const list = this.getDisputes();
    const found = list.find((d) => d.id === id);
    if (found) {
      found.status = action;
      found.resolvedAt = new Date().toISOString();
      const active = this.getCurrentSession();
      found.resolvedBy = active?.username || 'Indrajit308';
      found.resolutionNote = note;
      this.saveDisputes(list);

      this.addAuditLog(
        found.resolvedBy,
        'RESOLVE_DISPUTE',
        found.ticketNumber,
        `Dispute resolved with action: ${action}. Note: ${note}`
      );
    }
  },

  // 9. PLATFORM SAFETY & AI MODERATION
  getSafetyAlerts(): SafetyAlert[] {
    return getStored<SafetyAlert[]>(STORAGE_KEYS.SAFETY_ALERTS, SEED_SAFETY_ALERTS);
  },

  saveSafetyAlerts(list: SafetyAlert[]): void {
    setStored(STORAGE_KEYS.SAFETY_ALERTS, list);
  },

  dismissSafetyAlert(id: string): void {
    const alerts = this.getSafetyAlerts();
    const found = alerts.find((a) => a.id === id);
    if (found) {
      found.status = 'DISMISSED';
      this.saveSafetyAlerts(alerts);
      const active = this.getCurrentSession();
      this.addAuditLog(
        active?.username || 'Indrajit308',
        'DISMISS_SAFETY_ALERT',
        found.id,
        `Safety alert dismissed for ${found.listingTitle}`
      );
    }
  },

  quarantineListing(alertId: string, listingId: string): void {
    const alerts = this.getSafetyAlerts();
    const foundAlert = alerts.find((a) => a.id === alertId);
    if (foundAlert) {
      foundAlert.status = 'QUARANTINED';
      this.saveSafetyAlerts(alerts);
    }

    const listings = this.getListings();
    const foundListing = listings.find((l) => l.id === listingId);
    if (foundListing) {
      foundListing.status = 'FLAGGED';
      foundListing.flagReason = foundAlert?.violationReason || 'Quarantined by automated safety system';
      foundListing.isProhibited = true;
      this.saveListings(listings);
    }

    const active = this.getCurrentSession();
    this.addAuditLog(
      active?.username || 'Indrajit308',
      'QUARANTINE_LISTING',
      listingId,
      `Listing quarantined due to safety alert ${alertId}`
    );
  },

  runAiSafetyScan(): { scanned: number; flagged: number; newAlertsCount: number } {
    const listings = this.getListings();
    const alerts = this.getSafetyAlerts();
    let flagged = 0;
    let newAlertsCount = 0;

    const bannedKeywords = [
      'leak',
      'exam paper',
      'confidential question',
      'alcohol',
      'vape',
      'weapon',
      'knife',
      'stolen',
      'pirated',
      'proxy',
    ];

    listings.forEach((listing) => {
      const text = `${listing.title} ${listing.description}`.toLowerCase();
      
      // Keyword check
      const matchedBanned = bannedKeywords.find((kw) => text.includes(kw));
      if (matchedBanned) {
        listing.aiRiskScore = 95;
        listing.aiSafetyTag = `Prohibited Keyword: "${matchedBanned}"`;
        listing.isProhibited = true;
        flagged++;

        const exists = alerts.some((a) => a.listingId === listing.id && a.triggerRule === 'PROHIBITED_KEYWORD');
        if (!exists) {
          alerts.unshift({
            id: `alt_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
            listingId: listing.id,
            listingTitle: listing.title,
            sellerName: listing.sellerName,
            sellerEmail: 'student@campus.edu',
            college: listing.college,
            price: listing.price,
            riskLevel: 'CRITICAL',
            triggerRule: 'PROHIBITED_KEYWORD',
            violationReason: `Automated Heuristic Scan: Found prohibited academic violation term "${matchedBanned}".`,
            detectedAt: new Date().toISOString(),
            status: 'FLAGGED',
          });
          newAlertsCount++;
        }
      }

      // Price Anomaly check
      const lowerTitle = listing.title.toLowerCase();
      if ((lowerTitle.includes('macbook') || lowerTitle.includes('iphone') || lowerTitle.includes('laptop')) && listing.price < 5000) {
        listing.aiRiskScore = 90;
        listing.aiSafetyTag = 'High Price Anomaly (< ₹5,000)';
        flagged++;

        const exists = alerts.some((a) => a.listingId === listing.id && a.triggerRule === 'PRICE_ANOMALY');
        if (!exists) {
          alerts.unshift({
            id: `alt_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
            listingId: listing.id,
            listingTitle: listing.title,
            sellerName: listing.sellerName,
            sellerEmail: 'student@campus.edu',
            college: listing.college,
            price: listing.price,
            riskLevel: 'HIGH',
            triggerRule: 'PRICE_ANOMALY',
            violationReason: `Price Anomaly: High-value hardware listed at ₹${listing.price.toLocaleString('en-IN')}, unusually low for campus market.`,
            detectedAt: new Date().toISOString(),
            status: 'FLAGGED',
          });
          newAlertsCount++;
        }
      }
    });

    this.saveListings(listings);
    this.saveSafetyAlerts(alerts);

    const active = this.getCurrentSession();
    this.addAuditLog(
      active?.username || 'Indrajit308',
      'RUN_AI_SAFETY_SCAN',
      'Marketplace Catalog',
      `Scanned ${listings.length} items. Flagged ${flagged} items with ${newAlertsCount} new alerts.`
    );

    return { scanned: listings.length, flagged, newAlertsCount };
  },

  // 10. MARKETING & PROMOTIONS (CAMPAIGNS & PROMO CODES)
  getCampaigns(): CampusCampaign[] {
    return getStored<CampusCampaign[]>(STORAGE_KEYS.CAMPAIGNS, SEED_CAMPAIGNS);
  },

  saveCampaigns(list: CampusCampaign[]): void {
    setStored(STORAGE_KEYS.CAMPAIGNS, list);
  },

  createCampaign(data: Omit<CampusCampaign, 'id' | 'clicksCount'>): CampusCampaign {
    const list = this.getCampaigns();
    const created: CampusCampaign = {
      ...data,
      id: `cmp_${Date.now()}`,
      clicksCount: 0,
    };
    list.unshift(created);
    this.saveCampaigns(list);

    const active = this.getCurrentSession();
    this.addAuditLog(
      active?.username || 'Indrajit308',
      'CREATE_CAMPAIGN',
      created.title,
      `Campaign launched for ${created.targetCampus}`
    );
    return created;
  },

  toggleCampaign(id: string): void {
    const list = this.getCampaigns();
    const found = list.find((c) => c.id === id);
    if (found) {
      found.isActive = !found.isActive;
      this.saveCampaigns(list);
    }
  },

  deleteCampaign(id: string): void {
    const list = this.getCampaigns();
    const filtered = list.filter((c) => c.id !== id);
    this.saveCampaigns(filtered);
  },

  getPromoCodes(): PromoCode[] {
    return getStored<PromoCode[]>(STORAGE_KEYS.PROMOS, SEED_PROMOS);
  },

  savePromoCodes(list: PromoCode[]): void {
    setStored(STORAGE_KEYS.PROMOS, list);
  },

  createPromoCode(data: Omit<PromoCode, 'id' | 'usesCount'>): PromoCode {
    const list = this.getPromoCodes();
    const created: PromoCode = {
      ...data,
      id: `prm_${Date.now()}`,
      usesCount: 0,
    };
    list.unshift(created);
    this.savePromoCodes(list);

    const active = this.getCurrentSession();
    this.addAuditLog(
      active?.username || 'Indrajit308',
      'CREATE_PROMO_CODE',
      created.code,
      `Created ${created.discountPercent}% discount code for ${created.campus}`
    );
    return created;
  },

  togglePromoCode(id: string): void {
    const list = this.getPromoCodes();
    const found = list.find((p) => p.id === id);
    if (found) {
      found.isActive = !found.isActive;
      this.savePromoCodes(list);
    }
  },

  deletePromoCode(id: string): void {
    const list = this.getPromoCodes();
    const filtered = list.filter((p) => p.id !== id);
    this.savePromoCodes(filtered);
  },

  // 11. PLATFORM CONFIG & FEATURE TOGGLES
  getFeatureToggles(): FeatureToggle[] {
    return getStored<FeatureToggle[]>(STORAGE_KEYS.FEATURE_TOGGLES, SEED_FEATURE_TOGGLES);
  },

  saveFeatureToggles(list: FeatureToggle[]): void {
    setStored(STORAGE_KEYS.FEATURE_TOGGLES, list);
  },

  toggleFeature(key: string): void {
    const list = this.getFeatureToggles();
    const found = list.find((f) => f.key === key);
    if (found) {
      found.enabled = !found.enabled;
      this.saveFeatureToggles(list);

      const active = this.getCurrentSession();
      this.addAuditLog(
        active?.username || 'Indrajit308',
        'TOGGLE_FEATURE_FLAG',
        found.title,
        `Flag ${found.key} set to ${found.enabled ? 'ENABLED' : 'DISABLED'}`
      );
    }
  },

  // 12. ADVANCED USER & CAMPUS GOVERNANCE
  updateUserReputation(userId: string, updates: Partial<PlatformUser>): void {
    const list = this.getUsers();
    const found = list.find((u) => u.id === userId);
    if (found) {
      Object.assign(found, updates);
      this.saveUsers(list);

      const active = this.getCurrentSession();
      this.addAuditLog(
        active?.username || 'Indrajit308',
        'UPDATE_USER_REPUTATION',
        found.name,
        `Reputation updated: Trust ${found.trustScore ?? 100}, Fraud ${found.fraudRisk ?? 'LOW'}`
      );
    }
  },

  freezeUser(userId: string, reason: string): void {
    const list = this.getUsers();
    const found = list.find((u) => u.id === userId);
    if (found) {
      found.isFrozen = true;
      found.strikes = (found.strikes || 0) + 1;
      this.saveUsers(list);

      const active = this.getCurrentSession();
      this.addAuditLog(
        active?.username || 'Indrajit308',
        'FREEZE_USER_ACCOUNT',
        found.name,
        `Account frozen. Strike issued. Reason: ${reason}`
      );
    }
  },

  unfreezeUser(userId: string): void {
    const list = this.getUsers();
    const found = list.find((u) => u.id === userId);
    if (found) {
      found.isFrozen = false;
      this.saveUsers(list);

      const active = this.getCurrentSession();
      this.addAuditLog(
        active?.username || 'Indrajit308',
        'UNFREEZE_USER_ACCOUNT',
        found.name,
        `Account unfrozen and reinstated.`
      );
    }
  },

  issueStrike(userId: string, reason: string): void {
    const list = this.getUsers();
    const found = list.find((u) => u.id === userId);
    if (found) {
      found.strikes = (found.strikes || 0) + 1;
      found.trustScore = Math.max(10, (found.trustScore || 100) - 20);
      if (found.strikes >= 3) {
        found.status = 'BANNED';
      }
      this.saveUsers(list);

      const active = this.getCurrentSession();
      this.addAuditLog(
        active?.username || 'Indrajit308',
        'ISSUE_USER_STRIKE',
        found.name,
        `Strike ${found.strikes} issued. Reason: ${reason}`
      );
    }
  },

  triggerReKyc(userId: string): void {
    const list = this.getUsers();
    const found = list.find((u) => u.id === userId);
    if (found) {
      found.forceReKyc = true;
      found.isVerified = false;
      this.saveUsers(list);

      const active = this.getCurrentSession();
      this.addAuditLog(
        active?.username || 'Indrajit308',
        'TRIGGER_RE_KYC',
        found.name,
        `Forced re-verification trigger sent to student.`
      );
    }
  },

  // ========================================================
  // 12. PLATFORM FEE MANAGEMENT METHODS
  // ========================================================
  getPlatformFeeSlabs(): PlatformFeeSlab[] {
    return getStored<PlatformFeeSlab[]>(STORAGE_KEYS.PLATFORM_FEE_SLABS, SEED_PLATFORM_FEE_SLABS);
  },

  savePlatformFeeSlabs(slabs: PlatformFeeSlab[]): void {
    setStored(STORAGE_KEYS.PLATFORM_FEE_SLABS, slabs);
  },

  updatePlatformFeeSlab(id: string, updates: Partial<PlatformFeeSlab>): void {
    const slabs = this.getPlatformFeeSlabs();
    const found = slabs.find((s) => s.id === id);
    if (found) {
      Object.assign(found, updates, { updatedAt: new Date().toISOString() });
      this.savePlatformFeeSlabs(slabs);

      const active = this.getCurrentSession();
      this.addAuditLog(
        active?.username || 'Indrajit308',
        'UPDATE_FEE_SLAB',
        found.name,
        `Updated slab fee to ₹${found.fee} (range ₹${found.minPrice} - ₹${found.maxPrice})`
      );
    }
  },

  createPlatformFeeSlab(data: Omit<PlatformFeeSlab, 'id' | 'updatedAt'>): PlatformFeeSlab {
    const slabs = this.getPlatformFeeSlabs();
    const newSlab: PlatformFeeSlab = {
      ...data,
      id: 'slab_' + Date.now(),
      updatedAt: new Date().toISOString(),
    };
    slabs.push(newSlab);
    slabs.sort((a, b) => a.minPrice - b.minPrice);
    this.savePlatformFeeSlabs(slabs);

    const active = this.getCurrentSession();
    this.addAuditLog(
      active?.username || 'Indrajit308',
      'CREATE_FEE_SLAB',
      newSlab.name,
      `Configured new slab fee ₹${newSlab.fee} for range ₹${newSlab.minPrice} - ₹${newSlab.maxPrice}`
    );
    return newSlab;
  },

  deletePlatformFeeSlab(id: string): void {
    let slabs = this.getPlatformFeeSlabs();
    const found = slabs.find((s) => s.id === id);
    if (found) {
      slabs = slabs.filter((s) => s.id !== id);
      this.savePlatformFeeSlabs(slabs);

      const active = this.getCurrentSession();
      this.addAuditLog(
        active?.username || 'Indrajit308',
        'DELETE_FEE_SLAB',
        found.name,
        `Removed platform fee slab.`
      );
    }
  },

  calculatePlatformFee(price: number): number {
    if (price <= 0) return 0;
    const slabs = this.getPlatformFeeSlabs().filter((s) => s.isActive);
    const matchingSlab = slabs.find((s) => price >= s.minPrice && price <= s.maxPrice);
    if (matchingSlab) return matchingSlab.fee;
    // Fallback tier rule
    if (price <= 100) return 5;
    if (price <= 500) return 10;
    if (price <= 1000) return 15;
    if (price <= 5000) return 20;
    if (price <= 10000) return 30;
    return 50;
  },

  getFeeTransactions(): FeeTransaction[] {
    return getStored<FeeTransaction[]>(STORAGE_KEYS.FEE_TRANSACTIONS, SEED_FEE_TRANSACTIONS);
  },

  // ========================================================
  // 13. MEMBERSHIP MANAGEMENT METHODS
  // ========================================================
  getMembershipPlans(): MembershipPlan[] {
    return getStored<MembershipPlan[]>(STORAGE_KEYS.MEMBERSHIP_PLANS, SEED_MEMBERSHIP_PLANS);
  },

  saveMembershipPlans(plans: MembershipPlan[]): void {
    setStored(STORAGE_KEYS.MEMBERSHIP_PLANS, plans);
  },

  updateMembershipPlan(id: string, updates: Partial<MembershipPlan>): void {
    const plans = this.getMembershipPlans();
    const found = plans.find((p) => p.id === id);
    if (found) {
      Object.assign(found, updates);
      this.saveMembershipPlans(plans);

      const active = this.getCurrentSession();
      this.addAuditLog(
        active?.username || 'Indrajit308',
        'UPDATE_MEMBERSHIP_PLAN',
        found.name,
        `Updated plan price to ₹${found.price} and modified perks.`
      );
    }
  },

  createMembershipPlan(data: Omit<MembershipPlan, 'id' | 'activeMembersCount'>): MembershipPlan {
    const plans = this.getMembershipPlans();
    const newPlan: MembershipPlan = {
      ...data,
      id: 'plan_' + Date.now(),
      activeMembersCount: 0,
    };
    plans.push(newPlan);
    this.saveMembershipPlans(plans);

    const active = this.getCurrentSession();
    this.addAuditLog(
      active?.username || 'Indrajit308',
      'CREATE_MEMBERSHIP_PLAN',
      newPlan.name,
      `Launched new student membership plan at ₹${newPlan.price}/${newPlan.billingPeriod}.`
    );
    return newPlan;
  },

  getMembershipMembers(): MembershipMember[] {
    return getStored<MembershipMember[]>(STORAGE_KEYS.MEMBERSHIP_MEMBERS, SEED_MEMBERSHIP_MEMBERS);
  },

  saveMembershipMembers(members: MembershipMember[]): void {
    setStored(STORAGE_KEYS.MEMBERSHIP_MEMBERS, members);
  },

  upgradeMemberPlan(memberId: string, newPlanId: string): void {
    const members = this.getMembershipMembers();
    const plans = this.getMembershipPlans();
    const member = members.find((m) => m.id === memberId);
    const plan = plans.find((p) => p.id === newPlanId);

    if (member && plan) {
      member.planId = plan.id;
      member.planName = plan.name;
      member.status = 'ACTIVE';
      const now = new Date();
      now.setMonth(now.getMonth() + (plan.billingPeriod === 'YEAR' ? 12 : 6));
      member.expiryDate = now.toISOString();
      this.saveMembershipMembers(members);

      const active = this.getCurrentSession();
      this.addAuditLog(
        active?.username || 'Indrajit308',
        'UPGRADE_MEMBER_PLAN',
        member.userName,
        `Upgraded membership to ${plan.name}. Expiry extended to ${member.expiryDate}.`
      );
    }
  },

  grantComplimentaryMembership(data: {
    userName: string;
    email: string;
    phone: string;
    college: string;
    planId: string;
  }): MembershipMember {
    const members = this.getMembershipMembers();
    const plans = this.getMembershipPlans();
    const plan = plans.find((p) => p.id === data.planId) || plans[1];

    const expiry = new Date();
    expiry.setMonth(expiry.getMonth() + 6);

    const newMember: MembershipMember = {
      id: 'mem_' + Date.now(),
      userId: 'user_' + Date.now(),
      userName: data.userName,
      email: data.email,
      phone: data.phone,
      college: data.college,
      planId: plan.id,
      planName: plan.name,
      status: 'COMPLIMENTARY',
      startDate: new Date().toISOString(),
      expiryDate: expiry.toISOString(),
      feesSaved: 0,
      adsPosted: 0,
    };

    members.unshift(newMember);
    this.saveMembershipMembers(members);

    const active = this.getCurrentSession();
    this.addAuditLog(
      active?.username || 'Indrajit308',
      'GRANT_COMPLIMENTARY_MEMBERSHIP',
      newMember.userName,
      `Granted complimentary ${plan.name} access for campus ambassador / student rep.`
    );
    return newMember;
  },

  cancelMembership(memberId: string): void {
    const members = this.getMembershipMembers();
    const member = members.find((m) => m.id === memberId);
    if (member) {
      member.status = 'EXPIRED';
      this.saveMembershipMembers(members);

      const active = this.getCurrentSession();
      this.addAuditLog(
        active?.username || 'Indrajit308',
        'CANCEL_MEMBERSHIP',
        member.userName,
        `Revoked / cancelled active membership tier.`
      );
    }
  },

  // ========================================================
  // 14. FINE MANAGEMENT METHODS
  // ========================================================
  getFines(filter?: { role?: string; status?: string }): FineRecord[] {
    let list = getStored<FineRecord[]>(STORAGE_KEYS.FINES, SEED_FINES);
    if (filter?.role && filter.role !== 'ALL') {
      list = list.filter((f) => f.targetRole === filter.role);
    }
    if (filter?.status && filter.status !== 'ALL') {
      list = list.filter((f) => f.status === filter.status);
    }
    return list;
  },

  saveFines(fines: FineRecord[]): void {
    setStored(STORAGE_KEYS.FINES, fines);
  },

  issueFine(data: {
    targetRole: FineRole;
    targetName: string;
    targetEmail: string;
    targetPhone?: string;
    collegeOrBranch: string;
    violationType: string;
    fineAmount: number;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    reason: string;
    actionTaken: string;
    daysToPay?: number;
  }): FineRecord {
    const fines = this.getFines();
    const active = this.getCurrentSession();
    const due = new Date();
    due.setDate(due.getDate() + (data.daysToPay || 7));

    const newFine: FineRecord = {
      id: 'fine_' + Date.now(),
      fineNumber: 'FINE-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000),
      targetRole: data.targetRole,
      targetName: data.targetName,
      targetEmail: data.targetEmail,
      targetPhone: data.targetPhone,
      collegeOrBranch: data.collegeOrBranch,
      violationType: data.violationType,
      fineAmount: data.fineAmount,
      severity: data.severity,
      reason: data.reason,
      status: 'PENDING',
      issuedAt: new Date().toISOString(),
      dueDate: due.toISOString(),
      actionTaken: data.actionTaken,
      issuedBy: active?.username || 'Indrajit308',
    };

    fines.unshift(newFine);
    this.saveFines(fines);

    this.addAuditLog(
      active?.username || 'Indrajit308',
      'ISSUE_PENALTY_FINE',
      `${data.targetRole}: ${data.targetName}`,
      `Levied ₹${data.fineAmount} fine for "${data.violationType}". Action: ${data.actionTaken}`
    );
    return newFine;
  },

  markFineAsPaid(fineId: string): void {
    const fines = this.getFines();
    const found = fines.find((f) => f.id === fineId);
    if (found) {
      found.status = 'PAID';
      found.paidAt = new Date().toISOString();
      this.saveFines(fines);

      const active = this.getCurrentSession();
      this.addAuditLog(
        active?.username || 'Indrajit308',
        'CLEAR_PENALTY_FINE',
        found.fineNumber,
        `Marked fine ₹${found.fineAmount} as PAID for ${found.targetName} (${found.targetRole}).`
      );
    }
  },

  waiveFine(fineId: string, reason: string): void {
    const fines = this.getFines();
    const found = fines.find((f) => f.id === fineId);
    if (found) {
      found.status = 'WAIVED';
      found.waivedReason = reason;
      this.saveFines(fines);

      const active = this.getCurrentSession();
      this.addAuditLog(
        active?.username || 'Indrajit308',
        'WAIVE_PENALTY_FINE',
        found.fineNumber,
        `Waived fine ₹${found.fineAmount} for ${found.targetName}. Reason: ${reason}`
      );
    }
  },

  escalateFine(fineId: string, actionTaken: string): void {
    const fines = this.getFines();
    const found = fines.find((f) => f.id === fineId);
    if (found) {
      found.status = 'OVERDUE';
      found.actionTaken = actionTaken;
      this.saveFines(fines);

      const active = this.getCurrentSession();
      this.addAuditLog(
        active?.username || 'Indrajit308',
        'ESCALATE_PENALTY_FINE',
        found.fineNumber,
        `Escalated overdue fine for ${found.targetName}. New Action: ${actionTaken}`
      );
    }
  },
};
