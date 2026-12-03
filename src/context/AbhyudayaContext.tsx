import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_EDU_COURSES,
  INITIAL_LEADERBOARD,
  INITIAL_MARKET_PRODUCTS,
  INITIAL_PROPOSALS,
  INITIAL_SCAN_TRANSACTIONS,
} from '../data/initialData';
import {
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
  LayerSimulationResult,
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

  // ABHYUDAYAN #001 Identity & Profile State (no private founder keys)
  digitalSoulId: string;
  citizenName: string;
  profile: AbhyudayanProfile;
  showCompleteProfileModal: boolean;
  setShowCompleteProfileModal: (open: boolean) => void;
  joinAsAbhyudayan: (customName?: string) => void;
  saveProfile: (updated: AbhyudayanProfile) => {
    ok: boolean;
    bonusAwarded: boolean;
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
  sendAssistantPrompt: (prompt: string, targetLang: string) => Promise<void>;
}

const AbhyudayaContext = createContext<AbhyudayaContextValue | null>(null);

const STORAGE_KEY = 'abhyudaya_v2_abhyudayan_state';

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

function readStoredState(): Record<string, unknown> | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as Record<string, unknown>;
    }
  } catch {
    // ignore storage read errors
  }
  return null;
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

  const [mainView, setMainView] = useState<MainView>('landing');
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [showCompleteProfileModal, setShowCompleteProfileModal] = useState<boolean>(false);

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

  const [citizenName, setCitizenName] = useState<string>(() => {
    const parsed = readStoredState();
    if (parsed && typeof parsed.citizenName === 'string' && parsed.citizenName.trim()) {
      return parsed.citizenName;
    }
    return 'ABHYUDAYAN #001';
  });

  const [profile, setProfile] = useState<AbhyudayanProfile>(() => {
    const parsed = readStoredState();
    if (parsed && parsed.profile && typeof parsed.profile === 'object') {
      return {
        ...DEFAULT_PROFILE,
        ...(parsed.profile as Partial<AbhyudayanProfile>),
      };
    }
    const existingName =
      parsed && typeof parsed.citizenName === 'string' && parsed.citizenName.trim()
        ? parsed.citizenName
        : 'ABHYUDAYAN #001';
    return {
      ...DEFAULT_PROFILE,
      nickname: existingName,
    };
  });

  // Initial preserved balance is 101 ABH!
  const [balanceAbh, setBalanceAbh] = useState<number>(() => {
    const parsed = readStoredState();
    if (parsed && typeof parsed.balanceAbh === 'number') return parsed.balanceAbh;
    return 101;
  });

  const [balanceHistory, setBalanceHistory] = useState<number[]>(() => {
    const parsed = readStoredState();
    if (parsed && Array.isArray(parsed.balanceHistory) && parsed.balanceHistory.length > 0) {
      return parsed.balanceHistory as number[];
    }
    return [97, 98, 99, 100, 101];
  });

  // Streak starts at 3 consecutive days filled in the 7-day calendar!
  const [streakDays, setStreakDays] = useState<number>(() => {
    const parsed = readStoredState();
    if (parsed && typeof parsed.streakDays === 'number') return parsed.streakDays;
    return 3;
  });

  const [claimedToday, setClaimedToday] = useState<boolean>(false);

  const [referralCount, setReferralCount] = useState<number>(() => {
    const parsed = readStoredState();
    if (parsed && typeof parsed.referralCount === 'number') return parsed.referralCount;
    return 3;
  });

  const [farmerHelpCount, setFarmerHelpCount] = useState<number>(() => {
    const parsed = readStoredState();
    if (parsed && typeof parsed.farmerHelpCount === 'number') return parsed.farmerHelpCount;
    return 6;
  });

  const [earnedCertificates, setEarnedCertificates] = useState<string[]>(() => {
    const parsed = readStoredState();
    if (parsed && Array.isArray(parsed.earnedCertificates)) {
      return parsed.earnedCertificates as string[];
    }
    return [];
  });

  const [votedChoices, setVotedChoices] = useState<Record<string, string>>(() => {
    const parsed = readStoredState();
    if (parsed && parsed.votedChoices && typeof parsed.votedChoices === 'object') {
      return parsed.votedChoices as Record<string, string>;
    }
    return {};
  });

  const [marketProducts, setMarketProducts] = useState<MarketProduct[]>(INITIAL_MARKET_PRODUCTS);
  const [proposals, setProposals] = useState<GovernanceProposal[]>(INITIAL_PROPOSALS);

  const [transactions, setTransactions] = useState<ScanTransaction[]>(() => {
    const parsed = readStoredState();
    if (parsed && Array.isArray(parsed.transactions) && parsed.transactions.length >= 6) {
      return parsed.transactions as ScanTransaction[];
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
          ? 'Salam sejahtera ABHYUDAYAN #001. Saya ABHYUDAYA ASSISTANT (Lapis 1 AI real-time). Tanyakan apa saja tentang pangan, Toko Petani, Streak UBI, strategi ekonomi, atau terjemahan ke 7.000 bahasa.'
          : 'Peace and prosperity ABHYUDAYAN #001. I am ABHYUDAYA ASSISTANT (Real-time Layer 1 AI). Ask anything about food reserves, Toko Petani, UBI Streaks, economic strategy, or translation across 7,000 languages.',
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
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          citizenName,
          profile,
          balanceAbh,
          balanceHistory: balanceHistory.slice(-12),
          streakDays,
          referralCount,
          farmerHelpCount,
          earnedCertificates,
          votedChoices,
          transactions: transactions.slice(0, 60),
        })
      );
    } catch {
      // ignore
    }
  }, [
    citizenName,
    profile,
    balanceAbh,
    balanceHistory,
    streakDays,
    referralCount,
    farmerHelpCount,
    earnedCertificates,
    votedChoices,
    transactions,
  ]);

  // Live planetary heartbeat
  useEffect(() => {
    const timer = window.setInterval(() => {
      setProsperousHumans((p) => p + Math.floor(Math.random() * 3) + 1);
      setDailyTransactionsAbh((p) => p + Math.floor(Math.random() * 14) + 3);
    }, 2000);
    return () => window.clearInterval(timer);
  }, []);

  const updateBalance = (delta: number) => {
    setBalanceAbh((prev) => {
      const next = Number((prev + delta).toFixed(2));
      setBalanceHistory((hist) => [...hist.slice(-9), next]);
      return next;
    });
  };

  const appendScanTransaction = (
    tx: Omit<
      ScanTransaction,
      'id' | 'txCode' | 'hash' | 'blockNumber' | 'timestamp' | 'storageProof' | 'isUserGenerated'
    >
  ) => {
    const nextNum = transactions.length + 1;
    const txCode = `TX #${String(nextNum).padStart(3, '0')}`;
    const timeLabel = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const nextBlock = (transactions[0]?.blockNumber ?? 1000006) + 1;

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

    setTransactions((prev) => [newTx, ...prev]);
    setDailyTransactionsAbh((prev) => prev + Math.max(1, Math.round(tx.amountAbh)));
  };

  const openSuperAppTab = (tab: AppTab) => {
    setMainView('app');
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Stage 1 Quick Join -> opens dashboard directly with 101 ABH, then auto-opens Stage 2 Profile Modal if not yet verified
  const joinAsAbhyudayan = (customName?: string) => {
    const clean = customName?.trim();
    if (clean) {
      setCitizenName(clean);
      setProfile((prev) => ({
        ...prev,
        nickname: clean,
      }));
    }
    setMainView('app');
    setActiveTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (!profile.isVerified) {
      window.setTimeout(() => {
        setShowCompleteProfileModal(true);
      }, 220);
    }

    showToast(
      lang === 'id'
        ? `Selamat Datang ABHYUDAYAN! Saldo ${balanceAbh} ABH siap dipakai.`
        : `Welcome ABHYUDAYAN! Your ${balanceAbh} ABH balance is ready.`
    );
  };

  const saveProfile = (
    updated: AbhyudayanProfile
  ): { ok: boolean; bonusAwarded: boolean; error?: string } => {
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

    const firstTimeVerification = !profile.verificationBonusClaimed;
    const cleanNickname = updated.nickname.trim();

    const finalProfile: AbhyudayanProfile = {
      ...updated,
      fullName: updated.fullName.trim(),
      nickname: cleanNickname,
      email: updated.email.trim(),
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
      updatedAt: new Date().toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };

    setProfile(finalProfile);
    setCitizenName(cleanNickname);
    setShowCompleteProfileModal(false);

    if (firstTimeVerification) {
      updateBalance(5);
      appendScanTransaction({
        category: 'wallet',
        tags: ['abhyudayan'],
        titleId: `Verifikasi Profil ABHYUDAYAN (${cleanNickname} · ${finalProfile.village}, ${finalProfile.regency}) +5 ABH`,
        titleEn: `ABHYUDAYAN Profile Verification (${cleanNickname} · ${finalProfile.village}, ${finalProfile.regency}) +5 ABH`,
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
          ? 'Profil Tersimpan! +5 ABH Bonus Verifikasi'
          : 'Profile Saved! +5 ABH Verification Bonus'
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
    if (!profile.transactionPin) return true;
    return pinInput.trim() === profile.transactionPin;
  };

  const claimDailyUbi = (advanceStreakDay = false) => {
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

    updateBalance(reward);
    setStreakDays(nextStreak);
    setClaimedToday(true);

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
    const newFriendNum = referralCount + 2;
    const friendLabel = friendName?.trim() || `ABHYUDAYAN #00${newFriendNum + 9}`;
    updateBalance(5);
    setReferralCount((c) => c + 1);
    setProsperousHumans((p) => p + 1);

    appendScanTransaction({
      category: 'wallet',
      tags: ['abhyudayan'],
      titleId: `Bonus Referral ABHYUDAYAN (+5 ABH untuk ${citizenName} & ${friendLabel})`,
      titleEn: `ABHYUDAYAN Referral Bonus (+5 ABH for ${citizenName} & ${friendLabel})`,
      from: 'Program Pertumbuhan ABHYUDAYAN',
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
    updateBalance(-product.priceAbh);
    setFarmerHelpCount((c) => c + 1);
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

  const payFarmerViaQr = (): boolean => {
    const amount = 2;
    if (balanceAbh < amount) {
      showToast(
        lang === 'id'
          ? 'Saldo tidak cukup untuk bayar QR (-2 ABH).'
          : 'Insufficient balance for QR payment (-2 ABH).'
      );
      return false;
    }
    updateBalance(-amount);
    setFarmerHelpCount((c) => c + 1);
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
    if (score < 2) {
      showToast(
        lang === 'id'
          ? `Skor kuis ${score}/3. Jawab minimal 2 soal benar untuk meraih +2 ABH dan Sertifikat ABHYUDAYAN.`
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

    updateBalance(2);
    setEarnedCertificates((prev) => [...prev, course.id]);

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

    setVotedChoices((prev) => ({ ...prev, [proposalId]: optionOrBinary }));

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
    setVotedChoices((prev) => ({ ...prev, [newProp.id]: 'yes' }));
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

  // Dynamic leaderboard keeping ABHYUDAYAN #001 live at #1 with current stats!
  const leaderboard: LeaderboardEntry[] = INITIAL_LEADERBOARD.map((entry) =>
    entry.isCurrentUser
      ? {
          ...entry,
          name: citizenName,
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
        digitalSoulId: 'DS-ABHYUDAYAN-001',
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
        referralCode: 'ABHYUDAYAN-001',
        referralLink: 'abhyudaya-alpha.vercel.app?ref=ABHYUDAYAN-001',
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
        payFarmerViaQr,
        diagnoseSymptoms,
        saveHealthToScan,
        completeEduQuiz,
        castGovernanceVote,
        createGovernanceProposal,
        triggerAoiRebalance,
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
