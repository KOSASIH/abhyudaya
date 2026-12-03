import React from 'react';
import { ArrowRight, Printer } from 'lucide-react';
import { useAbhyudaya } from '../context/AbhyudayaContext';
import { TOKENOMICS_ALLOCATIONS, WHITEPAPER_CHAPTERS } from '../data/initialData';

export const WhitepaperView: React.FC = () => {
  const { lang, setLang, openSuperAppTab, setMainView } = useAbhyudaya();

  return (
    <div className="py-10 sm:py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Toolbar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-200 dark:border-[#FFD700]/20">
          <div className="inline-flex items-center p-0.5 bg-slate-100 dark:bg-white/5 rounded-lg border border-slate-200 dark:border-white/15">
            <button
              type="button"
              onClick={() => setLang('id')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                lang === 'id'
                  ? 'bg-white dark:bg-[#FFD700]/20 text-slate-900 dark:text-[#FFD700] shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Bahasa Indonesia
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                lang === 'en'
                  ? 'bg-white dark:bg-[#FFD700]/20 text-slate-900 dark:text-[#FFD700] shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              English
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setMainView('github')}
              className="btn-cyan-holo px-4 py-2 text-xs sm:text-sm rounded-lg cursor-pointer"
            >
              GitHub Public
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-cyan-holo inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm rounded-lg cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{lang === 'id' ? 'Cetak / PDF' : 'Print / PDF'}</span>
            </button>
            <button
              type="button"
              onClick={() => openSuperAppTab('home')}
              className="btn-gold-holo inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm rounded-lg cursor-pointer"
            >
              <span>{lang === 'id' ? 'Buka Super-App' : 'Open Super-App'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Official 10-Chapter Whitepaper */}
        <article className="holo-card p-6 sm:p-10 space-y-8">
          <header className="border-b border-slate-200 dark:border-[#FFD700]/25 pb-6 space-y-3">
            <p className="text-xs font-bold text-amber-800 dark:text-[#00E5FF] tracking-wider uppercase">
              WHITEPAPER RESMI · 3.0 THE KSATRIA ERA · PUBLIC EDITION
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-gold-gradient leading-tight">
              ABHYUDAYA SABHYATA (ABH)
            </h1>
            <p className="text-base sm:text-lg text-slate-700 dark:text-[#FFF3B0] font-medium">
              {lang === 'id'
                ? '“Peradaban Yang Makmur, Sejahtera, Damai dan Sentosa - Untuk Semua Makhluk, Untuk Selamanya.”'
                : '“A Prosperous, Peaceful, Abundant Civilization — For All Living Beings, Forever.”'}
            </p>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-[#94A3B8] pt-1">
              <span>Total Supply: 8.000.000.000 ABH</span>
              <span aria-hidden="true">·</span>
              <span>1 ABH = 1 Kg Beras + 1 L Air Bersih + 1 kWh Listrik</span>
              <span aria-hidden="true">·</span>
              <span>Web4 Eternal System</span>
            </div>
          </header>

          {/* 10 Chapters */}
          <div className="space-y-8 divide-y divide-slate-100 dark:divide-white/10">
            {WHITEPAPER_CHAPTERS.map((ch, idx) => (
              <section key={ch.num} className={idx > 0 ? 'pt-7 space-y-3' : 'space-y-3'}>
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono-tabular text-xs font-bold text-amber-800 dark:text-[#FFD700]">
                    {ch.num}
                  </span>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                    {lang === 'id' ? ch.titleId : ch.titleEn}
                  </h2>
                </div>
                <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                  {lang === 'id' ? ch.bodyId : ch.bodyEn}
                </p>

                {idx === 6 && (
                  <div className="pt-3 overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm border border-slate-200 dark:border-[#FFD700]/30 rounded-xl overflow-hidden">
                      <thead className="bg-slate-50 dark:bg-white/[0.06] border-b border-slate-200 dark:border-white/15 text-slate-600 dark:text-[#FFF3B0]">
                        <tr>
                          <th className="py-2.5 px-4 font-semibold">
                            {lang === 'id' ? 'Alokasi Distribusi' : 'Allocation'}
                          </th>
                          <th className="py-2.5 px-4 font-semibold text-right">
                            {lang === 'id' ? 'Porsi' : 'Share'}
                          </th>
                          <th className="py-2.5 px-4 font-semibold text-right">
                            {lang === 'id' ? 'Jumlah ABH' : 'ABH Amount'}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-white/10">
                        {TOKENOMICS_ALLOCATIONS.map((row) => (
                          <tr key={row.id}>
                            <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-white">
                              {lang === 'id' ? row.labelId : row.labelEn}
                            </td>
                            <td className="py-2.5 px-4 text-right font-mono-tabular font-bold text-sky-800 dark:text-[#00E5FF]">
                              {row.pct}%
                            </td>
                            <td className="py-2.5 px-4 text-right font-mono-tabular text-slate-700 dark:text-[#FFD700]">
                              {row.amountAbh}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ))}
          </div>

          <footer className="pt-6 border-t border-slate-200 dark:border-white/15 text-xs text-slate-500 dark:text-[#94A3B8] flex flex-wrap items-center justify-between gap-2">
            <span>
              Dibangun untuk Peradaban, Oleh Founder ABHYUDAYA, Untuk Selamanya.
            </span>
            <span>Copyright 2026 ABHYUDAYA · Public v4.0 The KSATRIA Era</span>
          </footer>
        </article>
      </div>
    </div>
  );
};
