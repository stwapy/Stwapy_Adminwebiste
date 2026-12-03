/**
 * STWAPY MULTI-STATE ADMINISTRATION PLATFORM CONSTANTS
 * Operated by Stwapy Technologies Pvt LTD
 */

export interface StateConfig {
  code: string;
  name: string;
  capital: string;
  port: number;
  isActive: boolean;
  serviceUrl: string;
  districtsCount: number;
  primaryInstitutions: string[];
}

export const ALL_INDIAN_STATES: StateConfig[] = [
  {
    code: 'OD',
    name: 'Odisha',
    capital: 'Bhubaneswar',
    port: 4001,
    isActive: true,
    serviceUrl: 'http://localhost:4001',
    districtsCount: 30,
    primaryInstitutions: ['KIIT University', 'OUTR Bhubaneswar', 'IIT Bhubaneswar', 'NIT Rourkela', 'VSSUT Burla', 'ITER / SOA University', 'SCB Medical College'],
  },
  {
    code: 'MH',
    name: 'Maharashtra',
    capital: 'Mumbai',
    port: 4002,
    isActive: false,
    serviceUrl: 'http://localhost:4002',
    districtsCount: 36,
    primaryInstitutions: ['IIT Bombay', 'COEP Technological University', 'VJTI Mumbai', 'Pune University', 'ICT Mumbai'],
  },
  {
    code: 'KA',
    name: 'Karnataka',
    capital: 'Bengaluru',
    port: 4003,
    isActive: false,
    serviceUrl: 'http://localhost:4003',
    districtsCount: 31,
    primaryInstitutions: ['IISc Bengaluru', 'RV College of Engineering', 'BMS College of Engineering', 'NITK Surathkal', 'Manipal Institute of Technology'],
  },
  {
    code: 'DL',
    name: 'Delhi NCR',
    capital: 'New Delhi',
    port: 4004,
    isActive: false,
    serviceUrl: 'http://localhost:4004',
    districtsCount: 11,
    primaryInstitutions: ['IIT Delhi', 'DTU', 'NSUT', 'IIIT Delhi', 'JNU', 'Delhi University'],
  },
  {
    code: 'TN',
    name: 'Tamil Nadu',
    capital: 'Chennai',
    port: 4005,
    isActive: false,
    serviceUrl: 'http://localhost:4005',
    districtsCount: 38,
    primaryInstitutions: ['IIT Madras', 'Anna University', 'PSG College of Technology', 'NIT Trichy', 'SRM Institute'],
  },
  {
    code: 'WB',
    name: 'West Bengal',
    capital: 'Kolkata',
    port: 4006,
    isActive: false,
    serviceUrl: 'http://localhost:4006',
    districtsCount: 23,
    primaryInstitutions: ['IIT Kharagpur', 'Jadavpur University', 'IIEST Shibpur', 'Calcutta University', 'Presidency University'],
  },
  {
    code: 'TG',
    name: 'Telangana',
    capital: 'Hyderabad',
    port: 4007,
    isActive: false,
    serviceUrl: 'http://localhost:4007',
    districtsCount: 33,
    primaryInstitutions: ['IIT Hyderabad', 'BITS Pilani Hyderabad', 'IIIT Hyderabad', 'Osmania University', 'JNTU Hyderabad'],
  },
  {
    code: 'UP',
    name: 'Uttar Pradesh',
    capital: 'Lucknow',
    port: 4008,
    isActive: false,
    serviceUrl: 'http://localhost:4008',
    districtsCount: 75,
    primaryInstitutions: ['IIT Kanpur', 'IIT BHU Varanasi', 'MNNIT Allahabad', 'AMU Aligarh'],
  },
  {
    code: 'GJ',
    name: 'Gujarat',
    capital: 'Gandhinagar',
    port: 4009,
    isActive: false,
    serviceUrl: 'http://localhost:4009',
    districtsCount: 33,
    primaryInstitutions: ['IIT Gandhinagar', 'SVNIT Surat', 'DA-IICT', 'Nirma University'],
  },
  {
    code: 'RJ',
    name: 'Rajasthan',
    capital: 'Jaipur',
    port: 4010,
    isActive: false,
    serviceUrl: 'http://localhost:4010',
    districtsCount: 50,
    primaryInstitutions: ['BITS Pilani', 'IIT Jodhpur', 'MNIT Jaipur', 'LNMIIT Jaipur'],
  },
];

export const DEMO_ACCOUNTS = [
  {
    role: 'SUPER_ADMIN',
    name: 'Central Super Admin',
    email: 'admin@stwapy.com',
    password: 'StwapyAdmin@2026',
    badge: 'Global Control Plane (Port 4000)',
    description: 'Full platform sovereignty, state registry, node fleet health, user governance, audit logs.',
    gradient: 'from-purple-600 to-indigo-600',
  },
  {
    role: 'STATE_ADMIN',
    name: 'Odisha State Admin',
    email: 'admin.odisha@stwapy.com',
    password: 'OdishaAdmin@2026',
    badge: 'Odisha Data Plane (Port 4001)',
    description: 'Odisha moderation queue, student ID approvals (KIIT, OUTR, ITER), campus safety reports.',
    gradient: 'from-emerald-600 to-teal-600',
  },
];

export const SUPER_ADMIN_NAV = [
  { href: '/super-admin', label: 'Executive Overview', icon: 'LayoutDashboard' },
  { href: '/super-admin/health', label: 'Node Fleet Health', icon: 'Activity' },
  { href: '/super-admin/states', label: 'State Registry & Gateways', icon: 'Globe2' },
  { href: '/super-admin/users', label: 'Global User Governance', icon: 'Users' },
  { href: '/super-admin/audits', label: 'Security & Audit Logs', icon: 'ShieldAlert' },
  { href: '/super-admin/analytics', label: 'Platform Analytics', icon: 'BarChart3' },
];

export const STATE_ADMIN_NAV = [
  { href: '/state-admin/[stateCode]', label: 'State Command Center', icon: 'Building2' },
  { href: '/state-admin/[stateCode]/moderation', label: 'Listings Moderation', icon: 'Layers', badgeKey: 'pendingListings' },
  { href: '/state-admin/[stateCode]/verifications', label: 'Student ID Verification', icon: 'ShieldCheck', badgeKey: 'pendingVerifications' },
  { href: '/state-admin/[stateCode]/reports', label: 'Safety & Abuse Reports', icon: 'AlertTriangle', badgeKey: 'reports' },
  { href: '/state-admin/[stateCode]/districts', label: 'Districts & Campuses', icon: 'MapPin' },
  { href: '/state-admin/[stateCode]/orders', label: 'Campus Orders', icon: 'PackageCheck' },
];
