import React, { useState } from 'react';
import {
  AlertCircle,
  BedDouble,
  CheckCircle2,
  HeartPulse,
  Leaf,
  Loader2,
  ShieldCheck,
  Stethoscope,
  Utensils,
} from 'lucide-react';
import { useAbhyudaya } from '../../context/AbhyudayaContext';
import { HEALTH_IMAGE } from '../../data/initialData';

export const HealthTab: React.FC = () => {
  const { lang, healthHistory, diagnoseSymptoms, saveHealthToScan } = useAbhyudaya();
  const [symptomInput, setSymptomInput] = useState('Pemeriksaan Rutin & Jaga Stamina');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [imgErr, setImgErr] = useState(false);

  const handleDiagnose = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      await diagnoseSymptoms(symptomInput);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menjalankan Diagnosa Dokter AI.');
    } finally {
      setLoading(false);
    }
  };

  const latest = healthHistory[0];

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
              ? 'Ceritakan gejala apa pun untuk menerima Diagnosis AI, Saran Makan, Saran Istirahat, dan Perawatan Alami secara gratis.'
              : 'Describe any symptom for a real-time AI Diagnosis, Nutrition Advice, Rest Guidance, and Home Care.'}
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
        <div className="border-b border-slate-100 dark:border-white/10 pb-4">
          <h3 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
            {lang === 'id' ? 'Hasil Diagnosa & Panduan Lengkap' : 'Diagnosis & Complete Care Guidance'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
            {lang === 'id' ? '100% Gratis untuk KSATRIA · Fee 0 ABH' : '100% Free for KSATRIA · Fee 0 ABH'}
          </p>
        </div>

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

            <div className="bg-[#FDFCF9] dark:bg-white/[0.04] border border-amber-200 dark:border-[#FFD700]/30 rounded-xl p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-900 dark:text-[#FFD700]">
                <Utensils className="w-4 h-4" />
                <span>{lang === 'id' ? 'Saran Makan' : 'Nutrition & Meal Advice'}</span>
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
  );
};
