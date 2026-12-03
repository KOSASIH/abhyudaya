import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_EDU_COURSES,
  INITIAL_LEADERBOARD,
  INITIAL_MARKET_PRODUCTS,
  INITIAL_PROPOSALS,
  INITIAL_SCAN_TRANSACTIONS,
} from '../data/initialData';
import {
  KsatriaAccount,
  KsatriaProfile,
  AppTab,
  AppTheme,
  AssistantMessage,
  EduCourse,
  GovernanceProposal,
  HealthDiagnosisResult,
  Language,
  LeaderboardEntry,
  MainView,
  MarketProduct,
  QrPaymentParams,
  RedeemItemType,
  RedeemOrder,
  ScanTransaction,
} from '../types/abhyudaya';
import {
  askAoiAssistant,
  diagnoseHealthWithAoi,
  dispatchOiCorridor,
  LayerSimulationResult,
  OiDispatchResult,
  runAoiLayerSimulation,
} from '../services/aoiClient';

interface AbhyudayaContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
  toggleTheme: () => void;
  mainView: MainView;
  setMainView: (view: MainView) => void;
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  openSuperAppTab: (tab: AppTab) => void;

  // Live Public Dashboard Metrics
  prosperousHumans: number;
  dailyTransactionsAbh: number;
  earthStatus: 'healthy' | 'alert';
  aoiDailyMessageId: string;
  aoiDailyMessageEn: string;
  activeNodes: number;

  // Multi-Account Auth & Session State
  accounts: KsatriaAccount[];
  currentUserEmail: string | null;
  isLoggedIn: boolean;
  isPendingSignup: boolean;
  showLoginModal: boolean;
  loginPrefill: string;
  setShowLoginModal: (open: boolean, prefillIdentifier?: string) => void;
  showJoinModal: boolean;
  setShowJoinModal: (open: boolean) => void;
  showLogoutModal: boolean;
  setShowLogoutModal: (open: boolean) => void;
  findAccountByIdentifier: (identifier: string) => KsatriaAccount | null;
  loginWithCredentials: (
    identifier: string,
    pin: string
  ) => {
    ok: boolean;
    needsPinSetup?: boolean;
    accountNickname?: string;
    error?: string;
  };
  setupFirstPinAndLogin: (
    identifier: string,
    newPin: string
  ) => { ok: boolean; error?: string };
  resetAccountPin: (
    identifier: string,
    newPin: string
  ) => { ok: boolean; error?: string };
  changeAccountPin: (
    oldPin: string,
    newPin: string
  ) => { ok: boolean; error?: string };
  setupQuickPinForSession: (newPin: string) => { ok: boolean; error?: string };
  logout: () => void;

  // Active Citizen Identity & Profile State (no private founder keys)
  digitalSoulId: string;
  ksatriaCode: string;
  isFounder: boolean;
  citizenName: string;
  scanActorName: string;
  profile: KsatriaProfile;
  showCompleteProfileModal: boolean;
  setShowCompleteProfileModal: (open: boolean) => void;
  joinAsKsatria: (customName?: string) => void;
  saveProfile: (updated: KsatriaProfile) => {
    ok: boolean;
    bonusAwarded: boolean;
    duplicateAccount?: boolean;
    duplicateIdentifier?: string;
    error?: string;
  };
  updateProfileAvatar: (avatarDataUrl: string | null) => boolean;
  verifyTransactionPin: (pinInput: string) => boolean;
  balanceAbh: number;
  balanceHistory: number[];

  // Viral Level 1 Features: Streak, Referral, Leaderboard, QR
  streakDays: number;
  claimedToday: boolean;
  referralCode: string;
  referralLink: string;
  invitedFromRef: string | null;
  referralCount: number;
  farmerHelpCount: number;
  leaderboard: LeaderboardEntry[];

  earnedCertificates: string[];
  votedChoices: Record<string, string>;
  healthHistory: HealthDiagnosisResult[];
  transactions: ScanTransaction[];
  proposals: GovernanceProposal[];
  marketProducts: MarketProduct[];
  eduCourses: EduCourse[];
  assistantMessages: AssistantMessage[];
  assistantLoading: boolean;
  lastToast: { id: number; message: string } | null;
  showToast: (message: string) => void;
  dismissToast: () => void;

  // Interactive Actions (all auto-logged to ABHYUDAYA SCAN)
  claimDailyUbi: (advanceStreakDay?: boolean) => void;
  simulateReferralJoin: (friendName?: string) => void;
  sendAbh: (recipient: string, amount: number, note: string) => boolean;
  buyMarketProduct: (product: MarketProduct, buyerCountry?: string) => boolean;
  checkoutMarketCart: (
    items: { product: MarketProduct; qty: number }[],
    buyerCountry?: string
  ) => boolean;
  payFarmerViaQr: () => boolean;
  payQrTransaction: (params: QrPaymentParams) => boolean;
  publishFarmerProduct: (params: {
    title: string;
    category: MarketProduct['category'];
    priceAbh: number;
    stock: number;
    unitLabel: string;
    originRegion?: string;
    description: string;
    image?: string;
  }) => MarketProduct | null;
  redeemOrders: RedeemOrder[];
  redeemRealBenefit: (itemType: RedeemItemType) => boolean;
  advanceRedeemStatus: (orderId: string) => void;
  diagnoseSymptoms: (symptomInput: string) => Promise<HealthDiagnosisResult>;
  saveHealthToScan: (diagId: string) => void;
  completeEduQuiz: (course: EduCourse, score: number) => boolean;
  castGovernanceVote: (proposalId: string, optionOrBinary: string) => void;
  createGovernanceProposal: (
    title: string,
    region: string,
    budgetAbh: number,
    description: string
  ) => void;
  triggerAoiRebalance: (
    layerLevel: number,
    layerCode: string,
    scenario?: string
  ) => Promise<LayerSimulationResult>;
  dispatchResourceCorridor: (params: {
    surplusRegion: string;
    deficitRegion: string;
    resourceType: 'Beras' | 'Air' | 'Listrik';
    amount: number;
  }) => Promise<OiDispatchResult>;
  sendAssistantPrompt: (prompt: string, targetLang: string) => Promise<void>;
}

const AbhyudayaContext = createContext<AbhyudayaContextValue | null>(null);

const LEGACY_STORAGE_KEY = 'abhyudaya_v2_abhyudayan_state';
const ACCOUNTS_STORAGE_KEY = 'abhyudaya_accounts';
const CURRENT_USER_KEY = 'abhyudaya_current_user_email';
const SESSION_ENDED_KEY = 'abhyudaya_session_ended';
const V3_MIGRATED_KEY = 'abhyudaya_v3_ksatria_migrated';
const TRANSACTIONS_STORAGE_KEY = 'abhyudaya_scan_transactions';
const REDEEM_ORDERS_STORAGE_KEY = 'abhyudaya_redeem_orders';
const MARKET_PRODUCTS_STORAGE_KEY = 'abhyudaya_market_products';
const HEALTH_RECORDS_STORAGE_KEY = 'abhyudaya_health_records';
const FOUNDER_EMAIL = 'kosasihg88@gmail.com';
const FOUNDER_DS_ID = 'DS-KSATRIA-001';

const DEFAULT_PROFILE: KsatriaProfile = {
  fullName: '',
  nickname: 'KSATRIA #001',
  email: '',
  whatsapp: '',
  birthDate: '',
  gender: 'Pria',
  streetAddress: '',
  village: '',
  district: '',
  regency: '',
  province: '',
  postalCode: '',
  occupation: 'Petani',
  ksatriaRole: 'KSATRIA',
  motto: '',
  transactionPin: '',
  avatarDataUrl: '',
  isFounder: false,
  isVerified: false,
  verificationBonusClaimed: false,
};

const FOUNDER_SEED_ACCOUNT: KsatriaAccount = {
  fullName: 'KOSASIH',
  nickname: 'KOSASIH',
  email: FOUNDER_EMAIL,
  whatsapp: '',
  birthDate: '',
  gender: 'Pria',
  streetAddress: 'Desa Luragung, Kecamatan Luragung',
  village: 'Luragung',
  district: 'Luragung',
  regency: 'Kuningan',
  province: 'Jawa Barat',
  postalCode: '45581',
  occupation: 'Founder ABHYUDAYA',
  ksatriaRole: 'FOUNDER - Pendiri ABHYUDAYA',
  motto: 'Bangun Peradaban Baru Dari Luragung Untuk Dunia',
  transactionPin: '1978',
  avatarDataUrl: '',
  isFounder: true,
  isVerified: true,
  verificationBonusClaimed: true,
  updatedAt: '2026-01-01',
  digitalSoulId: FOUNDER_DS_ID,
  balanceAbh: 106,
  balanceHistory: [98, 99, 100, 101, 106],
  streakDays: 3,
  joinedAt: '2026-01-01',
  referralCount: 3,
  farmerHelpCount: 6,
  earnedCertificates: [],
  votedChoices: {},
};

function makePublicTxHash(): string {
  const chars = '0123456789abcdef';
  let out = '0xabh';
  for (let i = 0; i < 37; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function normalizeWhatsapp(wa: string): string {
  const digits = wa.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('62')) return '0' + digits.slice(2);
  return digits;
}

function formatKsatriaCode(digitalSoulId: string): string {
  const match = digitalSoulId.match(/(\d+)$/);
  if (match) return `KSATRIA #${match[1]}`;
  return digitalSoulId.replace('DS-', '').replace('-', ' #');
}

function sanitizeAvatarDataUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 600_000) return '';
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }
  return '';
}

function matchesIdentifier(acc: KsatriaAccount, rawIdentifier: string): boolean {
  const clean = rawIdentifier.trim().toLowerCase();
  if (!clean) return false;
  if (normalizeEmail(acc.email) === clean) return true;
  const normWa = normalizeWhatsapp(rawIdentifier);
  if (normWa && normalizeWhatsapp(acc.whatsapp) === normWa) return true;
  if (acc.digitalSoulId.toLowerCase() === clean) return true;
  if (formatKsatriaCode(acc.digitalSoulId).toLowerCase() === clean) return true;
  if (acc.digitalSoulId === FOUNDER_DS_ID && acc.nickname.trim().toLowerCase() === clean) {
    return true;
  }
  return false;
}

function readJsonStorage<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // ignore storage read errors
  }
  return null;
}

