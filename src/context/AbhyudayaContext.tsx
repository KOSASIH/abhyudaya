import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_EDU_COURSES,
  INITIAL_LEADERBOARD,
  INITIAL_MARKET_PRODUCTS,
  INITIAL_PROPOSALS,
  INITIAL_SCAN_TRANSACTIONS,
} from '../data/initialData';
import {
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

  // ABHYUDAYAN #001 Identity & State (no private keys or secrets)
  digitalSoulId: string;
  citizenName: string;
  joinAsAbhyudayan: (customName?: string) => void;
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
  lastToast: { id: number; message: string } | null;
  dismissToast: () => void;

  // Interactive Actions (all auto-logged to ABHYUDAYA SCAN)
  claimDailyUbi: (advanceStreakDay?: boolean) => void;
  simulateReferralJoin: (friendName?: string) => void;
  sendAbh: (recipient: string, amount: number, note: string) => boolean;
  buyMarketProduct: (product: MarketProduct, buyerCountry?: string) => boolean;
  payFarmerViaQr: () => boolean;
  diagnoseSymptoms: (symptomInput: string) => HealthDiagnosisResult;
  saveHealthToScan: (diagId: string) => void;
  completeEduQuiz: (course: EduCourse, score: number) => boolean;
  castGovernanceVote: (proposalId: string, optionOrBinary: string) => void;
  createGovernanceProposal: (title: string, region: string, budgetAbh: number, description: string) => void;
  triggerAoiRebalance: (layerLevel: number, layerCode: string) => void;
  sendAssistantPrompt: (prompt: string, targetLang: string) => void;
}

const AbhyudayaContext = createContext<AbhyudayaContextValue | null>(null);

const STORAGE_KEY = 'abhyudaya_v2_abhyudayan_state';

