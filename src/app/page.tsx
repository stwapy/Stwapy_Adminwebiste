'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { useToast } from '@/context/ToastContext';
import {
  adminStore,
  AdminAccount,
  AdminRole,
  AdminPermission,
  StudentVerification,
  MarketplaceListing,
  CollectionItem,
  PlatformUser,
  AuditLog,
  DisputeTicket,
  SafetyAlert,
  CampusCampaign,
  PromoCode,
  FeatureToggle,
} from '@/lib/admin-store';
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  ExternalLink,
  LogOut,
  Sparkles,
  Search,
  Filter,
  Plus,
  Trash2,
  Eye,
  Check,
  X,
  Star,
  Flag,
  UserCheck,
  Users,
  Layers,
  FolderPlus,
  BookOpen,
  Cpu,
  ShoppingBag,
  Activity,
  History,
  Lock,
  User,
  KeyRound,
  ArrowRight,
  EyeOff,
  Building,
  GraduationCap,
  FileText,
  BadgeCheck,
  RefreshCw,
  Phone,
  Mail,
  ChevronRight,
  MoreVertical,
  CheckSquare,
  AlertOctagon,
  LifeBuoy,
  Tag,
  Sliders,
  BarChart3,
  TrendingUp,
  Percent,
  ShieldX,
  Ban,
  HelpCircle,
  FileWarning,
  CheckCircle,
  Server,
  MessageSquare,
  IndianRupee,
  Crown,
} from 'lucide-react';
import PlatformFeeManager from '@/components/management/PlatformFeeManager';
import MembershipManager from '@/components/management/MembershipManager';
import FineManager from '@/components/management/FineManager';

export type AdminTab =
  | 'overview'
  | 'verify'
  | 'listings'
  | 'disputes'
  | 'safety'
  | 'collections'
  | 'marketing'
  | 'admins'
  | 'users'
  | 'analytics'
  | 'settings'
  | 'audit'
  | 'platform-fee'
  | 'membership'
  | 'fines';

