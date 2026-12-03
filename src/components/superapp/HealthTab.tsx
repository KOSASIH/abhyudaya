import React, { useState } from 'react';
import { CheckCircle2, HeartPulse, Pill, Stethoscope } from 'lucide-react';
import { useAbhyudaya } from '../../context/AbhyudayaContext';
import { HEALTH_IMAGE } from '../../data/initialData';

export const HealthTab: React.FC = () => {
  const { lang, healthHistory, diagnoseSymptoms, dispatchPrescription } = useAbhyudaya();
  const [symptomInput, setSymptomInput] = useState('Pemeriksaan Rutin');
  const [imgErr, setImgErr] = useState(false);

  const handleDiagnose = (e: React.FormEvent) => {
    e.preventDefault();
    diagnoseSymptoms(symptomInput);
  };

  const latest = healthHistory[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Symptom Input & [ Diagnosa AI ] */}
      <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="border-b border-slate-100 pb-4">
          <p className="text-xs font-semibold text-sky-800">
            AHI Lapis 7 · {lang === 'id' ? 'Dokter AI Gratis untuk Warga' : 'Free AI Doctor for Citizens'}
          </p>
          <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">
            {lang === 'id' ? 'ABHYUDAYA HEALTH — Diagnosa AI' : 'ABHYUDAYA HEALTH — AI Diagnosis'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            {lang === 'id'
              ? 'Masukkan gejala atau keluhan Anda lalu tekan Diagnosa AI.'
              : 'Enter your symptoms or checkup goal and press AI Diagnosis.'}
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
            {['Pemeriksaan Rutin', 'Agak Lelah & Pusing Ringan', 'Kurang Tidur'].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setSymptomInput(preset)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                  symptomInput === preset
                    ? 'bg-sky-50 border-sky-600 text-sky-900'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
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
            className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
          />

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-xl transition-colors cursor-pointer"
          >
            <Stethoscope className="w-4 h-4" />
            <span>{lang === 'id' ? 'Diagnosa AI' : 'AI Diagnosis'}</span>
          </button>
        </form>
      </section>

      {/* Right: Output Result */}
      <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="border-b border-slate-100 pb-4">
          <h3 className="font-display text-lg font-bold text-slate-900">
            {lang === 'id' ? 'Hasil Diagnosa & Saran Kesehatan' : 'Diagnosis Result & Guidance'}
          </h3>
          <p className="text-xs text-slate-500">
            {lang === 'id' ? 'Layanan kesehatan 100% gratis · Tercatat di SCAN' : '100% free care · Logged on SCAN'}
          </p>
        </div>

        {!latest ? (
          <div className="bg-[#FDFCF9] border border-slate-200 rounded-xl p-6 text-center space-y-2">
            <HeartPulse className="w-9 h-9 text-amber-700 mx-auto" />
            <p className="text-sm font-semibold text-slate-900">
              {lang === 'id' ? 'Siap Memeriksa Kesehatan Anda' : 'Ready for Your AI Checkup'}
            </p>
            <p className="text-xs text-slate-600">
              {lang === 'id'
                ? 'Isi gejala di sebelah kiri dan klik tombol Diagnosa AI.'
                : 'Enter symptoms on the left and click AI Diagnosis.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-emerald-800 font-semibold">
                <span>{lang === 'id' ? 'Hasil Diagnosa AI' : 'AI Diagnosis Result'}</span>
                <span className="font-mono-tabular">{latest.timestamp}</span>
              </div>
              <p className="font-display text-xl font-bold text-emerald-950">
                “{lang === 'id' ? latest.diagnosisId : latest.diagnosisEn}”
              </p>
              <p className="text-xs text-emerald-900">
                {lang === 'id' ? 'Keluhan diperiksa:' : 'Checked input:'} {latest.symptomInput}
              </p>
            </div>

            <div className="bg-[#FDFCF9] border border-amber-200 rounded-xl p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
                <Pill className="w-4 h-4" />
                <span>{lang === 'id' ? 'Resep & Anjuran Gratis' : 'Free Prescription & Advice'}</span>
              </div>
              <p className="text-sm font-medium text-slate-900">
                {lang === 'id' ? latest.prescriptionId : latest.prescriptionEn}
              </p>
            </div>

            {!latest.dispatched ? (
              <button
                type="button"
                onClick={() => dispatchPrescription(latest.id)}
                className="w-full py-3 px-4 text-sm font-semibold text-amber-950 bg-[#FFD700] hover:bg-amber-400 rounded-xl transition-colors cursor-pointer"
              >
                {lang === 'id'
                  ? 'Kirim Resep ke Apotek Terdekat (Gratis)'
                  : 'Send Prescription to Nearest Pharmacy (Free)'}
              </button>
            ) : (
              <div className="flex items-center gap-2 p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-950 text-xs sm:text-sm font-medium">
                <CheckCircle2 className="w-4 h-4 text-sky-700 shrink-0" />
                <span>
                  {lang === 'id'
                    ? 'Resep gratis berhasil dikirim ke apotek terdekat & tercatat di SCAN.'
                    : 'Free prescription dispatched to nearest pharmacy & recorded on SCAN.'}
                </span>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
