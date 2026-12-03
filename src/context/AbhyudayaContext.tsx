import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_EDU_COURSES,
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

  // Public Citizen Pioneer State (no private keys or secrets)
  digitalSoulId: string;
  citizenName: string;
  isPioneerJoined: boolean;
  joinAsPioneer: (customName?: string) => void;
  balanceAbh: number;
  ubiClaimedCount: number;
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
  claimDailyUbi: () => void;
  sendAbh: (recipient: string, amount: number, note: string) => boolean;
  buyMarketProduct: (product: MarketProduct, buyerCountry: string) => boolean;
  diagnoseSymptoms: (symptomInput: string) => HealthDiagnosisResult;
  dispatchPrescription: (diagId: string) => void;
  completeEduCourse: (course: EduCourse) => void;
  castGovernanceVote: (proposalId: string, optionOrBinary: string) => void;
  createGovernanceProposal: (title: string, region: string, budgetAbh: number, description: string) => void;
  triggerAoiRebalance: (layerLevel: number, layerCode: string) => void;
  sendAssistantPrompt: (prompt: string, targetLang: string) => void;
}

const AbhyudayaContext = createContext<AbhyudayaContextValue | null>(null);

const STORAGE_KEY = 'abhyudaya_public_v1_genesis_state';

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
      if (typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('en')) {
        return 'en';
      }
    } catch {
      // ignore
    }
    return 'id';
  });

  const [mainView, setMainView] = useState<MainView>('landing');
  const [activeTab, setActiveTab] = useState<AppTab>('home');

  // Exact Public Demo Counters
  const [prosperousHumans, setProsperousHumans] = useState<number>(1245890);
  const [dailyTransactionsAbh, setDailyTransactionsAbh] = useState<number>(45678912);

  const [citizenName, setCitizenName] = useState<string>('Pioneer Citizen #001');
  const [isPioneerJoined, setIsPioneerJoined] = useState<boolean>(true);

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
    return 100;
  });

  const [ubiClaimedCount, setUbiClaimedCount] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.ubiClaimedCount === 'number') return parsed.ubiClaimedCount;
      }
    } catch {
      // ignore
    }
    return 1;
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

  const [proposals, setProposals] = useState<GovernanceProposal[]>(INITIAL_PROPOSALS);
  const [transactions, setTransactions] = useState<ScanTransaction[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.transactions) && parsed.transactions.length > 0) {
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
          ? 'Salam sejahtera. Saya ABHYUDAYA ASSISTANT (Lapis 1 AI). Tanyakan apa saja tentang pangan, terjemahan bahasa, pendidikan gratis, atau ekonomi adil ABH.'
          : 'Peace and prosperity. I am ABHYUDAYA ASSISTANT (Layer 1 AI). Ask anything about food reserves, language translation, free schooling, or fair ABH economics.',
      timestamp: '00:00',
    },
  ]);

  const [lastToast, setLastToast] = useState<{ id: number; message: string } | null>(null);

  const showToast = (message: string) => setLastToast({ id: Date.now(), message });
  const dismissToast = () => setLastToast(null);

  useEffect(() => {
    if (!lastToast) return;
    const t = window.setTimeout(() => setLastToast(null), 4500);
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
          balanceAbh,
          ubiClaimedCount,
          earnedCertificates,
          votedChoices,
          transactions: transactions.slice(0, 50),
        })
      );
    } catch {
      // ignore
    }
  }, [balanceAbh, ubiClaimedCount, earnedCertificates, votedChoices, transactions]);

  // Live planetary heartbeat
  useEffect(() => {
    const timer = window.setInterval(() => {
      setProsperousHumans((p) => p + Math.floor(Math.random() * 3) + 1);
      setDailyTransactionsAbh((p) => p + Math.floor(Math.random() * 18) + 4);
    }, 1800);
    return () => window.clearInterval(timer);
  }, []);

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
    const nextBlock = (transactions[0]?.blockNumber ?? 1000003) + 1;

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

  const joinAsPioneer = (customName?: string) => {
    if (customName && customName.trim()) {
      setCitizenName(customName.trim());
    }
    setIsPioneerJoined(true);
    openSuperAppTab('wallet');
    showToast(
      lang === 'id'
        ? 'Selamat bergabung sebagai Pioneer ABHYUDAYA! Saldo Bonus Pioneer 100 ABH siap digunakan.'
        : 'Welcome Pioneer! Your 100 ABH Pioneer Bonus wallet is ready.'
    );
  };

  const claimDailyUbi = () => {
    const amount = 1;
    setBalanceAbh((prev) => Number((prev + amount).toFixed(2)));
    setUbiClaimedCount((prev) => prev + 1);
    appendScanTransaction({
      category: 'wallet',
      titleId: 'UBI Harian +1 ABH',
      titleEn: 'Daily UBI +1 ABH',
      from: 'Kolam UBI 40% Dunia',
      to: citizenName,
      amountAbh: amount,
      signedLabel: '+1 ABH',
      citizenShareAbh: 0.99,
      genesisFeeAbh: 0.01,
      feeAbh: 0,
      verifiedByLayer: 'Autonomous SI Lapis 6',
    });
    showToast(
      lang === 'id'
        ? 'UBI Harian +1 ABH diterima & otomatis tercatat di ABHYUDAYA SCAN.'
        : 'Daily UBI +1 ABH credited & automatically recorded on ABHYUDAYA SCAN.'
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
    setBalanceAbh((prev) => Number((prev - amount).toFixed(2)));
    appendScanTransaction({
      category: 'wallet',
      titleId: `Kirim ${amount} ABH ke ${recipient.trim()}${note ? ` (${note})` : ''}`,
      titleEn: `Send ${amount} ABH to ${recipient.trim()}${note ? ` (${note})` : ''}`,
      from: citizenName,
      to: recipient.trim(),
      amountAbh: amount,
      signedLabel: `-${amount} ABH`,
      citizenShareAbh: Number((amount * 0.99).toFixed(2)),
      genesisFeeAbh: Number((amount * 0.01).toFixed(2)),
      feeAbh: 0,
      verifiedByLayer: 'ABHYUDAYA CHAIN · 0 Fee',
    });
    showToast(
      lang === 'id'
        ? `${amount} ABH terkirim ke ${recipient.trim()} (biaya 0) & muncul di SCAN.`
        : `${amount} ABH sent to ${recipient.trim()} (0 fee) & logged on SCAN.`
    );
    return true;
  };

  const buyMarketProduct = (product: MarketProduct, buyerCountry: string): boolean => {
    if (product.priceAbh > balanceAbh) {
      showToast(
        lang === 'id'
          ? `Saldo belum cukup (${balanceAbh} ABH). Terima UBI +1 ABH di Wallet.`
          : `Insufficient balance (${balanceAbh} ABH). Claim +1 ABH UBI in Wallet.`
      );
      return false;
    }
    setBalanceAbh((prev) => Number((prev - product.priceAbh).toFixed(2)));
    appendScanTransaction({
      category: 'market',
      titleId: `Beli ${product.titleId} -${product.priceAbh} ABH (${buyerCountry})`,
      titleEn: `Buy ${product.titleEn} -${product.priceAbh} ABH (${buyerCountry})`,
      from: citizenName,
      to: product.sellerName,
      amountAbh: product.priceAbh,
      signedLabel: `-${product.priceAbh} ABH`,
      citizenShareAbh: Number((product.priceAbh * 0.99).toFixed(2)),
      genesisFeeAbh: Number((product.priceAbh * 0.01).toFixed(2)),
      feeAbh: 0,
      verifiedByLayer: 'AI Lapis 1 + OI Lapis 4',
    });
    showToast(
      lang === 'id'
        ? `Berhasil membeli ${product.titleId} (-${product.priceAbh} ABH) & tercatat di SCAN.`
        : `Purchased ${product.titleEn} (-${product.priceAbh} ABH) & recorded on SCAN.`
    );
    return true;
  };

  const diagnoseSymptoms = (symptomInput: string): HealthDiagnosisResult => {
    const clean = symptomInput.trim() || (lang === 'id' ? 'Pemeriksaan Rutin' : 'Routine Check');
    const lower = clean.toLowerCase();

    let diagId = 'Sehat 98%, Minum Air 2 Liter, Istirahat Cukup';
    let diagEn = 'Healthy 98%, Drink 2 Liters of Water, Get Adequate Rest';
    let presId = 'Air Mineral Murni 2 Liter/hari + Multivitamin Alami (Gratis di Apotek Terdekat)';
    let presEn = '2L Pure Water Daily + Natural Multivitamin (Free at Nearest Pharmacy)';

    if (lower.includes('pusing') || lower.includes('headache') || lower.includes('lelah') || lower.includes('tired')) {
      diagId = 'Sehat 98% (Dehidrasi Ringan), Minum Air 2 Liter, Istirahat Cukup';
      diagEn = 'Healthy 98% (Mild Hydration Need), Drink 2 Liters of Water, Get Adequate Rest';
      presId = 'Elektrolit Alami + Air Mineral 2 Liter + Istirahat 7-8 Jam (Gratis)';
      presEn = 'Natural Electrolytes + 2L Pure Water + 7-8h Rest (Free)';
    } else if (lower.includes('batuk') || lower.includes('flu') || lower.includes('demam') || lower.includes('fever')) {
      diagId = 'Sehat 98% (Imunitas Perlu Dukungan), Minum Air 2 Liter, Istirahat Cukup';
      diagEn = 'Healthy 98% (Immune Support Needed), Drink 2 Liters of Water, Get Adequate Rest';
      presId = 'Madu Hutan + Kurkumin Hangat + Minum Air 2 Liter & Istirahat Cukup (Gratis)';
      presEn = 'Forest Honey + Warm Curcumin + 2L Water & Adequate Rest (Free)';
    }

    const result: HealthDiagnosisResult = {
      id: `hlth-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      symptomInput: clean,
      diagnosisId: diagId,
      diagnosisEn: diagEn,
      accuracyPct: '98%',
      prescriptionId: presId,
      prescriptionEn: presEn,
      pharmacyName: 'Apotek Komunitas ABHYUDAYA Terdekat',
      dispatched: false,
    };

    setHealthHistory((prev) => [result, ...prev]);
    appendScanTransaction({
      category: 'health',
      titleId: `Diagnosa Dokter AI Gratis (${clean})`,
      titleEn: `Free AI Doctor Diagnosis (${clean})`,
      from: 'Dana Kesehatan Dunia 15%',
      to: citizenName,
      amountAbh: 0,
      signedLabel: '0 ABH (Gratis)',
      citizenShareAbh: 0,
      genesisFeeAbh: 0,
      feeAbh: 0,
      verifiedByLayer: 'AHI Lapis 7 · Kesehatan Gratis',
    });

    return result;
  };

  const dispatchPrescription = (diagId: string) => {
    const found = healthHistory.find((h) => h.id === diagId);
    if (!found || found.dispatched) return;
    setHealthHistory((prev) =>
      prev.map((h) => (h.id === diagId ? { ...h, dispatched: true } : h))
    );
    appendScanTransaction({
      category: 'health',
      titleId: `Kirim Resep Obat Gratis ke ${found.pharmacyName}`,
      titleEn: `Free Prescription Dispatched to ${found.pharmacyName}`,
      from: 'Dana Kesehatan Dunia 15%',
      to: found.pharmacyName,
      amountAbh: 1,
      signedLabel: 'Subsidi 1 ABH (Gratis Warga)',
      citizenShareAbh: 0.99,
      genesisFeeAbh: 0.01,
      feeAbh: 0,
      verifiedByLayer: 'HI Lapis 3 + AHI Lapis 7',
    });
    showToast(
      lang === 'id'
        ? 'Resep gratis dikirim ke apotek terdekat & tercatat di ABHYUDAYA SCAN.'
        : 'Free prescription sent to nearest pharmacy & recorded on ABHYUDAYA SCAN.'
    );
  };

  const completeEduCourse = (course: EduCourse) => {
    if (earnedCertificates.includes(course.id)) {
      showToast(
        lang === 'id'
          ? 'Anda sudah menyelesaikan kelas ini dan menerima ijazah blockchain.'
          : 'You already completed this class and hold its blockchain diploma.'
      );
      return;
    }
    setEarnedCertificates((prev) => [...prev, course.id]);
    appendScanTransaction({
      category: 'edu',
      titleId: `Selesai Kelas Gratis & Ijazah: ${course.titleId}`,
      titleEn: `Free Class Completed & Diploma: ${course.titleEn}`,
      from: 'Sekolah Dunia Gratis ABHYUDAYA',
      to: citizenName,
      amountAbh: 0,
      signedLabel: '0 ABH (Gratis)',
      citizenShareAbh: 0,
      genesisFeeAbh: 0,
      feeAbh: 0,
      verifiedByLayer: course.instructorLayer,
    });
    showToast(
      lang === 'id'
        ? `Kelas "${course.titleId}" selesai! Ijazah tercatat abadi di ABHYUDAYA SCAN.`
        : `Completed "${course.titleEn}"! Diploma permanently logged on ABHYUDAYA SCAN.`
    );
  };

  const castGovernanceVote = (proposalId: string, optionOrBinary: string) => {
    if (votedChoices[proposalId]) {
      showToast(
        lang === 'id'
          ? 'Aturan 1 Manusia = 1 Suara: Anda sudah memberikan suara pada voting ini.'
          : '1 Human = 1 Vote rule: You have already voted on this proposal.'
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
      titleId: `Vote Governance (${chosenLabel}): ${target.titleId}`,
      titleEn: `Governance Vote (${chosenLabel}): ${target.titleEn}`,
      from: citizenName,
      to: 'Kontrak Eksekusi AOI Lapis 8',
      amountAbh: 0,
      signedLabel: '1 Suara Sah',
      citizenShareAbh: 0,
      genesisFeeAbh: 0,
      feeAbh: 0,
      verifiedByLayer: 'AOI Lapis 8 · 1 Manusia 1 Suara',
    });

    showToast(
      lang === 'id'
        ? `Suara Anda untuk "${chosenLabel}" langsung dihitung & tercatat di SCAN.`
        : `Your vote for "${chosenLabel}" was counted immediately & logged on SCAN.`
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
      budgetAbh: budgetAbh > 0 ? budgetAbh : 1000000,
      descriptionId: description.trim(),
      descriptionEn: description.trim(),
      mode: 'binary',
      votesYes: 1,
      votesNo: 0,
      executedStatusId: 'Voting Aktif · Terbuka untuk Dunia',
      executedStatusEn: 'Voting Active · Open Worldwide',
    };
    setProposals((prev) => [newProp, ...prev]);
    setVotedChoices((prev) => ({ ...prev, [newProp.id]: 'yes' }));
    appendScanTransaction({
      category: 'governance',
      titleId: `Ajukan Proposal Baru: ${newProp.titleId}`,
      titleEn: `New Global Proposal: ${newProp.titleEn}`,
      from: citizenName,
      to: 'Dewan Publik ABHYUDAYA',
      amountAbh: 0,
      signedLabel: 'Proposal Tercatat',
      citizenShareAbh: 0,
      genesisFeeAbh: 0,
      feeAbh: 0,
      verifiedByLayer: 'AOI Lapis 8 · Governance',
    });
    showToast(
      lang === 'id'
        ? 'Proposal baru dibuka untuk voting & tercatat di ABHYUDAYA SCAN.'
        : 'New proposal opened for global vote & recorded on ABHYUDAYA SCAN.'
    );
  };

  const triggerAoiRebalance = (layerLevel: number, layerCode: string) => {
    appendScanTransaction({
      category: 'public',
      titleId: `Siklus Otonom Lapis ${layerLevel} (${layerCode})`,
      titleEn: `Autonomous Cycle Layer ${layerLevel} (${layerCode})`,
      from: `Node ${layerCode} Lapis ${layerLevel}`,
      to: 'Jaringan 1.000.000+ Node Abadi',
      amountAbh: 10,
      signedLabel: '10 ABH Kalibrasi',
      citizenShareAbh: 9.9,
      genesisFeeAbh: 0.1,
      feeAbh: 0,
      verifiedByLayer: `${layerCode} · Lapis ${layerLevel}`,
    });
    showToast(
      lang === 'id'
        ? `Siklus ${layerCode} (Lapis ${layerLevel}) selesai & tercatat di ABHYUDAYA SCAN.`
        : `${layerCode} (Layer ${layerLevel}) cycle completed & logged on ABHYUDAYA SCAN.`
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
    if (lower.includes('beras') || lower.includes('harga') || lower.includes('abh')) {
      reply =
        lang === 'id'
          ? `[AI Lapis 1 -> ${targetLang}] Nilai 1 ABH = 1 Kg Beras + 1 L Air Bersih + 1 kWh Listrik. Di tab Market, Beras Premium tersedia 2 ABH langsung dari petani tanpa perantara.`
          : `[Layer 1 AI -> ${targetLang}] 1 ABH = 1 Kg Rice + 1 L Clean Water + 1 kWh Electricity. Direct-harvest Premium Rice is available for 2 ABH in Market.`;
    } else if (lower.includes('ubi') || lower.includes('wallet') || lower.includes('saldo')) {
      reply =
        lang === 'id'
          ? `[AI Lapis 1 -> ${targetLang}] Saldo Pioneer Anda siap dipakai. Klik "Terima UBI +1 ABH Harian" di tab Wallet untuk menambah saldo dan melihat catatan otomatisnya di SCAN.`
          : `[Layer 1 AI -> ${targetLang}] Your Pioneer wallet is ready. Click "Claim +1 ABH Daily UBI" in Wallet to receive daily UBI and log it on SCAN.`;
    } else {
      reply =
        lang === 'id'
          ? `[ABHYUDAYA ASSISTANT · ${targetLang}] Permintaan "${trimmed}" telah diproses oleh Lapis 1 AI. Semua layanan pangan, kesehatan, dan pendidikan gratis tersedia 24 jam.`
          : `[ABHYUDAYA ASSISTANT · ${targetLang}] "${trimmed}" has been processed by Layer 1 AI. Free food corridors, AI Doctor, and global schooling are online 24/7.`;
    }

    const botMsg: AssistantMessage = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      text: reply,
      timestamp: timeStr,
    };
    setAssistantMessages((prev) => [...prev, userMsg, botMsg]);
  };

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
        digitalSoulId: 'DS-PUBLIC-PIONEER-001',
        citizenName,
        isPioneerJoined,
        joinAsPioneer,
        balanceAbh,
        ubiClaimedCount,
        earnedCertificates,
        votedChoices,
        healthHistory,
        transactions,
        proposals,
        marketProducts: INITIAL_MARKET_PRODUCTS,
        eduCourses: INITIAL_EDU_COURSES,
        assistantMessages,
        lastToast,
        dismissToast,
        claimDailyUbi,
        sendAbh,
        buyMarketProduct,
        diagnoseSymptoms,
        dispatchPrescription,
        completeEduCourse,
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
