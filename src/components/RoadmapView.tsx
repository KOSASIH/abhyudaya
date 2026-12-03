import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Compass } from 'lucide-react';
import { useAbhyudaya } from '../context/AbhyudayaContext';
import { ROADMAP_PHASES } from '../data/initialData';

export const RoadmapView: React.FC = () => {
  const { lang, setLang, openSuperAppTab } = useAbhyudaya();
  const [selectedPhaseIdx, setSelectedPhaseIdx] = useState(0);
  const current = ROADMAP_PHASES[selectedPhaseIdx];

  return (
    <div className="bg-[#FDFCF9] py-10 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header & Language Switch */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold text-amber-800">
              {lang === 'id' ? 'Garis Waktu Peradaban Abadi' : 'Eternal Civilization Timeline'}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
              {lang === 'id'
                ? 'Roadmap ABHYUDAYA: 2026 hingga Miliaran Tahun'
                : 'ABHYUDAYA Roadmap: 2026 to Billions of Years'}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {lang === 'id'
                ? 'Dirancang dengan pentahapan terukur dari pembuktian di satu negara hingga penjagaan Bumi lintas planet.'
                : 'Engineered in measurable phases from proof in a single nation to interplanetary stewardship.'}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200">
              <button
                type="button"
                onClick={() => setLang('id')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                  lang === 'id' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                  lang === 'en' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                EN
              </button>
            </div>
            <button
              type="button"
              onClick={() => openSuperAppTab('governance')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{lang === 'id' ? 'Ikut Voting Dunia' : 'Vote on Global Plan'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Interactive Phase Selector Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ROADMAP_PHASES.map((phase, idx) => {
            const active = idx === selectedPhaseIdx;
            return (
              <button
                key={phase.phase}
                type="button"
                onClick={() => setSelectedPhaseIdx(idx)}
                className={`text-left p-5 rounded-2xl border transition-colors cursor-pointer ${
                  active
                    ? 'bg-white border-sky-600 shadow-sm'
                    : 'bg-white/70 border-slate-200 hover:border-amber-400'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono-tabular font-bold text-amber-800">{phase.phase}</span>
                  <span className="font-mono-tabular text-slate-500">{phase.years}</span>
                </div>
                <h2 className="font-display text-base font-bold text-slate-900 mt-2">
                  {lang === 'id' ? phase.titleId : phase.titleEn}
                </h2>
              </button>
            );
          })}
        </div>

        {/* Selected Phase Spotlight */}
        <div className="bg-white border border-amber-300/80 rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-800">
              <Compass className="w-4 h-4" />
              <span>
                {current.phase} · {current.years}
              </span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              {lang === 'id' ? current.titleId : current.titleEn}
            </h3>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              {lang === 'id' ? current.summaryId : current.summaryEn}
            </p>
          </div>

          <div className="lg:col-span-5 bg-[#FDFCF9] border border-slate-200 rounded-xl p-5 space-y-3">
            <p className="text-xs font-semibold text-slate-500">
              {lang === 'id' ? 'Target Kunci & Verifikasi' : 'Key Targets & Verification'}
            </p>
            <ul className="space-y-2.5">
              {(lang === 'id' ? current.milestonesId : current.milestonesEn).map((m) => (
                <li key={m} className="flex items-start gap-2.5 text-sm text-slate-800">
                  <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>{m}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
