import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_EDU_COURSES,
  INITIAL_LEADERBOARD,
  INITIAL_MARKET_PRODUCTS,
  INITIAL_PROPOSALS,
  INITIAL_SCAN_TRANSACTIONS,
} from '../data/initialData';
import {
  AbhyudayanAccount,
  AbhyudayanProfile,
  AppTab,
  AssistantMessage,
  EduCourse,
  GovernanceProposal,
  HealthDiagnosisResult,
  Language,
  LeaderboardEntry,
  MainView,
  MarketProduct,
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
  accounts: AbhyudayanAccount[];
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
  findAccountByIdentifier: (identifier: string) => AbhyudayanAccount | null;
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
  citizenName: string;
  profile: AbhyudayanProfile;
  showCompleteProfileModal: boolean;
  setShowCompleteProfileModal: (open: boolean) => void;
  joinAsAbhyudayan: (customName?: string) => void;
  saveProfile: (updated: AbhyudayanProfile) => {
    ok: boolean;
    bonusAwarded: boolean;
    duplicateAccount?: boolean;
    duplicateIdentifier?: string;
    error?: string;
  };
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
const TRANSACTIONS_STORAGE_KEY = 'abhyudaya_scan_transactions';

const DEFAULT_PROFILE: AbhyudayanProfile = {
  fullName: '',
  nickname: 'ABHYUDAYAN #001',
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
  abhyudayanRole: 'ABHYUDAYAN',
  motto: '',
  transactionPin: '',
  isVerified: false,
  verificationBonusClaimed: false,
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

function matchesIdentifier(acc: AbhyudayanAccount, rawIdentifier: string): boolean {
  const clean = rawIdentifier.trim().toLowerCase();
  if (!clean) return false;
  if (normalizeEmail(acc.email) === clean) return true;
  const normWa = normalizeWhatsapp(rawIdentifier);
  if (normWa && normalizeWhatsapp(acc.whatsapp) === normWa) return true;
  if (acc.digitalSoulId.toLowerCase() === clean) return true;
  if (acc.nickname.trim().toLowerCase() === clean && acc.digitalSoulId === 'DS-ABHYUDAYAN-001') {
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

function buildLegacyAccountFromState(
  legacy: Record<string, unknown> | null
): AbhyudayanAccount {
  const legacyProfile =
    legacy?.profile && typeof legacy.profile === 'object'
      ? (legacy.profile as Partial<AbhyudayanProfile>)
      : {};
  const fallbackNickname =
    typeof legacy?.citizenName === 'string' && legacy.citizenName.trim()
      ? legacy.citizenName.trim()
      : legacyProfile.nickname?.trim() || 'ABHYUDAYAN #001';

  const resolvedEmail =
    typeof legacyProfile.email === 'string' && legacyProfile.email.trim()
      ? legacyProfile.email.trim()
      : 'abhyudayan001@abhyudaya.id';

  const balance = typeof legacy?.balanceAbh === 'number' ? legacy.balanceAbh : 101;
  const history =
    Array.isArray(legacy?.balanceHistory) && legacy.balanceHistory.length > 0
      ? (legacy.balanceHistory as number[])
      : [97, 98, 99, 100, balance];

  return {
    ...DEFAULT_PROFILE,
    ...legacyProfile,
    nickname: fallbackNickname,
    email: resolvedEmail,
    digitalSoulId: 'DS-ABHYUDAYAN-001',
    balanceAbh: balance,
    balanceHistory: history,
    streakDays: typeof legacy?.streakDays === 'number' ? legacy.streakDays : 3,
    joinedAt: legacyProfile.updatedAt || '2026-01-01',
    referralCount: typeof legacy?.referralCount === 'number' ? legacy.referralCount : 3,
    farmerHelpCount: typeof legacy?.farmerHelpCount === 'number' ? legacy.farmerHelpCount : 6,
    earnedCertificates: Array.isArray(legacy?.earnedCertificates)
      ? (legacy.earnedCertificates as string[])
      : [],
    votedChoices:
      legacy?.votedChoices && typeof legacy.votedChoices === 'object'
        ? (legacy.votedChoices as Record<string, string>)
        : {},
  };
}

function loadInitialAccounts(): AbhyudayanAccount[] {
  const stored = readJsonStorage<AbhyudayanAccount[]>(ACCOUNTS_STORAGE_KEY);
  const legacy = readJsonStorage<Record<string, unknown>>(LEGACY_STORAGE_KEY);

  if (Array.isArray(stored) && stored.length > 0) {
    // Ensure legacy #001 data isn't lost if updated prior to migration
    return stored.map((acc) => ({
      ...DEFAULT_PROFILE,
      ...acc,
      email: acc.email || 'abhyudayan001@abhyudaya.id',
      balanceHistory:
        Array.isArray(acc.balanceHistory) && acc.balanceHistory.length > 0
          ? acc.balanceHistory
          : [97, 98, 99, 100, acc.balanceAbh ?? 101],
      earnedCertificates: Array.isArray(acc.earnedCertificates) ? acc.earnedCertificates : [],
      votedChoices: acc.votedChoices && typeof acc.votedChoices === 'object' ? acc.votedChoices : {},
    }));
  }

  const migratedFirst = buildLegacyAccountFromState(legacy);
  try {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify([migratedFirst]));
  } catch {
    // ignore storage errors
  }
  return [migratedFirst];
}

function createDraftSignupAccount(accounts: AbhyudayanAccount[], customName?: string): AbhyudayanAccount {
  const nextNum = accounts.length + 1;
  const dsId = `DS-ABHYUDAYAN-${String(nextNum).padStart(3, '0')}`;
  const clean = customName?.trim() || `ABHYUDAYAN #${String(nextNum).padStart(3, '0')}`;
  return {
    ...DEFAULT_PROFILE,
    nickname: clean,
    email: '',
    whatsapp: '',
    transactionPin: '',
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

  const [accounts, setAccounts] = useState<AbhyudayanAccount[]>(() => loadInitialAccounts());

  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(() => {
    try {
      const storedEmail = localStorage.getItem(CURRENT_USER_KEY);
      if (!storedEmail || !storedEmail.trim()) return null;
      const initialAccs = loadInitialAccounts();
      const exists = initialAccs.find(
        (a) => normalizeEmail(a.email) === normalizeEmail(storedEmail)
      );
      return exists ? exists.email : null;
    } catch {
      return null;
    }
  });

  const [pendingAccount, setPendingAccount] = useState<AbhyudayanAccount | null>(null);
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

  const loggedInAccount: AbhyudayanAccount | null = currentUserEmail
    ? accounts.find((a) => normalizeEmail(a.email) === normalizeEmail(currentUserEmail)) ?? null
    : null;

  const isLoggedIn = Boolean(loggedInAccount);
  const isPendingSignup = Boolean(!loggedInAccount && pendingAccount);

  // Active account record for UI reads (uses logged-in account, pending signup draft, or legacy preview #001)
  const activeAccount: AbhyudayanAccount =
    loggedInAccount ?? pendingAccount ?? accounts[0] ?? buildLegacyAccountFromState(null);

  const digitalSoulId = activeAccount.digitalSoulId;
  const citizenName = activeAccount.nickname || 'ABHYUDAYAN #001';
  const balanceAbh = activeAccount.balanceAbh;
  const balanceHistory = activeAccount.balanceHistory;
  const streakDays = activeAccount.streakDays;
  const referralCount = activeAccount.referralCount;
  const farmerHelpCount = activeAccount.farmerHelpCount;
  const earnedCertificates = activeAccount.earnedCertificates;
  const votedChoices = activeAccount.votedChoices;

  const profile: AbhyudayanProfile = {
    fullName: activeAccount.fullName,
    nickname: activeAccount.nickname,
    email: activeAccount.email === 'abhyudayan001@abhyudaya.id' && !activeAccount.isVerified ? '' : activeAccount.email,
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
    abhyudayanRole: activeAccount.abhyudayanRole,
    motto: activeAccount.motto,
    transactionPin: activeAccount.transactionPin,
    isVerified: activeAccount.isVerified,
    verificationBonusClaimed: activeAccount.verificationBonusClaimed,
    updatedAt: activeAccount.updatedAt,
  };

  const [claimedTodayByUser, setClaimedTodayByUser] = useState<Record<string, boolean>>({});
  const claimedToday = Boolean(claimedTodayByUser[digitalSoulId]);

  const [marketProducts, setMarketProducts] = useState<MarketProduct[]>(INITIAL_MARKET_PRODUCTS);
  const [proposals, setProposals] = useState<GovernanceProposal[]>(INITIAL_PROPOSALS);

  const [transactions, setTransactions] = useState<ScanTransaction[]>(() => {
    const savedTx = readJsonStorage<ScanTransaction[]>(TRANSACTIONS_STORAGE_KEY);
    if (Array.isArray(savedTx) && savedTx.length >= 6) return savedTx;
    const legacy = readJsonStorage<Record<string, unknown>>(LEGACY_STORAGE_KEY);
    if (legacy && Array.isArray(legacy.transactions) && legacy.transactions.length >= 6) {
      return legacy.transactions as ScanTransaction[];
    }
    return INITIAL_SCAN_TRANSACTIONS;
  });

  const [healthHistory, setHealthHistory] = useState<HealthDiagnosisResult[]>([]);
  const [assistantLoading, setAssistantLoading] = useState<boolean>(false);
  const [assistantMessages, setAssistantMessages] = useState<AssistantMessage[]>([
    {
      id: 'asst-init',
      role: 'assistant',
      text:
        lang === 'id'
          ? 'Salam sejahtera ABHYUDAYAN. Saya ABHYUDAYA ASSISTANT (Lapis 1 AI real-time). Tanyakan apa saja tentang pangan, Toko Petani, Streak UBI, strategi ekonomi, atau terjemahan ke 7.000 bahasa.'
          : 'Peace and prosperity ABHYUDAYAN. I am ABHYUDAYA ASSISTANT (Real-time Layer 1 AI). Ask anything about food reserves, Toko Petani, UBI Streaks, economic strategy, or translation across 7,000 languages.',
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

  // Persist accounts array & current session key + keep legacy key synced for #001
  useEffect(() => {
    try {
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
      if (currentUserEmail) {
        localStorage.setItem(CURRENT_USER_KEY, currentUserEmail);
      } else {
        localStorage.removeItem(CURRENT_USER_KEY);
      }
      localStorage.setItem(TRANSACTIONS_STORAGE_KEY, JSON.stringify(transactions.slice(0, 60)));

      const primary001 = accounts.find((a) => a.digitalSoulId === 'DS-ABHYUDAYAN-001');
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
  }, [accounts, currentUserEmail, transactions]);

  // Live planetary heartbeat
  useEffect(() => {
    const timer = window.setInterval(() => {
      setProsperousHumans((p) => p + Math.floor(Math.random() * 3) + 1);
      setDailyTransactionsAbh((p) => p + Math.floor(Math.random() * 14) + 3);
    }, 2000);
    return () => window.clearInterval(timer);
  }, []);

  const updateActiveAccount = (updater: (acc: AbhyudayanAccount) => AbhyudayanAccount) => {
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
  const findAccountByIdentifier = (identifier: string): AbhyudayanAccount | null => {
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

    // Legacy ABHYUDAYAN #001 or account without PIN yet must create a 4-digit PIN first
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

    setPendingAccount(null);
    setCurrentUserEmail(matched.email);
    setShowLoginModal(false);
    setMainView('app');
    setActiveTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(
      lang === 'id'
        ? `Selamat Datang Kembali, ${matched.nickname}!`
        : `Welcome Back, ${matched.nickname}!`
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
            ? 'Akun ABHYUDAYAN tidak ditemukan.'
            : 'ABHYUDAYAN account not found.',
      };
    }
    const updatedAcc: AbhyudayanAccount = {
      ...matched,
      transactionPin: newPin.trim(),
    };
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
        ? `PIN dibuat & Selamat Datang Kembali, ${updatedAcc.nickname}!`
        : `PIN created & Welcome Back, ${updatedAcc.nickname}!`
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
        ? 'Berhasil Keluar. Sampai Jumpa Lagi, ABHYUDAYAN!'
        : 'Logged Out Successfully. See You Again, ABHYUDAYAN!'
    );
  };

  // Stage 1 Quick Join -> starts new registration draft with 101 ABH, opens Dashboard + Stage 2 Profile Modal
  const joinAsAbhyudayan = (customName?: string) => {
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
    updated: AbhyudayanProfile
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
      !updated.abhyudayanRole.trim() ||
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

    const finalizedAccount: AbhyudayanAccount = {
      ...activeAccount,
      ...updated,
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
      isVerified: true,
      verificationBonusClaimed: true,
      updatedAt: updatedAtLabel,
      balanceAbh: nextBalance,
      balanceHistory: firstTimeVerification
        ? [...activeAccount.balanceHistory.slice(-9), nextBalance]
        : activeAccount.balanceHistory,
    };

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

    if (firstTimeVerification) {
      appendScanTransaction({
        category: 'wallet',
        tags: ['abhyudayan'],
        titleId: `Verifikasi Profil ABHYUDAYAN (${cleanNickname} · ${finalizedAccount.village}, ${finalizedAccount.regency}) +5 ABH`,
        titleEn: `ABHYUDAYAN Profile Verification (${cleanNickname} · ${finalizedAccount.village}, ${finalizedAccount.regency}) +5 ABH`,
        from: 'Program Verifikasi ABHYUDAYAN',
        to: cleanNickname,
        amountAbh: 5,
        signedLabel: '+5 ABH',
        citizenShareAbh: 4.95,
        genesisFeeAbh: 0.05,
        feeAbh: 0,
        verifiedByLayer: 'Terverifikasi ABHYUDAYAN · Digital Soul',
      });
      showToast(
        lang === 'id'
          ? `Akun ${cleanNickname} aktif & terverifikasi! +5 ABH Bonus masuk (Saldo: ${nextBalance} ABH).`
          : `${cleanNickname} verified & signed in! +5 ABH bonus credited.`
      );
    } else {
      showToast(
        lang === 'id'
          ? 'Profil ABHYUDAYAN berhasil diperbarui!'
          : 'ABHYUDAYAN Profile successfully updated!'
      );
    }

    return { ok: true, bonusAwarded: firstTimeVerification };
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
        ? 'Silakan Masuk ke akun ABHYUDAYAN kamu terlebih dahulu.'
        : 'Please sign in to your ABHYUDAYAN account first.'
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
      tags: ['abhyudayan', 'ubi'],
      titleId: reachedSeven
        ? `UBI Harian +1 ABH & Bonus Streak 7 Hari +7 ABH`
        : `UBI Harian +1 ABH (Streak Hari ke-${nextStreak})`,
      titleEn: reachedSeven
        ? `Daily UBI +1 ABH & 7-Day Streak Bonus +7 ABH`
        : `Daily UBI +1 ABH (Streak Day ${nextStreak})`,
      from: 'Kolam UBI 40% Dunia',
      to: citizenName,
      amountAbh: reward,
      signedLabel: `+${reward} ABH`,
      citizenShareAbh: Number((reward * 0.99).toFixed(2)),
      genesisFeeAbh: Number((reward * 0.01).toFixed(2)),
      feeAbh: 0,
      verifiedByLayer: 'Terverifikasi ABHYUDAYAN · Autonomous SI',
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
    const friendLabel = friendName?.trim() || `ABHYUDAYAN #00${newFriendNum + 9}`;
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
      tags: ['abhyudayan'],
      titleId: `Bonus Referral ABHYUDAYAN (+5 ABH untuk ${citizenName} & ${friendLabel})`,
      titleEn: `ABHYUDAYAN Referral Bonus (+5 ABH for ${citizenName} & ${friendLabel})`,
      from: 'Program Pertumbuhan ABHYUDAN',
      to: `${citizenName} & ${friendLabel}`,
      amountAbh: 5,
      signedLabel: '+5 ABH',
      citizenShareAbh: 4.95,
      genesisFeeAbh: 0.05,
      feeAbh: 0,
      verifiedByLayer: 'Terverifikasi ABHYUDAYAN · Referral',
    });

    showToast(
      lang === 'id'
        ? `Bonus Referral ABHYUDAYAN! Anda & ${friendLabel} sama-sama mendapat +5 ABH.`
        : `ABHYUDAYAN Referral Bonus! You & ${friendLabel} each received +5 ABH.`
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
      tags: ['abhyudayan'],
      titleId: `Kirim ${amount} ABH ke ${recipient.trim()}${note ? ` (${note})` : ''}`,
      titleEn: `Send ${amount} ABH to ${recipient.trim()}${note ? ` (${note})` : ''}`,
      from: citizenName,
      to: recipient.trim(),
      amountAbh: amount,
      signedLabel: `-${amount} ABH`,
      citizenShareAbh: Number((amount * 0.99).toFixed(2)),
      genesisFeeAbh: Number((amount * 0.01).toFixed(2)),
      feeAbh: 0,
      verifiedByLayer: 'Terverifikasi ABHYUDAYAN · Fee 0',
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
      tags: ['abhyudayan', 'petani'],
      titleId: `Beli ${product.titleId} ke ${product.sellerName} -${product.priceAbh} ABH`,
      titleEn: `Buy ${product.titleEn} from ${product.sellerName} -${product.priceAbh} ABH (${buyerCountry})`,
      from: citizenName,
      to: product.sellerName,
      amountAbh: product.priceAbh,
      signedLabel: `-${product.priceAbh} ABH`,
      citizenShareAbh: Number((product.priceAbh * 0.99).toFixed(2)),
      genesisFeeAbh: Number((product.priceAbh * 0.01).toFixed(2)),
      feeAbh: 0,
      verifiedByLayer: 'Terverifikasi ABHYUDAYAN · Toko Petani',
    });

    showToast(
      lang === 'id'
        ? `Terima kasih ABHYUDAYAN! ${product.sellerName} menerima ${product.priceAbh} ABH langsung tanpa tengkulak.`
        : `Thank you ABHYUDAYAN! Farmer received ${product.priceAbh} ABH directly with zero middlemen.`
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
      tags: ['abhyudayan', 'petani'],
      titleId: `Checkout Keranjang Petani (${summaryId}) -${totalAbh} ABH`,
      titleEn: `Farmer Cart Checkout (${summaryEn}) -${totalAbh} ABH (${buyerCountry})`,
      from: citizenName,
      to: sellerLabel,
      amountAbh: totalAbh,
      signedLabel: `-${totalAbh} ABH`,
      citizenShareAbh: Number((totalAbh * 0.99).toFixed(2)),
      genesisFeeAbh: Number((totalAbh * 0.01).toFixed(2)),
      feeAbh: 0,
      verifiedByLayer: 'Terverifikasi ABHYUDAYAN · Keranjang Petani',
    });

    showToast(
      lang === 'id'
        ? `Keranjang ${totalQty} item (${totalAbh} ABH) lunas dengan Fee 0! Petani menerima penuh.`
        : `Cart of ${totalQty} items (${totalAbh} ABH) paid at 0 Fee directly to farmers!`
    );
    return true;
  };

  const payFarmerViaQr = (): boolean => {
    if (!ensureActiveSessionForMutation()) return false;
    const amount = 2;
    if (balanceAbh < amount) {
      showToast(
        lang === 'id'
          ? 'Saldo tidak cukup untuk bayar QR (-2 ABH).'
          : 'Insufficient balance for QR payment (-2 ABH).'
      );
      return false;
    }
    updateActiveAccount((acc) => {
      const nextBal = Number((acc.balanceAbh - amount).toFixed(2));
      return {
        ...acc,
        balanceAbh: nextBal,
        balanceHistory: [...acc.balanceHistory.slice(-9), nextBal],
        farmerHelpCount: acc.farmerHelpCount + 1,
      };
    });
    setMarketProducts((prev) =>
      prev.map((p) => (p.id === 'mkt-beras' ? { ...p, stock: Math.max(0, p.stock - 1) } : p))
    );

    appendScanTransaction({
      category: 'market',
      tags: ['abhyudayan', 'petani'],
      titleId: 'Bayar QR Petani: Beras ke Kelompok Tani Subak Nusantara -2 ABH',
      titleEn: 'QR Farmer Pay: Rice to Kelompok Tani Subak Nusantara -2 ABH',
      from: citizenName,
      to: 'Kelompok Tani Subak Nusantara',
      amountAbh: 2,
      signedLabel: '-2 ABH',
      citizenShareAbh: 1.98,
      genesisFeeAbh: 0.02,
      feeAbh: 0,
      verifiedByLayer: 'Terverifikasi ABHYUDAYAN · QR Bayar',
    });

    showToast('Terima kasih ABHYUDAYAN! Petani menerima 2 ABH langsung tanpa tengkulak.');
    return true;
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

    setHealthHistory((prev) => [result, ...prev]);
    return result;
  };

  const saveHealthToScan = (diagId: string) => {
    const found = healthHistory.find((h) => h.id === diagId);
    if (!found || found.savedToScan) return;
    setHealthHistory((prev) =>
      prev.map((h) => (h.id === diagId ? { ...h, savedToScan: true } : h))
    );
    appendScanTransaction({
      category: 'health',
      tags: ['abhyudayan'],
      titleId: `Simpan Diagnosa AI Gratis (${found.symptomInput}) — Fee 0`,
      titleEn: `Save Free AI Diagnosis (${found.symptomInput}) — Fee 0`,
      from: 'Dana Kesehatan Dunia 15%',
      to: citizenName,
      amountAbh: 0,
      signedLabel: '0 ABH (Gratis)',
      citizenShareAbh: 0,
      genesisFeeAbh: 0,
      feeAbh: 0,
      verifiedByLayer: 'Terverifikasi ABHYUDAYAN · Health AI',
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
          ? `Skor kuis ${score}/3. Jawab minimal 2 soal benar untuk meraih +2 ABH dan Sertifikat ABHYUDAN.`
          : `Quiz score ${score}/3. Answer at least 2 correctly to earn +2 ABH and your ABHYUDAYAN Certificate.`
      );
      return false;
    }
    if (earnedCertificates.includes(course.id)) {
      showToast(
        lang === 'id'
          ? 'Sertifikat ABHYUDAYAN untuk kelas ini sudah Anda miliki.'
          : 'You already earned the ABHYUDAYAN Certificate for this course.'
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
      tags: ['abhyudayan'],
      titleId: `Lulus Kuis & Sertifikat ABHYUDAYAN: ${course.titleId} (+2 ABH)`,
      titleEn: `Passed Quiz & ABHYUDAYAN Certificate: ${course.titleEn} (+2 ABH)`,
      from: 'Dana Pendidikan Dunia 15%',
      to: citizenName,
      amountAbh: 2,
      signedLabel: '+2 ABH',
      citizenShareAbh: 1.98,
      genesisFeeAbh: 0.02,
      feeAbh: 0,
      verifiedByLayer: 'Terverifikasi ABHYUDAYAN · Edu',
    });

    showToast(
      lang === 'id'
        ? `Selamat ABHYUDAYAN! Anda lulus kuis (${score}/3), dapat +2 ABH & Sertifikat tercatat di SCAN.`
        : `Congrats ABHYUDAYAN! Quiz passed (${score}/3), +2 ABH & Certificate logged on SCAN.`
    );
    return true;
  };

  const castGovernanceVote = (proposalId: string, optionOrBinary: string) => {
    if (!ensureActiveSessionForMutation()) return;
    if (votedChoices[proposalId]) {
      showToast(
        lang === 'id'
          ? 'Aturan 1 ABHYUDAYAN = 1 Suara: Anda sudah memilih pada voting ini.'
          : '1 ABHYUDAYAN = 1 Vote rule: You have already voted on this proposal.'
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
      tags: ['abhyudayan'],
      titleId: `Vote ABHYUDAYAN (${chosenLabel}): ${target.titleId}`,
      titleEn: `ABHYUDAYAN Vote (${chosenLabel}): ${target.titleEn}`,
      from: citizenName,
      to: 'Kontrak Eksekusi AOI Lapis 8',
      amountAbh: 0,
      signedLabel: '1 Suara Sah',
      citizenShareAbh: 0,
      genesisFeeAbh: 0,
      feeAbh: 0,
      verifiedByLayer: 'Terverifikasi ABHYUDAYAN · Governance',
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
      executedStatusId: 'Voting Live · Terbuka untuk ABHYUDAYAN',
      executedStatusEn: 'Live Vote · Open for ABHYUDAYAN',
    };
    setProposals((prev) => [newProp, ...prev]);
    updateActiveAccount((acc) => ({
      ...acc,
      votedChoices: { ...acc.votedChoices, [newProp.id]: 'yes' },
    }));
    appendScanTransaction({
      category: 'governance',
      tags: ['abhyudayan'],
      titleId: `Ajukan Voting Baru: ${newProp.titleId}`,
      titleEn: `New Ballot Proposed: ${newProp.titleEn}`,
      from: citizenName,
      to: 'Dewan Publik ABHYUDAYA',
      amountAbh: 0,
      signedLabel: 'Proposal Aktif',
      citizenShareAbh: 0,
      genesisFeeAbh: 0,
      feeAbh: 0,
      verifiedByLayer: 'Terverifikasi ABHYUDAYAN · Governance',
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
      tags: ['abhyudayan'],
      titleId: `Siklus AI Lapis ${layerLevel} (${layerCode}): ${simResult.impactMetric}`,
      titleEn: `AI Cycle Layer ${layerLevel} (${layerCode}): ${simResult.impactMetric}`,
      from: `Node ${layerCode} Lapis ${layerLevel}`,
      to: 'Jaringan 1.000.000+ Node Abadi',
      amountAbh: 10,
      signedLabel: '10 ABH Kalibrasi',
      citizenShareAbh: 9.9,
      genesisFeeAbh: 0.1,
      feeAbh: 0,
      verifiedByLayer: `Terverifikasi ABHYUDAYAN · ${layerCode}`,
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
      tags: ['abhyudayan', 'petani'],
      titleId: `Distribusi OI Lapis 4: ${params.amount} ${unit} (${params.surplusRegion} → ${params.deficitRegion})`,
      titleEn: `Layer 4 OI Dispatch: ${params.amount} ${unit} (${params.surplusRegion} → ${params.deficitRegion})`,
      from: params.surplusRegion,
      to: params.deficitRegion,
      amountAbh: Math.max(1, Math.min(500, Math.round(params.amount / 10))),
      signedLabel: `${params.amount} ${unit} (Fee 0)`,
      citizenShareAbh: Number((Math.max(1, Math.round(params.amount / 10)) * 0.99).toFixed(2)),
      genesisFeeAbh: Number((Math.max(1, Math.round(params.amount / 10)) * 0.01).toFixed(2)),
      feeAbh: 0,
      verifiedByLayer: 'Terverifikasi ABHYUDAYAN · Lapis 4 OI',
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

  // Dynamic leaderboard keeping active citizen live at #1 with current stats!
  const leaderboard: LeaderboardEntry[] = INITIAL_LEADERBOARD.map((entry) =>
    entry.isCurrentUser
      ? {
          ...entry,
          name: citizenName,
          digitalSoulId,
          region: profile.regency ? `${profile.village}, ${profile.regency}` : entry.region,
          balanceAbh,
          ubiDays: streakDays,
          farmerHelpCount,
          referralsCount: referralCount,
        }
      : entry
  );

  return (
    <AbhyudayaContext.Provider
      value={{
        lang,
        setLang,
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
        citizenName,
        profile,
        showCompleteProfileModal,
        setShowCompleteProfileModal,
        joinAsAbhyudayan,
        saveProfile,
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
