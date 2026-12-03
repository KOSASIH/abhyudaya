import React, { useState } from 'react';
import { BedDouble, CheckCircle2, HeartPulse, ShieldCheck, Stethoscope, Utensils } from 'lucide-react';
import { useAbhyudaya } from '../../context/AbhyudayaContext';
import { HEALTH_IMAGE } from '../../data/initialData';

export const HealthTab: React.FC = () => {
  const { lang, healthHistory, diagnoseSymptoms, saveHealthToScan } = useAbhyudaya();
  const [symptomInput, setSymptomInput] = useState('Pemeriksaan Rutin');
  const [imgErr, setImgErr] = useState(false);

  const handleDiagnose = (e: React.FormEvent) => {
    e.preventDefault();
    diagnoseSymptoms(symptomInput);
  };

  const latest = healthHistory[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Symptom Input & Diagnosa AI */}
      <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="border-b border-slate-100 pb-4">
          <p className="text-xs font-semibold text-sky-800">
            AHI Lapis 7 · {lang === 'id' ? 'Dokter AI Gratis untuk ABHYUDAYAN' : 'Free AI Doctor for ABHYUDAYAN'}
          </p>
          <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">
            {lang === 'id' ? 'ABHYUDAYA HEALTH — Diagnosa AI' : 'ABHYUDAYA HEALTH — AI Diagnosis'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            {lang === 'id'
              ? 'Masukkan gejala atau keluhan Anda untuk mendapatkan Diagnosis, Saran Makan, dan Saran Istirahat secara gratis.'
              : 'Enter your symptoms for a free AI Diagnosis, Meal Advice, and Rest Guidance.'}
          </p>
        </div>

        <div className="rounded-xl overflow-hidden border border-slate-200 aspect-[16/9] bg-sky-50">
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
              <HeartPulse className="w-12 h-12 text-sky-700" />
            </div>
          )}
        </div>

        <form onSubmit={handleDiagnose} className="space-y-3">
          <label className="block text-xs font-semibold text-slate-700">
            {lang === 'id' ? 'Input Gejala / Keluhan' : 'Symptom Input'}
          </label>
          <div className="flex flex-wrap gap-2">
            {[
              'Pemeriksaan Rutin',
              'Pusing & Lelah Ringan',
              'Batuk / Demam Ringan',
            ].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setSymptomInput(preset)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer min-h-[40px] ${
                  symptomInput === preset
                    ? 'bg-sky-50 border-sky-600 text-sky-900'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={symptomInput}
            onChange={(e) => setSymptomInput(e.target.value)}
            placeholder={lang === 'id' ? 'Contoh: Pusing ringan, kelelahan...' : 'e.g., Mild fatigue, routine check...'}
            className="w-full px-3.5 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
          />

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 text-sm font-bold text-white bg-sky-700 hover:bg-sky-800 rounded-xl transition-colors cursor-pointer min-h-[48px]"
          >
            <Stethoscope className="w-4 h-4" />
            <span>{lang === 'id' ? 'Diagnosa AI Sekarang' : 'Run AI Diagnosis'}</span>
          </button>
        </form>
      </section>

      {/* Right: Output Diagnosis, Saran Makan, Saran Istirahat & Simpan ke SCAN */}
      <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="border-b border-slate-100 pb-4">
          <h3 className="font-display text-lg font-bold text-slate-900">
            {lang === 'id' ? 'Hasil Diagnosa & Panduan Lengkap' : 'Diagnosis & Complete Care Guidance'}
          </h3>
          <p className="text-xs text-slate-500">
            {lang === 'id' ? '100% Gratis untuk ABHYUDAYAN · Fee 0 ABH' : '100% Free for ABHYUDAYAN · Fee 0 ABH'}
          </p>
        </div>

        {!latest ? (
          <div className="bg-[#FDFCF9] border border-slate-200 rounded-xl p-6 text-center space-y-2.5">
            <HeartPulse className="w-10 h-10 text-amber-700 mx-auto" />
            <p className="text-sm font-bold text-slate-900">
              {lang === 'id' ? 'Siap Memeriksa Kesehatan Anda' : 'Ready for Your AI Checkup'}
            </p>
            <p className="text-xs text-slate-600 max-w-sm mx-auto">
              {lang === 'id'
                ? 'Pilih atau tulis keluhan di sebelah kiri lalu tekan Diagnosa AI Sekarang untuk menerima Diagnosis, Saran Makan, dan Saran Istirahat.'
                : 'Enter symptoms on the left and press Run AI Diagnosis for Diagnosis, Meal Advice, and Rest Guidance.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* 1. Diagnosis */}
            <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-4 sm:p-5 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-emerald-800 font-bold">
                <span>Diagnosis ({latest.accuracyPct})</span>
                <span className="font-mono-tabular">{latest.timestamp}</span>
              </div>
              <p className="font-display text-lg sm:text-xl font-bold text-emerald-950 leading-snug">
                {lang === 'id' ? latest.diagnosisId : latest.diagnosisEn}
              </p>
              <p className="text-xs text-emerald-900">
                {lang === 'id' ? 'Keluhan:' : 'Checked:'} {latest.symptomInput}
              </p>
            </div>

            {/* 2. Saran Makan */}
            <div className="bg-[#FDFCF9] border border-amber-200 rounded-xl p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                <Utensils className="w-4 h-4" />
                <span>{lang === 'id' ? 'Saran Makan' : 'Nutrition & Meal Advice'}</span>
              </div>
              <p className="text-sm text-slate-900 leading-relaxed">
                {lang === 'id' ? latest.foodAdviceId : latest.foodAdviceEn}
              </p>
            </div>

            {/* 3. Saran Istirahat */}
            <div className="bg-[#FDFCF9] border border-sky-200 rounded-xl p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-sky-900">
                <BedDouble className="w-4 h-4" />
                <span>{lang === 'id' ? 'Saran Istirahat' : 'Rest & Recovery Advice'}</span>
              </div>
              <p className="text-sm text-slate-900 leading-relaxed">
                {lang === 'id' ? latest.restAdviceId : latest.restAdviceEn}
              </p>
            </div>

            {/* Simpan ke SCAN - Fee 0 */}
            {!latest.savedToScan ? (
              <button
                type="button"
                onClick={() => saveHealthToScan(latest.id)}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 text-sm font-bold text-amber-950 bg-[#FFD700] hover:bg-amber-400 rounded-xl transition-colors cursor-pointer min-h-[48px]"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{lang === 'id' ? 'Simpan ke SCAN - Fee 0' : 'Save to SCAN - Fee 0'}</span>
              </button>
            ) : (
              <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-950 text-xs sm:text-sm font-semibold">
                <CheckCircle2 className="w-5 h-5 text-sky-700 shrink-0" />
                <span>
                  {lang === 'id'
                    ? 'Tersimpan permanen di ABHYUDAYA SCAN · Fee 0 ABH · Terverifikasi ABHYUDAYAN.'
                    : 'Permanently saved on ABHYUDAYA SCAN · Fee 0 ABH · Verified ABHYUDAYAN.'}
                </span>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