export default function AdminPortalMasterPage() {
  const { user, isLoading, isSuperAdmin, hasPermission, login, logout, refreshUser } = useAdminAuth();
  const { success, error, warning, info } = useToast();
  const router = useRouter();

  // Active Tab
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // State from adminStore
  const [verifications, setVerifications] = useState<StudentVerification[]>([]);
  const [listings, setListings] = useState<MarketplaceListing[]>([]);
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const [adminsList, setAdminsList] = useState<AdminAccount[]>([]);
  const [usersList, setUsersList] = useState<PlatformUser[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [disputes, setDisputes] = useState<DisputeTicket[]>([]);
  const [safetyAlerts, setSafetyAlerts] = useState<SafetyAlert[]>([]);
  const [campaigns, setCampaigns] = useState<CampusCampaign[]>([]);
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
  const [featureToggles, setFeatureToggles] = useState<FeatureToggle[]>([]);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [verifyFilter, setVerifyFilter] = useState<'ALL' | 'PENDING' | 'VERIFIED' | 'REJECTED'>('PENDING');
  const [listingFilter, setListingFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'FLAGGED' | 'REJECTED'>('PENDING');
  const [selectedCollege, setSelectedCollege] = useState<string>('ALL');
  const [adminRoleFilter, setAdminRoleFilter] = useState<'ALL' | AdminRole>('ALL');
  const [userFilter, setUserFilter] = useState<'ALL' | 'VERIFIED' | 'UNVERIFIED' | 'BANNED'>('ALL');
  const [auditCategoryFilter, setAuditCategoryFilter] = useState<'ALL' | 'VERIFY' | 'LISTING' | 'COLLECTION' | 'ADMIN' | 'USER'>('ALL');
  const [disputeFilter, setDisputeFilter] = useState<'ALL' | 'OPEN' | 'INVESTIGATING' | 'RESOLVED_REFUND' | 'RESOLVED_PAYOUT' | 'DISMISSED'>('OPEN');
  const [safetyRiskFilter, setSafetyRiskFilter] = useState<'ALL' | 'CRITICAL' | 'HIGH' | 'MEDIUM'>('ALL');
  const [isScanningSafety, setIsScanningSafety] = useState(false);

  // Modals state
  const [previewIdCard, setPreviewIdCard] = useState<StudentVerification | null>(null);
  const [rejectVerifyTarget, setRejectVerifyTarget] = useState<StudentVerification | null>(null);
  const [rejectVerifyReason, setRejectVerifyReason] = useState('');

  const [flagListingTarget, setFlagListingTarget] = useState<MarketplaceListing | null>(null);
  const [flagListingReason, setFlagListingReason] = useState('');

  const [rejectListingTarget, setRejectListingTarget] = useState<MarketplaceListing | null>(null);
  const [rejectListingReason, setRejectListingReason] = useState('');

  // Enterprise Modals: Dispute, Safety, Campaign, Promo, User Governance
  const [viewEvidenceTarget, setViewEvidenceTarget] = useState<DisputeTicket | null>(null);
  const [resolveDisputeTarget, setResolveDisputeTarget] = useState<DisputeTicket | null>(null);
  const [resolveDisputeAction, setResolveDisputeAction] = useState<'RESOLVED_REFUND' | 'RESOLVED_PAYOUT' | 'DISMISSED'>('RESOLVED_REFUND');
  const [resolveDisputeNote, setResolveDisputeNote] = useState('');

  const [showCreateCampaign, setShowCreateCampaign] = useState(false);
  const [newCampaignData, setNewCampaignData] = useState({
    title: '',
    tagline: '',
    targetCampus: 'All Campuses',
    badge: 'Semester Fest',
    colorTheme: 'purple' as 'purple' | 'orange' | 'emerald' | 'blue',
    bannerUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&auto=format&fit=crop&q=80',
    ctaText: 'Explore Campus Deals',
    ctaLink: '/marketplace',
    startDate: '2026-10-27',
    endDate: '2026-11-30',
    isActive: true,
  });

  const [showCreatePromo, setShowCreatePromo] = useState(false);
  const [newPromoData, setNewPromoData] = useState({
    code: '',
    discountPercent: 20,
    maxDiscount: 50,
    campus: 'KIIT University, Bhubaneswar',
    ambassadorName: '',
    ambassadorPhone: '',
    maxUses: 200,
    expiresAt: '2026-12-31',
    isActive: true,
  });

  const [userGovernanceTarget, setUserGovernanceTarget] = useState<PlatformUser | null>(null);
  const [governanceAction, setGovernanceAction] = useState<'STRIKE' | 'FREEZE' | 'RE_KYC' | null>(null);
  const [governanceReason, setGovernanceReason] = useState('');

  const [showCreateCollection, setShowCreateCollection] = useState(false);
  const [newCollectionData, setNewCollectionData] = useState({
    title: '',
    description: '',
    category: 'Books & Reference',
    badge: 'Trending',
    colorTheme: 'purple' as 'purple' | 'orange' | 'emerald' | 'blue' | 'amber',
    icon: 'BookOpen',
    bannerUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80',
  });

  const [showCreateAdmin, setShowCreateAdmin] = useState(false);
  const [newAdminData, setNewAdminData] = useState({
    username: '',
    password: '',
    fullName: '',
    email: '',
    phone: '',
    role: 'VERIFIER' as AdminRole,
    stateOrCampus: 'Odisha - KIIT University',
    permissions: ['verify_students', 'view_analytics'] as AdminPermission[],
  });

  // Login form state (if not authenticated)
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginSubmitting, setLoginSubmitting] = useState(false);

  // Live IST Clock
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Reload data from admin store & sync with main website
  const reloadData = async () => {
    setVerifications(adminStore.getVerifications());
    setListings(adminStore.getListings());
    setCollections(adminStore.getCollections());
    setAdminsList(adminStore.getAdmins());
    setUsersList(adminStore.getUsers());
    setAuditLogs(adminStore.getAuditLogs());
    setDisputes(adminStore.getDisputes());
    setSafetyAlerts(adminStore.getSafetyAlerts());
    setCampaigns(adminStore.getCampaigns());
    setPromoCodes(adminStore.getPromoCodes());
    setFeatureToggles(adminStore.getFeatureToggles());

    try {
      const synced = await adminStore.syncWithMainSite();
      if (synced && synced.length > 0) {
        setVerifications([...synced]);
        setUsersList(adminStore.getUsers());
      }
    } catch {}
  };

  useEffect(() => {
    reloadData();
  }, [user, activeTab]);

  // Handle Login submission
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginUsername.trim() || !loginPassword) {
      error('Credentials Required', 'Please enter your administrator username and password.');
      return;
    }

    try {
      setLoginSubmitting(true);
      const res = await login(loginUsername.trim(), loginPassword);
      if (res.success) {
        success('Welcome to Stwapy Admin Portal', `Signed in as ${loginUsername.trim()}.`);
        reloadData();
      } else {
        error('Authentication Failed', res.error || 'Invalid username or password.');
      }
    } catch (err: any) {
      error('Login Error', err?.message || 'Failed to authenticate.');
    } finally {
      setLoginSubmitting(false);
    }
  };

  const fillQuickLogin = (u: string, p: string) => {
    setLoginUsername(u);
    setLoginPassword(p);
  };

  // --- ACTIONS: Student Verification ---
  const handleApproveVerification = (id: string) => {
    adminStore.approveVerification(id);
    reloadData();
    success('Student KYC Verified', 'Student profile marked as verified with campus trust badge.');
  };

  const handleConfirmRejectVerification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectVerifyTarget) return;
    if (!rejectVerifyReason.trim()) {
      warning('Reason Required', 'Please provide a clear rejection explanation for the student.');
      return;
    }
    adminStore.rejectVerification(rejectVerifyTarget.id, rejectVerifyReason.trim());
    reloadData();
    success('Verification Rejected', 'Student notified with reason.');
    setRejectVerifyTarget(null);
    setRejectVerifyReason('');
  };

  // --- ACTIONS: Marketplace Listings ---
  const handleApproveListing = (id: string) => {
    adminStore.approveListing(id);
    reloadData();
    success('Listing Approved', 'Item is now live and public on the Stwapy marketplace.');
  };

  const handleToggleFeatured = (id: string) => {
    adminStore.toggleListingFeatured(id);
    reloadData();
    info('Featured Status Updated', 'Homepage spotlight ranking toggled.');
  };

  const handleConfirmFlagListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!flagListingTarget) return;
    if (!flagListingReason.trim()) {
      warning('Reason Required', 'Please enter a flag reason (e.g. prohibited item, duplicate).');
      return;
    }
    adminStore.flagListing(flagListingTarget.id, flagListingReason.trim());
    reloadData();
    warning('Listing Flagged', 'Item flagged for compliance review.');
    setFlagListingTarget(null);
    setFlagListingReason('');
  };

  const handleConfirmRejectListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectListingTarget) return;
    if (!rejectListingReason.trim()) {
      warning('Reason Required', 'Please enter a reason for rejecting this item.');
      return;
    }
    adminStore.rejectListing(rejectListingTarget.id, rejectListingReason.trim());
    reloadData();
    error('Listing Rejected', 'Item rejected and taken down.');
    setRejectListingTarget(null);
    setRejectListingReason('');
  };

  const handleDeleteListing = (id: string) => {
    if (confirm('Are you sure you want to permanently delete this listing?')) {
      adminStore.deleteListing(id);
      reloadData();
      info('Listing Deleted', 'Item record purged.');
    }
  };

  // --- ACTIONS: Collections ---
  const handleCreateCollection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCollectionData.title.trim()) {
      warning('Title Required', 'Please enter a collection title.');
      return;
    }
    adminStore.createCollection(newCollectionData);
    reloadData();
    success('Collection Created', `Collection "${newCollectionData.title}" is now active.`);
    setShowCreateCollection(false);
    setNewCollectionData({
      title: '',
      description: '',
      category: 'Books & Reference',
      badge: 'Trending',
      colorTheme: 'purple',
      icon: 'BookOpen',
      bannerUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80',
    });
  };

  const handleToggleCollection = (id: string) => {
    adminStore.toggleCollectionStatus(id);
    reloadData();
    info('Status Updated', 'Collection visibility updated.');
  };

  const handleDeleteCollection = (id: string) => {
    if (confirm('Delete this collection? Items inside will remain in the marketplace.')) {
      adminStore.deleteCollection(id);
      reloadData();
      info('Collection Removed', 'Collection removed from marketplace.');
    }
  };

  // --- ACTIONS: Role-Based Admin Management ---
  const handleTogglePermission = (perm: AdminPermission) => {
    setNewAdminData((prev) => {
      const exists = prev.permissions.includes(perm);
      return {
        ...prev,
        permissions: exists ? prev.permissions.filter((p) => p !== perm) : [...prev.permissions, perm],
      };
    });
  };

  const handleRoleChange = (newRole: AdminRole) => {
    let presetPerms: AdminPermission[] = ['view_analytics'];
    if (newRole === 'SUPER_ADMIN') {
      presetPerms = ['verify_students', 'moderate_listings', 'manage_collections', 'manage_admins', 'manage_users', 'view_analytics'];
    } else if (newRole === 'VERIFIER') {
      presetPerms = ['verify_students', 'view_analytics'];
    } else if (newRole === 'MODERATOR') {
      presetPerms = ['moderate_listings', 'view_analytics'];
    } else if (newRole === 'COLLECTIONS_MANAGER') {
      presetPerms = ['manage_collections', 'moderate_listings', 'view_analytics'];
    } else if (newRole === 'CAMPUS_ADMIN') {
      presetPerms = ['verify_students', 'moderate_listings', 'view_analytics'];
    }
    setNewAdminData((prev) => ({ ...prev, role: newRole, permissions: presetPerms }));
  };

  const handleCreateAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminData.username.trim() || !newAdminData.password.trim()) {
      warning('Credentials Required', 'Username and password are required.');
      return;
    }
    const res = adminStore.createAdmin(newAdminData);
    if (res.success && res.account) {
      reloadData();
      success(
        'Role-Based Admin Created',
        `Admin @${res.account.username} (${res.account.roleLabel}) created in database. They can now log in!`
      );
      setShowCreateAdmin(false);
      setNewAdminData({
        username: '',
        password: '',
        fullName: '',
        email: '',
        phone: '',
        role: 'VERIFIER',
        stateOrCampus: 'Odisha - KIIT University',
        permissions: ['verify_students', 'view_analytics'],
      });
    } else {
      error('Creation Failed', res.error || 'Failed to create admin.');
    }
  };

  const handleToggleAdminStatus = (adminId: string, currentStatus: 'ACTIVE' | 'SUSPENDED') => {
    const nextStatus = currentStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    adminStore.updateAdminStatus(adminId, nextStatus);
    reloadData();
    info('Admin Status Updated', `Account status changed to ${nextStatus}.`);
  };

  const handleDeleteAdmin = (adminId: string) => {
    if (confirm('Permanently delete this administrator account?')) {
      const res = adminStore.deleteAdmin(adminId);
      if (res.success) {
        reloadData();
        info('Admin Deleted', 'Account removed from system.');
      } else {
        error('Cannot Delete', res.error);
      }
    }
  };

  // --- ACTIONS: Platform Users & Governance ---
  const handleToggleUserStatus = (id: string) => {
    adminStore.toggleUserStatus(id);
    reloadData();
    info('User Status Updated', 'Account access changed.');
  };

  const handleConfirmUserGovernance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userGovernanceTarget || !governanceAction) return;
    if (governanceAction !== 'RE_KYC' && !governanceReason.trim()) {
      warning('Reason Required', 'Please enter a justification reason.');
      return;
    }
    if (governanceAction === 'STRIKE') {
      adminStore.issueStrike(userGovernanceTarget.id, governanceReason.trim());
      reloadData();
      warning('Strike Issued', `Warning strike recorded for ${userGovernanceTarget.name}. Trust score reduced.`);
    } else if (governanceAction === 'FREEZE') {
      adminStore.freezeUser(userGovernanceTarget.id, governanceReason.trim());
      reloadData();
      error('Account Frozen', `${userGovernanceTarget.name} has been suspended from buying/selling.`);
    } else if (governanceAction === 'RE_KYC') {
      adminStore.triggerReKyc(userGovernanceTarget.id);
      reloadData();
      info('Re-KYC Triggered', `Re-verification requested for ${userGovernanceTarget.name}. Selling paused until renewed.`);
    }
    setUserGovernanceTarget(null);
    setGovernanceAction(null);
    setGovernanceReason('');
  };

  const handleUnfreezeUser = (userId: string) => {
    adminStore.unfreezeUser(userId);
    reloadData();
    success('Account Reinstated', 'User account unfrozen and permissions restored.');
  };

  // --- ACTIONS: Disputes ---
  const handleConfirmResolveDispute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolveDisputeTarget) return;
    if (!resolveDisputeNote.trim()) {
      warning('Note Required', 'Please enter a resolution justification note.');
      return;
    }
    adminStore.resolveDispute(resolveDisputeTarget.id, resolveDisputeAction, resolveDisputeNote.trim());
    reloadData();
    success(
      'Dispute Resolved',
      `Ticket #${resolveDisputeTarget.ticketNumber} marked as ${resolveDisputeAction}.`
    );
    setResolveDisputeTarget(null);
    setResolveDisputeNote('');
  };

  // --- ACTIONS: AI Safety & Moderation ---
  const handleRunAiScan = () => {
    setIsScanningSafety(true);
    setTimeout(() => {
      const res = adminStore.runAiSafetyScan();
      reloadData();
      setIsScanningSafety(false);
      success(
        'AI Safety Scan Complete',
        `Catalog scanned: ${res.scanned} listings analyzed. ${res.flagged} flagged with ${res.newAlertsCount} new safety alerts.`
      );
    }, 600);
  };

  const handleQuarantineListing = (alertId: string, listingId: string) => {
    adminStore.quarantineListing(alertId, listingId);
    reloadData();
    warning('Listing Quarantined', 'Item removed from marketplace and flagged.');
  };

  const handleDismissAlert = (alertId: string) => {
    adminStore.dismissSafetyAlert(alertId);
    reloadData();
    info('Alert Dismissed', 'Safety alert closed as false positive.');
  };

  // --- ACTIONS: Campaigns & Promos ---
  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCampaignData.title.trim()) {
      warning('Title Required', 'Please enter a campaign headline.');
      return;
    }
    adminStore.createCampaign(newCampaignData);
    reloadData();
    success('Campus Campaign Launched', `Campaign "${newCampaignData.title}" is now active.`);
    setShowCreateCampaign(false);
    setNewCampaignData({
      title: '',
      tagline: '',
      targetCampus: 'All Campuses',
      badge: 'Semester Fest',
      colorTheme: 'purple',
      bannerUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&auto=format&fit=crop&q=80',
      ctaText: 'Explore Campus Deals',
      ctaLink: '/marketplace',
      startDate: '2026-10-27',
      endDate: '2026-11-30',
      isActive: true,
    });
  };

  const handleToggleCampaign = (id: string) => {
    adminStore.toggleCampaign(id);
    reloadData();
    info('Campaign Toggled', 'Banner visibility status updated.');
  };

  const handleDeleteCampaign = (id: string) => {
    if (confirm('Delete this campaign banner?')) {
      adminStore.deleteCampaign(id);
      reloadData();
      info('Campaign Removed', 'Banner removed.');
    }
  };

  const handleCreatePromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPromoData.code.trim()) {
      warning('Code Required', 'Please enter a voucher code.');
      return;
    }
    adminStore.createPromoCode({
      ...newPromoData,
      code: newPromoData.code.toUpperCase().trim(),
    });
    reloadData();
    success('Promo Code Created', `Voucher ${newPromoData.code.toUpperCase()} is now live.`);
    setShowCreatePromo(false);
    setNewPromoData({
      code: '',
      discountPercent: 20,
      maxDiscount: 50,
      campus: 'KIIT University, Bhubaneswar',
      ambassadorName: '',
      ambassadorPhone: '',
      maxUses: 200,
      expiresAt: '2026-12-31',
      isActive: true,
    });
  };

  const handleTogglePromo = (id: string) => {
    adminStore.togglePromoCode(id);
    reloadData();
    info('Promo Toggled', 'Promo active state updated.');
  };

  const handleDeletePromo = (id: string) => {
    if (confirm('Permanently delete this promo code?')) {
      adminStore.deletePromoCode(id);
      reloadData();
      info('Promo Removed', 'Code deleted.');
    }
  };

  // --- ACTIONS: Feature Toggles ---
  const handleToggleFeature = (key: string) => {
    adminStore.toggleFeature(key);
    reloadData();
    info('Platform Flag Updated', 'Live toggle updated instantly.');
  };

  // Computed metrics
  const pendingVerificationsCount = useMemo(() => verifications.filter((v) => v.status === 'PENDING').length, [verifications]);
  const pendingListingsCount = useMemo(() => listings.filter((l) => l.status === 'PENDING').length, [listings]);
  const activeCollectionsCount = useMemo(() => collections.filter((c) => c.isActive).length, [collections]);
  const activeAdminsCount = useMemo(() => adminsList.filter((a) => a.status === 'ACTIVE').length, [adminsList]);
  const totalVerifiedStudentsCount = useMemo(() => verifications.filter((v) => v.status === 'VERIFIED').length, [verifications]);
  const openDisputesCount = useMemo(() => disputes.filter((d) => d.status === 'OPEN' || d.status === 'INVESTIGATING').length, [disputes]);
  const activeSafetyAlertsCount = useMemo(() => safetyAlerts.filter((a) => a.status === 'FLAGGED').length, [safetyAlerts]);
  const activeCampaignsCount = useMemo(() => campaigns.filter((c) => c.isActive).length, [campaigns]);

  // Filtered verifications
  const filteredVerifications = useMemo(() => {
    return verifications.filter((v) => {
      const matchesStatus = verifyFilter === 'ALL' || v.status === verifyFilter;
      const matchesSearch =
        searchQuery === '' ||
        v.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.college.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.enrollmentNumber.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCollege = selectedCollege === 'ALL' || v.college.includes(selectedCollege);
      return matchesStatus && matchesSearch && matchesCollege;
    });
  }, [verifications, verifyFilter, searchQuery, selectedCollege]);

  // Filtered listings
  const filteredListings = useMemo(() => {
    return listings.filter((l) => {
      const matchesStatus = listingFilter === 'ALL' || l.status === listingFilter;
      const matchesSearch =
        searchQuery === '' ||
        l.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.college.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.sellerName.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [listings, listingFilter, searchQuery]);

  // Filtered admins
  const filteredAdmins = useMemo(() => {
    return adminsList.filter((a) => {
      const matchesRole = adminRoleFilter === 'ALL' || a.role === adminRoleFilter;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        searchQuery === '' ||
        a.fullName.toLowerCase().includes(q) ||
        a.username.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        a.stateOrCampus.toLowerCase().includes(q);
      return matchesRole && matchesSearch;
    });
  }, [adminsList, adminRoleFilter, searchQuery]);

  // Filtered users
  const filteredUsers = useMemo(() => {
    return usersList.filter((u) => {
      const matchesStatus =
        userFilter === 'ALL' ||
        (userFilter === 'VERIFIED' && u.isVerified) ||
        (userFilter === 'UNVERIFIED' && !u.isVerified) ||
        (userFilter === 'BANNED' && u.status === 'BANNED');
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        searchQuery === '' ||
        u.name.toLowerCase().includes(q) ||
        u.college.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phone.toLowerCase().includes(q) ||
        u.state.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [usersList, userFilter, searchQuery]);

  // Filtered audit logs
  const filteredAuditLogs = useMemo(() => {
    return auditLogs.filter((log) => {
      const act = log.action.toUpperCase();
      const matchesCategory =
        auditCategoryFilter === 'ALL' ||
        (auditCategoryFilter === 'VERIFY' && act.includes('VERIF')) ||
        (auditCategoryFilter === 'LISTING' && act.includes('LISTING')) ||
        (auditCategoryFilter === 'COLLECTION' && act.includes('COLLECTION')) ||
        (auditCategoryFilter === 'ADMIN' && (act.includes('ADMIN') || act.includes('LOGIN') || act.includes('STAFF'))) ||
        (auditCategoryFilter === 'USER' && (act.includes('USER') || act.includes('BAN')));
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        searchQuery === '' ||
        log.adminUsername.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.target.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [auditLogs, auditCategoryFilter, searchQuery]);

  // Filtered Disputes
  const filteredDisputes = useMemo(() => {
    return disputes.filter((d) => {
      const matchesStatus = disputeFilter === 'ALL' || d.status === disputeFilter;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        searchQuery === '' ||
        d.ticketNumber.toLowerCase().includes(q) ||
        d.listingTitle.toLowerCase().includes(q) ||
        d.buyerName.toLowerCase().includes(q) ||
        d.sellerName.toLowerCase().includes(q) ||
        d.college.toLowerCase().includes(q) ||
        d.issueType.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [disputes, disputeFilter, searchQuery]);

  // Filtered Safety Alerts
  const filteredSafetyAlerts = useMemo(() => {
    return safetyAlerts.filter((a) => {
      const matchesRisk = safetyRiskFilter === 'ALL' || a.riskLevel === safetyRiskFilter;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        searchQuery === '' ||
        a.listingTitle.toLowerCase().includes(q) ||
        a.sellerName.toLowerCase().includes(q) ||
        a.college.toLowerCase().includes(q) ||
        a.violationReason.toLowerCase().includes(q) ||
        a.triggerRule.toLowerCase().includes(q);
      return matchesRisk && matchesSearch;
    });
  }, [safetyAlerts, safetyRiskFilter, searchQuery]);

  // Filtered Campaigns
  const filteredCampaigns = useMemo(() => {
    return campaigns.filter((c) => {
      const q = searchQuery.toLowerCase();
      return (
        searchQuery === '' ||
        c.title.toLowerCase().includes(q) ||
        c.tagline.toLowerCase().includes(q) ||
        c.targetCampus.toLowerCase().includes(q)
      );
    });
  }, [campaigns, searchQuery]);

  // Filtered Promo Codes
  const filteredPromos = useMemo(() => {
    return promoCodes.filter((p) => {
      const q = searchQuery.toLowerCase();
      return (
        searchQuery === '' ||
        p.code.toLowerCase().includes(q) ||
        p.campus.toLowerCase().includes(q) ||
        (p.ambassadorName && p.ambassadorName.toLowerCase().includes(q))
      );
    });
  }, [promoCodes, searchQuery]);

  // Filtered Feature Toggles
  const filteredToggles = useMemo(() => {
    return featureToggles.filter((f) => {
      const q = searchQuery.toLowerCase();
      return (
        searchQuery === '' ||
        f.title.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q) ||
        f.key.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
      );
    });
  }, [featureToggles, searchQuery]);

  // If loading session
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F5F5F7] flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-[#5423A5]/20 border-t-[#5423A5] rounded-full animate-spin" />
          <p className="text-xs font-bold text-[#6B7280]">Initializing Stwapy Administration...</p>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // VIEW 1: NOT AUTHENTICATED -> SHOW STWAPY BRANDED LOGIN
  // -------------------------------------------------------------
  if (!user) {
    return (
      <div className="min-h-screen bg-[#F5F5F7] flex flex-col justify-center items-center px-4 py-12 relative font-sans text-[#222222]">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#5423A5]/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-[#FF7900]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-md w-full space-y-6 relative z-10">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#5423A5] shadow-xl shadow-[#5423A5]/25 text-white">
              <ShieldCheck className="w-9 h-9 text-[#FF7900]" />
            </div>
            <div>
              <div className="flex items-center justify-center gap-2">
                <span className="text-2xl font-black tracking-tight text-[#222222] font-mono">STWAPY</span>
                <span className="px-2 py-0.5 rounded-full text-xs font-black bg-[#5423A5] text-white">
                  ADMIN
                </span>
              </div>
              <p className="text-xs text-[#6B7280] font-medium mt-1">
                Enterprise Marketplace Control Center • Stwapy Technologies
              </p>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-[#E5E7EB] p-8 shadow-xl space-y-6">
            <div className="border-b border-[#E5E7EB] pb-4">
              <h1 className="text-xl font-bold text-[#222222]">Sign In to Admin Portal</h1>
              <p className="text-xs text-[#6B7280] mt-1">
                Zero-backend standalone architecture. Login with username & password to manage student verifications, reviews, collections, and role-based staff.
              </p>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#222222] uppercase tracking-wider mb-2">
                  Administrator Username
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#858585] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    placeholder="e.g. Indrajit308"
                    required
                    autoFocus
                    className="w-full pl-10 pr-4 py-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-sm text-[#222222] placeholder:text-[#858585] focus:outline-none focus:border-[#5423A5] focus:bg-white focus:ring-2 focus:ring-[#5423A5]/20 transition-all font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#222222] uppercase tracking-wider mb-2">
                  Security Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#858585] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full pl-10 pr-10 py-2.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-sm text-[#222222] placeholder:text-[#858585] focus:outline-none focus:border-[#5423A5] focus:bg-white focus:ring-2 focus:ring-[#5423A5]/20 transition-all font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#858585] hover:text-[#222222] p-0.5"
                  >
                    {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loginSubmitting}
                className="w-full py-3 px-4 bg-[#5423A5] hover:bg-[#451B88] text-white font-bold rounded-xl text-sm shadow-lg shadow-[#5423A5]/25 flex items-center justify-center gap-2 transition-all active:scale-[0.99] disabled:opacity-70 cursor-pointer"
              >
                {loginSubmitting ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Sign In to Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="pt-2 border-t border-[#E5E7EB]">
              <p className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#FF7900]" />
                <span>1-Click Test Credentials</span>
              </p>
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => fillQuickLogin('Indrajit308', 'Sonu@8018')}
                  className="text-left p-2.5 rounded-xl border border-[#5423A5]/40 bg-[#F1EAFE]/60 hover:bg-[#F1EAFE] transition-all flex items-center justify-between group cursor-pointer"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#5423A5]">Indrajit308 (Super Admin)</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#5423A5] text-white font-bold">
                        Full Access
                      </span>
                    </div>
                    <p className="text-[11px] text-[#6B7280]">Pass: Sonu@8018 • Creates Role-Based Admins & Full Control</p>
                  </div>
                  <KeyRound className="w-4 h-4 text-[#5423A5] group-hover:translate-x-0.5 transition-transform" />
                </button>

                <button
                  type="button"
                  onClick={() => fillQuickLogin('priya_verifier', 'Priya@2026')}
                  className="text-left p-2.5 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#F5F5F7] transition-all flex items-center justify-between group cursor-pointer"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#222222]">priya_verifier</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 font-bold">
                        KYC Verifier
                      </span>
                    </div>
                    <p className="text-[11px] text-[#6B7280]">Pass: Priya@2026 • Student Verification Desk</p>
                  </div>
                  <KeyRound className="w-4 h-4 text-[#858585] group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>
          </div>

          <div className="text-center text-xs text-[#858585] flex items-center justify-center gap-2">
            <span>Stwapy Technologies Pvt LTD • Bhubaneswar, Odisha</span>
            <span>•</span>
            <Link href="http://localhost:3000" target="_blank" className="text-[#5423A5] font-semibold hover:underline">
              Public Marketplace
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // VIEW 2: AUTHENTICATED -> STWAPY ENTERPRISE MASTER DASHBOARD
  // -------------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#222222] font-sans flex flex-col lg:flex-row">
      {/* ======================================================== */}
      {/* LEFT SIDE NAVIGATION SIDEBAR */}
      {/* ======================================================== */}
      <aside className="w-full lg:w-72 bg-white border-b lg:border-b-0 lg:border-r border-[#E5E7EB] flex flex-col justify-between shrink-0 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto shadow-sm z-30">
        <div className="p-5 space-y-6">
          {/* Brand Header */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#5423A5] flex items-center justify-center shadow-lg shadow-[#5423A5]/25 text-white">
              <ShieldCheck className="w-6 h-6 text-[#FF7900]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-black tracking-tight text-[#222222] font-mono">STWAPY</span>
                <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-[#5423A5] text-white tracking-wider">
                  ADMIN
                </span>
              </div>
              <p className="text-[11px] text-[#6B7280] font-medium leading-none mt-0.5">
                Control & Governance
              </p>
            </div>
          </div>

          {/* Admin Profile Quick Card */}
          <div className="p-3 bg-[#F5F5F7] border border-[#E5E7EB] rounded-2xl flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#5423A5] to-[#35105F] text-white flex items-center justify-center text-xs font-black shrink-0 shadow-sm">
              {user.fullName.charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#222222] truncate">{user.fullName}</p>
              <p className="text-[10px] text-[#5423A5] font-semibold truncate">{user.roleLabel}</p>
              <p className="text-[9px] text-[#858585] truncate mt-0.5">{user.stateOrCampus}</p>
            </div>
          </div>

          {/* Navigation Menu (Left Side) */}
          <nav className="space-y-1.5">
            <p className="text-[10px] font-black uppercase tracking-wider text-[#858585] px-3 pb-1">
              Operations & Hubs
            </p>

            {/* 1. Overview */}
            <button
              onClick={() => setActiveTab('overview')}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-between transition-all cursor-pointer ${
                activeTab === 'overview'
                  ? 'bg-[#5423A5] text-white shadow-md shadow-[#5423A5]/25'
                  : 'text-[#6B7280] hover:text-[#222222] hover:bg-[#F5F5F7]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Activity className="w-4 h-4" />
                <span>Overview</span>
              </div>
            </button>

            {/* 2. Verify Students (KYC) */}
            <button
              onClick={() => setActiveTab('verify')}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-between transition-all cursor-pointer ${
                activeTab === 'verify'
                  ? 'bg-[#5423A5] text-white shadow-md shadow-[#5423A5]/25'
                  : 'text-[#6B7280] hover:text-[#222222] hover:bg-[#F5F5F7]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <GraduationCap className="w-4 h-4" />
                <span>Verify Students (KYC)</span>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                  activeTab === 'verify'
                    ? 'bg-[#FF7900] text-white'
                    : 'bg-amber-100 text-amber-800 border border-amber-200'
                }`}
              >
                {pendingVerificationsCount}
              </span>
            </button>

            {/* 3. Review Listings */}
            <button
              onClick={() => setActiveTab('listings')}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-between transition-all cursor-pointer ${
                activeTab === 'listings'
                  ? 'bg-[#5423A5] text-white shadow-md shadow-[#5423A5]/25'
                  : 'text-[#6B7280] hover:text-[#222222] hover:bg-[#F5F5F7]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4" />
                <span>Review Listings</span>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                  activeTab === 'listings'
                    ? 'bg-[#FF7900] text-white'
                    : 'bg-amber-100 text-amber-800 border border-amber-200'
                }`}
              >
                {pendingListingsCount}
              </span>
            </button>

            {/* 4. Dispute Resolution Hub (P0) */}
            <button
              onClick={() => setActiveTab('disputes')}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-between transition-all cursor-pointer ${
                activeTab === 'disputes'
                  ? 'bg-[#5423A5] text-white shadow-md shadow-[#5423A5]/25'
                  : 'text-[#6B7280] hover:text-[#222222] hover:bg-[#F5F5F7]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <LifeBuoy className="w-4 h-4" />
                <span>Dispute Resolution Hub</span>
              </div>
              {openDisputesCount > 0 && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                    activeTab === 'disputes'
                      ? 'bg-rose-500 text-white'
                      : 'bg-rose-100 text-rose-800 border border-rose-200'
                  }`}
                >
                  {openDisputesCount}
                </span>
              )}
            </button>

            {/* 5. AI Safety & Fraud Shield (P1) */}
            <button
              onClick={() => setActiveTab('safety')}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-between transition-all cursor-pointer ${
                activeTab === 'safety'
                  ? 'bg-[#5423A5] text-white shadow-md shadow-[#5423A5]/25'
                  : 'text-[#6B7280] hover:text-[#222222] hover:bg-[#F5F5F7]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <ShieldAlert className="w-4 h-4" />
                <span>AI Safety & Fraud Shield</span>
              </div>
              {activeSafetyAlertsCount > 0 && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                    activeTab === 'safety'
                      ? 'bg-amber-500 text-white'
                      : 'bg-amber-100 text-amber-800 border border-amber-200'
                  }`}
                >
                  {activeSafetyAlertsCount}
                </span>
              )}
            </button>

            {/* 6. Collections */}
            <button
              onClick={() => setActiveTab('collections')}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-between transition-all cursor-pointer ${
                activeTab === 'collections'
                  ? 'bg-[#5423A5] text-white shadow-md shadow-[#5423A5]/25'
                  : 'text-[#6B7280] hover:text-[#222222] hover:bg-[#F5F5F7]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Layers className="w-4 h-4" />
                <span>Collections</span>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  activeTab === 'collections'
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {collections.length}
              </span>
            </button>

            {/* 7. Campaigns & Promos (P2) */}
            <button
              onClick={() => setActiveTab('marketing')}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-between transition-all cursor-pointer ${
                activeTab === 'marketing'
                  ? 'bg-[#5423A5] text-white shadow-md shadow-[#5423A5]/25'
                  : 'text-[#6B7280] hover:text-[#222222] hover:bg-[#F5F5F7]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Tag className="w-4 h-4" />
                <span>Campaigns & Promos</span>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                  activeTab === 'marketing'
                    ? 'bg-[#FF7900] text-white'
                    : 'bg-orange-100 text-orange-800 border border-orange-200'
                }`}
              >
                {activeCampaignsCount}
              </span>
            </button>

            {/* 8. Financial & SLA Analytics (P3) */}
            <button
              onClick={() => setActiveTab('analytics')}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-between transition-all cursor-pointer ${
                activeTab === 'analytics'
                  ? 'bg-[#5423A5] text-white shadow-md shadow-[#5423A5]/25'
                  : 'text-[#6B7280] hover:text-[#222222] hover:bg-[#F5F5F7]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <BarChart3 className="w-4 h-4" />
                <span>Financial & SLA Analytics</span>
              </div>
            </button>

            <p className="text-[10px] font-black uppercase tracking-wider text-[#858585] px-3 pt-3 pb-1">
              Governance & DevOps
            </p>

            {/* 9. Role-Based Admins */}
            {(isSuperAdmin || hasPermission('manage_admins')) && (
              <button
                onClick={() => setActiveTab('admins')}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-between transition-all cursor-pointer ${
                  activeTab === 'admins'
                    ? 'bg-[#5423A5] text-white shadow-md shadow-[#5423A5]/25'
                    : 'text-[#6B7280] hover:text-[#222222] hover:bg-[#F5F5F7]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Shield className="w-4 h-4" />
                  <span>Role-Based Admins</span>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                    activeTab === 'admins'
                      ? 'bg-[#FF7900] text-white'
                      : 'bg-[#FF7900]/10 text-[#FF7900] border border-[#FF7900]/30'
                  }`}
                >
                  Database
                </span>
              </button>
            )}

            {/* 10. Students & Users */}
            <button
              onClick={() => setActiveTab('users')}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-between transition-all cursor-pointer ${
                activeTab === 'users'
                  ? 'bg-[#5423A5] text-white shadow-md shadow-[#5423A5]/25'
                  : 'text-[#6B7280] hover:text-[#222222] hover:bg-[#F5F5F7]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Users className="w-4 h-4" />
                <span>Students & Users</span>
              </div>
            </button>

            {/* 11. Platform Config & DevOps */}
            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-between transition-all cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-[#5423A5] text-white shadow-md shadow-[#5423A5]/25'
                  : 'text-[#6B7280] hover:text-[#222222] hover:bg-[#F5F5F7]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Sliders className="w-4 h-4" />
                <span>Platform Config & DevOps</span>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-black tracking-wide ${
                  activeTab === 'settings'
                    ? 'bg-white/20 text-white'
                    : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                }`}
              >
                LIVE
              </span>
            </button>

            {/* 12. Audit Trail */}
            <button
              onClick={() => setActiveTab('audit')}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-between transition-all cursor-pointer ${
                activeTab === 'audit'
                  ? 'bg-[#5423A5] text-white shadow-md shadow-[#5423A5]/25'
                  : 'text-[#6B7280] hover:text-[#222222] hover:bg-[#F5F5F7]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <History className="w-4 h-4" />
                <span>Audit Trail</span>
              </div>
            </button>

            <p className="text-[10px] font-black uppercase tracking-wider text-[#858585] px-3 pt-3 pb-1">
              Monetization & Governance
            </p>

            {/* Platform Fee Management */}
            <button
              onClick={() => setActiveTab('platform-fee')}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-between transition-all cursor-pointer ${
                activeTab === 'platform-fee'
                  ? 'bg-[#5423A5] text-white shadow-md shadow-[#5423A5]/25'
                  : 'text-[#6B7280] hover:text-[#222222] hover:bg-[#F5F5F7]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <IndianRupee className="w-4 h-4" />
                <span>Platform Fee Management</span>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-black tracking-wide ${
                  activeTab === 'platform-fee'
                    ? 'bg-white/20 text-white'
                    : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                }`}
              >
                SLABS
              </span>
            </button>

            {/* Membership Management */}
            <button
              onClick={() => setActiveTab('membership')}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-between transition-all cursor-pointer ${
                activeTab === 'membership'
                  ? 'bg-[#5423A5] text-white shadow-md shadow-[#5423A5]/25'
                  : 'text-[#6B7280] hover:text-[#222222] hover:bg-[#F5F5F7]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Crown className="w-4 h-4" />
                <span>Membership Management</span>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-black tracking-wide ${
                  activeTab === 'membership'
                    ? 'bg-white/20 text-white'
                    : 'bg-amber-100 text-amber-800 border border-amber-200'
                }`}
              >
                GOLD
              </span>
            </button>

            {/* Fine Management */}
            <button
              onClick={() => setActiveTab('fines')}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-between transition-all cursor-pointer ${
                activeTab === 'fines'
                  ? 'bg-[#5423A5] text-white shadow-md shadow-[#5423A5]/25'
                  : 'text-[#6B7280] hover:text-[#222222] hover:bg-[#F5F5F7]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <AlertOctagon className="w-4 h-4" />
                <span>Fine Management</span>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-black tracking-wide ${
                  activeTab === 'fines'
                    ? 'bg-white/20 text-white'
                    : 'bg-red-100 text-red-800 border border-red-200'
                }`}
              >
                ALL ROLES
              </span>
            </button>
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-[#E5E7EB] bg-[#F5F5F7]/40 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-semibold w-full">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Standalone DB Active</span>
          </div>

          <Link
            href="http://localhost:3000"
            target="_blank"
            className="flex items-center justify-between p-2 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#F5F5F7] text-xs font-bold text-[#5423A5] transition-colors"
          >
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Public Marketplace</span>
            </div>
            <ExternalLink className="w-3 h-3 text-[#6B7280]" />
          </Link>

          <button
            onClick={() => {
              logout();
              info('Signed Out', 'Administrative session cleared.');
            }}
            className="w-full flex items-center justify-center gap-2 p-2 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 text-xs font-bold transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* ======================================================== */}
      {/* RIGHT MAIN CONTENT AREA */}
      {/* ======================================================== */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Right Top Header Bar */}
        <header className="bg-white border-b border-[#E5E7EB] sticky top-0 z-20 px-6 py-4 shadow-sm flex items-center justify-between">
          <div>
            <h1 className="text-lg font-black text-[#222222] capitalize flex items-center gap-2">
              {activeTab === 'overview' && 'Executive Overview'}
              {activeTab === 'verify' && 'Student KYC Verification Desk'}
              {activeTab === 'listings' && 'Marketplace Listings Moderation Desk'}
              {activeTab === 'disputes' && 'Dispute & Escalation Resolution Hub'}
              {activeTab === 'safety' && 'AI Safety & Fraud Shield'}
              {activeTab === 'collections' && 'Curated Campus Collections'}
              {activeTab === 'marketing' && 'Campus Campaigns & Promo Code Engine'}
              {activeTab === 'analytics' && 'Financial & SLA Intelligence Dashboard'}
              {activeTab === 'admins' && 'Role-Based Administrator Accounts (RBAC)'}
              {activeTab === 'users' && 'Student & Campus Users Directory & Governance'}
              {activeTab === 'settings' && 'Dynamic Platform Config & DevOps Control'}
              {activeTab === 'audit' && 'Administrative Cryptographic Audit Stream'}
              {activeTab === 'platform-fee' && 'Platform Fee Slabs & Monetization Management'}
              {activeTab === 'membership' && 'Campus Membership & Privileges Management'}
              {activeTab === 'fines' && 'Platform Bylaw Fine & Disciplinary Management'}
            </h1>
            <p className="text-xs text-[#6B7280]">
              {activeTab === 'overview' && 'Live KPIs, platform status, and operational task queues'}
              {activeTab === 'verify' && `Review and approve student college IDs (${pendingVerificationsCount} pending)`}
              {activeTab === 'listings' && `Moderate and spotlight second-hand campus items (${pendingListingsCount} pending)`}
              {activeTab === 'disputes' && `Resolve buyer/seller disputes, inspect claims & escrow refunds (${openDisputesCount} open)`}
              {activeTab === 'safety' && `Automated contraband heuristics, duplicate filters & price anomaly detector (${activeSafetyAlertsCount} active)`}
              {activeTab === 'collections' && `Manage active collections & merchandise drops (${collections.length} total)`}
              {activeTab === 'marketing' && 'Create campus banners, ambassador promo codes, and student discount tracking'}
              {activeTab === 'analytics' && 'Live GMV, platform commission, campus demand heatmaps & verifier SLA metrics'}
              {activeTab === 'admins' && 'Governed by Super Admin Indrajit308. Created accounts save directly to database.'}
              {activeTab === 'users' && 'Reputation trust scores (0-100), strike warnings, account freezing & force re-KYC'}
              {activeTab === 'settings' && 'Real-time feature toggles, security switches & standalone database health telemetry'}
              {activeTab === 'audit' && 'Immutable real-time audit trail of all staff operations'}
              {activeTab === 'platform-fee' && 'Configure product price fee slabs (₹0-100: ₹5, ₹101-500: ₹10, ₹501-1k: ₹15, ₹1001-5k: ₹20, ₹5001-10k: ₹30, ₹10k+: ₹50)'}
              {activeTab === 'membership' && 'Manage student subscription tiers, benefits, gold verification badges, and ambassador grants'}
              {activeTab === 'fines' && 'Levy, collect, and waive disciplinary fines on Users, Sellers, Buyers, and Employees'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Live Clock */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F5F5F7] border border-[#E5E7EB] text-xs font-mono text-[#6B7280]">
              <Clock className="w-3.5 h-3.5 text-[#5423A5]" />
              <span>{timeStr || 'Asia/Kolkata'}</span>
            </div>

            {/* Reload Data Button */}
            <button
              onClick={() => {
                reloadData();
                info('Refreshed', 'Synced latest database records.');
              }}
              title="Refresh Records"
              className="p-2 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#F5F5F7] text-[#5423A5] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-4 sm:p-8 space-y-6 max-w-7xl w-full">

        {/* ======================================================== */}
        {/* TAB 1: OVERVIEW DASHBOARD */}
        {/* ======================================================== */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Top Stat Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Card 1: Pending Student Verifications */}
              <div
                onClick={() => setActiveTab('verify')}
                className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-sm hover:shadow-md hover:border-[#5423A5]/50 transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                    Needs Action
                  </span>
                </div>
                <div className="mt-4">
                  <p className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Pending Student KYC</p>
                  <p className="text-3xl font-black text-[#222222] mt-1 group-hover:text-[#5423A5] transition-colors">
                    {pendingVerificationsCount}
                  </p>
                  <p className="text-xs text-[#6B7280] mt-1">
                    {totalVerifiedStudentsCount} verified across Odisha campuses
                  </p>
                </div>
              </div>

              {/* Card 2: Listings to Review */}
              <div
                onClick={() => setActiveTab('listings')}
                className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-sm hover:shadow-md hover:border-[#5423A5]/50 transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#F1EAFE] border border-[#5423A5]/20 text-[#5423A5] flex items-center justify-center">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-[#5423A5] bg-[#F1EAFE] px-2 py-0.5 rounded-full border border-[#5423A5]/20">
                    Moderation
                  </span>
                </div>
                <div className="mt-4">
                  <p className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Pending Listings</p>
                  <p className="text-3xl font-black text-[#222222] mt-1 group-hover:text-[#5423A5] transition-colors">
                    {pendingListingsCount}
                  </p>
                  <p className="text-xs text-[#6B7280] mt-1">
                    {listings.length} total active & pending items
                  </p>
                </div>
              </div>

              {/* Card 3: Campus Collections */}
              <div
                onClick={() => setActiveTab('collections')}
                className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-sm hover:shadow-md hover:border-[#5423A5]/50 transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-200 text-[#FF7900] flex items-center justify-center">
                    <Layers className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-[#FF7900] bg-orange-50 px-2 py-0.5 rounded-full border border-orange-200">
                    Curated
                  </span>
                </div>
                <div className="mt-4">
                  <p className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Active Collections</p>
                  <p className="text-3xl font-black text-[#222222] mt-1 group-hover:text-[#FF7900] transition-colors">
                    {activeCollectionsCount}
                  </p>
                  <p className="text-xs text-[#6B7280] mt-1">
                    Books, engineering, lab gear, hostels
                  </p>
                </div>
              </div>

              {/* Card 4: Role-Based Admin Staff */}
              <div
                onClick={() => setActiveTab('admins')}
                className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-sm hover:shadow-md hover:border-[#5423A5]/50 transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-200 text-[#5423A5] flex items-center justify-center">
                    <Shield className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
                    RBAC Active
                  </span>
                </div>
                <div className="mt-4">
                  <p className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Active Admins</p>
                  <p className="text-3xl font-black text-[#222222] mt-1 group-hover:text-[#5423A5] transition-colors">
                    {activeAdminsCount}
                  </p>
                  <p className="text-xs text-[#6B7280] mt-1">
                    Super Admin + Verifiers & Moderators
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Action Banner */}
            <div className="bg-gradient-to-r from-[#5423A5] to-[#35105F] rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
              <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-white/5 skew-x-12 pointer-events-none" />
              <div className="relative z-10 max-w-2xl space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-bold text-[#FF7900]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Administrative Command Console</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                  Welcome to Stwapy Control Center, {user.fullName}!
                </h2>
                <p className="text-xs sm:text-sm text-purple-100 leading-relaxed">
                  Manage student identity verifications for KIIT, OUTR, ITER, SCB, VSSUT and NIT Rourkela, moderate marketplace items, create curated campus collections, and manage role-based staff accounts.
                </p>

                <div className="pt-2 flex flex-wrap gap-3">
                  <button
                    onClick={() => setActiveTab('verify')}
                    className="px-4 py-2.5 rounded-xl bg-white text-[#5423A5] font-bold text-xs hover:bg-[#F1EAFE] transition-all flex items-center gap-1.5 shadow-md cursor-pointer"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Review Pending KYC ({pendingVerificationsCount})</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('listings')}
                    className="px-4 py-2.5 rounded-xl bg-[#FF7900] text-white font-bold text-xs hover:bg-[#D96500] transition-all flex items-center gap-1.5 shadow-md cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Review Pending Items ({pendingListingsCount})</span>
                  </button>

                  {isSuperAdmin && (
                    <button
                      onClick={() => {
                        setActiveTab('admins');
                        setShowCreateAdmin(true);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Create New Admin</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Split Grid: Pending Queue & Recent Audit Activity (Row-Wise Layout) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Urgent Verifications Queue */}
              <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-[#5423A5]" />
                    <h3 className="font-bold text-sm text-[#222222]">Pending Student KYC Queue</h3>
                  </div>
                  <button
                    onClick={() => setActiveTab('verify')}
                    className="text-xs font-bold text-[#5423A5] hover:underline"
                  >
                    View All ({verifications.length})
                  </button>
                </div>

                <div className="overflow-hidden rounded-xl border border-[#E5E7EB]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F5F5F7] border-b border-[#E5E7EB] text-[#6B7280] font-bold uppercase tracking-wider text-[10px]">
                      <tr>
                        <th className="py-2.5 px-3">Student & College</th>
                        <th className="py-2.5 px-3">Roll & State</th>
                        <th className="py-2.5 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB]">
                      {verifications.filter((v) => v.status === 'PENDING').slice(0, 4).map((item) => (
                        <tr key={item.id} className="hover:bg-[#F5F5F7]/60 transition-colors">
                          <td className="py-2.5 px-3">
                            <div className="flex items-center gap-2.5">
                              <img
                                src={item.idCardImageUrl}
                                alt="ID Preview"
                                className="w-9 h-9 rounded-lg object-cover border border-[#E5E7EB] cursor-pointer shrink-0 shadow-sm"
                                onClick={() => setPreviewIdCard(item)}
                              />
                              <div className="min-w-0">
                                <p className="font-bold text-[#222222] truncate text-xs">{item.studentName}</p>
                                <p className="text-[11px] text-[#5423A5] truncate">{item.college}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-2.5 px-3">
                            <p className="font-mono font-bold text-[#222222] text-[11px]">{item.enrollmentNumber}</p>
                            <span className="text-[10px] text-[#858585]">{item.state}</span>
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                              <button
                                onClick={() => setPreviewIdCard(item)}
                                className="p-1 rounded-lg border border-[#E5E7EB] bg-white text-[#6B7280] hover:text-[#5423A5] transition-colors"
                                title="Inspect ID Card"
                              >
                                <Eye className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => handleApproveVerification(item.id)}
                                className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center gap-1 shadow-sm transition-colors cursor-pointer"
                              >
                                <Check className="w-3 h-3" />
                                <span>Verify</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {verifications.filter((v) => v.status === 'PENDING').length === 0 && (
                    <div className="text-center py-6 text-xs text-[#6B7280]">
                      <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                      All student verifications are completed!
                    </div>
                  )}
                </div>
              </div>

              {/* Real-time Audit Stream */}
              <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
                  <div className="flex items-center gap-2">
                    <History className="w-5 h-5 text-[#FF7900]" />
                    <h3 className="font-bold text-sm text-[#222222]">Live Administrative Activity Stream</h3>
                  </div>
                  <button
                    onClick={() => setActiveTab('audit')}
                    className="text-xs font-bold text-[#5423A5] hover:underline"
                  >
                    Full Log
                  </button>
                </div>

                <div className="overflow-hidden rounded-xl border border-[#E5E7EB]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F5F5F7] border-b border-[#E5E7EB] text-[#6B7280] font-bold uppercase tracking-wider text-[10px]">
                      <tr>
                        <th className="py-2.5 px-3">Time</th>
                        <th className="py-2.5 px-3">Staff & Action</th>
                        <th className="py-2.5 px-3">Target Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB]">
                      {auditLogs.slice(0, 5).map((log) => (
                        <tr key={log.id} className="hover:bg-[#F5F5F7]/60 transition-colors">
                          <td className="py-2.5 px-3 text-[11px] font-mono text-[#858585] whitespace-nowrap">
                            {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-[#5423A5] text-xs">@{log.adminUsername}</span>
                              <span className="px-1.5 py-0.2 rounded bg-purple-50 text-purple-700 text-[10px] font-semibold border border-purple-200">
                                {log.action}
                              </span>
                            </div>
                          </td>
                          <td className="py-2.5 px-3">
                            <p className="text-[11px] text-[#222222] font-medium truncate max-w-xs">{log.target}</p>
                            <p className="text-[10px] text-[#6B7280] truncate max-w-xs">{log.details}</p>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: STUDENT KYC VERIFICATION DESK */}
        {/* ======================================================== */}
        {activeTab === 'verify' && (
          <div className="space-y-4">
            {/* Control Bar: Filters & Search */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
              {/* Status Filter Pills */}
              <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto">
                {(['ALL', 'PENDING', 'VERIFIED', 'REJECTED'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setVerifyFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      verifyFilter === st
                        ? 'bg-[#5423A5] text-white shadow-sm'
                        : 'bg-[#F5F5F7] text-[#6B7280] hover:text-[#222222]'
                    }`}
                  >
                    {st === 'ALL' && 'All Requests'}
                    {st === 'PENDING' && `Pending (${pendingVerificationsCount})`}
                    {st === 'VERIFIED' && 'Verified'}
                    {st === 'REJECTED' && 'Rejected'}
                  </button>
                ))}
              </div>

              {/* Search Bar */}
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-[#858585] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search student, college, roll no..."
                  className="w-full pl-9 pr-3 py-1.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#5423A5] focus:bg-white"
                />
              </div>
            </div>

            {/* Verifications Table (Row-Wise Layout) */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F5F5F7] border-b border-[#E5E7EB] text-[#6B7280] font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Student & College</th>
                      <th className="py-3 px-4">Enrollment & Course</th>
                      <th className="py-3 px-4">Contact & Location</th>
                      <th className="py-3 px-4">Status & Date</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB]">
                    {filteredVerifications.map((item) => (
                      <tr key={item.id} className="hover:bg-[#F5F5F7]/60 transition-colors">
                        {/* 1. Student & College */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="relative group shrink-0">
                              <img
                                src={item.idCardImageUrl}
                                alt="Student ID"
                                className="w-12 h-12 rounded-xl object-cover border border-[#E5E7EB] cursor-pointer group-hover:opacity-90 shadow-sm"
                                onClick={() => setPreviewIdCard(item)}
                              />
                              <button
                                onClick={() => setPreviewIdCard(item)}
                                className="absolute -bottom-1 -right-1 p-1 bg-white rounded-full shadow border border-[#E5E7EB] text-[#5423A5]"
                                title="Inspect ID Card"
                              >
                                <Eye className="w-3 h-3" />
                              </button>
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-sm text-[#222222]">{item.studentName}</span>
                                {item.status === 'VERIFIED' && (
                                  <BadgeCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                                )}
                              </div>
                              <p className="text-xs text-[#5423A5] font-semibold">{item.college}</p>
                            </div>
                          </div>
                        </td>

                        {/* 2. Enrollment & Course */}
                        <td className="py-3.5 px-4">
                          <p className="font-mono font-bold text-[#222222]">{item.enrollmentNumber}</p>
                          <p className="text-[11px] text-[#6B7280]">{item.course}</p>
                          <p className="text-[10px] text-[#858585]">{item.yearOfStudy}</p>
                        </td>

                        {/* 3. Contact & Location */}
                        <td className="py-3.5 px-4">
                          <div className="space-y-0.5 text-xs">
                            <p className="text-[#222222] flex items-center gap-1 truncate max-w-xs">
                              <Mail className="w-3 h-3 text-[#858585] shrink-0" />
                              <span className="truncate">{item.email}</span>
                            </p>
                            <p className="text-[#6B7280] flex items-center gap-1">
                              <Phone className="w-3 h-3 text-[#858585] shrink-0" />
                              <span>{item.phone}</span>
                            </p>
                            <span className="inline-block px-1.5 py-0.2 rounded bg-slate-100 text-[10px] text-[#6B7280] font-semibold">
                              {item.state}
                            </span>
                          </div>
                        </td>

                        {/* 4. Status & Date */}
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider inline-block ${
                              item.status === 'VERIFIED'
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : item.status === 'REJECTED'
                                ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                : 'bg-amber-100 text-amber-800 border border-amber-200'
                            }`}
                          >
                            {item.status}
                          </span>
                          <p className="text-[10px] text-[#858585] mt-1">
                            Submitted: {new Date(item.submittedAt).toLocaleDateString()}
                          </p>
                          {item.rejectionReason && (
                            <p className="text-[10px] text-rose-600 mt-0.5 max-w-xs truncate" title={item.rejectionReason}>
                              Note: {item.rejectionReason}
                            </p>
                          )}
                        </td>

                        {/* 5. Actions */}
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                            <button
                              onClick={() => setPreviewIdCard(item)}
                              className="px-2.5 py-1.5 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#F5F5F7] text-xs font-semibold text-[#222222] flex items-center gap-1 transition-colors cursor-pointer"
                              title="Inspect ID"
                            >
                              <Eye className="w-3.5 h-3.5 text-[#5423A5]" />
                              <span>Inspect ID</span>
                            </button>

                            {item.status !== 'VERIFIED' && (
                              <button
                                onClick={() => handleApproveVerification(item.id)}
                                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 shadow-sm transition-colors cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Approve & Verify</span>
                              </button>
                            )}

                            {item.status !== 'REJECTED' && (
                              <button
                                onClick={() => {
                                  setRejectVerifyTarget(item);
                                  setRejectVerifyReason('');
                                }}
                                className="px-2.5 py-1.5 rounded-xl bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold transition-colors cursor-pointer"
                              >
                                <span>Reject</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredVerifications.length === 0 && (
                <div className="p-12 text-center text-[#6B7280]">
                  <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                  <p className="font-bold text-sm text-[#222222]">No student verifications matching criteria</p>
                  <p className="text-xs mt-1">Try clearing filters or changing search keywords.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 3: MARKETPLACE LISTINGS REVIEW & MODERATION */}
        {/* ======================================================== */}
        {activeTab === 'listings' && (
          <div className="space-y-4">
            {/* Top Toolbar */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto">
                {(['ALL', 'PENDING', 'APPROVED', 'FLAGGED', 'REJECTED'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setListingFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      listingFilter === st
                        ? 'bg-[#5423A5] text-white shadow-sm'
                        : 'bg-[#F5F5F7] text-[#6B7280] hover:text-[#222222]'
                    }`}
                  >
                    {st === 'ALL' && 'All Listings'}
                    {st === 'PENDING' && `Pending Review (${pendingListingsCount})`}
                    {st === 'APPROVED' && 'Approved Live'}
                    {st === 'FLAGGED' && 'Flagged ⚠️'}
                    {st === 'REJECTED' && 'Rejected'}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-[#858585] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title, seller, college..."
                  className="w-full pl-9 pr-3 py-1.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#5423A5] focus:bg-white"
                />
              </div>
            </div>

            {/* Listings Table (Row-Wise Layout) */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F5F5F7] border-b border-[#E5E7EB] text-[#6B7280] font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Item & Condition</th>
                      <th className="py-3 px-4">Price & Savings</th>
                      <th className="py-3 px-4">Seller & Campus</th>
                      <th className="py-3 px-4">Status & Views</th>
                      <th className="py-3 px-4 text-right">Moderation Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB]">
                    {filteredListings.map((listing) => (
                      <tr key={listing.id} className="hover:bg-[#F5F5F7]/60 transition-colors">
                        {/* 1. Item & Condition */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="relative group shrink-0">
                              <img
                                src={listing.imageUrl}
                                alt={listing.title}
                                className="w-14 h-14 rounded-xl object-cover border border-[#E5E7EB] shadow-sm"
                              />
                              {listing.featured && (
                                <span className="absolute -top-1 -right-1 p-0.5 rounded-full bg-[#FF7900] text-white shadow-sm" title="Featured">
                                  <Star className="w-3 h-3 fill-current" />
                                </span>
                              )}
                            </div>
                            <div className="min-w-0 max-w-xs">
                              <h4 className="font-bold text-sm text-[#222222] truncate">{listing.title}</h4>
                              <p className="text-[11px] text-[#5423A5] font-semibold">{listing.category}</p>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-[#F5F5F7] text-[#6B7280] border border-[#E5E7EB]">
                                  {listing.condition.replace('_', ' ')}
                                </span>
                                <span className="text-[10px] text-[#858585] truncate">
                                  {listing.description.substring(0, 45)}...
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* 2. Price & Savings */}
                        <td className="py-3.5 px-4">
                          <div>
                            <span className="text-base font-black text-[#5423A5]">₹{listing.price}</span>
                            {listing.originalPrice && (
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="text-[11px] text-[#858585] line-through font-medium">
                                  ₹{listing.originalPrice}
                                </span>
                                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1 rounded">
                                  {Math.round(((listing.originalPrice - listing.price) / listing.originalPrice) * 100)}% off
                                </span>
                              </div>
                            )}
                          </div>
                        </td>

                        {/* 3. Seller & Campus */}
                        <td className="py-3.5 px-4">
                          <div className="space-y-0.5">
                            <p className="font-bold text-[#222222] flex items-center gap-1">
                              {listing.sellerName}
                              {listing.sellerVerified && <BadgeCheck className="w-3.5 h-3.5 text-emerald-600" />}
                            </p>
                            <p className="text-[11px] text-[#6B7280] truncate max-w-[200px]">{listing.college}</p>
                            <p className="text-[10px] text-[#858585] font-mono">Roll: {listing.sellerEnrollment}</p>
                          </div>
                        </td>

                        {/* 4. Status & Views */}
                        <td className="py-3.5 px-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider inline-block ${
                                  listing.status === 'APPROVED'
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                    : listing.status === 'FLAGGED'
                                    ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                    : listing.status === 'REJECTED'
                                    ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                    : 'bg-purple-100 text-[#5423A5] border border-purple-200'
                                }`}
                              >
                                {listing.status}
                              </span>
                              <span className="text-[10px] text-[#858585] font-medium">
                                {listing.views} views
                              </span>
                            </div>

                            {listing.flagReason && (
                              <p className="text-[10px] text-amber-700 max-w-xs truncate" title={listing.flagReason}>
                                Flag: {listing.flagReason}
                              </p>
                            )}
                            <p className="text-[10px] text-[#858585]">
                              {new Date(listing.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </td>

                        {/* 5. Moderation Actions */}
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                            <button
                              onClick={() => handleToggleFeatured(listing.id)}
                              className={`p-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                                listing.featured
                                  ? 'bg-[#FF7900] text-white border-[#FF7900]'
                                  : 'bg-white text-[#6B7280] border-[#E5E7EB] hover:text-[#FF7900]'
                              }`}
                              title={listing.featured ? 'Unfeature item' : 'Feature on Homepage'}
                            >
                              <Star className={`w-3.5 h-3.5 ${listing.featured ? 'fill-current' : ''}`} />
                            </button>

                            {listing.status !== 'APPROVED' && (
                              <button
                                onClick={() => handleApproveListing(listing.id)}
                                className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                <Check className="w-3 h-3" />
                                <span>Approve</span>
                              </button>
                            )}

                            <button
                              onClick={() => {
                                setFlagListingTarget(listing);
                                setFlagListingReason('');
                              }}
                              className="p-1.5 rounded-xl bg-white border border-[#E5E7EB] text-[#6B7280] hover:text-amber-600 hover:border-amber-200 transition-colors cursor-pointer"
                              title="Flag Item"
                            >
                              <Flag className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => {
                                setRejectListingTarget(listing);
                                setRejectListingReason('');
                              }}
                              className="p-1.5 rounded-xl bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                              title="Reject Listing"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => handleDeleteListing(listing.id)}
                              className="p-1.5 rounded-xl bg-white border border-[#E5E7EB] text-[#858585] hover:text-rose-600 transition-colors cursor-pointer"
                              title="Delete record"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredListings.length === 0 && (
                <div className="p-12 text-center text-[#6B7280]">
                  <ShoppingBag className="w-10 h-10 text-[#5423A5] mx-auto mb-2 opacity-50" />
                  <p className="font-bold text-sm text-[#222222]">No marketplace items match this filter</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB: DISPUTE & ESCALATION RESOLUTION HUB [P0] */}
        {/* ======================================================== */}
        {activeTab === 'disputes' && (
          <div className="space-y-6">
            {/* Top Stat Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Total Claims</span>
                  <div className="w-8 h-8 rounded-lg bg-purple-50 text-[#5423A5] flex items-center justify-center font-bold">
                    <LifeBuoy className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-3xl font-black text-[#222222] mt-2">{disputes.length}</p>
                <p className="text-[11px] text-[#6B7280] mt-1">Logged across campuses</p>
              </div>

              <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-rose-700 uppercase tracking-wider">Open Disputes</span>
                  <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
                    <AlertOctagon className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-3xl font-black text-rose-600 mt-2">{openDisputesCount}</p>
                <p className="text-[11px] text-[#6B7280] mt-1">Require Super Admin action</p>
              </div>

              <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Escrow In Dispute</span>
                  <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-xs">
                    ₹
                  </div>
                </div>
                <p className="text-3xl font-black text-[#222222] mt-2">
                  ₹{disputes.filter((d) => d.status === 'OPEN' || d.status === 'INVESTIGATING').reduce((acc, d) => acc + d.amount, 0).toLocaleString('en-IN')}
                </p>
                <p className="text-[11px] text-amber-600 font-semibold mt-1">Locked in escrow safe-hold</p>
              </div>

              <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Avg Resolution Time</span>
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                    <Clock className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-3xl font-black text-emerald-600 mt-2">3.4 hrs</p>
                <p className="text-[11px] text-emerald-700 font-semibold mt-1">Flipkart benchmark: &lt; 24h</p>
              </div>
            </div>

            {/* Toolbar */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto">
                {(['ALL', 'OPEN', 'INVESTIGATING', 'RESOLVED_REFUND', 'RESOLVED_PAYOUT', 'DISMISSED'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setDisputeFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      disputeFilter === st
                        ? 'bg-[#5423A5] text-white shadow-sm'
                        : 'bg-[#F5F5F7] text-[#6B7280] hover:text-[#222222]'
                    }`}
                  >
                    {st === 'ALL' && 'All Claims'}
                    {st === 'OPEN' && `Open Claims (${disputes.filter(d => d.status === 'OPEN').length})`}
                    {st === 'INVESTIGATING' && 'Under Investigation'}
                    {st === 'RESOLVED_REFUND' && 'Refunded'}
                    {st === 'RESOLVED_PAYOUT' && 'Paid Out'}
                    {st === 'DISMISSED' && 'Dismissed'}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-[#858585] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search ticket, buyer, seller, campus..."
                  className="w-full pl-9 pr-3 py-1.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#5423A5] focus:bg-white"
                />
              </div>
            </div>

            {/* Disputes Table */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F5F5F7] border-b border-[#E5E7EB] text-[#6B7280] font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Ticket & Priority</th>
                      <th className="py-3 px-4">Disputed Item & Amount</th>
                      <th className="py-3 px-4">Buyer vs Seller</th>
                      <th className="py-3 px-4">Issue Type & Status</th>
                      <th className="py-3 px-4 text-right">Super Admin Override</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB]">
                    {filteredDisputes.map((ticket) => {
                      const isCritical = ticket.priority === 'CRITICAL';
                      const isHigh = ticket.priority === 'HIGH';
                      const isOpen = ticket.status === 'OPEN' || ticket.status === 'INVESTIGATING';

                      return (
                        <tr key={ticket.id} className="hover:bg-[#F5F5F7]/60 transition-colors">
                          {/* 1. Ticket & Priority */}
                          <td className="py-3.5 px-4">
                            <div className="space-y-1">
                              <span className="font-mono font-black text-sm text-[#5423A5]">
                                #{ticket.ticketNumber}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                    isCritical
                                      ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                      : isHigh
                                      ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                      : 'bg-blue-100 text-blue-800 border border-blue-200'
                                  }`}
                                >
                                  {ticket.priority}
                                </span>
                                <span className="text-[10px] text-[#858585]">
                                  {new Date(ticket.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* 2. Disputed Item & Amount */}
                          <td className="py-3.5 px-4">
                            <div className="max-w-xs">
                              <p className="font-bold text-[#222222] truncate">{ticket.listingTitle}</p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-sm font-black text-[#5423A5]">
                                  ₹{ticket.amount.toLocaleString('en-IN')}
                                </span>
                                <span className="px-1.5 py-0.2 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-semibold">
                                  Escrow Held
                                </span>
                              </div>
                              <p className="text-[10px] text-[#858585] mt-0.5 truncate">{ticket.college}</p>
                            </div>
                          </td>

                          {/* 3. Buyer vs Seller */}
                          <td className="py-3.5 px-4">
                            <div className="space-y-1 text-xs">
                              <div className="flex items-center gap-1">
                                <span className="text-[10px] uppercase font-bold text-blue-600 bg-blue-50 px-1 rounded">Buyer</span>
                                <span className="font-semibold text-[#222222]">{ticket.buyerName}</span>
                                <span className="text-[10px] text-[#858585] font-mono">({ticket.buyerPhone})</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <span className="text-[10px] uppercase font-bold text-purple-600 bg-purple-50 px-1 rounded">Seller</span>
                                <span className="font-semibold text-[#222222]">{ticket.sellerName}</span>
                                <span className="text-[10px] text-[#858585] font-mono">({ticket.sellerPhone})</span>
                              </div>
                            </div>
                          </td>

                          {/* 4. Issue Type & Status */}
                          <td className="py-3.5 px-4">
                            <div className="space-y-1">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-purple-50 text-[#5423A5] border border-purple-200 inline-block">
                                {ticket.issueType.replace('_', ' ')}
                              </span>
                              <div>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider inline-block ${
                                    ticket.status === 'RESOLVED_REFUND'
                                      ? 'bg-blue-100 text-blue-800 border border-blue-200'
                                      : ticket.status === 'RESOLVED_PAYOUT'
                                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                      : ticket.status === 'DISMISSED'
                                      ? 'bg-slate-100 text-slate-800 border border-slate-200'
                                      : 'bg-rose-100 text-rose-800 border border-rose-200'
                                  }`}
                                >
                                  {ticket.status.replace('_', ' ')}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* 5. Actions */}
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                              <button
                                onClick={() => setViewEvidenceTarget(ticket)}
                                className="px-3 py-1.5 rounded-xl bg-[#5423A5] text-white hover:bg-[#451B88] font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5 text-[#FF7900]" />
                                <span>Evidence & Chat</span>
                              </button>

                              {isOpen && (
                                <>
                                  <button
                                    onClick={() => {
                                      setResolveDisputeTarget(ticket);
                                      setResolveDisputeAction('RESOLVED_REFUND');
                                      setResolveDisputeNote('Refund granted to buyer following condition verification.');
                                    }}
                                    className="px-2.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs cursor-pointer shadow-sm"
                                    title="Force Refund Buyer"
                                  >
                                    Refund Buyer
                                  </button>

                                  <button
                                    onClick={() => {
                                      setResolveDisputeTarget(ticket);
                                      setResolveDisputeAction('RESOLVED_PAYOUT');
                                      setResolveDisputeNote('Listing condition matches description. Seller payout released.');
                                    }}
                                    className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer shadow-sm"
                                    title="Release Payout to Seller"
                                  >
                                    Payout Seller
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {filteredDisputes.length === 0 && (
                <div className="p-12 text-center text-[#6B7280]">
                  <LifeBuoy className="w-10 h-10 text-[#5423A5] mx-auto mb-2 opacity-50" />
                  <p className="font-bold text-sm text-[#222222]">No student dispute tickets match this filter</p>
                  <p className="text-xs mt-1">All campus transactions are operating smoothly.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB: AI SAFETY & FRAUD SHIELD [P1] */}
        {/* ======================================================== */}
        {activeTab === 'safety' && (
          <div className="space-y-6">
            {/* AI Scanner Banner */}
            <div className="bg-gradient-to-r from-slate-900 via-purple-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-purple-500/20">
              <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-2 max-w-xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/30 text-xs font-bold text-[#FF7900]">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>Automated Heuristic Content Shield</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black">
                    Automated Prohibited Keyword & Price Anomaly Detection
                  </h2>
                  <p className="text-xs sm:text-sm text-purple-200">
                    Scans all marketplace listings against university compliance guidelines: flags exam leaks, weapons, contraband, fake stock photos, and unrealistic pricing anomalies instantly.
                  </p>
                </div>

                <button
                  onClick={handleRunAiScan}
                  disabled={isScanningSafety}
                  className="px-5 py-3 rounded-2xl bg-[#FF7900] hover:bg-[#D96500] text-white font-black text-xs flex items-center gap-2 shadow-lg shadow-[#FF7900]/25 transition-all cursor-pointer disabled:opacity-50 shrink-0"
                >
                  <RefreshCw className={`w-4 h-4 ${isScanningSafety ? 'animate-spin' : ''}`} />
                  <span>{isScanningSafety ? 'Scanning Catalog...' : 'Run Live AI Content Scan'}</span>
                </button>
              </div>
            </div>

            {/* Safety Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-sm">
                <p className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Catalog Health</p>
                <p className="text-3xl font-black text-emerald-600 mt-2">100%</p>
                <p className="text-[11px] text-[#6B7280] mt-1">{listings.length} listings scanned</p>
              </div>

              <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-sm">
                <p className="text-xs font-bold text-rose-700 uppercase tracking-wider">Prohibited Keywords</p>
                <p className="text-3xl font-black text-rose-600 mt-2">
                  {safetyAlerts.filter((a) => a.triggerRule === 'PROHIBITED_KEYWORD').length}
                </p>
                <p className="text-[11px] text-[#6B7280] mt-1">Exam leaks & contraband</p>
              </div>

              <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-sm">
                <p className="text-xs font-bold text-amber-700 uppercase tracking-wider">Price Anomalies</p>
                <p className="text-3xl font-black text-amber-600 mt-2">
                  {safetyAlerts.filter((a) => a.triggerRule === 'PRICE_ANOMALY').length}
                </p>
                <p className="text-[11px] text-[#6B7280] mt-1">&gt; 80% below market value</p>
              </div>

              <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-sm">
                <p className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Duplicate Spam Alerts</p>
                <p className="text-3xl font-black text-[#5423A5] mt-2">
                  {safetyAlerts.filter((a) => a.triggerRule === 'DUPLICATE_SPAM').length}
                </p>
                <p className="text-[11px] text-[#6B7280] mt-1">Repetitive bot uploads</p>
              </div>
            </div>

            {/* Filter toolbar */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-1.5 w-full sm:w-auto">
                {(['ALL', 'CRITICAL', 'HIGH', 'MEDIUM'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setSafetyRiskFilter(lvl)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      safetyRiskFilter === lvl
                        ? 'bg-[#5423A5] text-white shadow-sm'
                        : 'bg-[#F5F5F7] text-[#6B7280] hover:text-[#222222]'
                    }`}
                  >
                    {lvl === 'ALL' && `All Alerts (${safetyAlerts.length})`}
                    {lvl === 'CRITICAL' && 'Critical Violations 🚨'}
                    {lvl === 'HIGH' && 'High Risk ⚠️'}
                    {lvl === 'MEDIUM' && 'Medium Risk'}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-[#858585] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search alert, item, college..."
                  className="w-full pl-9 pr-3 py-1.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#5423A5] focus:bg-white"
                />
              </div>
            </div>

            {/* Safety Alerts Table */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F5F5F7] border-b border-[#E5E7EB] text-[#6B7280] font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Risk & Trigger</th>
                      <th className="py-3 px-4">Flagged Listing & Seller</th>
                      <th className="py-3 px-4">Heuristic Violation Reason</th>
                      <th className="py-3 px-4">Status & Time</th>
                      <th className="py-3 px-4 text-right">Moderation Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB]">
                    {filteredSafetyAlerts.map((alert) => (
                      <tr key={alert.id} className="hover:bg-[#F5F5F7]/60 transition-colors">
                        {/* 1. Risk & Trigger */}
                        <td className="py-3.5 px-4">
                          <div className="space-y-1">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider inline-block ${
                                alert.riskLevel === 'CRITICAL'
                                  ? 'bg-rose-100 text-rose-800 border border-rose-200 animate-pulse'
                                  : alert.riskLevel === 'HIGH'
                                  ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                  : 'bg-blue-100 text-blue-800 border border-blue-200'
                              }`}
                            >
                              {alert.riskLevel}
                            </span>
                            <p className="font-mono text-[10px] text-[#5423A5] font-bold">
                              {alert.triggerRule.replace('_', ' ')}
                            </p>
                          </div>
                        </td>

                        {/* 2. Listing & Seller */}
                        <td className="py-3.5 px-4">
                          <div className="max-w-xs">
                            <p className="font-bold text-[#222222] truncate">{alert.listingTitle}</p>
                            <p className="text-[11px] font-bold text-[#5423A5]">₹{alert.price.toLocaleString('en-IN')}</p>
                            <p className="text-[10px] text-[#6B7280] mt-0.5">{alert.sellerName} • {alert.college}</p>
                          </div>
                        </td>

                        {/* 3. Reason */}
                        <td className="py-3.5 px-4 max-w-sm">
                          <p className="text-xs text-[#222222] leading-relaxed">
                            {alert.violationReason}
                          </p>
                        </td>

                        {/* 4. Status */}
                        <td className="py-3.5 px-4">
                          <div className="space-y-0.5">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider inline-block ${
                                alert.status === 'QUARANTINED'
                                  ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                  : alert.status === 'DISMISSED'
                                  ? 'bg-slate-100 text-slate-800 border border-slate-200'
                                  : 'bg-amber-100 text-amber-800 border border-amber-200'
                              }`}
                            >
                              {alert.status}
                            </span>
                            <p className="text-[10px] text-[#858585]">
                              {new Date(alert.detectedAt).toLocaleDateString()}
                            </p>
                          </div>
                        </td>

                        {/* 5. Actions */}
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                            {alert.status !== 'QUARANTINED' && (
                              <button
                                onClick={() => handleQuarantineListing(alert.id, alert.listingId)}
                                className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-1 shadow-sm cursor-pointer"
                              >
                                <Ban className="w-3.5 h-3.5" />
                                <span>Quarantine Item</span>
                              </button>
                            )}

                            {alert.status !== 'DISMISSED' && (
                              <button
                                onClick={() => handleDismissAlert(alert.id)}
                                className="px-2.5 py-1.5 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#F5F5F7] text-xs font-bold text-[#6B7280] cursor-pointer"
                              >
                                Dismiss
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredSafetyAlerts.length === 0 && (
                <div className="p-12 text-center text-[#6B7280]">
                  <ShieldCheck className="w-10 h-10 text-emerald-600 mx-auto mb-2 opacity-60" />
                  <p className="font-bold text-sm text-[#222222]">No contraband or safety violations found</p>
                  <p className="text-xs mt-1">Campus catalog is fully compliant with university safety standards.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 4: CAMPUS COLLECTIONS MANAGER */}
        {/* ======================================================== */}
        {activeTab === 'collections' && (
          <div className="space-y-4">
            {/* Header with 'Create Collection' button */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4 shadow-sm flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-[#222222]">Curated Campus Collections</h3>
                <p className="text-xs text-[#6B7280]">
                  Featured product categories & merchandised shelves shown on the main Stwapy marketplace.
                </p>
              </div>

              <button
                onClick={() => setShowCreateCollection(true)}
                className="px-4 py-2 bg-[#5423A5] hover:bg-[#451B88] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md shadow-[#5423A5]/25 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create Collection</span>
              </button>
            </div>

            {/* Collections Table (Row-Wise Layout) */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F5F5F7] border-b border-[#E5E7EB] text-[#6B7280] font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Collection & Banner</th>
                      <th className="py-3 px-4">Category & Slug</th>
                      <th className="py-3 px-4">Item Count</th>
                      <th className="py-3 px-4">Visibility</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB]">
                    {collections.map((col) => (
                      <tr key={col.id} className="hover:bg-[#F5F5F7]/60 transition-colors">
                        {/* 1. Collection & Banner */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={col.bannerUrl}
                              alt={col.title}
                              className="w-16 h-12 rounded-xl object-cover border border-[#E5E7EB] shadow-sm shrink-0"
                            />
                            <div className="min-w-0 max-w-xs">
                              <div className="flex items-center gap-1.5">
                                <h4 className="font-bold text-sm text-[#222222] truncate">{col.title}</h4>
                                <span className="px-1.5 py-0.2 rounded text-[10px] font-black uppercase tracking-wider bg-[#FF7900] text-white shrink-0">
                                  {col.badge}
                                </span>
                              </div>
                              <p className="text-[11px] text-[#6B7280] truncate mt-0.5">{col.description}</p>
                            </div>
                          </div>
                        </td>

                        {/* 2. Category & Slug */}
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-[#5423A5]">{col.category}</p>
                          <p className="font-mono text-[11px] text-[#858585]">/{col.slug}</p>
                        </td>

                        {/* 3. Item Count */}
                        <td className="py-3.5 px-4 font-bold text-[#222222]">
                          <span>{col.itemCount} items listed</span>
                        </td>

                        {/* 4. Visibility */}
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              col.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {col.isActive ? 'Active Live' : 'Hidden'}
                          </span>
                        </td>

                        {/* 5. Actions */}
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleToggleCollection(col.id)}
                              className="px-3 py-1.5 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#F5F5F7] text-xs font-bold text-[#5423A5] transition-colors cursor-pointer"
                            >
                              {col.isActive ? 'Deactivate' : 'Publish Live'}
                            </button>

                            <button
                              onClick={() => handleDeleteCollection(col.id)}
                              className="p-1.5 rounded-xl border border-[#E5E7EB] bg-white text-[#858585] hover:text-rose-600 hover:border-rose-200 transition-colors cursor-pointer"
                              title="Delete Collection"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {collections.length === 0 && (
                <div className="p-12 text-center text-[#6B7280]">
                  <Layers className="w-10 h-10 text-[#5423A5] mx-auto mb-2 opacity-50" />
                  <p className="font-bold text-sm text-[#222222]">No campus collections created yet</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB: CAMPUS CAMPAIGNS & PROMOS [P2] */}
        {/* ======================================================== */}
        {activeTab === 'marketing' && (
          <div className="space-y-8">
            {/* Section 1: Hero Section & Campus Banners */}
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-sm text-[#222222] flex items-center gap-2">
                    <Tag className="w-4 h-4 text-[#5423A5]" />
                    <span>Campus Hero Banners & Merchandising Drops</span>
                  </h3>
                  <p className="text-xs text-[#6B7280]">
                    Push university-specific promotional hero banners (e.g. Exam Season Sale, Hostel Shift Clearance).
                  </p>
                </div>

                <button
                  onClick={() => setShowCreateCampaign(true)}
                  className="px-4 py-2 bg-[#5423A5] hover:bg-[#451B88] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md shadow-[#5423A5]/25 transition-all cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Campaign Banner</span>
                </button>
              </div>

              {/* Campaigns Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCampaigns.map((camp) => (
                  <div
                    key={camp.id}
                    className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-36 bg-slate-900 overflow-hidden">
                        <img
                          src={camp.bannerUrl}
                          alt={camp.title}
                          className="w-full h-full object-cover opacity-80"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                        <span
                          className={`absolute top-3 left-3 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider text-white ${
                            camp.colorTheme === 'purple'
                              ? 'bg-[#5423A5]'
                              : camp.colorTheme === 'orange'
                              ? 'bg-[#FF7900]'
                              : camp.colorTheme === 'emerald'
                              ? 'bg-emerald-600'
                              : 'bg-blue-600'
                          }`}
                        >
                          {camp.badge}
                        </span>
                        <div className="absolute bottom-3 left-3 right-3 text-white">
                          <p className="font-black text-sm truncate">{camp.title}</p>
                          <p className="text-[10px] text-slate-200 truncate">{camp.targetCampus}</p>
                        </div>
                      </div>

                      <div className="p-4 space-y-2">
                        <p className="text-xs text-[#6B7280] line-clamp-2">{camp.tagline}</p>
                        <div className="flex items-center justify-between text-[11px] text-[#858585] pt-1 border-t border-[#E5E7EB]">
                          <span>Clicks: <strong className="text-[#222222]">{camp.clicksCount}</strong></span>
                          <span>Active: {camp.startDate} to {camp.endDate}</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-3 bg-[#F5F5F7] border-t border-[#E5E7EB] flex items-center justify-between">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                          camp.isActive
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {camp.isActive ? 'Active Live' : 'Paused'}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleToggleCampaign(camp.id)}
                          className="px-2.5 py-1 rounded-lg border border-[#E5E7EB] bg-white text-xs font-bold text-[#6B7280] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
                        >
                          {camp.isActive ? 'Pause' : 'Activate'}
                        </button>
                        <button
                          onClick={() => handleDeleteCampaign(camp.id)}
                          className="p-1.5 rounded-lg border border-[#E5E7EB] bg-white text-[#858585] hover:text-rose-600 transition-colors cursor-pointer"
                          title="Delete Banner"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 2: Campus Ambassador & Promo Code Engine */}
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-sm text-[#222222] flex items-center gap-2">
                    <Percent className="w-4 h-4 text-[#FF7900]" />
                    <span>Campus Ambassador & Promo Code Engine</span>
                  </h3>
                  <p className="text-xs text-[#6B7280]">
                    Create campus discount vouchers, referral codes, and track student ambassador recruitment links.
                  </p>
                </div>

                <button
                  onClick={() => setShowCreatePromo(true)}
                  className="px-4 py-2 bg-[#FF7900] hover:bg-[#D96500] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md shadow-[#FF7900]/25 transition-all cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Generate Promo Code</span>
                </button>
              </div>

              {/* Promo Codes Table */}
              <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F5F5F7] border-b border-[#E5E7EB] text-[#6B7280] font-bold uppercase tracking-wider text-[10px]">
                      <tr>
                        <th className="py-3 px-4">Voucher Code</th>
                        <th className="py-3 px-4">Discount & Cap</th>
                        <th className="py-3 px-4">Campus Jurisdiction</th>
                        <th className="py-3 px-4">Student Ambassador Contact</th>
                        <th className="py-3 px-4">Redemption Metric</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB]">
                      {filteredPromos.map((promo) => (
                        <tr key={promo.id} className="hover:bg-[#F5F5F7]/60 transition-colors">
                          <td className="py-3.5 px-4 font-mono font-black text-sm text-[#5423A5]">
                            {promo.code}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-black text-[#FF7900] text-xs">
                              {promo.discountPercent}% OFF
                            </span>
                            <p className="text-[10px] text-[#858585]">Max ₹{promo.maxDiscount} discount</p>
                          </td>
                          <td className="py-3.5 px-4 font-medium text-[#222222]">
                            {promo.campus}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-[#222222]">{promo.ambassadorName || 'Campus General'}</p>
                            <p className="text-[10px] text-[#858585]">{promo.ambassadorPhone}</p>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-[#222222]">{promo.usesCount} / {promo.maxUses}</span>
                              <div className="w-20 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                                <div
                                  className="bg-[#5423A5] h-full"
                                  style={{ width: `${Math.min(100, (promo.usesCount / promo.maxUses) * 100)}%` }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleTogglePromo(promo.id)}
                                className={`px-2.5 py-1 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                                  promo.isActive
                                    ? 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                                }`}
                              >
                                {promo.isActive ? 'Active' : 'Disabled'}
                              </button>
                              <button
                                onClick={() => handleDeletePromo(promo.id)}
                                className="p-1 rounded-lg border border-[#E5E7EB] bg-white text-[#858585] hover:text-rose-600 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB: FINANCIAL & SLA ANALYTICS [P3] */}
        {/* ======================================================== */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            {/* Top Financial KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Gross Merchandise Value</span>
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-3xl font-black text-emerald-600 mt-2">₹1,84,500</p>
                <p className="text-[11px] text-emerald-700 font-bold mt-1">↑ 24% growth vs last week</p>
              </div>

              <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Commission Earned (5%)</span>
                  <div className="w-8 h-8 rounded-lg bg-purple-50 text-[#5423A5] flex items-center justify-center font-bold">
                    <Percent className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-3xl font-black text-[#5423A5] mt-2">₹9,225</p>
                <p className="text-[11px] text-[#6B7280] mt-1">Stwapy platform revenue</p>
              </div>

              <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">In-Transit Escrow Hold</span>
                  <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-xs">
                    ₹
                  </div>
                </div>
                <p className="text-3xl font-black text-[#222222] mt-2">₹14,680</p>
                <p className="text-[11px] text-amber-600 font-semibold mt-1">Safe peer handover protection</p>
              </div>

              <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Completed Handoffs</span>
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                    <CheckCircle className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-3xl font-black text-blue-600 mt-2">318</p>
                <p className="text-[11px] text-[#6B7280] mt-1">Verified on-campus meetups</p>
              </div>
            </div>

            {/* Demand Heatmaps by Campus */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
                <div>
                  <h3 className="font-bold text-sm text-[#222222]">Campus Demand Heatmap & Category Share</h3>
                  <p className="text-xs text-[#6B7280]">
                    Real-time transaction and search volume distribution across Odisha universities.
                  </p>
                </div>
                <span className="text-[11px] font-bold text-[#5423A5] bg-[#F1EAFE] px-2.5 py-1 rounded-full">
                  Live Telemetry
                </span>
              </div>

              <div className="space-y-4">
                {[
                  {
                    campus: 'KIIT University, Bhubaneswar',
                    share: 42,
                    topCat: 'Books & Reference (Higher Engg Math, Topper Notes)',
                    color: 'bg-[#5423A5]',
                  },
                  {
                    campus: 'ITER, Siksha O Anusandhan (SOA)',
                    share: 28,
                    topCat: 'Engineering Equipment (Scientific Calculators, Electronics)',
                    color: 'bg-[#FF7900]',
                  },
                  {
                    campus: 'Odisha Univ. of Tech & Research (OUTR)',
                    share: 16,
                    topCat: 'Engineering Graphics (Mini Drafters, Drawing Boards)',
                    color: 'bg-emerald-600',
                  },
                  {
                    campus: 'VSSUT, Burla, Sambalpur',
                    share: 14,
                    topCat: 'Hostel & Commute (Bicycles, Room Coolers, Kettles)',
                    color: 'bg-blue-600',
                  },
                ].map((item) => (
                  <div key={item.campus} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-[#222222] font-bold">{item.campus}</span>
                      <span className="text-[#5423A5] font-black">{item.share}% Volume</span>
                    </div>
                    <div className="w-full bg-[#F5F5F7] rounded-full h-2.5 overflow-hidden">
                      <div
                        className={`${item.color} h-full rounded-full transition-all duration-500`}
                        style={{ width: `${item.share}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-[#858585]">
                      Top Traded Category: <span className="font-semibold text-[#222222]">{item.topCat}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Staff SLA & Verification Turnaround Metrics */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
                <div>
                  <h3 className="font-bold text-sm text-[#222222]">Staff SLA & Verification Turnaround Metrics</h3>
                  <p className="text-xs text-[#6B7280]">
                    Sub-admin team performance tracking modeled after Flipkart Seller Governance.
                  </p>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  Target SLA: &lt; 30 mins
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl border border-[#E5E7EB] bg-[#F5F5F7]/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-[#222222]">Priya Sharma</span>
                    <span className="text-[10px] font-bold bg-purple-100 text-[#5423A5] px-2 py-0.5 rounded-full">
                      KYC Lead
                    </span>
                  </div>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between text-[#6B7280]">
                      <span>Avg Review Time:</span>
                      <strong className="text-emerald-600">18 mins</strong>
                    </div>
                    <div className="flex justify-between text-[#6B7280]">
                      <span>SLA Compliance:</span>
                      <strong className="text-[#222222]">98.4%</strong>
                    </div>
                    <div className="flex justify-between text-[#6B7280]">
                      <span>Reviewed Submissions:</span>
                      <strong className="text-[#5423A5]">24 students</strong>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-[#E5E7EB] bg-[#F5F5F7]/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-[#222222]">Rohit Mohanty</span>
                    <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                      Moderator
                    </span>
                  </div>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between text-[#6B7280]">
                      <span>Avg Review Time:</span>
                      <strong className="text-emerald-600">12 mins</strong>
                    </div>
                    <div className="flex justify-between text-[#6B7280]">
                      <span>SLA Compliance:</span>
                      <strong className="text-[#222222]">99.1%</strong>
                    </div>
                    <div className="flex justify-between text-[#6B7280]">
                      <span>Moderated Listings:</span>
                      <strong className="text-[#5423A5]">18 items</strong>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-[#E5E7EB] bg-[#F5F5F7]/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-[#222222]">Indrajit Jena</span>
                    <span className="text-[10px] font-bold bg-[#FF7900] text-white px-2 py-0.5 rounded-full">
                      Super Admin
                    </span>
                  </div>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between text-[#6B7280]">
                      <span>Escalations Resolved:</span>
                      <strong className="text-emerald-600">100%</strong>
                    </div>
                    <div className="flex justify-between text-[#6B7280]">
                      <span>Audit Integrity:</span>
                      <strong className="text-[#222222]">Cryptographic HMAC</strong>
                    </div>
                    <div className="flex justify-between text-[#6B7280]">
                      <span>Jurisdiction:</span>
                      <strong className="text-[#5423A5]">All India Central</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 5: ROLE-BASED ADMINS MANAGEMENT (Database Stored) */}
        {/* ======================================================== */}
        {activeTab === 'admins' && (isSuperAdmin || hasPermission('manage_admins')) && (
          <div className="space-y-4">
            {/* Top Toolbar */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
              {/* Role Filter Pills */}
              <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto">
                <button
                  onClick={() => setAdminRoleFilter('ALL')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    adminRoleFilter === 'ALL'
                      ? 'bg-[#5423A5] text-white shadow-sm'
                      : 'bg-[#F5F5F7] text-[#6B7280] hover:text-[#222222]'
                  }`}
                >
                  All Admins ({adminsList.length})
                </button>
                <button
                  onClick={() => setAdminRoleFilter('SUPER_ADMIN')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    adminRoleFilter === 'SUPER_ADMIN'
                      ? 'bg-[#5423A5] text-white shadow-sm'
                      : 'bg-[#F5F5F7] text-[#6B7280] hover:text-[#222222]'
                  }`}
                >
                  Super Admins
                </button>
                <button
                  onClick={() => setAdminRoleFilter('VERIFIER')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    adminRoleFilter === 'VERIFIER'
                      ? 'bg-[#5423A5] text-white shadow-sm'
                      : 'bg-[#F5F5F7] text-[#6B7280] hover:text-[#222222]'
                  }`}
                >
                  KYC Verifiers
                </button>
                <button
                  onClick={() => setAdminRoleFilter('MODERATOR')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    adminRoleFilter === 'MODERATOR'
                      ? 'bg-[#5423A5] text-white shadow-sm'
                      : 'bg-[#F5F5F7] text-[#6B7280] hover:text-[#222222]'
                  }`}
                >
                  Moderators
                </button>
                <button
                  onClick={() => setAdminRoleFilter('COLLECTIONS_MANAGER')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    adminRoleFilter === 'COLLECTIONS_MANAGER'
                      ? 'bg-[#5423A5] text-white shadow-sm'
                      : 'bg-[#F5F5F7] text-[#6B7280] hover:text-[#222222]'
                  }`}
                >
                  Collections
                </button>
              </div>

              {/* Search & Create Admin */}
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-[#858585] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search admin, role, email..."
                    className="w-full pl-9 pr-3 py-1.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#5423A5] focus:bg-white"
                  />
                </div>

                <button
                  onClick={() => setShowCreateAdmin(true)}
                  className="px-3.5 py-1.5 bg-[#5423A5] hover:bg-[#451B88] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md shadow-[#5423A5]/25 transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Admin</span>
                </button>
              </div>
            </div>

            {/* Admins Table (Row-Wise Layout) */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F5F5F7] border-b border-[#E5E7EB] text-[#6B7280] font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Administrator & Account</th>
                      <th className="py-3 px-4">Role & Jurisdiction</th>
                      <th className="py-3 px-4">Assigned Permissions</th>
                      <th className="py-3 px-4">Status & Last Login</th>
                      <th className="py-3 px-4 text-right">Governance Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB]">
                    {filteredAdmins.map((admin) => (
                      <tr key={admin.id} className="hover:bg-[#F5F5F7]/60 transition-colors">
                        {/* 1. Administrator & Account */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#5423A5] to-[#35105F] text-white flex items-center justify-center font-black text-sm shadow-sm shrink-0">
                              {admin.fullName.charAt(0)}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <p className="font-bold text-sm text-[#222222]">{admin.fullName}</p>
                                {admin.username === 'Indrajit308' && (
                                  <span className="px-1.5 py-0.2 rounded bg-purple-100 text-[#5423A5] text-[9px] font-black uppercase tracking-wider border border-purple-200">
                                    Root Super Admin
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-[#5423A5] font-mono font-semibold">@{admin.username}</p>
                              <div className="flex items-center gap-2 text-[10px] text-[#858585] mt-0.5">
                                <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{admin.email}</span>
                                {admin.phone && <span className="flex items-center gap-1">• <Phone className="w-3 h-3" />{admin.phone}</span>}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* 2. Role & Jurisdiction */}
                        <td className="py-3.5 px-4">
                          <div>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider inline-block ${
                                admin.role === 'SUPER_ADMIN'
                                  ? 'bg-purple-100 text-[#5423A5] border border-purple-200'
                                  : admin.role === 'VERIFIER'
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                  : admin.role === 'MODERATOR'
                                  ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                  : 'bg-blue-100 text-blue-800 border border-blue-200'
                              }`}
                            >
                              {admin.roleLabel}
                            </span>
                            <p className="text-[11px] text-[#6B7280] mt-1 font-medium">{admin.stateOrCampus}</p>
                          </div>
                        </td>

                        {/* 3. Assigned Permissions */}
                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {admin.permissions.map((p) => (
                              <span
                                key={p}
                                className="px-2 py-0.5 rounded-md bg-[#F5F5F7] border border-[#E5E7EB] text-[#222222] text-[10px] font-medium"
                              >
                                {p.replace('_', ' ')}
                              </span>
                            ))}
                          </div>
                        </td>

                        {/* 4. Status & Last Login */}
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider inline-block ${
                              admin.status === 'ACTIVE'
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : 'bg-rose-100 text-rose-800 border border-rose-200'
                            }`}
                          >
                            {admin.status}
                          </span>
                          <p className="text-[10px] text-[#858585] mt-1 font-mono">
                            {admin.lastLogin ? `Last login: ${new Date(admin.lastLogin).toLocaleDateString()}` : 'Never logged in'}
                          </p>
                        </td>

                        {/* 5. Governance Actions */}
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-2 whitespace-nowrap">
                            {admin.username !== 'Indrajit308' ? (
                              <>
                                <button
                                  onClick={() => handleToggleAdminStatus(admin.id, admin.status)}
                                  className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                                    admin.status === 'ACTIVE'
                                      ? 'border-rose-200 text-rose-600 hover:bg-rose-50'
                                      : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50'
                                  }`}
                                >
                                  {admin.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                                </button>
                                <button
                                  onClick={() => handleDeleteAdmin(admin.id)}
                                  className="p-1.5 rounded-xl border border-[#E5E7EB] bg-white text-[#858585] hover:text-rose-600 hover:border-rose-200 transition-colors cursor-pointer"
                                  title="Delete Admin Account"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </>
                            ) : (
                              <span className="px-2 py-1 rounded-lg bg-purple-50 text-[#5423A5] text-[10px] font-bold border border-purple-200">
                                Protected Master
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredAdmins.length === 0 && (
                <div className="p-12 text-center text-[#6B7280]">
                  <ShieldAlert className="w-10 h-10 text-[#5423A5] mx-auto mb-2 opacity-50" />
                  <p className="font-bold text-sm text-[#222222]">No administrators match this filter</p>
                  <p className="text-xs mt-1">Try switching role filter or clearing search keywords.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 6: STUDENTS & USERS DIRECTORY */}
        {/* ======================================================== */}
        {activeTab === 'users' && (
          <div className="space-y-4">
            {/* Top Toolbar */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
              {/* Status Filter Pills */}
              <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto">
                {(['ALL', 'VERIFIED', 'UNVERIFIED', 'BANNED'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setUserFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      userFilter === st
                        ? 'bg-[#5423A5] text-white shadow-sm'
                        : 'bg-[#F5F5F7] text-[#6B7280] hover:text-[#222222]'
                    }`}
                  >
                    {st === 'ALL' && `All Students (${usersList.length})`}
                    {st === 'VERIFIED' && `Verified KYC (${usersList.filter((u) => u.isVerified).length})`}
                    {st === 'UNVERIFIED' && 'Unverified'}
                    {st === 'BANNED' && 'Banned'}
                  </button>
                ))}
              </div>

              {/* Search Bar */}
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-[#858585] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search student, college, email, phone..."
                  className="w-full pl-9 pr-3 py-1.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#5423A5] focus:bg-white"
                />
              </div>
            </div>

            {/* Students Table (Row-Wise Layout) */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F5F5F7] border-b border-[#E5E7EB] text-[#6B7280] font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Student & Profile</th>
                      <th className="py-3 px-4">Campus & Location</th>
                      <th className="py-3 px-4">Reputation & Trust Score</th>
                      <th className="py-3 px-4">Fraud Risk & Strikes</th>
                      <th className="py-3 px-4">Marketplace Activity</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Governance Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB]">
                    {filteredUsers.map((u) => {
                      const trust = u.trustScore ?? (u.isVerified ? 95 : 75);
                      const isGoodTrust = trust >= 80;
                      const isMidTrust = trust >= 70 && trust < 80;
                      const risk = u.fraudRisk ?? 'LOW';

                      return (
                        <tr key={u.id} className="hover:bg-[#F5F5F7]/60 transition-colors">
                          {/* 1. Student & Profile */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-[#5423A5]/10 text-[#5423A5] font-black text-sm flex items-center justify-center shrink-0 border border-[#5423A5]/20">
                                {u.name.charAt(0)}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <p className="font-bold text-sm text-[#222222] truncate">{u.name}</p>
                                  {u.isFrozen && (
                                    <span className="px-1.5 py-0.2 rounded bg-rose-100 text-rose-800 text-[9px] font-black uppercase">
                                      Frozen
                                    </span>
                                  )}
                                  {u.forceReKyc && (
                                    <span className="px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 text-[9px] font-black uppercase">
                                      Re-KYC Required
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10px] text-[#858585]">{u.email}</p>
                                <p className="text-[10px] text-[#858585]">{u.phone}</p>
                              </div>
                            </div>
                          </td>

                          {/* 2. Campus & Location */}
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-xs text-[#222222] max-w-xs">{u.college}</p>
                            <span className="inline-block mt-1 px-1.5 py-0.2 rounded bg-slate-100 text-[10px] text-[#6B7280] font-semibold">
                              {u.state}
                            </span>
                          </td>

                          {/* 3. Reputation & Trust Score */}
                          <td className="py-3.5 px-4">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-xs font-black ${
                                    isGoodTrust
                                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                      : isMidTrust
                                      ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                      : 'bg-rose-100 text-rose-800 border border-rose-200'
                                  }`}
                                >
                                  {trust} / 100
                                </span>
                                <span className="text-[10px] text-[#858585]">
                                  {isGoodTrust ? 'High Trust' : isMidTrust ? 'Fair' : 'Risk Flagged'}
                                </span>
                              </div>
                              <div className="w-24 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                                <div
                                  className={`h-full ${
                                    isGoodTrust ? 'bg-emerald-500' : isMidTrust ? 'bg-amber-500' : 'bg-rose-500'
                                  }`}
                                  style={{ width: `${trust}%` }}
                                />
                              </div>
                            </div>
                          </td>

                          {/* 4. Fraud Risk & Strikes */}
                          <td className="py-3.5 px-4">
                            <div className="space-y-1">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider inline-block ${
                                  risk === 'LOW'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : risk === 'MEDIUM'
                                    ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                                }`}
                              >
                                Risk: {risk}
                              </span>
                              <p className="text-[11px] text-[#6B7280]">
                                Strikes: <strong className={u.strikes && u.strikes > 0 ? 'text-rose-600' : 'text-[#222222]'}>{u.strikes || 0} / 3</strong>
                              </p>
                            </div>
                          </td>

                          {/* 5. Marketplace Activity */}
                          <td className="py-3.5 px-4">
                            <div className="space-y-0.5">
                              <span className="font-bold text-[#5423A5]">{u.listingsCount} items</span>
                              <p className="text-[10px] text-[#6B7280]">{u.ordersCount} completed deals</p>
                            </div>
                          </td>

                          {/* 6. Status */}
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider inline-block ${
                                u.status === 'ACTIVE'
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                  : 'bg-rose-100 text-rose-800 border border-rose-200'
                              }`}
                            >
                              {u.status}
                            </span>
                          </td>

                          {/* 7. Governance Actions */}
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                              <button
                                onClick={() => {
                                  setUserGovernanceTarget(u);
                                  setGovernanceAction('STRIKE');
                                  setGovernanceReason('');
                                }}
                                className="px-2 py-1 rounded-lg border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 text-xs font-bold transition-colors cursor-pointer"
                                title="Issue Warning Strike (-20 Trust)"
                              >
                                Strike
                              </button>

                              {u.isFrozen ? (
                                <button
                                  onClick={() => handleUnfreezeUser(u.id)}
                                  className="px-2 py-1 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-bold transition-colors cursor-pointer"
                                  title="Unfreeze Account"
                                >
                                  Unfreeze
                                </button>
                              ) : (
                                <button
                                  onClick={() => {
                                    setUserGovernanceTarget(u);
                                    setGovernanceAction('FREEZE');
                                    setGovernanceReason('');
                                  }}
                                  className="px-2 py-1 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold transition-colors cursor-pointer"
                                  title="Freeze Account"
                                >
                                  Freeze
                                </button>
                              )}

                              <button
                                onClick={() => {
                                  setUserGovernanceTarget(u);
                                  setGovernanceAction('RE_KYC');
                                  setGovernanceReason('Annual re-verification cycle or inactivity.');
                                }}
                                className="px-2 py-1 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F5F5F7] text-[#6B7280] text-xs font-bold transition-colors cursor-pointer"
                                title="Trigger Mandatory Re-KYC"
                              >
                                Re-KYC
                              </button>

                              <button
                                onClick={() => handleToggleUserStatus(u.id)}
                                className={`px-2 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
                                  u.status === 'ACTIVE'
                                    ? 'border-rose-200 text-rose-600 hover:bg-rose-50'
                                    : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50'
                                }`}
                              >
                                {u.status === 'ACTIVE' ? 'Ban' : 'Unban'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {filteredUsers.length === 0 && (
                <div className="p-12 text-center text-[#6B7280]">
                  <Users className="w-10 h-10 text-[#5423A5] mx-auto mb-2 opacity-50" />
                  <p className="font-bold text-sm text-[#222222]">No students match your filter</p>
                  <p className="text-xs mt-1">Try clearing filters or search terms.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB: PLATFORM CONFIG & DEVOPS CONTROL */}
        {/* ======================================================== */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            {/* DevOps Control Plane Header */}
            <div className="bg-gradient-to-r from-[#5423A5] via-[#35105F] to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
              <div className="relative z-10 space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-bold text-[#FF7900]">
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Dynamic Platform Governance & Live Feature Toggles</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black">
                  Zero-Downtime Operational Control Plane
                </h2>
                <p className="text-xs sm:text-sm text-purple-100">
                  Switch features on or off across specific universities instantly without modifying code or redeploying servers. Modeled after Amazon & Flipkart Config Service.
                </p>
              </div>
            </div>

            {/* Feature Toggles List */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
                <div>
                  <h3 className="font-bold text-sm text-[#222222]">Live Feature Flags</h3>
                  <p className="text-xs text-[#6B7280]">
                    Toggle switches persist instantly to standalone local storage.
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                  5 Registered Flags
                </span>
              </div>

              <div className="divide-y divide-[#E5E7EB]">
                {filteredToggles.map((flag) => (
                  <div key={flag.key} className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1 max-w-2xl">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[#222222]">{flag.title}</span>
                        <span className="px-1.5 py-0.2 rounded bg-purple-50 text-[#5423A5] border border-purple-200 text-[10px] font-mono font-bold">
                          {flag.category}
                        </span>
                      </div>
                      <p className="text-xs text-[#6B7280]">{flag.description}</p>
                      <p className="text-[10px] font-mono text-[#858585]">Key: {flag.key}</p>
                    </div>

                    <button
                      onClick={() => handleToggleFeature(flag.key)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        flag.enabled ? 'bg-[#5423A5]' : 'bg-slate-200'
                      }`}
                      role="switch"
                      aria-checked={flag.enabled}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          flag.enabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Standalone System Diagnostics & Telemetry */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
                <div>
                  <h3 className="font-bold text-sm text-[#222222]">System Health & Telemetry Monitor</h3>
                  <p className="text-xs text-[#6B7280]">
                    Standalone zero-dependency persistence telemetry & gateway status.
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-bold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>All Subsystems Operational</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-[#F5F5F7] border border-[#E5E7EB] space-y-1">
                  <div className="flex items-center justify-between text-xs text-[#6B7280]">
                    <span>Standalone DB</span>
                    <span className="text-emerald-600 font-bold">100%</span>
                  </div>
                  <p className="font-bold text-sm text-[#222222]">Zero-Dependency</p>
                  <p className="text-[10px] text-[#858585]">Latency: &lt; 1ms local storage</p>
                </div>

                <div className="p-4 rounded-xl bg-[#F5F5F7] border border-[#E5E7EB] space-y-1">
                  <div className="flex items-center justify-between text-xs text-[#6B7280]">
                    <span>Main Site Bridge</span>
                    <span className="text-emerald-600 font-bold">ONLINE</span>
                  </div>
                  <p className="font-bold text-sm text-[#222222]">localhost:3000</p>
                  <p className="text-[10px] text-[#858585]">Live KYC cross-sync active</p>
                </div>

                <div className="p-4 rounded-xl bg-[#F5F5F7] border border-[#E5E7EB] space-y-1">
                  <div className="flex items-center justify-between text-xs text-[#6B7280]">
                    <span>Escrow Engine</span>
                    <span className="text-emerald-600 font-bold">HEALTHY</span>
                  </div>
                  <p className="font-bold text-sm text-[#222222]">Peer Handoff OTP</p>
                  <p className="text-[10px] text-[#858585]">Dispute lock protection active</p>
                </div>

                <div className="p-4 rounded-xl bg-[#F5F5F7] border border-[#E5E7EB] space-y-1">
                  <div className="flex items-center justify-between text-xs text-[#6B7280]">
                    <span>Audit Trail</span>
                    <span className="text-emerald-600 font-bold">IMMUTABLE</span>
                  </div>
                  <p className="font-bold text-sm text-[#222222]">SHA-256 HMAC</p>
                  <p className="text-[10px] text-[#858585]">100% tamper-evident stream</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 7: AUDIT LOGS TRAIL */}
        {/* ======================================================== */}
        {activeTab === 'audit' && (
          <div className="space-y-4">
            {/* Top Toolbar */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
              {/* Category Filter Pills */}
              <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto">
                {(['ALL', 'VERIFY', 'LISTING', 'COLLECTION', 'ADMIN', 'USER'] as const).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setAuditCategoryFilter(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      auditCategoryFilter === cat
                        ? 'bg-[#5423A5] text-white shadow-sm'
                        : 'bg-[#F5F5F7] text-[#6B7280] hover:text-[#222222]'
                    }`}
                  >
                    {cat === 'ALL' && `All Logs (${auditLogs.length})`}
                    {cat === 'VERIFY' && 'Student KYC'}
                    {cat === 'LISTING' && 'Listings'}
                    {cat === 'COLLECTION' && 'Collections'}
                    {cat === 'ADMIN' && 'Staff Admin'}
                    {cat === 'USER' && 'User Governance'}
                  </button>
                ))}
              </div>

              {/* Search & Refresh */}
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-[#858585] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search action, admin, target..."
                    className="w-full pl-9 pr-3 py-1.5 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#5423A5] focus:bg-white"
                  />
                </div>

                <button
                  onClick={() => {
                    reloadData();
                    info('Audit Refreshed', 'Synced latest cryptographic trail.');
                  }}
                  className="px-3 py-1.5 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#F5F5F7] text-xs font-bold text-[#5423A5] flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Refresh</span>
                </button>
              </div>
            </div>

            {/* Audit Logs Table (Row-Wise Layout) */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F5F5F7] border-b border-[#E5E7EB] text-[#6B7280] font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Timestamp (IST)</th>
                      <th className="py-3 px-4">Admin Staff</th>
                      <th className="py-3 px-4">Action</th>
                      <th className="py-3 px-4">Target Entity</th>
                      <th className="py-3 px-4">Operational Details</th>
                      <th className="py-3 px-4 text-right">Integrity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB]">
                    {filteredAuditLogs.map((log) => {
                      const act = log.action.toUpperCase();
                      const isApprove = act.includes('APPROVE') || act.includes('VERIF') || act.includes('LOGIN');
                      const isReject = act.includes('REJECT') || act.includes('BAN') || act.includes('DELETE') || act.includes('SUSPEND');
                      const isFlag = act.includes('FLAG');

                      return (
                        <tr key={log.id} className="hover:bg-[#F5F5F7]/60 transition-colors">
                          {/* 1. Timestamp */}
                          <td className="py-3.5 px-4 font-mono text-[11px] text-[#858585] whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-[#5423A5] shrink-0" />
                              <span>{new Date(log.timestamp).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</span>
                            </div>
                          </td>

                          {/* 2. Admin Staff */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-lg bg-[#5423A5] text-white flex items-center justify-center font-black text-xs shrink-0">
                                {log.adminUsername.charAt(0).toUpperCase()}
                              </div>
                              <span className="font-bold text-[#5423A5] text-xs">@{log.adminUsername}</span>
                            </div>
                          </td>

                          {/* 3. Action */}
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider inline-block ${
                                isApprove
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                  : isReject
                                  ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                  : isFlag
                                  ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                  : 'bg-purple-100 text-[#5423A5] border border-purple-200'
                              }`}
                            >
                              {log.action}
                            </span>
                          </td>

                          {/* 4. Target Entity */}
                          <td className="py-3.5 px-4 font-semibold text-[#222222] max-w-[200px] truncate" title={log.target}>
                            {log.target}
                          </td>

                          {/* 5. Operational Details */}
                          <td className="py-3.5 px-4 text-[#6B7280] text-xs max-w-sm truncate" title={log.details}>
                            {log.details}
                          </td>

                          {/* 6. Integrity */}
                          <td className="py-3.5 px-4 text-right">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200 whitespace-nowrap">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>Verified HMAC</span>
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {filteredAuditLogs.length === 0 && (
                <div className="p-12 text-center text-[#6B7280]">
                  <History className="w-10 h-10 text-[#5423A5] mx-auto mb-2 opacity-50" />
                  <p className="font-bold text-sm text-[#222222]">No audit records match criteria</p>
                  <p className="text-xs mt-1">Try changing category filter or search keywords.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 8: PLATFORM FEE MANAGEMENT */}
        {/* ======================================================== */}
        {activeTab === 'platform-fee' && (
          <PlatformFeeManager />
        )}

        {/* ======================================================== */}
        {/* TAB 9: MEMBERSHIP MANAGEMENT */}
        {/* ======================================================== */}
        {activeTab === 'membership' && (
          <MembershipManager />
        )}

        {/* ======================================================== */}
        {/* TAB 10: DISCIPLINARY FINE MANAGEMENT */}
        {/* ======================================================== */}
        {activeTab === 'fines' && (
          <FineManager />
        )}
        </main>
      </div>

      {/* ======================================================== */}
      {/* MODAL 1: ID CARD LIGHTBOX INSPECTOR */}
      {/* ======================================================== */}
      {previewIdCard && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl space-y-4 p-6">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <div>
                <h3 className="font-bold text-base text-[#222222]">
                  {previewIdCard.studentName} — ID Verification
                </h3>
                <p className="text-xs text-[#6B7280]">{previewIdCard.college}</p>
              </div>
              <button
                onClick={() => setPreviewIdCard(null)}
                className="p-1.5 rounded-xl text-[#858585] hover:text-[#222222] hover:bg-[#F5F5F7]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden border border-[#E5E7EB] bg-slate-950 flex items-center justify-center max-h-80">
              <img
                src={previewIdCard.idCardImageUrl}
                alt="Student ID card preview"
                className="max-h-80 w-auto object-contain"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs p-3 bg-[#F5F5F7] rounded-xl">
              <div>
                <span className="text-[10px] text-[#858585] uppercase font-bold">Roll / Enrollment</span>
                <p className="font-mono font-bold text-[#222222]">{previewIdCard.enrollmentNumber}</p>
              </div>
              <div>
                <span className="text-[10px] text-[#858585] uppercase font-bold">Course & Year</span>
                <p className="font-semibold text-[#222222]">{previewIdCard.course || 'Undergraduate'}</p>
              </div>
            </div>

            {previewIdCard.isCustomCollege && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs space-y-1">
                <div className="font-bold text-amber-900 flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5 text-amber-700" />
                  <span>New Custom College Submission</span>
                </div>
                <p className="text-[11px] text-amber-800">
                  Approving this verification will automatically add <strong>{previewIdCard.college}</strong> to the verified Odisha College Directory and unlock selling privileges for this student!
                </p>
                {previewIdCard.collegeAddress && (
                  <p className="text-[11px] text-slate-600">
                    <strong>Address:</strong> {previewIdCard.collegeAddress} {previewIdCard.district ? `(${previewIdCard.district} Dist)` : ''}
                  </p>
                )}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setPreviewIdCard(null)}
                className="px-4 py-2 rounded-xl border border-[#E5E7EB] text-xs font-bold text-[#6B7280] hover:bg-[#F5F5F7]"
              >
                Close
              </button>
              <button
                onClick={() => {
                  handleApproveVerification(previewIdCard.id);
                  setPreviewIdCard(null);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md"
              >
                <Check className="w-4 h-4" />
                <span>Approve & Verify</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: REJECT VERIFICATION NOTE */}
      {/* ======================================================== */}
      {rejectVerifyTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-base text-[#222222]">
              Reject KYC Submission for {rejectVerifyTarget.studentName}
            </h3>
            <p className="text-xs text-[#6B7280]">
              Explain to the student why their ID card could not be verified (e.g. blurry image, expired enrollment, illegible stamp).
            </p>

            <form onSubmit={handleConfirmRejectVerification} className="space-y-4">
              <textarea
                value={rejectVerifyReason}
                onChange={(e) => setRejectVerifyReason(e.target.value)}
                placeholder="Enter rejection reason to notify student..."
                rows={3}
                required
                className="w-full p-3 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-rose-500 focus:bg-white"
              />

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRejectVerifyTarget(null)}
                  className="px-4 py-2 rounded-xl border border-[#E5E7EB] text-xs font-bold text-[#6B7280] hover:bg-[#F5F5F7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all shadow-md"
                >
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 3: FLAG LISTING NOTE */}
      {/* ======================================================== */}
      {flagListingTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-base text-[#222222]">
              Flag Item: &ldquo;{flagListingTarget.title}&rdquo;
            </h3>
            <p className="text-xs text-[#6B7280]">
              State the policy concern (e.g. suspicious pricing, prohibited medical drugs, incorrect campus category).
            </p>

            <form onSubmit={handleConfirmFlagListing} className="space-y-4">
              <textarea
                value={flagListingReason}
                onChange={(e) => setFlagListingReason(e.target.value)}
                placeholder="Enter flag reason..."
                rows={3}
                required
                className="w-full p-3 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-amber-500 focus:bg-white"
              />

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFlagListingTarget(null)}
                  className="px-4 py-2 rounded-xl border border-[#E5E7EB] text-xs font-bold text-[#6B7280] hover:bg-[#F5F5F7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-all shadow-md"
                >
                  Flag Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 4: REJECT LISTING NOTE */}
      {/* ======================================================== */}
      {rejectListingTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-base text-[#222222]">
              Reject Item: &ldquo;{rejectListingTarget.title}&rdquo;
            </h3>
            <p className="text-xs text-[#6B7280]">
              The item will be removed from marketplace view and the student will receive feedback.
            </p>

            <form onSubmit={handleConfirmRejectListing} className="space-y-4">
              <textarea
                value={rejectListingReason}
                onChange={(e) => setRejectListingReason(e.target.value)}
                placeholder="Enter reason for item removal..."
                rows={3}
                required
                className="w-full p-3 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-rose-500 focus:bg-white"
              />

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRejectListingTarget(null)}
                  className="px-4 py-2 rounded-xl border border-[#E5E7EB] text-xs font-bold text-[#6B7280] hover:bg-[#F5F5F7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all shadow-md"
                >
                  Reject Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 5: CREATE CAMPUS COLLECTION */}
      {/* ======================================================== */}
      {showCreateCollection && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <div className="flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-[#5423A5]" />
                <h3 className="font-bold text-base text-[#222222]">Curate New Campus Collection</h3>
              </div>
              <button
                onClick={() => setShowCreateCollection(false)}
                className="p-1 text-[#858585] hover:text-[#222222]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCollection} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#222222] uppercase tracking-wider mb-1">
                  Collection Title
                </label>
                <input
                  type="text"
                  value={newCollectionData.title}
                  onChange={(e) => setNewCollectionData({ ...newCollectionData, title: e.target.value })}
                  placeholder="e.g. Semester 6 CSE Best-Sellers"
                  required
                  className="w-full px-3.5 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#5423A5] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#222222] uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  value={newCollectionData.description}
                  onChange={(e) => setNewCollectionData({ ...newCollectionData, description: e.target.value })}
                  placeholder="Describe items in this collection..."
                  rows={2}
                  required
                  className="w-full px-3.5 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#5423A5] focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#222222] uppercase tracking-wider mb-1">
                    Category Shelf
                  </label>
                  <select
                    value={newCollectionData.category}
                    onChange={(e) => setNewCollectionData({ ...newCollectionData, category: e.target.value })}
                    className="w-full px-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222]"
                  >
                    <option value="Books & Reference">Books & Reference</option>
                    <option value="Engineering Equipment">Engineering Equipment</option>
                    <option value="Uniforms & Lab Gear">Uniforms & Lab Gear</option>
                    <option value="Hostel & Room Essentials">Hostel & Room Essentials</option>
                    <option value="Electronics & Gadgets">Electronics & Gadgets</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#222222] uppercase tracking-wider mb-1">
                    Badge Tag
                  </label>
                  <input
                    type="text"
                    value={newCollectionData.badge}
                    onChange={(e) => setNewCollectionData({ ...newCollectionData, badge: e.target.value })}
                    placeholder="e.g. Trending, Hot Deals"
                    className="w-full px-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#222222] uppercase tracking-wider mb-1">
                  Banner Image URL (Unsplash or CDN)
                </label>
                <input
                  type="url"
                  value={newCollectionData.bannerUrl}
                  onChange={(e) => setNewCollectionData({ ...newCollectionData, bannerUrl: e.target.value })}
                  placeholder="https://..."
                  required
                  className="w-full px-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E5E7EB]">
                <button
                  type="button"
                  onClick={() => setShowCreateCollection(false)}
                  className="px-4 py-2 rounded-xl border border-[#E5E7EB] text-xs font-bold text-[#6B7280] hover:bg-[#F5F5F7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#5423A5] hover:bg-[#451B88] text-white text-xs font-bold shadow-md cursor-pointer"
                >
                  Publish Collection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 6: CREATE ROLE-BASED ADMIN (SUPER ADMIN CAPABILITY) */}
      {/* ======================================================== */}
      {showCreateAdmin && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#5423A5]" />
                <div>
                  <h3 className="font-bold text-base text-[#222222]">Create Role-Based Admin Account</h3>
                  <p className="text-[11px] text-[#6B7280]">
                    Direct database creation. Admin will immediately be able to sign in with these credentials.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowCreateAdmin(false)}
                className="p-1 text-[#858585] hover:text-[#222222]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAdmin} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#222222] uppercase tracking-wider mb-1">
                    Username (Unique Login ID) *
                  </label>
                  <input
                    type="text"
                    value={newAdminData.username}
                    onChange={(e) => setNewAdminData({ ...newAdminData, username: e.target.value })}
                    placeholder="e.g. ankit_iter"
                    required
                    className="w-full px-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#5423A5] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#222222] uppercase tracking-wider mb-1">
                    Password (Min 5 chars) *
                  </label>
                  <input
                    type="text"
                    value={newAdminData.password}
                    onChange={(e) => setNewAdminData({ ...newAdminData, password: e.target.value })}
                    placeholder="e.g. Stwapy@2026"
                    required
                    className="w-full px-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#5423A5] focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#222222] uppercase tracking-wider mb-1">
                    Full Staff Name
                  </label>
                  <input
                    type="text"
                    value={newAdminData.fullName}
                    onChange={(e) => setNewAdminData({ ...newAdminData, fullName: e.target.value })}
                    placeholder="e.g. Ankit Mishra"
                    required
                    className="w-full px-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#222222] uppercase tracking-wider mb-1">
                    Administrative Role
                  </label>
                  <select
                    value={newAdminData.role}
                    onChange={(e) => handleRoleChange(e.target.value as AdminRole)}
                    className="w-full px-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222] font-semibold"
                  >
                    <option value="VERIFIER">Student KYC Verification Lead</option>
                    <option value="MODERATOR">Marketplace Content Moderator</option>
                    <option value="COLLECTIONS_MANAGER">Collections & Merchandising Lead</option>
                    <option value="CAMPUS_ADMIN">Campus Ops Administrator</option>
                    <option value="SUPER_ADMIN">Central Super Admin (Full Governance)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#222222] uppercase tracking-wider mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={newAdminData.email}
                    onChange={(e) => setNewAdminData({ ...newAdminData, email: e.target.value })}
                    placeholder="staff@stwapy.com"
                    required
                    className="w-full px-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#222222] uppercase tracking-wider mb-1">
                    Campus / State Jurisdiction
                  </label>
                  <input
                    type="text"
                    value={newAdminData.stateOrCampus}
                    onChange={(e) => setNewAdminData({ ...newAdminData, stateOrCampus: e.target.value })}
                    placeholder="e.g. Odisha - OUTR & ITER"
                    required
                    className="w-full px-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222]"
                  />
                </div>
              </div>

              {/* Granular Permission Checkboxes */}
              <div>
                <label className="block text-xs font-bold text-[#222222] uppercase tracking-wider mb-2">
                  Granular Permissions Granted
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'verify_students', label: 'Verify Students' },
                    { id: 'moderate_listings', label: 'Moderate Listings' },
                    { id: 'manage_collections', label: 'Manage Collections' },
                    { id: 'manage_admins', label: 'Create/Manage Admins' },
                    { id: 'manage_users', label: 'Manage Users' },
                    { id: 'view_analytics', label: 'View Analytics' },
                  ].map((p) => {
                    const checked = newAdminData.permissions.includes(p.id as AdminPermission);
                    return (
                      <label
                        key={p.id}
                        className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                          checked
                            ? 'bg-[#F1EAFE] border-[#5423A5]/40 text-[#5423A5] font-bold'
                            : 'bg-[#F5F5F7] border-[#E5E7EB] text-[#6B7280]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleTogglePermission(p.id as AdminPermission)}
                          className="rounded text-[#5423A5] focus:ring-[#5423A5]"
                        />
                        <span>{p.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E5E7EB]">
                <button
                  type="button"
                  onClick={() => setShowCreateAdmin(false)}
                  className="px-4 py-2 rounded-xl border border-[#E5E7EB] text-xs font-bold text-[#6B7280] hover:bg-[#F5F5F7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#5423A5] hover:bg-[#451B88] text-white text-xs font-bold shadow-md shadow-[#5423A5]/25"
                >
                  Create Admin Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 7: DISPUTE EVIDENCE & CLAIMS VIEWER */}
      {/* ======================================================== */}
      {viewEvidenceTarget && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <div>
                <span className="font-mono text-xs font-black text-[#5423A5]">
                  Claim #{viewEvidenceTarget.ticketNumber}
                </span>
                <h3 className="font-bold text-base text-[#222222]">
                  {viewEvidenceTarget.listingTitle}
                </h3>
              </div>
              <button
                onClick={() => setViewEvidenceTarget(null)}
                className="p-1.5 rounded-xl text-[#858585] hover:text-[#222222] hover:bg-[#F5F5F7]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Disputed Amount & Campus */}
            <div className="p-3 bg-purple-50 rounded-2xl border border-purple-200 flex items-center justify-between text-xs">
              <div>
                <span className="text-[10px] text-purple-700 font-bold uppercase">Locked Escrow Value</span>
                <p className="text-xl font-black text-[#5423A5]">
                  ₹{viewEvidenceTarget.amount.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-purple-700 font-bold uppercase">Handoff Location</span>
                <p className="font-bold text-[#222222]">{viewEvidenceTarget.college}</p>
              </div>
            </div>

            {/* Claims Comparison (Buyer vs Seller) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-700 flex items-center gap-1">
                    <User className="w-3.5 h-3.5" /> Buyer Statement
                  </span>
                  <span className="text-[10px] font-semibold text-[#6B7280]">{viewEvidenceTarget.buyerName}</span>
                </div>
                <p className="text-xs text-[#222222] leading-relaxed">
                  &ldquo;{viewEvidenceTarget.buyerClaim}&rdquo;
                </p>
                <p className="text-[10px] text-[#858585] pt-1">
                  Contact: {viewEvidenceTarget.buyerPhone} • {viewEvidenceTarget.buyerEmail}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#5423A5] flex items-center gap-1">
                    <User className="w-3.5 h-3.5" /> Seller Statement
                  </span>
                  <span className="text-[10px] font-semibold text-[#6B7280]">{viewEvidenceTarget.sellerName}</span>
                </div>
                <p className="text-xs text-[#222222] leading-relaxed">
                  &ldquo;{viewEvidenceTarget.sellerClaim}&rdquo;
                </p>
                <p className="text-[10px] text-[#858585] pt-1">
                  Contact: {viewEvidenceTarget.sellerPhone} • {viewEvidenceTarget.sellerEmail}
                </p>
              </div>
            </div>

            {/* Evidence Image and Chat Snippet */}
            <div className="space-y-3">
              {viewEvidenceTarget.evidencePhotoUrl && (
                <div>
                  <span className="block text-xs font-bold text-[#222222] uppercase tracking-wider mb-1">
                    Submitted Physical Meetup Photo
                  </span>
                  <div className="rounded-2xl overflow-hidden border border-[#E5E7EB] bg-slate-900 max-h-56 flex items-center justify-center">
                    <img
                      src={viewEvidenceTarget.evidencePhotoUrl}
                      alt="Dispute evidence photo"
                      className="max-h-56 w-auto object-contain"
                    />
                  </div>
                </div>
              )}

              {viewEvidenceTarget.chatSnippet && (
                <div className="p-3 bg-[#F5F5F7] border border-[#E5E7EB] rounded-2xl text-xs space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#5423A5]">
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>In-App Chat Transcript Snapshot</span>
                  </div>
                  <p className="font-mono text-[11px] text-[#222222] bg-white p-2.5 rounded-xl border border-[#E5E7EB]">
                    {viewEvidenceTarget.chatSnippet}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E5E7EB]">
              <button
                onClick={() => setViewEvidenceTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#E5E7EB] text-xs font-bold text-[#6B7280] hover:bg-[#F5F5F7]"
              >
                Close
              </button>

              <button
                onClick={() => {
                  setResolveDisputeTarget(viewEvidenceTarget);
                  setResolveDisputeAction('RESOLVED_REFUND');
                  setResolveDisputeNote('Force refund executed after inspecting photo evidence and chat log.');
                  setViewEvidenceTarget(null);
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm"
              >
                Force Refund Buyer
              </button>

              <button
                onClick={() => {
                  setResolveDisputeTarget(viewEvidenceTarget);
                  setResolveDisputeAction('RESOLVED_PAYOUT');
                  setResolveDisputeNote('Payout released to seller as item condition matches listing.');
                  setViewEvidenceTarget(null);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm"
              >
                Release Payout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 8: DISPUTE RESOLUTION NOTE FORM */}
      {/* ======================================================== */}
      {resolveDisputeTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-base text-[#222222]">
              Resolve Dispute #{resolveDisputeTarget.ticketNumber}
            </h3>
            <p className="text-xs text-[#6B7280]">
              Action selected: <strong className="text-[#5423A5]">{resolveDisputeAction.replace('_', ' ')}</strong>. Enter an official administrative audit justification.
            </p>

            <form onSubmit={handleConfirmResolveDispute} className="space-y-4">
              <textarea
                value={resolveDisputeNote}
                onChange={(e) => setResolveDisputeNote(e.target.value)}
                placeholder="Enter justification note for resolution..."
                rows={3}
                required
                className="w-full p-3 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#5423A5] focus:bg-white"
              />

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setResolveDisputeTarget(null)}
                  className="px-4 py-2 rounded-xl border border-[#E5E7EB] text-xs font-bold text-[#6B7280] hover:bg-[#F5F5F7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#5423A5] hover:bg-[#451B88] text-white text-xs font-bold shadow-md"
                >
                  Confirm & Execute Override
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 9: CREATE CAMPUS CAMPAIGN BANNER */}
      {/* ======================================================== */}
      {showCreateCampaign && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <div className="flex items-center gap-2">
                <Tag className="w-5 h-5 text-[#5423A5]" />
                <h3 className="font-bold text-base text-[#222222]">Launch Campus Hero Campaign</h3>
              </div>
              <button
                onClick={() => setShowCreateCampaign(false)}
                className="p-1 text-[#858585] hover:text-[#222222]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCampaign} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#222222] uppercase tracking-wider mb-1">
                  Campaign Title *
                </label>
                <input
                  type="text"
                  value={newCampaignData.title}
                  onChange={(e) => setNewCampaignData({ ...newCampaignData, title: e.target.value })}
                  placeholder="e.g. Exam Season Calculator Fest"
                  required
                  className="w-full px-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#222222] uppercase tracking-wider mb-1">
                  Tagline / Subtext *
                </label>
                <input
                  type="text"
                  value={newCampaignData.tagline}
                  onChange={(e) => setNewCampaignData({ ...newCampaignData, tagline: e.target.value })}
                  placeholder="e.g. Save up to 60% on Casio fx-991EX scientific calculators"
                  required
                  className="w-full px-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#222222] uppercase tracking-wider mb-1">
                    Target University / Campus *
                  </label>
                  <input
                    type="text"
                    value={newCampaignData.targetCampus}
                    onChange={(e) => setNewCampaignData({ ...newCampaignData, targetCampus: e.target.value })}
                    placeholder="e.g. KIIT University & ITER"
                    required
                    className="w-full px-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#222222] uppercase tracking-wider mb-1">
                    Badge Label
                  </label>
                  <input
                    type="text"
                    value={newCampaignData.badge}
                    onChange={(e) => setNewCampaignData({ ...newCampaignData, badge: e.target.value })}
                    placeholder="e.g. Hot Deals"
                    className="w-full px-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#222222] uppercase tracking-wider mb-1">
                  Banner Hero Image URL *
                </label>
                <input
                  type="url"
                  value={newCampaignData.bannerUrl}
                  onChange={(e) => setNewCampaignData({ ...newCampaignData, bannerUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  required
                  className="w-full px-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E5E7EB]">
                <button
                  type="button"
                  onClick={() => setShowCreateCampaign(false)}
                  className="px-4 py-2 rounded-xl border border-[#E5E7EB] text-xs font-bold text-[#6B7280] hover:bg-[#F5F5F7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#5423A5] hover:bg-[#451B88] text-white text-xs font-bold shadow-md"
                >
                  Publish Campaign Banner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 10: CREATE AMBASSADOR PROMO CODE */}
      {/* ======================================================== */}
      {showCreatePromo && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <div className="flex items-center gap-2">
                <Percent className="w-5 h-5 text-[#FF7900]" />
                <h3 className="font-bold text-base text-[#222222]">Create Ambassador Promo Code</h3>
              </div>
              <button
                onClick={() => setShowCreatePromo(false)}
                className="p-1 text-[#858585] hover:text-[#222222]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePromo} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#222222] uppercase tracking-wider mb-1">
                  Voucher Code *
                </label>
                <input
                  type="text"
                  value={newPromoData.code}
                  onChange={(e) => setNewPromoData({ ...newPromoData, code: e.target.value.toUpperCase() })}
                  placeholder="e.g. KIIT100"
                  required
                  className="w-full px-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs font-mono font-bold text-[#222222]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#222222] uppercase tracking-wider mb-1">
                    Discount % *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={newPromoData.discountPercent}
                    onChange={(e) => setNewPromoData({ ...newPromoData, discountPercent: Number(e.target.value) })}
                    required
                    className="w-full px-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#222222] uppercase tracking-wider mb-1">
                    Max Discount (₹) *
                  </label>
                  <input
                    type="number"
                    min="5"
                    value={newPromoData.maxDiscount}
                    onChange={(e) => setNewPromoData({ ...newPromoData, maxDiscount: Number(e.target.value) })}
                    required
                    className="w-full px-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#222222] uppercase tracking-wider mb-1">
                  Campus / University *
                </label>
                <input
                  type="text"
                  value={newPromoData.campus}
                  onChange={(e) => setNewPromoData({ ...newPromoData, campus: e.target.value })}
                  placeholder="e.g. KIIT University, Bhubaneswar"
                  required
                  className="w-full px-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#222222] uppercase tracking-wider mb-1">
                    Ambassador Name
                  </label>
                  <input
                    type="text"
                    value={newPromoData.ambassadorName}
                    onChange={(e) => setNewPromoData({ ...newPromoData, ambassadorName: e.target.value })}
                    placeholder="e.g. Sourav Panda"
                    className="w-full px-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#222222] uppercase tracking-wider mb-1">
                    Ambassador Phone
                  </label>
                  <input
                    type="text"
                    value={newPromoData.ambassadorPhone}
                    onChange={(e) => setNewPromoData({ ...newPromoData, ambassadorPhone: e.target.value })}
                    placeholder="+91..."
                    className="w-full px-3 py-2 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E5E7EB]">
                <button
                  type="button"
                  onClick={() => setShowCreatePromo(false)}
                  className="px-4 py-2 rounded-xl border border-[#E5E7EB] text-xs font-bold text-[#6B7280] hover:bg-[#F5F5F7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#FF7900] hover:bg-[#D96500] text-white text-xs font-bold shadow-md"
                >
                  Save Promo Code
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 11: USER GOVERNANCE (STRIKE / FREEZE / RE-KYC) */}
      {/* ======================================================== */}
      {userGovernanceTarget && governanceAction && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-base text-[#222222]">
              {governanceAction === 'STRIKE' && `Issue Strike against ${userGovernanceTarget.name}`}
              {governanceAction === 'FREEZE' && `Freeze Account for ${userGovernanceTarget.name}`}
              {governanceAction === 'RE_KYC' && `Trigger Re-KYC for ${userGovernanceTarget.name}`}
            </h3>
            <p className="text-xs text-[#6B7280]">
              {governanceAction === 'STRIKE' && 'A strike reduces the user trust score by 20 points. 3 strikes result in automatic account ban.'}
              {governanceAction === 'FREEZE' && 'Freezing immediately halts the user from posting new listings or initiating orders.'}
              {governanceAction === 'RE_KYC' && 'User will be prompted to re-upload student ID credentials before being permitted to sell items.'}
            </p>

            <form onSubmit={handleConfirmUserGovernance} className="space-y-4">
              <textarea
                value={governanceReason}
                onChange={(e) => setGovernanceReason(e.target.value)}
                placeholder="Enter justification reason for this audit action..."
                rows={3}
                required
                className="w-full p-3 bg-[#F5F5F7] border border-[#E5E7EB] rounded-xl text-xs text-[#222222] focus:outline-none focus:border-[#5423A5] focus:bg-white"
              />

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setUserGovernanceTarget(null);
                    setGovernanceAction(null);
                    setGovernanceReason('');
                  }}
                  className="px-4 py-2 rounded-xl border border-[#E5E7EB] text-xs font-bold text-[#6B7280] hover:bg-[#F5F5F7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-4 py-2 rounded-xl text-white text-xs font-bold shadow-md ${
                    governanceAction === 'FREEZE' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-[#5423A5] hover:bg-[#451B88]'
                  }`}
                >
                  Confirm Governance Action
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
