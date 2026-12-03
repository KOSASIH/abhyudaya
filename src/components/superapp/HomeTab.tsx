import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRightLeft,
  BrainCircuit,
  CheckCircle2,
  Flame,
  Globe2,
  Languages,
  Loader2,
  Mic,
  MicOff,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  Trophy,
  Truck,
  Volume2,
  Wallet,
} from 'lucide-react';
import { useAbhyudaya } from '../../context/AbhyudayaContext';
import { INTELLIGENCE_LAYERS } from '../../data/initialData';
import {
  generateVoiceAudio,
  LayerSimulationResult,
  OiDispatchResult,
  TtsVoiceName,
} from '../../services/aoiClient';
import { KsatriaAvatar } from '../KsatriaAvatar';

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const HomeTab: React.FC = () => {
  const {
    lang,
    citizenName,
    ksatriaCode,
    isFounder,
    profile,
    balanceAbh,
    streakDays,
    prosperousHumans,
    dailyTransactionsAbh,
    earthStatus,
    aoiDailyMessageId,
    aoiDailyMessageEn,
    assistantMessages,
    assistantLoading,
    sendAssistantPrompt,
    triggerAoiRebalance,
    dispatchResourceCorridor,
    openSuperAppTab,
    setMainView,
    setShowCompleteProfileModal,
  } = useAbhyudaya();

  const [promptInput, setPromptInput] = useState('');
  const [targetTranslateLang, setTargetTranslateLang] = useState('Bahasa Indonesia');
  const [isListening, setIsListening] = useState(false);

  // Real Gemini TTS audio playback state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [selectedVoice, setSelectedVoice] = useState<TtsVoiceName>('Kore');
  const [loadingVoiceKey, setLoadingVoiceKey] = useState<string | null>(null);
  const [playingVoiceKey, setPlayingVoiceKey] = useState<string | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const [activeLayerIdx, setActiveLayerIdx] = useState(7);
  const [scenarioInput, setScenarioInput] = useState('');
  const [simLoading, setSimLoading] = useState(false);
  const [simError, setSimError] = useState<string | null>(null);
  const [simResult, setSimResult] = useState<LayerSimulationResult | null>(null);

  // Layer 4 OI Resource Balancing Radar state
  const [surplusRegion, setSurplusRegion] = useState('Subak Tabanan, Bali');
  const [deficitRegion, setDeficitRegion] = useState('Desa Kekeringan Timor Tengah, NTT');
  const [resourceType, setResourceType] = useState<'Beras' | 'Air' | 'Listrik'>('Beras');
  const [dispatchAmount, setDispatchAmount] = useState('1200');
  const [oiLoading, setOiLoading] = useState(false);
  const [oiError, setOiError] = useState<string | null>(null);
  const [oiResult, setOiResult] = useState<OiDispatchResult | null>(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const selectedLayer = INTELLIGENCE_LAYERS[activeLayerIdx];

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = promptInput.trim();
    if (!q || assistantLoading) return;
    setPromptInput('');
    await sendAssistantPrompt(q, targetTranslateLang);
  };

  const handleVoiceInput = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) return;

    const rec = new SpeechRec();
    rec.lang = lang === 'id' ? 'id-ID' : 'en-US';
    rec.interimResults = false;
    setIsListening(true);
    rec.onresult = (evt) => {
      const spoken = evt.results?.[0]?.[0]?.transcript || '';
      if (spoken) {
        setPromptInput((prev) => (prev ? `${prev} ${spoken}` : spoken));
      }
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    rec.start();
  };

  const stopActiveAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setPlayingVoiceKey(null);
  };

  const handleSpeakText = async (key: string, text: string) => {
    setVoiceError(null);
    if (playingVoiceKey === key) {
      stopActiveAudio();
      return;
    }
    stopActiveAudio();
    if (loadingVoiceKey) return;

    setLoadingVoiceKey(key);
    try {
      const { audioBase64, mimeType } = await generateVoiceAudio({
        text,
        lang: targetTranslateLang,
        voiceName: selectedVoice,
      });
      const audio = new Audio(`data:${mimeType};base64,${audioBase64}`);
      audioRef.current = audio;
      setPlayingVoiceKey(key);
      audio.onended = () => {
        if (audioRef.current === audio) {
          audioRef.current = null;
        }
        setPlayingVoiceKey(null);
      };
      audio.onerror = () => {
        setPlayingVoiceKey(null);
        setVoiceError(
          lang === 'id'
            ? 'Gagal memutar file audio dari browser.'
            : 'Unable to play generated audio in browser.'
        );
      };
      await audio.play();
    } catch (err) {
      setPlayingVoiceKey(null);
      setVoiceError(
        err instanceof Error ? err.message : 'Gagal membuat suara alami Gemini TTS.'
      );
    } finally {
      setLoadingVoiceKey(null);
    }
  };

  const handleRunLayerSimulation = async () => {
    if (simLoading) return;
    setSimLoading(true);
    setSimError(null);
    try {
      const res = await triggerAoiRebalance(
        selectedLayer.level,
        selectedLayer.code,
        scenarioInput
      );
      setSimResult(res);
    } catch (err) {
      setSimError(err instanceof Error ? err.message : 'Gagal menjalankan simulasi AI.');
    } finally {
      setSimLoading(false);
    }
  };

  const handleDispatchOi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (oiLoading) return;
    const numericAmount = Number(dispatchAmount);
    if (!surplusRegion.trim() || !deficitRegion.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      setOiError(
        lang === 'id'
          ? 'Isi wilayah asal, wilayah tujuan, dan jumlah pasokan yang valid.'
          : 'Provide valid origin region, destination region, and amount.'
      );
      return;
    }
    setOiLoading(true);
    setOiError(null);
    try {
      const res = await dispatchResourceCorridor({
        surplusRegion: surplusRegion.trim(),
        deficitRegion: deficitRegion.trim(),
        resourceType,
        amount: numericAmount,
      });
      setOiResult(res);
    } catch (err) {
      setOiError(err instanceof Error ? err.message : 'Gagal mengirim jalur Lapis 4 OI.');
    } finally {
      setOiLoading(false);
    }
  };

  const hasSpeechRec =
    typeof window !== 'undefined' &&
    Boolean(
      (window as unknown as Record<string, unknown>).SpeechRecognition ||
        (window as unknown as Record<string, unknown>).webkitSpeechRecognition
    );

  return (
    <div className="space-y-6">
      {/* Greeting Banner: Selamat Datang, KSATRIA #001 + Balance + Streak + Rank */}
      <div className="bg-gradient-to-r from-amber-50 via-white to-sky-50 border border-amber-300/90 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <KsatriaAvatar
              src={profile.avatarDataUrl}
              name={profile.fullName || citizenName}
              sizeClass="w-12 h-12 sm:w-14 sm:h-14"
              textClass="text-lg sm:text-xl"
              roundedClass="rounded-2xl"
              borderClass="border-2 border-amber-400"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-bold text-amber-800 tracking-wide">
                  {lang === 'id'
                    ? 'Bukan Pioneer. Kami KSATRIA - Pembangun Peradaban Baru.'
                    : 'Not Pioneers. We Are KSATRIA - Builders of a New Civilization.'}
                </p>
                {isFounder && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-300 via-[#FFD700] to-amber-300 border border-amber-500 text-[11px] font-extrabold text-slate-950 shadow-[0_0_14px_rgba(255,215,0,0.65)]">
                    👑 FOUNDER
                  </span>
                )}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                {lang === 'id' ? `Selamat Datang, ${citizenName}` : `Welcome, ${citizenName}`}
              </h1>
              {isFounder && (
                <p className="text-xs font-bold text-amber-900 mt-1">
                  {ksatriaCode} · {profile.ksatriaRole || 'FOUNDER - Pendiri ABHYUDAYA'}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => openSuperAppTab('wallet')}
              className="px-4 py-2.5 text-sm font-bold text-slate-950 bg-[#FFD700] hover:bg-amber-300 rounded-xl cursor-pointer"
            >
              {lang === 'id' ? 'Klaim UBI & Wallet' : 'Claim UBI & Wallet'}
            </button>
            <button
              type="button"
              onClick={() => {
                if (!profile.isVerified) {
                  setShowCompleteProfileModal(true);
                } else {
                  setMainView('profile');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              className={`px-4 py-2.5 text-sm font-bold rounded-xl cursor-pointer ${
                profile.isVerified
                  ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                  : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300'
              }`}
            >
              {profile.isVerified
                ? '✅ Profil Terverifikasi'
                : lang === 'id'
                ? 'Lengkapi Profil (+5 ABH)'
                : 'Verify Profile (+5 ABH)'}
            </button>
            <button
              type="button"
              onClick={() => {
                setMainView('leaderboard');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-4 py-2.5 text-sm font-bold text-white bg-sky-700 hover:bg-sky-800 rounded-xl cursor-pointer"
            >
              {lang === 'id' ? 'Lihat Peringkat' : 'View Leaderboard'}
            </button>
          </div>
        </div>

        {/* Summary Trio: Saldo + Streak + Peringkat */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">
                {lang === 'id' ? 'Saldo KSATRIA' : 'KSATRIA Balance'}
              </p>
              <p className="font-mono-tabular text-xl font-extrabold text-slate-900">{balanceAbh} ABH</p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-orange-100 text-orange-700 flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">
                {lang === 'id' ? 'Streak UBI Harian' : 'Daily UBI Streak'}
              </p>
              <p className="font-display text-lg font-extrabold text-slate-900">
                {streakDays} {lang === 'id' ? 'Hari Berturut-turut' : 'Days in a Row'} 🔥
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-sky-100 text-sky-800 flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">
                {lang === 'id' ? 'Peringkat Dunia' : 'Global Rank'}
              </p>
              <p className="font-display text-lg font-extrabold text-sky-900">#1 Top KSATRIA</p>
            </div>
          </div>
        </div>
      </div>

      {/* World Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-semibold text-slate-500">
            {lang === 'id' ? 'Total Manusia Sejahtera Hari Ini' : 'Prosperous Humans Today'}
          </p>
          <p className="font-mono-tabular text-2xl font-extrabold text-slate-900 mt-1.5">
            {prosperousHumans.toLocaleString('id-ID')}
          </p>
          <p className="text-xs text-sky-700 mt-1">
            {lang === 'id' ? 'Warga KSATRIA terhubung' : 'Connected KSATRIA citizens'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-semibold text-slate-500">
            {lang === 'id' ? 'Total Transaksi Hari Ini' : 'Total Transactions Today'}
          </p>
          <p className="font-mono-tabular text-2xl font-extrabold text-slate-900 mt-1.5">
            {dailyTransactionsAbh.toLocaleString('id-ID')} ABH
          </p>
          <p className="text-xs text-amber-800 mt-1">Fee 0 ABH · 0% Korupsi</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-semibold text-slate-500">
            {lang === 'id' ? 'Nilai Stabil 1 ABH' : 'Stable 1 ABH Parity'}
          </p>
          <p className="font-mono-tabular text-2xl font-extrabold text-slate-900 mt-1.5">1.00 ABH</p>
          <p className="text-xs text-slate-700 mt-1">
            = 1 Kg {lang === 'id' ? 'Beras' : 'Rice'} + 1 L {lang === 'id' ? 'Air' : 'Water'} + 1 kWh
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-semibold text-slate-500">
            {lang === 'id' ? 'Status Bumi' : 'Earth Status'}
          </p>
          <div className="flex items-center gap-2 mt-1.5">
            <ShieldCheck className="w-6 h-6 text-emerald-700 shrink-0" />
            <span className="font-display text-2xl font-extrabold text-emerald-800">
              {earthStatus === 'healthy' ? 'SEHAT' : 'SIAGA'}
            </span>
          </div>
          <p className="text-xs text-slate-600 mt-1">1.000.000+ Node Abadi Aktif</p>
        </div>
      </div>

      {/* Pesan AOI + Gemini Voice Briefing */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-sky-800">
            <Globe2 className="w-4 h-4" />
            <span>{lang === 'id' ? 'Pesan AOI Hari Ini' : 'Daily AOI Message'}</span>
          </div>
          <p className="text-base sm:text-lg font-bold text-slate-900">
            “{lang === 'id' ? aoiDailyMessageId : aoiDailyMessageEn}”
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={loadingVoiceKey !== null && loadingVoiceKey !== 'daily-aoi'}
            onClick={() =>
              handleSpeakText(
                'daily-aoi',
                lang === 'id'
                  ? `Salam sejahtera ${citizenName}. ${aoiDailyMessageId} Saldo Anda saat ini ${balanceAbh} ABH.`
                  : `Peace and prosperity ${citizenName}. ${aoiDailyMessageEn} Your balance is ${balanceAbh} ABH.`
              )
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-slate-950 bg-[#FFD700] hover:bg-amber-300 rounded-xl whitespace-nowrap cursor-pointer min-h-[44px]"
          >
            {loadingVoiceKey === 'daily-aoi' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : playingVoiceKey === 'daily-aoi' ? (
              <Square className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
            <span>
              {playingVoiceKey === 'daily-aoi'
                ? lang === 'id'
                  ? 'Hentikan Audio'
                  : 'Stop Audio'
                : lang === 'id'
                ? 'Dengar Briefing AOI'
                : 'Listen AOI Briefing'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => openSuperAppTab('scan')}
            className="px-4 py-2.5 text-sm font-bold text-sky-900 bg-sky-50 border border-sky-200 hover:bg-sky-100 rounded-xl whitespace-nowrap cursor-pointer min-h-[44px]"
          >
            {lang === 'id' ? 'Buka ABHYUDAYA SCAN' : 'Open ABHYUDAYA SCAN'}
          </button>
        </div>
      </div>

      {/* Real-Time AI Assistant & 8-Layer Live Engine */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: ABHYUDAYA ASSISTANT (Real Gemini AI + Voice + 7,000 Languages) */}
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg font-bold text-slate-900">ABHYUDAYA ASSISTANT</h2>
                <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                  Lapis 1 AI · Live
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {lang === 'id'
                  ? 'Otak AI nyata sadar saldo & wilayah · 7.000 bahasa · Suara aktif'
                  : 'Context-aware real AI · 7,000 languages · Voice ready'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5">
                <Languages className="w-4 h-4 text-sky-700" />
                <select
                  value={targetTranslateLang}
                  onChange={(e) => setTargetTranslateLang(e.target.value)}
                  aria-label="Target language"
                  className="text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
                >
                  <option value="Bahasa Indonesia">Bahasa Indonesia</option>
                  <option value="English">English</option>
                  <option value="Basa Jawa">Basa Jawa</option>
                  <option value="Basa Sunda">Basa Sunda</option>
                  <option value="العربية">العربية (Arab)</option>
                  <option value="日本語">日本語 (Jepang)</option>
                  <option value="中文">中文 (Mandarin)</option>
                  <option value="Español">Español</option>
                  <option value="Français">Français</option>
                </select>
              </div>
              <select
                value={selectedVoice}
                onChange={(e) => setSelectedVoice(e.target.value as TtsVoiceName)}
                aria-label="Gemini Voice"
                className="text-xs font-semibold text-slate-800 bg-amber-50 border border-amber-200 rounded-lg px-2 py-1.5"
              >
                <option value="Kore">Suara: Kore</option>
                <option value="Puck">Suara: Puck</option>
                <option value="Zephyr">Suara: Zephyr</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              lang === 'id'
                ? 'Hitung strategi makmur dengan saldo ABH saya'
                : 'Plan my prosperity strategy with current ABH',
              lang === 'id'
                ? 'Cara petani Luragung untung tanpa tengkulak'
                : 'How Luragung farmers earn more without brokers',
              lang === 'id'
                ? 'Jelaskan Web4 ABHYUDAYA dalam 2 kalimat sederhana'
                : 'Explain Web4 ABHYUDAYA in 2 simple sentences',
            ].map((q) => (
              <button
                key={q}
                type="button"
                disabled={assistantLoading}
                onClick={() => sendAssistantPrompt(q, targetTranslateLang)}
                className="px-3 py-1.5 text-xs font-semibold text-sky-900 bg-sky-50 hover:bg-sky-100 border border-sky-200/80 rounded-lg cursor-pointer text-left"
              >
                {q}
              </button>
            ))}
          </div>

          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {assistantMessages.map((msg) => (
              <div
                key={msg.id}
                className={`p-3.5 rounded-xl text-xs sm:text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-sky-700 text-white ml-8'
                    : msg.isError
                    ? 'bg-red-50 border border-red-200 text-red-900 mr-4'
                    : 'bg-[#FDFCF9] border border-slate-200 text-slate-800 mr-4'
                }`}
              >
                <p className="whitespace-pre-line">{msg.text}</p>
                {msg.role === 'assistant' && !msg.isError && (
                  <div className="flex items-center justify-end mt-2">
                    <button
                      type="button"
                      disabled={loadingVoiceKey !== null && loadingVoiceKey !== msg.id}
                      onClick={() => handleSpeakText(msg.id, msg.text)}
                      title={lang === 'id' ? 'Dengar suara Gemini TTS' : 'Listen via Gemini TTS'}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-50 border border-sky-200 text-[11px] font-bold text-sky-900 hover:bg-sky-100 cursor-pointer"
                    >
                      {loadingVoiceKey === msg.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : playingVoiceKey === msg.id ? (
                        <Square className="w-3.5 h-3.5" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {loadingVoiceKey === msg.id
                          ? lang === 'id'
                            ? 'Menyiapkan Suara...'
                            : 'Synthesizing...'
                          : playingVoiceKey === msg.id
                          ? lang === 'id'
                            ? 'Berhenti'
                            : 'Stop'
                          : lang === 'id'
                          ? 'Dengar Suara AI'
                          : 'Listen AI Voice'}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            ))}
            {assistantLoading && (
              <div className="p-3.5 rounded-xl bg-[#FDFCF9] border border-slate-200 text-slate-600 mr-4 flex items-center gap-2 text-xs sm:text-sm">
                <Loader2 className="w-4 h-4 animate-spin text-sky-700" />
                <span>
                  {lang === 'id'
                    ? 'ABHYUDAYA ASSISTANT sedang berpikir dengan Lapis 1 AI...'
                    : 'ABHYUDAYA ASSISTANT is thinking with Layer 1 AI...'}
                </span>
              </div>
            )}
          </div>

          {voiceError && (
            <div className="flex items-start gap-2 p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{voiceError}</span>
            </div>
          )}

          <form onSubmit={handleAsk} className="flex items-center gap-2">
            <input
              type="text"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder={lang === 'id' ? 'Tanya apa saja ke Otak AI...' : 'Ask anything to AI Brain...'}
              className="flex-1 min-w-0 px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
            {hasSpeechRec && (
              <button
                type="button"
                onClick={handleVoiceInput}
                aria-label="Input suara"
                className={`p-2.5 rounded-xl border cursor-pointer shrink-0 ${
                  isListening
                    ? 'bg-red-50 border-red-400 text-red-700'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            )}
            <button
              type="submit"
              disabled={assistantLoading}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-white bg-sky-700 hover:bg-sky-800 disabled:bg-slate-400 rounded-xl cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>{lang === 'id' ? 'Kirim' : 'Ask'}</span>
            </button>
          </form>
        </section>

        {/* Right: 8-Layer Live Intelligent Simulation Console */}
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="border-b border-slate-100 pb-4 flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                {lang === 'id' ? '8 Lapis Kecerdasan Aktif (AI Engine)' : '8 Intelligence Layers (Live AI)'}
              </h2>
              <p className="text-xs text-slate-500">
                {lang === 'id'
                  ? 'Pilih lapisan L1–L8 lalu jalankan analisis nyata yang tercatat di SCAN'
                  : 'Select L1–L8 and run live AI reasoning recorded on SCAN'}
              </p>
            </div>
            <BrainCircuit className="w-6 h-6 text-amber-700 shrink-0" />
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {INTELLIGENCE_LAYERS.map((layer, idx) => {
              const active = idx === activeLayerIdx;
              return (
                <button
                  key={layer.level}
                  type="button"
                  onClick={() => {
                    setActiveLayerIdx(idx);
                    setSimResult(null);
                    setSimError(null);
                  }}
                  className={`py-2 px-1 rounded-lg border text-center transition-colors cursor-pointer ${
                    active
                      ? 'bg-amber-50 border-amber-500 text-amber-950 font-bold'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-sky-400'
                  }`}
                >
                  <div className="font-mono-tabular text-[11px]">L{layer.level}</div>
                  <div className="text-[11px] font-bold truncate">
                    {layer.code.replace('Autonomous ', 'A-')}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="bg-[#FDFCF9] border border-slate-200 rounded-xl p-4 space-y-1.5">
            <p className="font-mono-tabular text-xs font-bold text-amber-800">
              Lapis {selectedLayer.level} · {selectedLayer.code}
            </p>
            <h3 className="font-display text-base font-bold text-slate-900">
              {lang === 'id' ? selectedLayer.nameId : selectedLayer.nameEn}
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {lang === 'id' ? selectedLayer.smpLineId : selectedLayer.smpLineEn}
            </p>
          </div>

          <div className="space-y-2">
            <input
              type="text"
              value={scenarioInput}
              onChange={(e) => setScenarioInput(e.target.value)}
              placeholder={
                lang === 'id'
                  ? 'Skenario khusus (opsional), misal: Antisipasi kemarau 3 bulan di Jawa Barat...'
                  : 'Custom scenario (optional), e.g., 3-month drought rice reserve routing...'
              }
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            <div className="flex flex-wrap gap-1.5">
              {[
                'Antisipasi kemarau 3 bulan & stok beras Kuningan',
                'Optimasi hasil panen & harga adil kopi Luragung',
              ].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setScenarioInput(preset)}
                  className="px-2.5 py-1 text-[11px] font-semibold bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-200 rounded-lg cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={simLoading}
            onClick={handleRunLayerSimulation}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-bold text-slate-950 bg-[#FFD700] hover:bg-amber-300 disabled:bg-slate-200 rounded-xl transition-colors cursor-pointer min-h-[48px]"
          >
            {simLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>
              {simLoading
                ? lang === 'id'
                  ? `Memproses Lapis ${selectedLayer.level} (${selectedLayer.code})...`
                  : `Running Layer ${selectedLayer.level} (${selectedLayer.code})...`
                : lang === 'id'
                ? `Jalankan Analisis AI ${selectedLayer.code} & Catat ke SCAN`
                : `Run ${selectedLayer.code} AI Analysis & Log to SCAN`}
            </span>
          </button>

          {simError && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{simError}</span>
            </div>
          )}

          {simResult && (
            <div className="bg-emerald-50/70 border border-emerald-300 rounded-xl p-4 space-y-2.5 text-xs sm:text-sm">
              <div className="flex items-center justify-between font-bold text-emerald-900">
                <span>
                  {lang === 'id' ? `Hasil Lapis ${selectedLayer.level} (${selectedLayer.code})` : `Layer ${selectedLayer.level} Output`}
                </span>
                <span className="font-mono-tabular">{simResult.confidencePct}</span>
              </div>
              <p className="text-slate-800 leading-relaxed">
                <strong>{lang === 'id' ? 'Analisis:' : 'Analysis:'}</strong> {simResult.situationAnalysis}
              </p>
              <p className="text-slate-800 leading-relaxed">
                <strong>{lang === 'id' ? 'Aksi Otonom:' : 'Autonomous Action:'}</strong> {simResult.concreteAction}
              </p>
              <p className="font-mono-tabular font-bold text-emerald-900">
                {lang === 'id' ? 'Dampak:' : 'Impact:'} {simResult.impactMetric}
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Lapis 4 OI — Radar Penyeimbang Surplus ke Wilayah Kekurangan (< 1 Jam) */}
      <section className="bg-white border border-sky-300/90 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <p className="text-xs font-bold text-sky-800">
              LAPIS 4 OI · RADAR PENYEIMBANG KELIMPAHAN BUMI
            </p>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900 mt-0.5">
              {lang === 'id'
                ? 'Distribusi Surplus Pangan, Air & Energi Nusantara (< 1 Jam)'
                : 'Nusantara Surplus Food, Water & Energy Dispatch (< 1 Hr)'}
            </h2>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-900 self-start">
            <Truck className="w-4 h-4" />
            <span>Fee 0 ABH · Tanpa Tengkulak</span>
          </div>
        </div>

        {/* Preset Surplus -> Deficit Corridors */}
        <div className="flex flex-wrap gap-2">
          {[
            {
              label: 'Subak Tabanan (+1.200 Kg Beras) → Desa Kekeringan NTT',
              surplus: 'Subak Tabanan, Bali',
              deficit: 'Desa Kekeringan Timor Tengah, NTT',
              type: 'Beras' as const,
              amt: '1200',
            },
            {
              label: 'Mata Air Kuningan (+800 L Air) → Pesisir Utara Jawa',
              surplus: 'Mata Air Gunung Ciremai, Kuningan',
              deficit: 'Desa Pesisir Utara Indramayu',
              type: 'Air' as const,
              amt: '800',
            },
            {
              label: 'Surya Luragung (+2.500 kWh Listrik) → Sekolah Terpencil',
              surplus: 'Panel Surya Komunitas Luragung',
              deficit: 'Sekolah & Posyandu Daerah Terpencil',
              type: 'Listrik' as const,
              amt: '2500',
            },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setSurplusRegion(preset.surplus);
                setDeficitRegion(preset.deficit);
                setResourceType(preset.type);
                setDispatchAmount(preset.amt);
                setOiResult(null);
                setOiError(null);
              }}
              className="px-3 py-2 text-xs font-semibold bg-sky-50 hover:bg-sky-100 text-sky-950 border border-sky-200 rounded-xl cursor-pointer text-left"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleDispatchOi} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-3 space-y-1">
            <label className="text-xs font-bold text-slate-700">
              {lang === 'id' ? 'Wilayah Surplus (Pengirim)' : 'Surplus Origin'}
            </label>
            <input
              type="text"
              value={surplusRegion}
              onChange={(e) => setSurplusRegion(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>

          <div className="md:col-span-3 space-y-1">
            <label className="text-xs font-bold text-slate-700">
              {lang === 'id' ? 'Wilayah Kebutuhan (Tujuan)' : 'Deficit Destination'}
            </label>
            <input
              type="text"
              value={deficitRegion}
              onChange={(e) => setDeficitRegion(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>

          <div className="md:col-span-2 space-y-1">
            <label className="text-xs font-bold text-slate-700">
              {lang === 'id' ? 'Komoditas' : 'Resource'}
            </label>
            <select
              value={resourceType}
              onChange={(e) => setResourceType(e.target.value as 'Beras' | 'Air' | 'Listrik')}
              className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
            >
              <option value="Beras">Beras (Kg)</option>
              <option value="Air">Air Bersih (L)</option>
              <option value="Listrik">Listrik Surya (kWh)</option>
            </select>
          </div>

          <div className="md:col-span-2 space-y-1">
            <label className="text-xs font-bold text-slate-700">
              {lang === 'id' ? 'Jumlah' : 'Amount'}
            </label>
            <input
              type="number"
              min="1"
              max="1000000"
              value={dispatchAmount}
              onChange={(e) => setDispatchAmount(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-mono-tabular bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={oiLoading}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-extrabold text-slate-950 bg-[#FFD700] hover:bg-amber-300 disabled:bg-slate-200 rounded-xl cursor-pointer min-h-[46px]"
            >
              {oiLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ArrowRightLeft className="w-4 h-4" />
              )}
              <span>{oiLoading ? 'Merutekan...' : lang === 'id' ? 'Kirim OI' : 'Dispatch'}</span>
            </button>
          </div>
        </form>

        {oiError && (
          <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{oiError}</span>
          </div>
        )}

        {oiResult && (
          <div className="bg-emerald-50/75 border border-emerald-300 rounded-xl p-4 space-y-2.5 text-xs sm:text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 font-extrabold text-emerald-950">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>
                  {lang === 'id'
                    ? 'Rute Otonom Lapis 4 OI Aktif & Tercatat di SCAN'
                    : 'Layer 4 OI Autonomous Corridor Active & Logged'}
                </span>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-white border border-emerald-300 font-mono-tabular text-xs font-bold text-emerald-900">
                ETA: {oiResult.etaLabel}
              </span>
            </div>
            <p className="text-slate-800 leading-relaxed">
              <strong>{lang === 'id' ? 'Jalur Logistik:' : 'Route Plan:'}</strong> {oiResult.routePlan}
            </p>
            <p className="text-emerald-950 font-semibold leading-relaxed">
              <strong>{lang === 'id' ? 'Dampak Warga:' : 'Citizen Impact:'}</strong>{' '}
              {oiResult.caloriesOrUnitsDelivered}
            </p>
            <p className="text-xs text-slate-700">
              <strong>{lang === 'id' ? 'Jaminan Cadangan:' : 'Reserve Stability:'}</strong>{' '}
              {oiResult.stabilityNote}
            </p>
          </div>
        )}
      </section>
    </div>
  );
};