function makePublicTxHash(): string {
  const chars = '0123456789abcdef';
  let out = '0xabh';
  for (let i = 0; i < 37; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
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
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.citizenName === 'string' && parsed.citizenName.trim()) {
          return parsed.citizenName;
        }
      }
    } catch {
      // ignore
    }
    return 'ABHYUDAYAN #001';
  });

  // Initial preserved balance is 101 ABH!
  const [balanceAbh, setBalanceAbh] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.balanceAbh === 'number') return parsed.balanceAbh;
      }
    } catch {
      // ignore
    }
    return 101;
  });

  const [balanceHistory, setBalanceHistory] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.balanceHistory) && parsed.balanceHistory.length > 0) {
          return parsed.balanceHistory;
        }
      }
    } catch {
      // ignore
    }
    return [97, 98, 99, 100, 101];
  });

  // Streak starts at 3 consecutive days filled in the 7-day calendar!
  const [streakDays, setStreakDays] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.streakDays === 'number') return parsed.streakDays;
      }
    } catch {
      // ignore
    }
    return 3;
  });

  const [claimedToday, setClaimedToday] = useState<boolean>(false);

  const [referralCount, setReferralCount] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.referralCount === 'number') return parsed.referralCount;
      }
    } catch {
      // ignore
    }
    return 3;
  });

  const [farmerHelpCount, setFarmerHelpCount] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.farmerHelpCount === 'number') return parsed.farmerHelpCount;
      }
    } catch {
      // ignore
    }
    return 6;
  });

  const [earnedCertificates, setEarnedCertificates] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.earnedCertificates)) return parsed.earnedCertificates;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [votedChoices, setVotedChoices] = useState<Record<string, string>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.votedChoices) return parsed.votedChoices;
      }
    } catch {
      // ignore
    }
    return {};
  });

  const [marketProducts, setMarketProducts] = useState<MarketProduct[]>(INITIAL_MARKET_PRODUCTS);
  const [proposals, setProposals] = useState<GovernanceProposal[]>(INITIAL_PROPOSALS);

  const [transactions, setTransactions] = useState<ScanTransaction[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.transactions) && parsed.transactions.length >= 6) {
          return parsed.transactions;
        }
      }
    } catch {
      // ignore
    }
    return INITIAL_SCAN_TRANSACTIONS;
  });

  const [healthHistory, setHealthHistory] = useState<HealthDiagnosisResult[]>([]);
  const [assistantMessages, setAssistantMessages] = useState<AssistantMessage[]>([
    {
      id: 'asst-init',
      role: 'assistant',
      text:
        lang === 'id'
          ? 'Salam sejahtera ABHYUDAYAN #001. Saya ABHYUDAYA ASSISTANT (Lapis 1 AI). Tanyakan apa saja tentang pangan, Toko Petani, Streak UBI, atau ekonomi ABH.'
          : 'Peace and prosperity ABHYUDAYAN #001. I am ABHYUDAYA ASSISTANT (Layer 1 AI). Ask anything about food reserves, Farmers Market, UBI Streaks, or ABH.',
      timestamp: '00:00',
    },
  ]);

  const [lastToast, setLastToast] = useState<{ id: number; message: string } | null>(null);
  const showToast = (message: string) => setLastToast({ id: Date.now(), message });
  const dismissToast = () => setLastToast(null);

  useEffect(() => {
    if (!lastToast) return;
    const t = window.setTimeout(() => setLastToast(null), 5000);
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

  const joinAsAbhyudayan = (customName?: string) => {
    const clean = customName?.trim();
    if (clean) {
      setCitizenName(clean.startsWith('ABHYUDAYAN') ? clean : `ABHYUDAYAN · ${clean}`);
    }
    openSuperAppTab('wallet');
    showToast(
      lang === 'id'
        ? 'Selamat Datang ABHYUDAYAN! Wallet 101 ABH & Streak UBI Anda siap digunakan.'
        : 'Welcome ABHYUDAYAN! Your 101 ABH Wallet & UBI Streak are ready.'
    );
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

  const diagnoseSymptoms = (symptomInput: string): HealthDiagnosisResult => {
    const clean = symptomInput.trim() || (lang === 'id' ? 'Pemeriksaan Rutin' : 'Routine Check');
    const lower = clean.toLowerCase();

    let diagId = 'Sehat 98% — Kondisi Tubuh Stabil & Vitalitas Baik';
    let diagEn = 'Healthy 98% — Stable Vitality & Strong Baseline';
    let foodId = 'Minum air putih bersih minimal 2 liter/hari, konsumsi buah segar, sayur organik, dan karbohidrat beras murni.';
    let foodEn = 'Drink at least 2L pure water daily, eat fresh organic greens, fruits, and wholesome rice.';
    let restId = 'Istirahat cukup 7–8 jam malam hari dan kurangi layar 30 menit sebelum tidur.';
    let restEn = 'Rest 7–8 hours nightly and pause screens 30 minutes before sleep.';

    if (lower.includes('pusing') || lower.includes('headache') || lower.includes('lelah') || lower.includes('tired')) {
      diagId = 'Sehat 98% (Terdeteksi Dehidrasi Ringan & Kelelahan Mata)';
      diagEn = 'Healthy 98% (Mild Dehydration & Eye Fatigue Detected)';
      foodId = 'Segera minum air mineral 2 liter bertahap, tambah pisang/kurma, sup sayur hangat, dan kurangi kafein berlebih.';
      foodEn = 'Hydrate gradually with 2L mineral water, add potassium-rich fruit, warm vegetable soup, and limit caffeine.';
      restId = 'Istirahat cukup 8 jam, pejamkan mata 15 menit setiap 2 jam aktivitas, dan lakukan pernapasan tenang.';
      restEn = 'Get 8 hours sleep, rest eyes 15 minutes every 2 hours, and practice calm breathing.';
    } else if (lower.includes('batuk') || lower.includes('flu') || lower.includes('demam') || lower.includes('fever')) {
      diagId = 'Sehat 98% (Imunitas Butuh Dukungan Hangat & Hidrasi)';
      diagEn = 'Healthy 98% (Immune System Needs Warmth & Hydration)';
      foodId = 'Minum air hangat 2 liter + madu hutan, jahe, kunyit, serta makanan berkuah hangat kaya protein.';
      foodEn = 'Drink 2L warm water with honey, ginger, turmeric, and nourishing warm broths.';
      restId = 'Istirahat penuh di ruangan berventilasi baik selama 8–9 jam untuk pemulihan sel imun.';
      restEn = 'Rest fully in a well-ventilated room for 8–9 hours to support immune recovery.';
    }

    const result: HealthDiagnosisResult = {
      id: `hlth-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      symptomInput: clean,
      diagnosisId: diagId,
      diagnosisEn: diagEn,
      foodAdviceId: foodId,
      foodAdviceEn: foodEn,
      restAdviceId: restId,
      restAdviceEn: restEn,
      accuracyPct: '98%',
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

  const triggerAoiRebalance = (layerLevel: number, layerCode: string) => {
    appendScanTransaction({
      category: 'public',
      tags: ['abhyudayan'],
      titleId: `Siklus Otonom Lapis ${layerLevel} (${layerCode})`,
      titleEn: `Autonomous Cycle Layer ${layerLevel} (${layerCode})`,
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
        ? `Siklus ${layerCode} (Lapis ${layerLevel}) selesai & masuk ke SCAN.`
        : `${layerCode} (Layer ${layerLevel}) cycle logged on SCAN.`
    );
  };

  const sendAssistantPrompt = (prompt: string, targetLang: string) => {
    const trimmed = prompt.trim();
    if (!trimmed) return;
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: AssistantMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: timeStr,
    };

    const lower = trimmed.toLowerCase();
    let reply = '';
    if (lower.includes('beras') || lower.includes('petani') || lower.includes('kopi')) {
      reply =
        lang === 'id'
          ? `[AI Lapis 1 -> ${targetLang}] Di Toko Petani, Anda bisa membeli Beras Premium Subak Nusantara (2 ABH), Kopi Luragung (1 ABH), dan Sayur Organik (1 ABH) langsung dari petani tanpa tengkulak.`
          : `[Layer 1 AI -> ${targetLang}] In Toko Petani, you can buy Subak Nusantara Premium Rice (2 ABH), Luragung Coffee (1 ABH), and Organic Vegetables (1 ABH) directly from farmers with zero middlemen.`;
    } else if (lower.includes('streak') || lower.includes('ubi') || lower.includes('referral')) {
      reply =
        lang === 'id'
          ? `[AI Lapis 1 -> ${targetLang}] Jaga Streak UBI 7 hari berturut-turut untuk bonus +7 ABH, dan bagikan link referral Anda untuk dapat +5 ABH setiap teman bergabung menjadi ABHYUDAYAN!`
          : `[Layer 1 AI -> ${targetLang}] Maintain a 7-day UBI streak for a +7 ABH bonus, and share your referral link to earn +5 ABH whenever a friend joins as ABHYUDAYAN!`;
    } else {
      reply =
        lang === 'id'
          ? `[ABHYUDAYA ASSISTANT · ${targetLang}] Permintaan "${trimmed}" diproses oleh Lapis 1 AI. Semua layanan Toko Petani, Health AI, Edu (+2 ABH), dan QR Bayar tersedia dengan Fee 0.`
          : `[ABHYUDAYA ASSISTANT · ${targetLang}] "${trimmed}" processed by Layer 1 AI. Toko Petani, Health AI, Edu (+2 ABH), and QR Pay are ready at 0 Fee.`;
    }

    const botMsg: AssistantMessage = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      text: reply,
      timestamp: timeStr,
    };
    setAssistantMessages((prev) => [...prev, userMsg, botMsg]);
  };

  // Dynamic leaderboard keeping ABHYUDAYAN #001 live at #1 with current stats!
  const leaderboard: LeaderboardEntry[] = INITIAL_LEADERBOARD.map((entry) =>
    entry.isCurrentUser
      ? {
          ...entry,
          name: citizenName,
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
        joinAsAbhyudayan,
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
        lastToast,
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