function migrateLegacyStringToKsatria(text: string): string {
  return text
    .replace(/ABHYUDAYAN #001/gi, 'KSATRIA #001 - KOSASIH')
    .replace(/ABHYUDAYAN/gi, 'KSATRIA')
    .replace(/DS-ABHYUDAYAN-/gi, 'DS-KSATRIA-');
}

function migrateAccountToV3(
  raw: Record<string, unknown>,
  isFirstV3Migration: boolean
): KsatriaAccount {
  const rawDs = String(raw.digitalSoulId || '');
  const isFounderSlot =
    rawDs === FOUNDER_DS_ID ||
    rawDs === 'DS-ABHYUDAYAN-001' ||
    normalizeEmail(String(raw.email || '')) === FOUNDER_EMAIL ||
    raw.isFounder === true;

  const normalizedDs = isFounderSlot
    ? FOUNDER_DS_ID
    : rawDs.replace(/DS-ABHYUDAYAN-/gi, 'DS-KSATRIA-') || 'DS-KSATRIA-002';

  const existingRole = String(raw.ksatriaRole || raw.abhyudayanRole || 'KSATRIA');
  const cleanRole = existingRole.replace(/ABHYUDAYAN/gi, 'KSATRIA');
  const rawBalance = typeof raw.balanceAbh === 'number' ? raw.balanceAbh : 101;
  const rawHistory = Array.isArray(raw.balanceHistory)
    ? (raw.balanceHistory as number[])
    : [98, 99, 100, rawBalance];

  if (isFounderSlot) {
    const preservedBalance = Math.max(rawBalance, 106);
    const updatedHistory =
      preservedBalance > (rawHistory[rawHistory.length - 1] ?? 0)
        ? [...rawHistory.slice(-9), preservedBalance]
        : rawHistory;
    const existingPin = String(raw.transactionPin || '').trim();
    const resolvedPin =
      isFirstV3Migration || !/^\d{4}$/.test(existingPin) ? '1978' : existingPin;

    return {
      ...DEFAULT_PROFILE,
      ...(raw as Partial<KsatriaAccount>),
      digitalSoulId: FOUNDER_DS_ID,
      fullName: 'KOSASIH',
      nickname: 'KOSASIH',
      email: FOUNDER_EMAIL,
      transactionPin: resolvedPin,
      ksatriaRole: 'FOUNDER - Pendiri ABHYUDAYA',
      occupation: 'Founder ABHYUDAYA',
      motto:
        typeof raw.motto === 'string' &&
        raw.motto.trim() &&
        !isFirstV3Migration
          ? raw.motto.trim()
          : 'Bangun Peradaban Baru Dari Luragung Untuk Dunia',
      streetAddress:
        typeof raw.streetAddress === 'string' && raw.streetAddress.trim()
          ? raw.streetAddress.trim()
          : 'Desa Luragung, Kecamatan Luragung',
      village:
        typeof raw.village === 'string' && raw.village.trim()
          ? raw.village.trim()
          : 'Luragung',
      district:
        typeof raw.district === 'string' && raw.district.trim()
          ? raw.district.trim()
          : 'Luragung',
      regency:
        typeof raw.regency === 'string' && raw.regency.trim()
          ? raw.regency.trim()
          : 'Kuningan',
      province:
        typeof raw.province === 'string' && raw.province.trim()
          ? raw.province.trim()
          : 'Jawa Barat',
      postalCode:
        typeof raw.postalCode === 'string' && raw.postalCode.trim()
          ? raw.postalCode.trim()
          : '45581',
      isFounder: true,
      isVerified: true,
      verificationBonusClaimed: true,
      avatarDataUrl: sanitizeAvatarDataUrl(raw.avatarDataUrl),
      balanceAbh: preservedBalance,
      balanceHistory: updatedHistory,
      streakDays: typeof raw.streakDays === 'number' ? raw.streakDays : 3,
      joinedAt: typeof raw.joinedAt === 'string' && raw.joinedAt ? raw.joinedAt : '2026-01-01',
      referralCount: typeof raw.referralCount === 'number' ? raw.referralCount : 3,
      farmerHelpCount: typeof raw.farmerHelpCount === 'number' ? raw.farmerHelpCount : 6,
      earnedCertificates: Array.isArray(raw.earnedCertificates)
        ? (raw.earnedCertificates as string[])
        : [],
      votedChoices:
        raw.votedChoices && typeof raw.votedChoices === 'object'
          ? (raw.votedChoices as Record<string, string>)
          : {},
    };
  }

  const rawNick = String(raw.nickname || '').trim() || formatKsatriaCode(normalizedDs);
  return {
    ...DEFAULT_PROFILE,
    ...(raw as Partial<KsatriaAccount>),
    digitalSoulId: normalizedDs,
    nickname: rawNick.replace(/ABHYUDAYAN/gi, 'KSATRIA'),
    email: String(raw.email || '').replace(/abhyudayan/gi, 'ksatria'),
    ksatriaRole: cleanRole,
    isFounder: false,
    avatarDataUrl: sanitizeAvatarDataUrl(raw.avatarDataUrl),
    balanceAbh: rawBalance,
    balanceHistory: rawHistory,
    streakDays: typeof raw.streakDays === 'number' ? raw.streakDays : 1,
    joinedAt: typeof raw.joinedAt === 'string' && raw.joinedAt ? raw.joinedAt : '2026-01-01',
    referralCount: typeof raw.referralCount === 'number' ? raw.referralCount : 0,
    farmerHelpCount: typeof raw.farmerHelpCount === 'number' ? raw.farmerHelpCount : 0,
    earnedCertificates: Array.isArray(raw.earnedCertificates)
      ? (raw.earnedCertificates as string[])
      : [],
    votedChoices:
      raw.votedChoices && typeof raw.votedChoices === 'object'
        ? (raw.votedChoices as Record<string, string>)
        : {},
  };
}

function buildLegacyAccountFromState(
  legacy: Record<string, unknown> | null
): KsatriaAccount {
  const legacyProfile =
    legacy?.profile && typeof legacy.profile === 'object'
      ? (legacy.profile as Record<string, unknown>)
      : {};
  const mergedRaw: Record<string, unknown> = {
    ...legacyProfile,
    digitalSoulId: FOUNDER_DS_ID,
    balanceAbh: typeof legacy?.balanceAbh === 'number' ? legacy.balanceAbh : 106,
    balanceHistory: Array.isArray(legacy?.balanceHistory)
      ? legacy.balanceHistory
      : [98, 99, 100, 101, 106],
    streakDays: typeof legacy?.streakDays === 'number' ? legacy.streakDays : 3,
    referralCount: typeof legacy?.referralCount === 'number' ? legacy.referralCount : 3,
    farmerHelpCount: typeof legacy?.farmerHelpCount === 'number' ? legacy.farmerHelpCount : 6,
    earnedCertificates: legacy?.earnedCertificates,
    votedChoices: legacy?.votedChoices,
  };
  return migrateAccountToV3(mergedRaw, true);
}

function loadInitialAccounts(): KsatriaAccount[] {
  let isFirstV3Migration = false;
  try {
    isFirstV3Migration = localStorage.getItem(V3_MIGRATED_KEY) !== '1';
  } catch {
    isFirstV3Migration = false;
  }

  const stored = readJsonStorage<Record<string, unknown>[]>(ACCOUNTS_STORAGE_KEY);
  const legacy = readJsonStorage<Record<string, unknown>>(LEGACY_STORAGE_KEY);

  let resolvedAccounts: KsatriaAccount[];
  if (Array.isArray(stored) && stored.length > 0) {
    resolvedAccounts = stored.map((raw) => migrateAccountToV3(raw, isFirstV3Migration));
    const hasFounder = resolvedAccounts.some(
      (a) => a.digitalSoulId === FOUNDER_DS_ID || normalizeEmail(a.email) === FOUNDER_EMAIL
    );
    if (!hasFounder) {
      resolvedAccounts = [buildLegacyAccountFromState(legacy), ...resolvedAccounts];
    }
  } else {
    resolvedAccounts = [
      legacy ? buildLegacyAccountFromState(legacy) : FOUNDER_SEED_ACCOUNT,
    ];
  }

  try {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(resolvedAccounts));
    if (isFirstV3Migration) {
      localStorage.setItem(V3_MIGRATED_KEY, '1');
    }
  } catch {
    // ignore storage errors
  }
  return resolvedAccounts;
}

function migrateStoredTransactions(rawList: Record<string, unknown>[]): ScanTransaction[] {
  return rawList.map((raw) => {
    const rawTags = Array.isArray(raw.tags) ? raw.tags.map(String) : ['ksatria'];
    const migratedTags = Array.from(
      new Set(
        rawTags.map((t) => (t === 'abhyudayan' ? 'ksatria' : t))
      )
    ).filter((t): t is 'ksatria' | 'petani' | 'ubi' =>
      t === 'ksatria' || t === 'petani' || t === 'ubi'
    );

    return {
      ...(raw as unknown as ScanTransaction),
      tags: migratedTags.length > 0 ? migratedTags : ['ksatria'],
      titleId: migrateLegacyStringToKsatria(String(raw.titleId || '')),
      titleEn: migrateLegacyStringToKsatria(String(raw.titleEn || '')),
      from: migrateLegacyStringToKsatria(String(raw.from || '')),
      to: migrateLegacyStringToKsatria(String(raw.to || '')),
      verifiedByLayer: migrateLegacyStringToKsatria(String(raw.verifiedByLayer || '')),
    };
  });
}

function createDraftSignupAccount(accounts: KsatriaAccount[], customName?: string): KsatriaAccount {
  const maxExistingNum = accounts.reduce((max, acc) => {
    const m = acc.digitalSoulId.match(/(\d+)$/);
    const n = m ? Number.parseInt(m[1], 10) : 0;
    return Math.max(max, Number.isFinite(n) ? n : 0);
  }, accounts.length);
  const nextNum = Math.max(2, maxExistingNum + 1);
  const numStr = String(nextNum).padStart(3, '0');
  const dsId = `DS-KSATRIA-${numStr}`;
  const clean = customName?.trim() || `KSATRIA #${numStr}`;
  return {
    ...DEFAULT_PROFILE,
    nickname: clean,
    email: '',
    whatsapp: '',
    transactionPin: '',
    isFounder: false,
    isVerified: false,
    verificationBonusClaimed: false,
    digitalSoulId: dsId,
    balanceAbh: 101,
    balanceHistory: [100, 101],
    streakDays: 1,
    joinedAt: new Date().toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    referralCount: 0,
    farmerHelpCount: 0,
    earnedCertificates: [],
    votedChoices: {},
  };
}

