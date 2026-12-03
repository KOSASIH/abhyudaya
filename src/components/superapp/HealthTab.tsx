import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BedDouble,
  CheckCircle2,
  HeartPulse,
  History,
  Leaf,
  Loader2,
  ShieldCheck,
  Square,
  Stethoscope,
  Utensils,
  Volume2,
  Wallet,
} from 'lucide-react';
import { useAbhyudaya } from '../../context/AbhyudayaContext';
import { HEALTH_IMAGE } from '../../data/initialData';
import { generateVoiceAudio } from '../../services/aoiClient';

export const HealthTab: React.FC = () => {
  const {
    lang,
    citizenName,
    healthHistory,
    diagnoseSymptoms,
    saveHealthToScan,
    openSuperAppTab,
  } = useAbhyudaya();
  const [symptomInput, setSymptomInput] = useState('Pemeriksaan Rutin & Jaga Stamina');
  const [selectedDiagId, setSelectedDiagId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [imgErr, setImgErr] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [voicePlaying, setVoicePlaying] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const stopVoice = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setVoicePlaying(false);
  };

  const handleDiagnose = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    stopVoice();
    setLoading(true);
    setErrorMsg(null);
    try {
      const created = await diagnoseSymptoms(symptomInput);
      setSelectedDiagId(created.id);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menjalankan Diagnosa Dokter AI.');
    } finally {
      setLoading(false);
    }
  };

  const latest =
    (selectedDiagId ? healthHistory.find((h) => h.id === selectedDiagId) : undefined) ??
    healthHistory[0];

  const handleSpeakDiagnosis = async () => {
    if (!latest) return;
    setVoiceError(null);
    if (voicePlaying) {
      stopVoice();
      return;
    }
    if (voiceLoading) return;
    setVoiceLoading(true);

    const speechText =
      lang === 'id'
        ? `Halo ${citizenName}. Hasil pemeriksaan Dokter AI untuk keluhan ${latest.symptomInput}: ${latest.diagnosisId}. Saran makan: ${latest.foodAdviceId}. Saran istirahat: ${latest.restAdviceId}.`
        : `Hello ${citizenName}. AI Doctor summary for ${latest.symptomInput}: ${latest.diagnosisEn}. Nutrition advice: ${latest.foodAdviceEn}. Rest advice: ${latest.restAdviceEn}.`;

    try {
      const { audioBase64, mimeType } = await generateVoiceAudio({
        text: speechText,
        lang: lang === 'id' ? 'Bahasa Indonesia' : 'English',
        voiceName: 'Kore',
      });
      const audio = new Audio(`data:${mimeType};base64,${audioBase64}`);
      audioRef.current = audio;
      setVoicePlaying(true);
      audio.onended = () => {
        if (audioRef.current === audio) audioRef.current = null;
        setVoicePlaying(false);
      };
      audio.onerror = () => {
        setVoicePlaying(false);
        setVoiceError(
          lang === 'id' ? 'Gagal memutar audio suara dokter.' : 'Unable to play voice audio.'
        );
      };
      await audio.play();
    } catch (err) {
      setVoicePlaying(false);
      setVoiceError(err instanceof Error ? err.message : 'Gagal membuat audio suara dokter.');
    } finally {
      setVoiceLoading(false);
    }
  };

  const urgencyBadge =
    latest?.urgencyLevel === 'klinik'
      ? {
          label: lang === 'id' ? 'Segera Konsultasi Klinik / Dokter' : 'Consult Doctor / Clinic Soon',
          cls: 'bg-red-100 dark:bg-rose-500/20 text-red-900 dark:text-rose-300 border-red-300 dark:border-rose-400/50',
        }
      : latest?.urgencyLevel === 'pantau'
      ? {
          label: lang === 'id' ? 'Perlu Pantau & Istirahat Cukup' : 'Monitor Closely & Rest',
          cls: 'bg-amber-100 dark:bg-[#FFD700]/20 text-amber-950 dark:text-[#FFD700] border-amber-300 dark:border-[#FFD700]/50',
        }
      : {
          label: lang === 'id' ? 'Ringan · Perawatan Mandiri' : 'Mild · Self-Care',
          cls: 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-950 dark:text-emerald-300 border-emerald-300 dark:border-emerald-400/50',
        };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Symptom Input & Diagnosa Dokter AI */}
        <section className="lg:col-span-6 holo-card-cyan p-5 sm:p-6 space-y-5">
          <div className="border-b border-slate-100 dark:border-white/10 pb-4">
            <p className="text-xs font-bold uppercase tracking-wider text-sky-800 dark:text-[#00E5FF]">
              AHI Lapis 7 · {lang === 'id' ? 'Dokter AI Cerdas Gratis untuk KSATRIA' : 'Real-Time AI Doctor for KSATRIA'}
            </p>
            <h2 className="font-display text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
              {lang === 'id' ? 'ABHYUDAYA HEALTH — Diagnosa AI' : 'ABHYUDAYA HEALTH — AI Diagnosis'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-[#94A3B8] mt-1">
              {lang === 'id'
                ? 'Ceritakan gejala apa pun untuk menerima Diagnosis AI, Saran Makan, Saran Istirahat, suara panduan dokter, serta riwayat medis tersimpan.'
                : 'Describe any symptom for a real-time AI Diagnosis, Nutrition Advice, Rest Guidance, Voice Doctor, and saved health history.'}
            </p>
          </div>

          <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-[#00E5FF]/30 aspect-[16/9] bg-sky-50 dark:bg-[#050A12]">
            {!imgErr ? (
              <img
                src={HEALTH_IMAGE}
                alt={lang === 'id' ? 'Klinik sehat sentosa ABHYUDAYA' : 'ABHYUDAYA wellness clinic'}
                referrerPolicy="no-referrer"
                onError={() => setImgErr(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <HeartPulse className="w-12 h-12 text-sky-700 dark:text-[#00E5FF]" />
              </div>
            )}
          </div>

          <form onSubmit={handleDiagnose} className="space-y-3">
            <label className="block text-xs font-bold text-slate-700 dark:text-[#FFF3B0]">
              {lang === 'id' ? 'Input Gejala / Keluhan Bebas' : 'Describe Your Symptoms'}
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                'Pemeriksaan Rutin & Jaga Stamina',
                'Pusing, pegal bahu & lelah setelah bekerja di sawah',
                'Tenggorokan gatal, batuk ringan & kurang tidur',
              ].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setSymptomInput(preset)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer text-left transition-colors ${
                    symptomInput === preset
                      ? 'bg-sky-50 dark:bg-[#00E5FF]/15 border-sky-600 dark:border-[#00E5FF] text-sky-900 dark:text-[#00E5FF]'
                      : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>

            <textarea
              rows={2}
              value={symptomInput}
              onChange={(e) => setSymptomInput(e.target.value)}
              placeholder={lang === 'id' ? 'Contoh: Kepala terasa berat sejak pagi, kurang minum...' : 'e.g., Mild headache since morning...'}
              className="holo-input w-full px-3.5 py-2.5 text-sm rounded-xl"
            />

            {errorMsg && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 dark:bg-rose-500/15 border border-red-200 dark:border-rose-400/40 text-red-900 dark:text-rose-200 text-xs font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-gold-holo w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 text-sm rounded-xl cursor-pointer min-h-[48px] disabled:opacity-45"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Stethoscope className="w-4 h-4" />}
              <span>
                {loading
                  ? lang === 'id'
                    ? 'Menganalisa dengan Dokter AI Lapis 7...'
                    : 'Analyzing with Layer 7 AI Doctor...'
                  : lang === 'id'
                  ? 'Diagnosa AI Sekarang'
                  : 'Run AI Diagnosis'}
              </span>
            </button>
          </form>
        </section>

        {/* Right: Output Diagnosis */}
        <section className="lg:col-span-6 holo-card p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-white/10 pb-4">
            <div>
              <h3 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                {lang === 'id' ? 'Hasil Diagnosa & Panduan Lengkap' : 'Diagnosis & Complete Care Guidance'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                {lang === 'id'
                  ? '100% Gratis untuk KSATRIA · Fee 0 ABH · Tersimpan Otomatis'
                  : '100% Free for KSATRIA · Fee 0 ABH · Auto-Saved'}
              </p>
            </div>

            {latest && (
              <button
                type="button"
                disabled={voiceLoading}
                onClick={handleSpeakDiagnosis}
                className="btn-cyan-holo inline-flex items-center gap-1.5 px-3 py-2 text-xs rounded-xl cursor-pointer shrink-0 min-h-[40px]"
              >
                {voiceLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : voicePlaying ? (
                  <Square className="w-3.5 h-3.5" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
                <span>
                  {voiceLoading
                    ? lang === 'id'
                      ? 'Menyiapkan Suara...'
                      : 'Preparing Voice...'
                    : voicePlaying
                    ? lang === 'id'
                      ? 'Hentikan Audio'
                      : 'Stop Voice'
                    : lang === 'id'
                    ? 'Dengar Dokter AI'
                    : 'Listen AI Doctor'}
                </span>
              </button>
            )}
          </div>

          {voiceError && (
            <div className="flex items-start gap-2 p-2.5 rounded-xl bg-red-50 dark:bg-rose-500/15 border border-red-200 dark:border-rose-400/40 text-red-900 dark:text-rose-200 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{voiceError}</span>
            </div>
          )}

          {!latest ? (
            <div className="bg-[#FDFCF9] dark:bg-white/[0.04] border border-slate-200 dark:border-white/15 rounded-xl p-6 text-center space-y-2.5">
              <HeartPulse className="w-10 h-10 text-amber-700 dark:text-[#00E5FF] mx-auto" />
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {lang === 'id' ? 'Siap Memeriksa Kesehatan Anda' : 'Ready for Your AI Checkup'}
              </p>
              <p className="text-xs text-slate-600 dark:text-[#94A3B8] max-w-sm mx-auto">
                {lang === 'id'
                  ? 'Tulis keluhan Anda di sebelah kiri lalu klik Diagnosa AI Sekarang untuk analisis personal real-time.'
                  : 'Enter your symptoms on the left and press Run AI Diagnosis for personalized care.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-300 dark:border-emerald-400/40 rounded-xl p-4 sm:p-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className={`px-2.5 py-0.5 rounded-lg border font-bold ${urgencyBadge.cls}`}>
                    {urgencyBadge.label}
                  </span>
                  <span className="font-mono-tabular font-bold text-emerald-800 dark:text-emerald-300">
                    {latest.accuracyPct} · {latest.timestamp}
                  </span>
                </div>
                <p className="font-display text-lg font-bold text-emerald-950 dark:text-white leading-snug">
                  {lang === 'id' ? latest.diagnosisId : latest.diagnosisEn}
                </p>
                <p className="text-xs text-emerald-900 dark:text-emerald-300">
                  {lang === 'id' ? 'Keluhan:' : 'Checked:'} {latest.symptomInput}
                </p>
              </div>

              <div className="bg-[#FDFCF9] dark:bg-white/[0.04] border border-amber-200 dark:border-[#FFD700]/30 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-900 dark:text-[#FFD700]">
                    <Utensils className="w-4 h-4" />
                    <span>{lang === 'id' ? 'Saran Makan & Hidrasi' : 'Nutrition & Hydration Advice'}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openSuperAppTab('wallet')}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-800 dark:text-[#00E5FF] hover:underline cursor-pointer"
                  >
                    <Wallet className="w-3.5 h-3.5" />
                    <span>{lang === 'id' ? 'Tukar Beras/Air di Wallet →' : 'Redeem Water/Rice →'}</span>
                  </button>
                </div>
                <p className="text-sm text-slate-900 dark:text-slate-200 leading-relaxed">
                  {lang === 'id' ? latest.foodAdviceId : latest.foodAdviceEn}
                </p>
              </div>

              <div className="bg-[#FDFCF9] dark:bg-white/[0.04] border border-sky-200 dark:border-[#00E5FF]/30 rounded-xl p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-sky-900 dark:text-[#00E5FF]">
                  <BedDouble className="w-4 h-4" />
                  <span>{lang === 'id' ? 'Saran Istirahat' : 'Rest & Recovery Advice'}</span>
                </div>
                <p className="text-sm text-slate-900 dark:text-slate-200 leading-relaxed">
                  {lang === 'id' ? latest.restAdviceId : latest.restAdviceEn}
                </p>
              </div>

              {latest.herbalCare && (
                <div className="bg-[#FDFCF9] dark:bg-white/[0.04] border border-emerald-200 dark:border-emerald-400/30 rounded-xl p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-900 dark:text-emerald-300">
                    <Leaf className="w-4 h-4" />
                    <span>{lang === 'id' ? 'Perawatan Alami Rumahan' : 'Natural Home Care'}</span>
                  </div>
                  <p className="text-sm text-slate-900 dark:text-slate-200 leading-relaxed">
                    {latest.herbalCare}
                  </p>
                </div>
              )}

              {!latest.savedToScan ? (
                <button
                  type="button"
                  onClick={() => saveHealthToScan(latest.id)}
                  className="btn-gold-holo w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 text-sm rounded-xl cursor-pointer min-h-[48px]"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{lang === 'id' ? 'Simpan ke SCAN - Fee 0' : 'Save to SCAN - Fee 0'}</span>
                </button>
              ) : (
                <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-sky-50 dark:bg-[#00E5FF]/10 border border-sky-200 dark:border-[#00E5FF]/40 text-sky-950 dark:text-[#00E5FF] text-xs sm:text-sm font-semibold">
                  <CheckCircle2 className="w-5 h-5 text-sky-700 dark:text-[#00E5FF] shrink-0" />
                  <span>
                    {lang === 'id'
                      ? 'Tersimpan permanen di ABHYUDAYA SCAN · Fee 0 ABH · Terverifikasi KSATRIA.'
                      : 'Permanently saved on ABHYUDAYA SCAN · Fee 0 ABH · Verified KSATRIA.'}
                  </span>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Persistent Health Checkup History */}
      {healthHistory.length > 0 && (
        <section className="holo-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-white/10 pb-3">
            <History className="w-5 h-5 text-sky-700 dark:text-[#00E5FF]" />
            <div>
              <h3 className="font-display text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                {lang === 'id'
                  ? `Riwayat Pemeriksaan Kesehatan (${healthHistory.length})`
                  : `Saved Health Checkup History (${healthHistory.length})`}
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                {lang === 'id'
                  ? 'Tersimpan aman di perangkat untuk akun KSATRIA Anda. Klik untuk melihat detail.'
                  : 'Persisted locally for your KSATRIA account. Click any checkup to review details.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {healthHistory.slice(0, 6).map((item) => {
              const active = latest?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    stopVoice();
                    setSelectedDiagId(item.id);
                  }}
                  className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer space-y-1.5 ${
                    active
                      ? 'bg-sky-50 dark:bg-[#00E5FF]/15 border-sky-500 dark:border-[#00E5FF]'
                      : 'bg-slate-50/70 dark:bg-white/[0.04] border-slate-200 dark:border-white/10 hover:border-amber-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular text-slate-500 dark:text-[#94A3B8]">
                    <span>{item.timestamp}</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">
                      {item.savedToScan ? '✓ SCAN' : item.accuracyPct}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                    {item.symptomInput}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-[#94A3B8] line-clamp-2">
                    {lang === 'id' ? item.diagnosisId : item.diagnosisEn}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