export const AbhyudayaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('abhyudaya_lang');
      if (saved === 'id' || saved === 'en') return saved;
    } catch {
      // ignore
    }
    return 'id';
  });

  const [theme, setTheme] = useState<AppTheme>(() => {
    try {
      const saved = localStorage.getItem('abhyudaya_theme');
      if (saved === 'futuristic' || saved === 'light') return saved;
    } catch {
      // ignore
    }
    return 'futuristic';
  });

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'futuristic' ? 'light' : 'futuristic'));
  };

  const [accounts, setAccounts] = useState<KsatriaAccount[]>(() => loadInitialAccounts());

  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(() => {
    try {
      if (localStorage.getItem(SESSION_ENDED_KEY) === '1') {
        return null;
      }
      const initialAccs = loadInitialAccounts();
      const storedEmail = localStorage.getItem(CURRENT_USER_KEY);
      if (storedEmail && storedEmail.trim()) {
        const exists = initialAccs.find(
          (a) => normalizeEmail(a.email) === normalizeEmail(storedEmail)
        );
        if (exists) return exists.email;
      }
      // Default logged-in account on first visit: Founder KSATRIA #001 (KOSASIH)
      const founderAcc =
        initialAccs.find((a) => a.digitalSoulId === FOUNDER_DS_ID) ?? initialAccs[0];
      if (founderAcc?.email) {
        localStorage.setItem(CURRENT_USER_KEY, founderAcc.email);
        return founderAcc.email;
      }
      return null;
    } catch {
      return FOUNDER_EMAIL;
    }
  });

  const [pendingAccount, setPendingAccount] = useState<KsatriaAccount | null>(null);
  const [mainView, setMainView] = useState<MainView>('landing');
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [showCompleteProfileModal, setShowCompleteProfileModal] = useState<boolean>(false);
  const [showLoginModal, setShowLoginModalState] = useState<boolean>(false);
  const [loginPrefill, setLoginPrefill] = useState<string>('');
  const [showJoinModal, setShowJoinModal] = useState<boolean>(false);
  const [showLogoutModal, setShowLogoutModal] = useState<boolean>(false);

  const setShowLoginModal = (open: boolean, prefillIdentifier?: string) => {
    if (typeof prefillIdentifier === 'string') {
      setLoginPrefill(prefillIdentifier);
    } else if (!open) {
      setLoginPrefill('');
    }
    setShowLoginModalState(open);
  };

  // Live metrics
  const [prosperousHumans, setProsperousHumans] = useState<number>(1245890);
  const [dailyTransactionsAbh, setDailyTransactionsAbh] = useState<number>(45678912);

  // Check URL ?ref= parameter
  const [invitedFromRef] = useState<string | null>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('ref');
    } catch {
      return null;
    }
  });

  const loggedInAccount: KsatriaAccount | null = currentUserEmail
    ? accounts.find((a) => normalizeEmail(a.email) === normalizeEmail(currentUserEmail)) ?? null
    : null;

  const isLoggedIn = Boolean(loggedInAccount);
  const isPendingSignup = Boolean(!loggedInAccount && pendingAccount);

  // Active account record for UI reads (uses logged-in account, pending signup draft, or Founder #001)
  const activeAccount: KsatriaAccount =
    loggedInAccount ?? pendingAccount ?? accounts[0] ?? FOUNDER_SEED_ACCOUNT;

  const digitalSoulId = activeAccount.digitalSoulId;
  const ksatriaCode = formatKsatriaCode(digitalSoulId);
  const isFounder = Boolean(
    activeAccount.isFounder || activeAccount.digitalSoulId === FOUNDER_DS_ID
  );
  const citizenName = activeAccount.nickname || (isFounder ? 'KOSASIH' : ksatriaCode);
  const scanActorName = isFounder
    ? `${ksatriaCode} - ${activeAccount.nickname || 'KOSASIH'}`
    : citizenName;
  const balanceAbh = activeAccount.balanceAbh;
  const balanceHistory = activeAccount.balanceHistory;
  const streakDays = activeAccount.streakDays;
  const referralCount = activeAccount.referralCount;
  const farmerHelpCount = activeAccount.farmerHelpCount;
  const earnedCertificates = activeAccount.earnedCertificates;
  const votedChoices = activeAccount.votedChoices;

  const profile: KsatriaProfile = {
    fullName: activeAccount.fullName,
    nickname: activeAccount.nickname,
    email: activeAccount.email,
    whatsapp: activeAccount.whatsapp,
    birthDate: activeAccount.birthDate,
    gender: activeAccount.gender,
    streetAddress: activeAccount.streetAddress,
    village: activeAccount.village,
    district: activeAccount.district,
    regency: activeAccount.regency,
    province: activeAccount.province,
    postalCode: activeAccount.postalCode,
    occupation: activeAccount.occupation,
    ksatriaRole: activeAccount.ksatriaRole,
    motto: activeAccount.motto,
    transactionPin: activeAccount.transactionPin,
    avatarDataUrl: activeAccount.avatarDataUrl || '',
    isFounder: isFounder,
    isVerified: activeAccount.isVerified,
    verificationBonusClaimed: activeAccount.verificationBonusClaimed,
    updatedAt: activeAccount.updatedAt,
  };

  const [claimedTodayByUser, setClaimedTodayByUser] = useState<Record<string, boolean>>({});
  const claimedToday = Boolean(claimedTodayByUser[digitalSoulId]);

  const [marketProducts, setMarketProducts] = useState<MarketProduct[]>(() => {
    const saved = readJsonStorage<MarketProduct[]>(MARKET_PRODUCTS_STORAGE_KEY);
    if (Array.isArray(saved) && saved.length > 0) {
      // Ensure core initial items always exist if not already in saved list
      const savedIds = new Set(saved.map((p) => p.id));
      const missingDefaults = INITIAL_MARKET_PRODUCTS.filter((d) => !savedIds.has(d.id));
      return [...saved, ...missingDefaults];
    }
    return INITIAL_MARKET_PRODUCTS;
  });
  const [proposals, setProposals] = useState<GovernanceProposal[]>(INITIAL_PROPOSALS);

  const [transactions, setTransactions] = useState<ScanTransaction[]>(() => {
    const savedTx = readJsonStorage<Record<string, unknown>[]>(TRANSACTIONS_STORAGE_KEY);
    if (Array.isArray(savedTx) && savedTx.length >= 6) {
      return migrateStoredTransactions(savedTx);
    }
    const legacy = readJsonStorage<Record<string, unknown>>(LEGACY_STORAGE_KEY);
    if (legacy && Array.isArray(legacy.transactions) && legacy.transactions.length >= 6) {
      return migrateStoredTransactions(legacy.transactions as Record<string, unknown>[]);
    }
    return INITIAL_SCAN_TRANSACTIONS;
  });

  const [allRedeemOrders, setAllRedeemOrders] = useState<RedeemOrder[]>(() => {
    const saved = readJsonStorage<RedeemOrder[]>(REDEEM_ORDERS_STORAGE_KEY);
    return Array.isArray(saved) ? saved : [];
  });

  const redeemOrders = allRedeemOrders.filter((o) => o.accountDsId === digitalSoulId);

  const [allHealthRecords, setAllHealthRecords] = useState<HealthDiagnosisResult[]>(() => {
    const saved = readJsonStorage<HealthDiagnosisResult[]>(HEALTH_RECORDS_STORAGE_KEY);
    return Array.isArray(saved) ? saved : [];
  });

  const healthHistory = allHealthRecords.filter(
    (h) => !h.accountDsId || h.accountDsId === digitalSoulId
  );
  const [assistantLoading, setAssistantLoading] = useState<boolean>(false);
  const [assistantMessages, setAssistantMessages] = useState<AssistantMessage[]>([
    {
      id: 'asst-init',
      role: 'assistant',
      text:
        lang === 'id'
          ? 'Salam sejahtera KSATRIA. Saya ABHYUDAYA ASSISTANT (Lapis 1 AI real-time). Tanyakan apa saja tentang pangan, Toko Petani, Streak UBI, strategi ekonomi, atau terjemahan ke 7.000 bahasa.'
          : 'Peace and prosperity KSATRIA. I am ABHYUDAYA ASSISTANT (Real-time Layer 1 AI). Ask anything about food reserves, Toko Petani, UBI Streaks, economic strategy, or translation across 7,000 languages.',
      timestamp: '00:00',
    },
  ]);

  const [lastToast, setLastToast] = useState<{ id: number; message: string } | null>(null);
  const showToast = (message: string) => setLastToast({ id: Date.now(), message });
  const dismissToast = () => setLastToast(null);

  useEffect(() => {
    if (!lastToast) return;
    const t = window.setTimeout(() => setLastToast(null), 5500);
    return () => window.clearTimeout(t);
  }, [lastToast]);

  useEffect(() => {
    try {
      localStorage.setItem('abhyudaya_lang', lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem('abhyudaya_theme', theme);
    } catch {
      // ignore
    }
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', theme === 'futuristic');
    }
  }, [theme]);

  // Persist accounts array & current session key + keep legacy key synced for #001
  useEffect(() => {
    try {
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
      if (currentUserEmail) {
        localStorage.setItem(CURRENT_USER_KEY, currentUserEmail);
        localStorage.removeItem(SESSION_ENDED_KEY);
      } else {
        localStorage.removeItem(CURRENT_USER_KEY);
      }
      localStorage.setItem(TRANSACTIONS_STORAGE_KEY, JSON.stringify(transactions.slice(0, 60)));
      localStorage.setItem(REDEEM_ORDERS_STORAGE_KEY, JSON.stringify(allRedeemOrders.slice(0, 40)));
      localStorage.setItem(MARKET_PRODUCTS_STORAGE_KEY, JSON.stringify(marketProducts.slice(0, 40)));
      localStorage.setItem(HEALTH_RECORDS_STORAGE_KEY, JSON.stringify(allHealthRecords.slice(0, 30)));

      const primary001 = accounts.find((a) => a.digitalSoulId === FOUNDER_DS_ID);
      if (primary001) {
        localStorage.setItem(
          LEGACY_STORAGE_KEY,
          JSON.stringify({
            citizenName: primary001.nickname,
            profile: primary001,
            balanceAbh: primary001.balanceAbh,
            balanceHistory: primary001.balanceHistory.slice(-12),
            streakDays: primary001.streakDays,
            referralCount: primary001.referralCount,
            farmerHelpCount: primary001.farmerHelpCount,
            earnedCertificates: primary001.earnedCertificates,
            votedChoices: primary001.votedChoices,
            transactions: transactions.slice(0, 60),
          })
        );
      }
    } catch {
      // ignore storage quota errors
    }
  }, [accounts, currentUserEmail, transactions, allRedeemOrders, marketProducts, allHealthRecords]);

  // Live planetary heartbeat
  useEffect(() => {
    const timer = window.setInterval(() => {
      setProsperousHumans((p) => p + Math.floor(Math.random() * 3) + 1);
      setDailyTransactionsAbh((p) => p + Math.floor(Math.random() * 14) + 3);
    }, 2000);
    return () => window.clearInterval(timer);
  }, []);

  const updateActiveAccount = (updater: (acc: KsatriaAccount) => KsatriaAccount) => {
    if (loggedInAccount) {
      setAccounts((prev) =>
        prev.map((acc) =>
          acc.digitalSoulId === loggedInAccount.digitalSoulId ? updater(acc) : acc
        )
      );
    } else if (pendingAccount) {
      setPendingAccount((prev) => (prev ? updater(prev) : prev));
    }
  };

  const updateBalance = (delta: number) => {
    updateActiveAccount((acc) => {
      const next = Number((acc.balanceAbh + delta).toFixed(2));
      return {
        ...acc,
        balanceAbh: next,
        balanceHistory: [...acc.balanceHistory.slice(-9), next],
      };
    });
  };

  const appendScanTransaction = (
    tx: Omit<
      ScanTransaction,
      'id' | 'txCode' | 'hash' | 'blockNumber' | 'timestamp' | 'storageProof' | 'isUserGenerated'
    >
  ) => {
    setTransactions((prev) => {
      const nextNum = prev.length + 1;
      const txCode = `TX #${String(nextNum).padStart(3, '0')}`;
      const timeLabel = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      const nextBlock = (prev[0]?.blockNumber ?? 1000006) + 1;

      const newTx: ScanTransaction = {
        ...tx,
        id: `tx-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        txCode,
        hash: makePublicTxHash(),
        blockNumber: nextBlock,
        timestamp: timeLabel,
        storageProof: 'Quantum + Photonic + DNA',
        isUserGenerated: true,
      };
      return [newTx, ...prev];
    });
    setDailyTransactionsAbh((prev) => prev + Math.max(1, Math.round(tx.amountAbh)));
  };

  const openSuperAppTab = (tab: AppTab) => {
    setMainView('app');
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Multi-Account Auth Helpers
  const findAccountByIdentifier = (identifier: string): KsatriaAccount | null => {
    return accounts.find((acc) => matchesIdentifier(acc, identifier)) ?? null;
  };

  const loginWithCredentials = (
    identifier: string,
    pin: string
  ): {
    ok: boolean;
    needsPinSetup?: boolean;
    accountNickname?: string;
    error?: string;
  } => {
    const matched = findAccountByIdentifier(identifier);
    if (!matched) {
      return {
        ok: false,
        error:
          lang === 'id'
            ? 'Email / WA atau PIN salah. Coba lagi.'
            : 'Invalid Email / WhatsApp or PIN. Please try again.',
      };
    }

    // Account without PIN yet must create a 4-digit PIN first
    if (!matched.transactionPin || !/^\d{4}$/.test(matched.transactionPin)) {
      return {
        ok: false,
        needsPinSetup: true,
        accountNickname: matched.nickname,
      };
    }

    if (pin.trim() !== matched.transactionPin) {
      return {
        ok: false,
        error:
          lang === 'id'
            ? 'Email / WA atau PIN salah. Coba lagi.'
            : 'Invalid Email / WhatsApp or PIN. Please try again.',
      };
    }

    try {
      localStorage.removeItem(SESSION_ENDED_KEY);
    } catch {
      // ignore
    }
    setPendingAccount(null);
    setCurrentUserEmail(matched.email);
    setShowLoginModal(false);
    setMainView('app');
    setActiveTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(
      lang === 'id'
        ? `Selamat Datang Kembali, KSATRIA ${matched.nickname}!`
        : `Welcome Back, KSATRIA ${matched.nickname}!`
    );
    return { ok: true, accountNickname: matched.nickname };
  };

  const setupFirstPinAndLogin = (
    identifier: string,
    newPin: string
  ): { ok: boolean; error?: string } => {
    if (!/^\d{4}$/.test(newPin.trim())) {
      return {
        ok: false,
        error:
          lang === 'id'
            ? 'PIN wajib 4 digit angka.'
            : 'PIN must be exactly 4 numeric digits.',
      };
    }
    const matched = findAccountByIdentifier(identifier);
    if (!matched) {
      return {
        ok: false,
        error:
          lang === 'id'
            ? 'Akun KSATRIA tidak ditemukan.'
            : 'KSATRIA account not found.',
      };
    }
    const updatedAcc: KsatriaAccount = {
      ...matched,
      transactionPin: newPin.trim(),
    };
    try {
      localStorage.removeItem(SESSION_ENDED_KEY);
    } catch {
      // ignore
    }
    setAccounts((prev) =>
      prev.map((a) => (a.digitalSoulId === matched.digitalSoulId ? updatedAcc : a))
    );
    setPendingAccount(null);
    setCurrentUserEmail(updatedAcc.email);
    setShowLoginModal(false);
    setMainView('app');
    setActiveTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(
      lang === 'id'
        ? `PIN dibuat & Selamat Datang Kembali, KSATRIA ${updatedAcc.nickname}!`
        : `PIN created & Welcome Back, KSATRIA ${updatedAcc.nickname}!`
    );
    return { ok: true };
  };

  const resetAccountPin = (
    identifier: string,
    newPin: string
  ): { ok: boolean; error?: string } => {
    const matched = findAccountByIdentifier(identifier);
    if (!matched) {
      return {
        ok: false,
        error:
          lang === 'id'
            ? 'Email / No WhatsApp tidak terdaftar di ABHYUDAYA.'
            : 'Email / WhatsApp is not registered in ABHYUDAYA.',
      };
    }
    if (!/^\d{4}$/.test(newPin.trim())) {
      return {
        ok: false,
        error:
          lang === 'id'
            ? 'PIN baru wajib tepat 4 digit angka.'
            : 'New PIN must be exactly 4 digits.',
      };
    }
    setAccounts((prev) =>
      prev.map((a) =>
        a.digitalSoulId === matched.digitalSoulId
          ? { ...a, transactionPin: newPin.trim() }
          : a
      )
    );
    showToast(
      lang === 'id'
        ? `PIN untuk ${matched.nickname} berhasil direset! Silakan Masuk dengan PIN baru.`
        : `PIN for ${matched.nickname} reset successfully! Please sign in.`
    );
    return { ok: true };
  };

  const changeAccountPin = (
    oldPin: string,
    newPin: string
  ): { ok: boolean; error?: string } => {
    if (!isLoggedIn && !isPendingSignup) {
      return {
        ok: false,
        error: lang === 'id' ? 'Silakan Masuk terlebih dahulu.' : 'Please sign in first.',
      };
    }
    if (activeAccount.transactionPin && oldPin.trim() !== activeAccount.transactionPin) {
      return {
        ok: false,
        error:
          lang === 'id'
            ? 'PIN lama salah. Periksa kembali.'
            : 'Current PIN is incorrect.',
      };
    }
    if (!/^\d{4}$/.test(newPin.trim())) {
      return {
        ok: false,
        error:
          lang === 'id'
            ? 'PIN baru wajib tepat 4 digit angka.'
            : 'New PIN must be exactly 4 digits.',
      };
    }
    updateActiveAccount((acc) => ({
      ...acc,
      transactionPin: newPin.trim(),
    }));
    showToast(
      lang === 'id'
        ? 'PIN Transaksi 4 digit berhasil diubah & diamankan!'
        : '4-digit transaction PIN updated securely!'
    );
    return { ok: true };
  };

  const setupQuickPinForSession = (newPin: string): { ok: boolean; error?: string } => {
    if (!/^\d{4}$/.test(newPin.trim())) {
      return {
        ok: false,
        error:
          lang === 'id'
            ? 'PIN wajib tepat 4 digit angka.'
            : 'PIN must be exactly 4 numeric digits.',
      };
    }
    updateActiveAccount((acc) => ({
      ...acc,
      transactionPin: newPin.trim(),
    }));
    return { ok: true };
  };

  const logout = () => {
    try {
      localStorage.setItem(SESSION_ENDED_KEY, '1');
      localStorage.removeItem(CURRENT_USER_KEY);
    } catch {
      // ignore
    }
    setCurrentUserEmail(null);
    setPendingAccount(null);
    setShowLogoutModal(false);
    setShowCompleteProfileModal(false);
    setMainView('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(
      lang === 'id'
        ? 'Berhasil Keluar. Sampai Jumpa Lagi, KSATRIA!'
        : 'Logged Out Successfully. See You Again, KSATRIA!'
    );
  };

  // Stage 1 Quick Join -> starts new registration draft with 101 ABH, opens Dashboard + Stage 2 Profile Modal
  const joinAsKsatria = (customName?: string) => {
    try {
      localStorage.removeItem(SESSION_ENDED_KEY);
    } catch {
      // ignore
    }
    const draft = createDraftSignupAccount(accounts, customName);
    setCurrentUserEmail(null);
    setPendingAccount(draft);
    setShowJoinModal(false);
    setMainView('app');
    setActiveTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    window.setTimeout(() => {
      setShowCompleteProfileModal(true);
    }, 200);

    showToast(
      lang === 'id'
        ? `Selamat Datang ${draft.nickname}! Saldo ${draft.balanceAbh} ABH siap. Lengkapi profil & PIN untuk +5 ABH.`
        : `Welcome ${draft.nickname}! ${draft.balanceAbh} ABH ready. Complete profile & PIN for +5 ABH.`
    );
  };

  const saveProfile = (
    updated: KsatriaProfile
  ): {
    ok: boolean;
    bonusAwarded: boolean;
    duplicateAccount?: boolean;
    duplicateIdentifier?: string;
    error?: string;
  } => {
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updated.email.trim());
    const pinOk = /^\d{4}$/.test(updated.transactionPin.trim());

    if (
      !updated.fullName.trim() ||
      !updated.nickname.trim() ||
      !emailOk ||
      !updated.whatsapp.trim() ||
      !updated.streetAddress.trim() ||
      !updated.village.trim() ||
      !updated.district.trim() ||
      !updated.regency.trim() ||
      !updated.province.trim() ||
      !updated.occupation.trim() ||
      !updated.ksatriaRole.trim() ||
      !pinOk
    ) {
      return {
        ok: false,
        bonusAwarded: false,
        error:
          lang === 'id'
            ? 'Mohon lengkapi semua field wajib, format email yang valid, dan PIN transaksi 4 digit.'
            : 'Please complete all required fields, a valid email, and a 4-digit transaction PIN.',
      };
    }

    const cleanEmail = updated.email.trim();
    const normEmail = normalizeEmail(cleanEmail);
    const normWa = normalizeWhatsapp(updated.whatsapp);

    // Check duplicate email or WhatsApp against all OTHER accounts in abhyudaya_accounts
    const duplicate = accounts.find((acc) => {
      if (acc.digitalSoulId === activeAccount.digitalSoulId && (isLoggedIn || !isPendingSignup)) {
        return false;
      }
      const sameEmail = normalizeEmail(acc.email) === normEmail;
      const sameWa = Boolean(normWa && normalizeWhatsapp(acc.whatsapp) === normWa);
      return sameEmail || sameWa;
    });

    if (duplicate) {
      return {
        ok: false,
        bonusAwarded: false,
        duplicateAccount: true,
        duplicateIdentifier: cleanEmail,
        error:
          lang === 'id'
            ? 'Email / WA ini sudah terdaftar. Silakan Masuk / Login.'
            : 'This Email / WhatsApp is already registered. Please Sign In.',
      };
    }

    const firstTimeVerification = !activeAccount.verificationBonusClaimed;
    const cleanNickname = updated.nickname.trim();
    const updatedAtLabel = new Date().toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const nextBalance = firstTimeVerification
      ? Number((activeAccount.balanceAbh + 5).toFixed(2))
      : activeAccount.balanceAbh;

    const finalizedAccount: KsatriaAccount = {
      ...activeAccount,
      ...updated,
      isFounder: activeAccount.isFounder || activeAccount.digitalSoulId === FOUNDER_DS_ID,
      fullName: updated.fullName.trim(),
      nickname: cleanNickname,
      email: cleanEmail,
      whatsapp: updated.whatsapp.trim(),
      streetAddress: updated.streetAddress.trim(),
      village: updated.village.trim(),
      district: updated.district.trim(),
      regency: updated.regency.trim(),
      province: updated.province.trim(),
      postalCode: updated.postalCode.trim(),
      motto: updated.motto.trim(),
      transactionPin: updated.transactionPin.trim(),
      avatarDataUrl: sanitizeAvatarDataUrl(updated.avatarDataUrl),
      isVerified: true,
      verificationBonusClaimed: true,
      updatedAt: updatedAtLabel,
      balanceAbh: nextBalance,
      balanceHistory: firstTimeVerification
        ? [...activeAccount.balanceHistory.slice(-9), nextBalance]
        : activeAccount.balanceHistory,
    };

    try {
      localStorage.removeItem(SESSION_ENDED_KEY);
    } catch {
      // ignore
    }
    setAccounts((prev) => {
      const existsIdx = prev.findIndex(
        (a) => a.digitalSoulId === finalizedAccount.digitalSoulId
      );
      if (existsIdx >= 0) {
        return prev.map((a, idx) => (idx === existsIdx ? finalizedAccount : a));
      }
      return [...prev, finalizedAccount];
    });

    setPendingAccount(null);
    setCurrentUserEmail(finalizedAccount.email);
    setShowCompleteProfileModal(false);

    const actorDisplay = finalizedAccount.isFounder
      ? `${formatKsatriaCode(finalizedAccount.digitalSoulId)} - ${cleanNickname}`
      : cleanNickname;

    if (firstTimeVerification) {
      appendScanTransaction({
        category: 'wallet',
        tags: ['ksatria'],
        titleId: `Verifikasi Profil KSATRIA (${actorDisplay} · ${finalizedAccount.village}, ${finalizedAccount.regency}) +5 ABH`,
        titleEn: `KSATRIA Profile Verification (${actorDisplay} · ${finalizedAccount.village}, ${finalizedAccount.regency}) +5 ABH`,
        from: 'Program Verifikasi KSATRIA',
        to: actorDisplay,
        amountAbh: 5,
        signedLabel: '+5 ABH',
        citizenShareAbh: 4.95,
        genesisFeeAbh: 0.05,
        feeAbh: 0,
        verifiedByLayer: 'Terverifikasi KSATRIA · Digital Soul',
      });
      showToast(
        lang === 'id'
          ? `Akun ${cleanNickname} aktif & terverifikasi! +5 ABH Bonus masuk (Saldo: ${nextBalance} ABH).`
          : `${cleanNickname} verified & signed in! +5 ABH bonus credited.`
      );
    } else {
      showToast(
        lang === 'id'
          ? 'Profil KSATRIA berhasil diperbarui!'
          : 'KSATRIA Profile successfully updated!'
      );
    }

    return { ok: true, bonusAwarded: firstTimeVerification };
  };

  const updateProfileAvatar = (avatarDataUrl: string | null): boolean => {
    const cleanAvatar = avatarDataUrl ? sanitizeAvatarDataUrl(avatarDataUrl) : '';
    if (avatarDataUrl && !cleanAvatar) {
      showToast(
        lang === 'id'
          ? 'Format atau ukuran foto tidak valid. Gunakan PNG/JPG/WEBP di bawah 500 KB.'
          : 'Invalid image format or size. Use PNG/JPG/WEBP under 500 KB.'
      );
      return false;
    }

    if (isPendingSignup && pendingAccount) {
      setPendingAccount((prev) => (prev ? { ...prev, avatarDataUrl: cleanAvatar } : prev));
    } else {
      setAccounts((prev) =>
        prev.map((acc) =>
          acc.digitalSoulId === activeAccount.digitalSoulId
            ? { ...acc, avatarDataUrl: cleanAvatar }
            : acc
        )
      );
    }

    showToast(
      cleanAvatar
        ? lang === 'id'
          ? 'Foto profil KSATRIA berhasil diperbarui!'
          : 'KSATRIA profile picture updated!'
        : lang === 'id'
        ? 'Foto profil dihapus, kembali ke inisial.'
        : 'Profile picture removed.'
    );
    return true;
  };

  const verifyTransactionPin = (pinInput: string): boolean => {
    if (!activeAccount.transactionPin) return false;
    return pinInput.trim() === activeAccount.transactionPin;
  };

  const ensureActiveSessionForMutation = (): boolean => {
    if (isLoggedIn || isPendingSignup) return true;
    setShowLoginModal(true);
    showToast(
      lang === 'id'
        ? 'Silakan Masuk ke akun KSATRIA kamu terlebih dahulu.'
        : 'Please sign in to your KSATRIA account first.'
    );
    return false;
  };

  const claimDailyUbi = (advanceStreakDay = false) => {
    if (!ensureActiveSessionForMutation()) return;

    if (claimedToday && !advanceStreakDay) {
      showToast(
        lang === 'id'
          ? 'UBI hari ini sudah diklaim! Gunakan tombol "Simulasi Hari Berikutnya" untuk menguji bonus Streak 7 Hari.'
          : 'Today’s UBI already claimed! Use "Simulate Next Day" to test the 7-Day Streak bonus.'
      );
      return;
    }

    const nextStreak = streakDays >= 7 ? 1 : streakDays + 1;
    const reachedSeven = nextStreak === 7;
    const reward = reachedSeven ? 8 : 1; // +1 ABH UBI + 7 ABH streak bonus!

    updateActiveAccount((acc) => {
      const nextBal = Number((acc.balanceAbh + reward).toFixed(2));
      return {
        ...acc,
        balanceAbh: nextBal,
        balanceHistory: [...acc.balanceHistory.slice(-9), nextBal],
        streakDays: nextStreak,
      };
    });
    setClaimedTodayByUser((prev) => ({ ...prev, [digitalSoulId]: true }));

    appendScanTransaction({
      category: 'wallet',
      tags: ['ksatria', 'ubi'],
      titleId: reachedSeven
        ? `UBI Harian +1 ABH & Bonus Streak 7 Hari +7 ABH`
        : `UBI Harian +1 ABH (Streak Hari ke-${nextStreak})`,
      titleEn: reachedSeven
        ? `Daily UBI +1 ABH & 7-Day Streak Bonus +7 ABH`
        : `Daily UBI +1 ABH (Streak Day ${nextStreak})`,
      from: 'Kolam UBI 40% Dunia',
      to: scanActorName,
      amountAbh: reward,
      signedLabel: `+${reward} ABH`,
      citizenShareAbh: Number((reward * 0.99).toFixed(2)),
      genesisFeeAbh: Number((reward * 0.01).toFixed(2)),
      feeAbh: 0,
      verifiedByLayer: 'Terverifikasi KSATRIA · Autonomous SI',
    });

    showToast(
      reachedSeven
        ? lang === 'id'
          ? 'Luar biasa! Streak 7 Hari penuh! +1 ABH UBI + 7 ABH Bonus otomatis masuk & tercatat di SCAN.'
          : '7-Day Streak complete! +1 ABH UBI + 7 ABH Bonus credited & logged on SCAN.'
        : lang === 'id'
        ? `UBI Harian +1 ABH diterima! Streak Anda kini ${nextStreak} Hari Berturut-turut.`
        : `Daily UBI +1 ABH credited! Your streak is now ${nextStreak} consecutive days.`
    );
  };

  const simulateReferralJoin = (friendName?: string) => {
    if (!ensureActiveSessionForMutation()) return;
    const newFriendNum = referralCount + 2;
    const friendLabel = friendName?.trim() || `KSATRIA #00${newFriendNum + 9}`;
    updateActiveAccount((acc) => {
      const nextBal = Number((acc.balanceAbh + 5).toFixed(2));
      return {
        ...acc,
        balanceAbh: nextBal,
        balanceHistory: [...acc.balanceHistory.slice(-9), nextBal],
        referralCount: acc.referralCount + 1,
      };
    });
    setProsperousHumans((p) => p + 1);

    appendScanTransaction({
      category: 'wallet',
      tags: ['ksatria'],
      titleId: `Bonus Referral KSATRIA (+5 ABH untuk ${scanActorName} & ${friendLabel})`,
      titleEn: `KSATRIA Referral Bonus (+5 ABH for ${scanActorName} & ${friendLabel})`,
      from: 'Program Pertumbuhan ABHYUDAYA',
      to: `${scanActorName} & ${friendLabel}`,
      amountAbh: 5,
      signedLabel: '+5 ABH',
      citizenShareAbh: 4.95,
      genesisFeeAbh: 0.05,
      feeAbh: 0,
      verifiedByLayer: 'Terverifikasi KSATRIA · Referral',
    });

    showToast(
      lang === 'id'
        ? `Bonus Referral KSATRIA! Anda & ${friendLabel} sama-sama mendapat +5 ABH.`
        : `KSATRIA Referral Bonus! You & ${friendLabel} each received +5 ABH.`
    );
  };

  const sendAbh = (recipient: string, amount: number, note: string): boolean => {
    if (!ensureActiveSessionForMutation()) return false;
    if (!recipient.trim() || amount <= 0 || amount > balanceAbh) {
      showToast(
        lang === 'id'
          ? 'Saldo ABH tidak mencukupi atau penerima belum diisi.'
          : 'Insufficient ABH balance or missing recipient.'
      );
      return false;
    }
    updateBalance(-amount);
    appendScanTransaction({
      category: 'wallet',
      tags: ['ksatria'],
      titleId: `Kirim ${amount} ABH ke ${recipient.trim()}${note ? ` (${note})` : ''}`,
      titleEn: `Send ${amount} ABH to ${recipient.trim()}${note ? ` (${note})` : ''}`,
      from: scanActorName,
      to: recipient.trim(),
      amountAbh: amount,
      signedLabel: `-${amount} ABH`,
      citizenShareAbh: Number((amount * 0.99).toFixed(2)),
      genesisFeeAbh: Number((amount * 0.01).toFixed(2)),
      feeAbh: 0,
      verifiedByLayer: 'Terverifikasi KSATRIA · Fee 0',
    });
    showToast(
      lang === 'id'
        ? `${amount} ABH terkirim ke ${recipient.trim()} (Fee 0) & masuk ke SCAN.`
        : `${amount} ABH sent to ${recipient.trim()} (0 Fee) & logged on SCAN.`
    );
    return true;
  };

  const buyMarketProduct = (product: MarketProduct, buyerCountry = 'Indonesia'): boolean => {
    if (!ensureActiveSessionForMutation()) return false;
    if (product.priceAbh > balanceAbh) {
      showToast(
        lang === 'id'
          ? `Saldo belum cukup (${balanceAbh} ABH). Klaim UBI +1 ABH di Wallet.`
          : `Insufficient balance (${balanceAbh} ABH). Claim +1 ABH UBI in Wallet.`
      );
      return false;
    }
    if (product.stock <= 0) {
      showToast(lang === 'id' ? 'Stok produk sedang habis.' : 'Product is out of stock.');
      return false;
    }
    updateActiveAccount((acc) => {
      const nextBal = Number((acc.balanceAbh - product.priceAbh).toFixed(2));
      return {
        ...acc,
        balanceAbh: nextBal,
        balanceHistory: [...acc.balanceHistory.slice(-9), nextBal],
        farmerHelpCount: acc.farmerHelpCount + 1,
      };
    });
    setMarketProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, stock: Math.max(0, p.stock - 1) } : p))
    );

    appendScanTransaction({
      category: 'market',
      tags: ['ksatria', 'petani'],
      titleId: `Beli ${product.titleId} ke ${product.sellerName} -${product.priceAbh} ABH`,
      titleEn: `Buy ${product.titleEn} from ${product.sellerName} -${product.priceAbh} ABH (${buyerCountry})`,
      from: scanActorName,
      to: product.sellerName,
      amountAbh: product.priceAbh,
      signedLabel: `-${product.priceAbh} ABH`,
      citizenShareAbh: Number((product.priceAbh * 0.99).toFixed(2)),
      genesisFeeAbh: Number((product.priceAbh * 0.01).toFixed(2)),
      feeAbh: 0,
      verifiedByLayer: 'Terverifikasi KSATRIA · Toko Petani',
    });

    showToast(
      lang === 'id'
        ? `Terima kasih KSATRIA! ${product.sellerName} menerima ${product.priceAbh} ABH langsung tanpa tengkulak.`
        : `Thank you KSATRIA! Farmer received ${product.priceAbh} ABH directly with zero middlemen.`
    );
    return true;
  };

  const checkoutMarketCart = (
    items: { product: MarketProduct; qty: number }[],
    buyerCountry = 'Indonesia'
  ): boolean => {
    if (!ensureActiveSessionForMutation()) return false;
    const validItems = items.filter((i) => i.qty > 0);
    if (validItems.length === 0) return false;

    const totalAbh = Number(
      validItems.reduce((sum, i) => sum + i.product.priceAbh * i.qty, 0).toFixed(2)
    );
    const totalQty = validItems.reduce((sum, i) => sum + i.qty, 0);

    if (totalAbh > balanceAbh) {
      showToast(
        lang === 'id'
          ? `Total keranjang (${totalAbh} ABH) melebihi saldo (${balanceAbh} ABH). Klaim UBI dulu.`
          : `Cart total (${totalAbh} ABH) exceeds balance (${balanceAbh} ABH).`
      );
      return false;
    }

    for (const item of validItems) {
      const liveProd = marketProducts.find((p) => p.id === item.product.id);
      if (!liveProd || liveProd.stock < item.qty) {
        showToast(
          lang === 'id'
            ? `Stok ${item.product.titleId} tidak mencukupi.`
            : `Insufficient stock for ${item.product.titleEn}.`
        );
        return false;
      }
    }

    updateActiveAccount((acc) => {
      const nextBal = Number((acc.balanceAbh - totalAbh).toFixed(2));
      return {
        ...acc,
        balanceAbh: nextBal,
        balanceHistory: [...acc.balanceHistory.slice(-9), nextBal],
        farmerHelpCount: acc.farmerHelpCount + totalQty,
      };
    });
    setMarketProducts((prev) =>
      prev.map((p) => {
        const bought = validItems.find((i) => i.product.id === p.id);
        return bought ? { ...p, stock: Math.max(0, p.stock - bought.qty) } : p;
      })
    );

    const summaryId = validItems.map((i) => `${i.qty}x ${i.product.titleId}`).join(', ');
    const summaryEn = validItems.map((i) => `${i.qty}x ${i.product.titleEn}`).join(', ');
    const sellerLabel =
      validItems.length === 1
        ? validItems[0].product.sellerName
        : `${validItems.length} Kelompok Tani Nusantara`;

    appendScanTransaction({
      category: 'market',
      tags: ['ksatria', 'petani'],
      titleId: `Checkout Keranjang Petani (${summaryId}) -${totalAbh} ABH`,
      titleEn: `Farmer Cart Checkout (${summaryEn}) -${totalAbh} ABH (${buyerCountry})`,
      from: scanActorName,
      to: sellerLabel,
      amountAbh: totalAbh,
      signedLabel: `-${totalAbh} ABH`,
      citizenShareAbh: Number((totalAbh * 0.99).toFixed(2)),
      genesisFeeAbh: Number((totalAbh * 0.01).toFixed(2)),
      feeAbh: 0,
      verifiedByLayer: 'Terverifikasi KSATRIA · Keranjang Petani',
    });

    showToast(
      lang === 'id'
        ? `Keranjang ${totalQty} item (${totalAbh} ABH) lunas dengan Fee 0! Petani menerima penuh.`
        : `Cart of ${totalQty} items (${totalAbh} ABH) paid at 0 Fee directly to farmers!`
    );
    return true;
  };

  const payQrTransaction = ({
    recipientName,
    recipientId,
    amountAbh,
    note,
    isMerchant = false,
  }: QrPaymentParams): boolean => {
    if (!ensureActiveSessionForMutation()) return false;
    const cleanRecipient = recipientName.trim();
    const cleanAmount = Number(amountAbh);
    if (!cleanRecipient || !Number.isFinite(cleanAmount) || cleanAmount <= 0) {
      showToast(
        lang === 'id'
          ? 'Data penerima atau jumlah ABH QR tidak valid.'
          : 'Invalid QR recipient or ABH amount.'
      );
      return false;
    }
    if (cleanAmount > balanceAbh) {
      showToast(
        lang === 'id'
          ? `Saldo (${balanceAbh} ABH) tidak cukup untuk bayar QR -${cleanAmount} ABH.`
          : `Insufficient balance (${balanceAbh} ABH) for QR payment (-${cleanAmount} ABH).`
      );
      return false;
    }
    if (recipientId && recipientId.trim().toUpperCase() === digitalSoulId.toUpperCase()) {
      showToast(
        lang === 'id'
          ? 'Tidak dapat mengirim pembayaran QR ke ID KSATRIA Anda sendiri.'
          : 'Cannot send a QR payment to your own KSATRIA ID.'
      );
      return false;
    }

    updateActiveAccount((acc) => {
      const nextBal = Number((acc.balanceAbh - cleanAmount).toFixed(2));
      return {
        ...acc,
        balanceAbh: nextBal,
        balanceHistory: [...acc.balanceHistory.slice(-9), nextBal],
        farmerHelpCount: isMerchant ? acc.farmerHelpCount + 1 : acc.farmerHelpCount,
      };
    });

    if (isMerchant && cleanRecipient.toLowerCase().includes('subak')) {
      setMarketProducts((prev) =>
        prev.map((p) => (p.id === 'mkt-beras' ? { ...p, stock: Math.max(0, p.stock - 1) } : p))
      );
    }

    const toLabel = recipientId ? `${cleanRecipient} (${recipientId})` : cleanRecipient;
    const cleanNote = note?.trim();

    appendScanTransaction({
      category: isMerchant ? 'market' : 'wallet',
      tags: isMerchant ? ['ksatria', 'petani'] : ['ksatria'],
      titleId: `Bayar QR${isMerchant ? ' Petani' : ''}: ke ${cleanRecipient}${cleanNote ? ` (${cleanNote})` : ''} -${cleanAmount} ABH`,
      titleEn: `QR Pay${isMerchant ? ' Farmer' : ''}: to ${cleanRecipient}${cleanNote ? ` (${cleanNote})` : ''} -${cleanAmount} ABH`,
      from: scanActorName,
      to: toLabel,
      amountAbh: cleanAmount,
      signedLabel: `-${cleanAmount} ABH`,
      citizenShareAbh: Number((cleanAmount * 0.99).toFixed(2)),
      genesisFeeAbh: Number((cleanAmount * 0.01).toFixed(2)),
      feeAbh: 0,
      verifiedByLayer: isMerchant
        ? 'Terverifikasi KSATRIA · QR Petani'
        : 'Terverifikasi KSATRIA · QR Bayar',
    });

    showToast(
      lang === 'id'
        ? isMerchant
          ? `Terima kasih KSATRIA! ${cleanRecipient} menerima ${cleanAmount} ABH langsung tanpa tengkulak.`
          : `Pembayaran QR ${cleanAmount} ABH ke ${cleanRecipient} berhasil (Fee 0) & tercatat di SCAN.`
        : isMerchant
        ? `Thank you KSATRIA! ${cleanRecipient} received ${cleanAmount} ABH directly with zero middlemen.`
        : `QR payment of ${cleanAmount} ABH to ${cleanRecipient} succeeded (0 Fee) & logged on SCAN.`
    );
    return true;
  };

  const payFarmerViaQr = (): boolean => {
    return payQrTransaction({
      recipientName: 'Kelompok Tani Subak Nusantara',
      recipientId: 'DS-PETANI-SUBAK-01',
      amountAbh: 2,
      note: 'Beras Premium 2 Kg',
      isMerchant: true,
    });
  };

  const redeemRealBenefit = (itemType: RedeemItemType): boolean => {
    if (!ensureActiveSessionForMutation()) return false;

    const addressParts = [
      profile.streetAddress,
      profile.village ? `Desa ${profile.village}` : '',
      profile.district ? `Kec. ${profile.district}` : '',
      profile.regency ? `Kab. ${profile.regency}` : '',
      profile.province,
      profile.postalCode,
    ].filter((s) => Boolean(s && s.trim()));

    if (addressParts.length < 2) {
      setShowCompleteProfileModal(true);
      showToast(
        lang === 'id'
          ? 'Lengkapi alamat pengiriman di Profil KSATRIA terlebih dahulu sebelum menukar manfaat fisik.'
          : 'Complete your delivery address in your KSATRIA Profile before redeeming physical benefits.'
      );
      return false;
    }

    const catalog: Record<
      RedeemItemType,
      {
        titleId: string;
        titleEn: string;
        quantityLabel: string;
        costAbh: number;
        provider: string;
        etaLabel: string;
      }
    > = {
      rice: {
        titleId: 'Beras Organik Subak (5 Kg)',
        titleEn: 'Subak Organic Rice (5 Kg)',
        quantityLabel: '5 Kg Beras',
        costAbh: 5,
        provider: 'Gudang Pangan Subak Nusantara',
        etaLabel: '< 2 Jam Kurir Desa',
      },
      water: {
        titleId: 'Paket Air Minum Higienis (5 L)',
        titleEn: 'Clean Drinking Water Pack (5 L)',
        quantityLabel: '5 Liter Air',
        costAbh: 5,
        provider: 'Koperasi Mata Air Ciremai',
        etaLabel: '< 1 Jam Antar Lokal',
      },
      electricity: {
        titleId: 'Token Listrik Surya Bersih (10 kWh)',
        titleEn: 'Clean Solar Power Token (10 kWh)',
        quantityLabel: '10 kWh Listrik',
        costAbh: 10,
        provider: 'Jaringan Mikrogrid Surya AOI',
        etaLabel: 'Aktif Instan (< 5 Menit)',
      },
    };

    const chosen = catalog[itemType];
    if (balanceAbh < chosen.costAbh) {
      showToast(
        lang === 'id'
          ? `Saldo (${balanceAbh} ABH) belum cukup untuk menukar ${chosen.titleId} (${chosen.costAbh} ABH).`
          : `Insufficient balance (${balanceAbh} ABH) to redeem ${chosen.titleEn} (${chosen.costAbh} ABH).`
      );
      return false;
    }

    updateActiveAccount((acc) => {
      const nextBal = Number((acc.balanceAbh - chosen.costAbh).toFixed(2));
      return {
        ...acc,
        balanceAbh: nextBal,
        balanceHistory: [...acc.balanceHistory.slice(-9), nextBal],
        farmerHelpCount: itemType === 'rice' ? acc.farmerHelpCount + 1 : acc.farmerHelpCount,
      };
    });

    const destinationAddress = addressParts.join(', ');
    const orderCode = `ABH-ORD-${Math.floor(100000 + Math.random() * 899999)}`;
    const newOrder: RedeemOrder = {
      id: `ord-${Date.now()}`,
      orderCode,
      accountDsId: digitalSoulId,
      itemType,
      titleId: chosen.titleId,
      titleEn: chosen.titleEn,
      quantityLabel: chosen.quantityLabel,
      costAbh: chosen.costAbh,
      recipientName: profile.fullName || citizenName,
      destinationAddress,
      status: 'processing',
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      etaLabel: chosen.etaLabel,
    };

    setAllRedeemOrders((prev) => [newOrder, ...prev]);

    appendScanTransaction({
      category: 'market',
      tags: itemType === 'rice' ? ['ksatria', 'petani'] : ['ksatria'],
      titleId: `Klaim Manfaat Nyata: ${chosen.titleId} ke ${profile.regency || profile.village || 'Alamat KSATRIA'} (-${chosen.costAbh} ABH)`,
      titleEn: `Real Benefit Redemption: ${chosen.titleEn} to ${profile.regency || profile.village || 'KSATRIA Address'} (-${chosen.costAbh} ABH)`,
      from: scanActorName,
      to: chosen.provider,
      amountAbh: chosen.costAbh,
      signedLabel: `-${chosen.costAbh} ABH`,
      citizenShareAbh: Number((chosen.costAbh * 0.99).toFixed(2)),
      genesisFeeAbh: Number((chosen.costAbh * 0.01).toFixed(2)),
      feeAbh: 0,
      verifiedByLayer: 'Terverifikasi KSATRIA · Paritas Aset Nyata',
    });

    showToast(
      lang === 'id'
        ? `Pesanan ${chosen.titleId} (${orderCode}) diproses menuju ${profile.village || profile.regency || 'alamat Anda'}!`
        : `Order ${chosen.titleEn} (${orderCode}) is processing to your address!`
    );
    return true;
  };

  const advanceRedeemStatus = (orderId: string) => {
    setAllRedeemOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const nextStatus: RedeemOrder['status'] =
          order.status === 'processing'
            ? 'dispatched'
            : order.status === 'dispatched'
            ? 'delivered'
            : 'delivered';
        if (nextStatus === order.status) return order;
        showToast(
          nextStatus === 'dispatched'
            ? lang === 'id'
              ? `Kurir Subak sedang mengantar ${order.titleId} (${order.orderCode})!`
              : `Subak courier dispatched ${order.titleEn} (${order.orderCode})!`
            : lang === 'id'
            ? `${order.titleId} (${order.orderCode}) telah diterima di alamat KSATRIA!`
            : `${order.titleEn} (${order.orderCode}) delivered to KSATRIA address!`
        );
        return { ...order, status: nextStatus };
      })
    );
  };

  const publishFarmerProduct = (params: {
    title: string;
    category: MarketProduct['category'];
    priceAbh: number;
    stock: number;
    unitLabel: string;
    originRegion?: string;
    description: string;
    image?: string;
  }): MarketProduct | null => {
    if (!ensureActiveSessionForMutation()) return null;
    const cleanTitle = params.title.trim();
    const cleanPrice = Number(params.priceAbh);
    const cleanStock = Math.max(1, Math.round(Number(params.stock) || 1));
    if (!cleanTitle || !Number.isFinite(cleanPrice) || cleanPrice <= 0) {
      showToast(
        lang === 'id'
          ? 'Nama komoditas dan harga ABH wajib diisi dengan benar.'
          : 'Crop title and valid ABH price are required.'
      );
      return null;
    }

    const fallbackRegion =
      [profile.village, profile.regency].filter(Boolean).join(', ') || 'Luragung, Kuningan';
    const sellerLabel = profile.fullName ? `${profile.fullName} (${ksatriaCode})` : scanActorName;
    const created: MarketProduct = {
      id: `mkt-user-${Date.now()}`,
      titleId: cleanTitle,
      titleEn: cleanTitle,
      sellerName: sellerLabel,
      sellerDsId: digitalSoulId,
      originRegion: params.originRegion?.trim() || fallbackRegion,
      category: params.category,
      priceAbh: Number(cleanPrice.toFixed(2)),
      stock: cleanStock,
      unitId: params.unitLabel.trim() || '1 Paket Panen',
      unitEn: params.unitLabel.trim() || '1 Harvest Pack',
      middlemanSavedPct: 40,
      image: params.image || undefined,
      descriptionId:
        params.description.trim() || 'Hasil panen segar langsung dari kebun KSATRIA tanpa tengkulak.',
      descriptionEn:
        params.description.trim() || 'Fresh harvest directly from KSATRIA farm with zero middlemen.',
    };

    setMarketProducts((prev) => [created, ...prev]);

    appendScanTransaction({
      category: 'market',
      tags: ['ksatria', 'petani'],
      titleId: `Listing Panen Baru KSATRIA: ${created.titleId} (${created.priceAbh} ABH · Stok ${created.stock})`,
      titleEn: `New KSATRIA Farmer Listing: ${created.titleEn} (${created.priceAbh} ABH · Stock ${created.stock})`,
      from: sellerLabel,
      to: 'Toko Petani ABHYUDAYA',
      amountAbh: 0,
      signedLabel: 'Listing Aktif (Fee 0)',
      citizenShareAbh: 0,
      genesisFeeAbh: 0,
      feeAbh: 0,
      verifiedByLayer: 'Terverifikasi KSATRIA · Toko Petani Mandiri',
    });

    showToast(
      lang === 'id'
        ? `"${created.titleId}" resmi tayang di Toko Petani (0% tengkulak) & tercatat di SCAN!`
        : `"${created.titleEn}" is now live on Farmers Market (0% middlemen) & logged on SCAN!`
    );
    return created;
  };

  const diagnoseSymptoms = async (symptomInput: string): Promise<HealthDiagnosisResult> => {
    const clean = symptomInput.trim() || (lang === 'id' ? 'Pemeriksaan Rutin' : 'Routine Check');
    const aiRes = await diagnoseHealthWithAoi({ symptomInput: clean, lang });
    const urgency: 'ringan' | 'pantau' | 'klinik' =
      aiRes.urgencyLevel === 'klinik' || aiRes.urgencyLevel === 'pantau'
        ? aiRes.urgencyLevel
        : 'ringan';

    const result: HealthDiagnosisResult = {
      id: `hlth-${Date.now()}`,
      accountDsId: digitalSoulId,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      symptomInput: clean,
      diagnosisId: aiRes.diagnosis,
      diagnosisEn: aiRes.diagnosis,
      foodAdviceId: aiRes.foodAdvice,
      foodAdviceEn: aiRes.foodAdvice,
      restAdviceId: aiRes.restAdvice,
      restAdviceEn: aiRes.restAdvice,
      herbalCare: aiRes.herbalCare,
      urgencyLevel: urgency,
      accuracyPct: aiRes.accuracyPct || '98%',
      savedToScan: false,
    };

    setAllHealthRecords((prev) => [result, ...prev]);
    return result;
  };

  const saveHealthToScan = (diagId: string) => {
    const found = healthHistory.find((h) => h.id === diagId);
    if (!found || found.savedToScan) return;
    setAllHealthRecords((prev) =>
      prev.map((h) => (h.id === diagId ? { ...h, savedToScan: true } : h))
    );
    appendScanTransaction({
      category: 'health',
      tags: ['ksatria'],
      titleId: `Simpan Diagnosa AI Gratis (${found.symptomInput}) — Fee 0`,
      titleEn: `Save Free AI Diagnosis (${found.symptomInput}) — Fee 0`,
      from: 'Dana Kesehatan Dunia 15%',
      to: scanActorName,
      amountAbh: 0,
      signedLabel: '0 ABH (Gratis)',
      citizenShareAbh: 0,
      genesisFeeAbh: 0,
      feeAbh: 0,
      verifiedByLayer: 'Terverifikasi KSATRIA · Health AI',
    });
    showToast(
      lang === 'id'
        ? 'Hasil Diagnosa AI berhasil disimpan permanen ke SCAN (Fee 0).'
        : 'AI Diagnosis permanently saved to SCAN (Fee 0).'
    );
  };

  const completeEduQuiz = (course: EduCourse, score: number): boolean => {
    if (!ensureActiveSessionForMutation()) return false;
    if (score < 2) {
      showToast(
        lang === 'id'
          ? `Skor kuis ${score}/3. Jawab minimal 2 soal benar untuk meraih +2 ABH dan Sertifikat KSATRIA.`
          : `Quiz score ${score}/3. Answer at least 2 correctly to earn +2 ABH and your KSATRIA Certificate.`
      );
      return false;
    }
    if (earnedCertificates.includes(course.id)) {
      showToast(
        lang === 'id'
          ? 'Sertifikat KSATRIA untuk kelas ini sudah Anda miliki.'
          : 'You already earned the KSATRIA Certificate for this course.'
      );
      return true;
    }

    updateActiveAccount((acc) => {
      const nextBal = Number((acc.balanceAbh + 2).toFixed(2));
      return {
        ...acc,
        balanceAbh: nextBal,
        balanceHistory: [...acc.balanceHistory.slice(-9), nextBal],
        earnedCertificates: [...acc.earnedCertificates, course.id],
      };
    });

    appendScanTransaction({
      category: 'edu',
      tags: ['ksatria'],
      titleId: `Lulus Kuis & Sertifikat KSATRIA: ${course.titleId} (+2 ABH)`,
      titleEn: `Passed Quiz & KSATRIA Certificate: ${course.titleEn} (+2 ABH)`,
      from: 'Dana Pendidikan Dunia 15%',
      to: scanActorName,
      amountAbh: 2,
      signedLabel: '+2 ABH',
      citizenShareAbh: 1.98,
      genesisFeeAbh: 0.02,
      feeAbh: 0,
      verifiedByLayer: 'Terverifikasi KSATRIA · Edu',
    });

    showToast(
      lang === 'id'
        ? `Selamat KSATRIA! Anda lulus kuis (${score}/3), dapat +2 ABH & Sertifikat tercatat di SCAN.`
        : `Congrats KSATRIA! Quiz passed (${score}/3), +2 ABH & Certificate logged on SCAN.`
    );
    return true;
  };

  const castGovernanceVote = (proposalId: string, optionOrBinary: string) => {
    if (!ensureActiveSessionForMutation()) return;
    if (votedChoices[proposalId]) {
      showToast(
        lang === 'id'
          ? 'Aturan 1 KSATRIA = 1 Suara: Anda sudah memilih pada voting ini.'
          : '1 KSATRIA = 1 Vote rule: You have already voted on this proposal.'
      );
      return;
    }
    const target = proposals.find((p) => p.id === proposalId);
    if (!target) return;

    updateActiveAccount((acc) => ({
      ...acc,
      votedChoices: { ...acc.votedChoices, [proposalId]: optionOrBinary },
    }));

    let chosenLabel = optionOrBinary;
    setProposals((prev) =>
      prev.map((p) => {
        if (p.id !== proposalId) return p;
        if (p.mode === 'multi' && p.options) {
          const foundOpt = p.options.find((o) => o.id === optionOrBinary);
          if (foundOpt) chosenLabel = lang === 'id' ? foundOpt.labelId : foundOpt.labelEn;
          return {
            ...p,
            options: p.options.map((o) =>
              o.id === optionOrBinary ? { ...o, votes: o.votes + 1 } : o
            ),
          };
        }
        return {
          ...p,
          votesYes: optionOrBinary === 'yes' ? p.votesYes + 1 : p.votesYes,
          votesNo: optionOrBinary === 'no' ? p.votesNo + 1 : p.votesNo,
        };
      })
    );

    appendScanTransaction({
      category: 'governance',
      tags: ['ksatria'],
      titleId: `Vote KSATRIA (${chosenLabel}): ${target.titleId}`,
      titleEn: `KSATRIA Vote (${chosenLabel}): ${target.titleEn}`,
      from: scanActorName,
      to: 'Kontrak Eksekusi AOI Lapis 8',
      amountAbh: 0,
      signedLabel: '1 Suara Sah',
      citizenShareAbh: 0,
      genesisFeeAbh: 0,
      feeAbh: 0,
      verifiedByLayer: 'Terverifikasi KSATRIA · Governance',
    });

    showToast(
      lang === 'id'
        ? `Suara Anda untuk "${chosenLabel}" tercatat di ABHYUDAYA SCAN.`
        : `Your vote for "${chosenLabel}" was logged on ABHYUDAYA SCAN.`
    );
  };

  const createGovernanceProposal = (
    title: string,
    region: string,
    budgetAbh: number,
    description: string
  ) => {
    if (!ensureActiveSessionForMutation()) return;
    if (!title.trim() || !description.trim()) return;
    const newProp: GovernanceProposal = {
      id: `prop-${Date.now()}`,
      titleId: title.trim(),
      titleEn: title.trim(),
      region: region.trim() || 'Global',
      budgetAbh: budgetAbh > 0 ? budgetAbh : 1000,
      descriptionId: description.trim(),
      descriptionEn: description.trim(),
      mode: 'binary',
      votesYes: 1,
      votesNo: 0,
      executedStatusId: 'Voting Live · Terbuka untuk KSATRIA',
      executedStatusEn: 'Live Vote · Open for KSATRIA',
    };
    setProposals((prev) => [newProp, ...prev]);
    updateActiveAccount((acc) => ({
      ...acc,
      votedChoices: { ...acc.votedChoices, [newProp.id]: 'yes' },
    }));
    appendScanTransaction({
      category: 'governance',
      tags: ['ksatria'],
      titleId: `Ajukan Voting Baru: ${newProp.titleId}`,
      titleEn: `New Ballot Proposed: ${newProp.titleEn}`,
      from: scanActorName,
      to: 'Dewan Publik ABHYUDAYA',
      amountAbh: 0,
      signedLabel: 'Proposal Aktif',
      citizenShareAbh: 0,
      genesisFeeAbh: 0,
      feeAbh: 0,
      verifiedByLayer: 'Terverifikasi KSATRIA · Governance',
    });
    showToast(
      lang === 'id'
        ? 'Voting baru diterbitkan & tercatat di SCAN.'
        : 'New ballot published & recorded on SCAN.'
    );
  };

  const triggerAoiRebalance = async (
    layerLevel: number,
    layerCode: string,
    scenario?: string
  ): Promise<LayerSimulationResult> => {
    const simResult = await runAoiLayerSimulation({
      layerLevel,
      layerCode,
      scenario:
        scenario?.trim() ||
        (profile.regency
          ? `Optimasi pasokan pangan & kesejahteraan warga di ${profile.village}, ${profile.regency}`
          : 'Keseimbangan pangan, air bersih, dan pasokan petani Luragung & Nusantara hari ini'),
      lang,
    });

    appendScanTransaction({
      category: 'public',
      tags: ['ksatria'],
      titleId: `Siklus AI Lapis ${layerLevel} (${layerCode}): ${simResult.impactMetric}`,
      titleEn: `AI Cycle Layer ${layerLevel} (${layerCode}): ${simResult.impactMetric}`,
      from: `Node ${layerCode} Lapis ${layerLevel}`,
      to: 'Jaringan 1.000.000+ Node Abadi',
      amountAbh: 10,
      signedLabel: '10 ABH Kalibrasi',
      citizenShareAbh: 9.9,
      genesisFeeAbh: 0.1,
      feeAbh: 0,
      verifiedByLayer: `Terverifikasi KSATRIA · ${layerCode}`,
    });
    showToast(
      lang === 'id'
        ? `Analisis AI ${layerCode} (Lapis ${layerLevel}) selesai (${simResult.confidencePct}) & tercatat di SCAN.`
        : `AI analysis ${layerCode} (Layer ${layerLevel}) complete (${simResult.confidencePct}) & logged on SCAN.`
    );
    return simResult;
  };

  const dispatchResourceCorridor = async (params: {
    surplusRegion: string;
    deficitRegion: string;
    resourceType: 'Beras' | 'Air' | 'Listrik';
    amount: number;
  }): Promise<OiDispatchResult> => {
    const res = await dispatchOiCorridor({
      ...params,
      lang,
    });

    const unit =
      params.resourceType === 'Beras' ? 'Kg Beras' : params.resourceType === 'Air' ? 'L Air' : 'kWh';

    appendScanTransaction({
      category: 'public',
      tags: ['ksatria', 'petani'],
      titleId: `Distribusi OI Lapis 4: ${params.amount} ${unit} (${params.surplusRegion} → ${params.deficitRegion})`,
      titleEn: `Layer 4 OI Dispatch: ${params.amount} ${unit} (${params.surplusRegion} → ${params.deficitRegion})`,
      from: params.surplusRegion,
      to: params.deficitRegion,
      amountAbh: Math.max(1, Math.min(500, Math.round(params.amount / 10))),
      signedLabel: `${params.amount} ${unit} (Fee 0)`,
      citizenShareAbh: Number((Math.max(1, Math.round(params.amount / 10)) * 0.99).toFixed(2)),
      genesisFeeAbh: Number((Math.max(1, Math.round(params.amount / 10)) * 0.01).toFixed(2)),
      feeAbh: 0,
      verifiedByLayer: 'Terverifikasi KSATRIA · Lapis 4 OI',
    });

    showToast(
      lang === 'id'
        ? `Jalur Lapis 4 OI aktif: ${params.amount} ${unit} menuju ${params.deficitRegion} (${res.etaLabel}) tercatat di SCAN.`
        : `Layer 4 OI corridor active: ${params.amount} ${unit} to ${params.deficitRegion} (${res.etaLabel}) logged on SCAN.`
    );
    return res;
  };

  const sendAssistantPrompt = async (prompt: string, targetLang: string): Promise<void> => {
    const trimmed = prompt.trim();
    if (!trimmed || assistantLoading) return;

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: AssistantMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: timeStr,
    };

    setAssistantMessages((prev) => [...prev, userMsg]);
    setAssistantLoading(true);

    try {
      const regionStr = profile.regency
        ? `${profile.village ? `${profile.village}, ` : ''}${profile.regency}`
        : undefined;
      const { reply } = await askAoiAssistant({
        prompt: trimmed,
        targetLang,
        history: assistantMessages.slice(-6),
        citizenContext: {
          citizenName,
          balanceAbh,
          streakDays,
          region: regionStr,
        },
      });

      const botMsg: AssistantMessage = {
        id: `a-${Date.now() + 1}`,
        role: 'assistant',
        text: reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setAssistantMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      const errMsg: AssistantMessage = {
        id: `err-${Date.now() + 1}`,
        role: 'assistant',
        text: err instanceof Error ? err.message : 'Gagal menghubungi ABHYUDAYA AI.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isError: true,
      };
      setAssistantMessages((prev) => [...prev, errMsg]);
    } finally {
      setAssistantLoading(false);
    }
  };

  // Dynamic leaderboard keeping Founder #001 at #1 and highlighting active logged-in KSATRIA!
  const founderAccRecord =
    accounts.find((a) => a.digitalSoulId === FOUNDER_DS_ID || a.isFounder) ?? FOUNDER_SEED_ACCOUNT;

  const leaderboard: LeaderboardEntry[] = INITIAL_LEADERBOARD.map((entry) => {
    if (entry.rank === 1) {
      const isActiveFounder = activeAccount.digitalSoulId === founderAccRecord.digitalSoulId;
      return {
        ...entry,
        name: `${formatKsatriaCode(founderAccRecord.digitalSoulId)} - ${founderAccRecord.nickname || 'KOSASIH'}`,
        digitalSoulId: founderAccRecord.digitalSoulId,
        region: founderAccRecord.regency
          ? `${founderAccRecord.village || 'Luragung'} · ${founderAccRecord.regency}, ${founderAccRecord.province || 'Jawa Barat'}`
          : entry.region,
        balanceAbh: founderAccRecord.balanceAbh,
        ubiDays: founderAccRecord.streakDays,
        farmerHelpCount: founderAccRecord.farmerHelpCount,
        referralsCount: founderAccRecord.referralCount,
        isCurrentUser: isActiveFounder,
        isFounder: true,
      };
    }

    if (entry.digitalSoulId === activeAccount.digitalSoulId) {
      return {
        ...entry,
        name: `${ksatriaCode}${citizenName !== ksatriaCode ? ` - ${citizenName}` : ''}`,
        digitalSoulId,
        region: profile.regency ? `${profile.village}, ${profile.regency}` : entry.region,
        balanceAbh,
        ubiDays: streakDays,
        farmerHelpCount,
        referralsCount: referralCount,
        isCurrentUser: true,
        isFounder: false,
      };
    }

    return { ...entry, isCurrentUser: false, isFounder: false };
  });

  return (
    <AbhyudayaContext.Provider
      value={{
        lang,
        setLang,
        theme,
        setTheme,
        toggleTheme,
        mainView,
        setMainView,
        activeTab,
        setActiveTab,
        openSuperAppTab,
        prosperousHumans,
        dailyTransactionsAbh,
        earthStatus: 'healthy',
        aoiDailyMessageId: 'Hari ini 0 manusia kelaparan. Sistem berjalan sempurna.',
        aoiDailyMessageEn: 'Today 0 humans went hungry. All systems operating in harmony.',
        activeNodes: 1000000,
        accounts,
        currentUserEmail,
        isLoggedIn,
        isPendingSignup,
        showLoginModal,
        loginPrefill,
        setShowLoginModal,
        showJoinModal,
        setShowJoinModal,
        showLogoutModal,
        setShowLogoutModal,
        findAccountByIdentifier,
        loginWithCredentials,
        setupFirstPinAndLogin,
        resetAccountPin,
        changeAccountPin,
        setupQuickPinForSession,
        logout,
        digitalSoulId,
        ksatriaCode,
        isFounder,
        citizenName,
        scanActorName,
        profile,
        showCompleteProfileModal,
        setShowCompleteProfileModal,
        joinAsKsatria,
        saveProfile,
        updateProfileAvatar,
        verifyTransactionPin,
        balanceAbh,
        balanceHistory,
        streakDays,
        claimedToday,
        referralCode: digitalSoulId.replace('DS-', ''),
        referralLink: `abhyudaya-alpha.vercel.app?ref=${digitalSoulId.replace('DS-', '')}`,
        invitedFromRef,
        referralCount,
        farmerHelpCount,
        leaderboard,
        earnedCertificates,
        votedChoices,
        healthHistory,
        transactions,
        proposals,
        marketProducts,
        eduCourses: INITIAL_EDU_COURSES,
        assistantMessages,
        assistantLoading,
        lastToast,
        showToast,
        dismissToast,
        claimDailyUbi,
        simulateReferralJoin,
        sendAbh,
        buyMarketProduct,
        checkoutMarketCart,
        payFarmerViaQr,
        payQrTransaction,
        publishFarmerProduct,
        redeemOrders,
        redeemRealBenefit,
        advanceRedeemStatus,
        diagnoseSymptoms,
        saveHealthToScan,
        completeEduQuiz,
        castGovernanceVote,
        createGovernanceProposal,
        triggerAoiRebalance,
        dispatchResourceCorridor,
        sendAssistantPrompt,
      }}
    >
      {children}
    </AbhyudayaContext.Provider>
  );
};

export function useAbhyudaya() {
  const ctx = useContext(AbhyudayaContext);
  if (!ctx) throw new Error('useAbhyudaya must be used within AbhyudayaProvider');
  return ctx;
}
