import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  GitFork,
  Globe2,
  Layers,
  Sun,
  UserPlus,
} from 'lucide-react';
import { useAbhyudaya } from '../context/AbhyudayaContext';
import {
  ETERNITY_TECHNOLOGIES,
  HERO_IMAGE,
  INTELLIGENCE_LAYERS,
  NETWORK_IMAGE,
  ROADMAP_PHASES,
  TOKENOMICS_ALLOCATIONS,
} from '../data/initialData';
import { AbhyudayaLogo } from './AbhyudayaLogo';

export const LandingView: React.FC = () => {
  const {
    lang,
    setLang,
    setMainView,
    openSuperAppTab,
    joinAsPioneer,
    prosperousHumans,
    dailyTransactionsAbh,
  } = useAbhyudaya();

  const [selectedLayerLevel, setSelectedLayerLevel] = useState<number>(8);
  const selectedLayer =
    INTELLIGENCE_LAYERS.find((l) => l.level === selectedLayerLevel) ?? INTELLIGENCE_LAYERS[7];

  const [heroImgError, setHeroImgError] = useState(false);
  const [netImgError, setNetImgError] = useState(false);
  const [pioneerNameInput, setPioneerNameInput] = useState('');
  const [showPioneerBox, setShowPioneerBox] = useState(false);

  const webEvolution = [
    {
      era: 'Web 1',
      titleId: 'Baca',
      titleEn: 'Read',
      descId: 'Halaman statis untuk membaca informasi satu arah.',
      descEn: 'Static pages for one-way reading.',
    },
    {
      era: 'Web 2',
      titleId: 'Baca + Tulis',
      titleEn: 'Read + Write',
      descId: 'Platform terpusat yang menguasai data pengguna.',
      descEn: 'Centralized platforms controlling user data.',
    },
    {
      era: 'Web 3',
      titleId: 'Baca + Tulis + Punya Aset',
      titleEn: 'Read + Write + Own',
      descId: 'Kepemilikan aset digital, namun masih pasif dan spekulatif.',
      descEn: 'Digital asset ownership, yet passive and speculative.',
    },
    {
      era: 'Web 4 · ABHYUDAYA',
      titleId: 'Baca + Tulis + Punya + HIDUP SENDIRI',
      titleEn: 'Read + Write + Own + ALIVE',
      descId:
        'Internet berkesadaran yang berpikir, menyembuhkan diri, menjaga keadilan, dan abadi miliaran tahun.',
      descEn:
        'Conscious internet that thinks, heals itself, safeguards fairness, and endures for billions of years.',
    },
  ];

  // Build SVG Donut arcs for Tokenomics
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  let cumulativePct = 0;

  return (
    <div className="bg-[#FDFCF9] text-slate-900">
      {/* Required Top Public Version Banner + Language Switcher */}
      <div className="border-b border-amber-200/80 bg-gradient-to-r from-amber-50/80 via-white to-sky-50/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2 font-semibold text-slate-800">
            <span className="font-mono-tabular text-sky-900">
              ABHYUDAYA - v1.0 Genesis - PUBLIC - Web4 Eternal System
            </span>
          </div>
          <div
            className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200/80"
            role="group"
            aria-label="Language switcher"
          >
            <button
              type="button"
              onClick={() => setLang('id')}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                lang === 'id' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Bahasa Indonesia
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                lang === 'en' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              English
            </button>
          </div>
        </div>
      </div>

      {/* HERO SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <p className="text-xs sm:text-sm font-medium text-sky-800 tracking-wide">
                ABHYUDAYA SABHYATA · {lang === 'id' ? 'Bangkit, Makmur, Kejayaan Peradaban' : 'Rise, Prosperity & Flourishing Civilization'} · ABH
              </p>

              <h1
                className="font-display font-bold tracking-tight text-slate-900 leading-[1.12]"
                style={{ fontSize: 'clamp(2.1rem, 3.7vw, 3.35rem)', textWrap: 'balance' }}
              >
                {lang === 'id'
                  ? 'ABHYUDAYA - Peradaban Yang Makmur, Sejahtera, Damai dan Sentosa'
                  : 'ABHYUDAYA - A Prosperous, Peaceful, Abundant Civilization'}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                {lang === 'id'
                  ? 'Peradaban Yang Makmur, Sejahtera, Damai dan Sentosa - Untuk Semua Makhluk, Untuk Selamanya. Versi publik terbuka dengan 8 Lapis Kecerdasan, mata uang ABH berjaminan pangan, air, dan listrik nyata, serta arsitektur Web4 abadi.'
                  : 'A Prosperous, Peaceful, and Harmonious Civilization — For All Living Beings, Forever. Open public release powered by 8 Intelligence Layers, real-asset ABH currency, and living Web4 architecture.'}
              </p>
            </div>

            {/* 3 Hero Buttons + Quick Demo Switch */}
            <div className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMainView('whitepaper');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>{lang === 'id' ? 'Baca Whitepaper' : 'Read Whitepaper'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowPioneerBox((v) => !v)}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-amber-950 bg-[#FFD700] hover:bg-amber-400 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{lang === 'id' ? 'Gabung Jadi Pioneer' : 'Join as Pioneer'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMainView('github');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-800 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <GitFork className="w-4 h-4" />
                  <span>{lang === 'id' ? 'Lihat GitHub Public' : 'View GitHub Public'}</span>
                </button>
              </div>

              {showPioneerBox && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    joinAsPioneer(pioneerNameInput);
                  }}
                  className="bg-white border border-amber-300 rounded-xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
                >
                  <input
                    type="text"
                    value={pioneerNameInput}
                    onChange={(e) => setPioneerNameInput(e.target.value)}
                    placeholder={
                      lang === 'id'
                        ? 'Nama Pioneer Anda (opsional, dapatkan 100 ABH Demo)'
                        : 'Your Pioneer name (optional, claim 100 ABH Demo)'
                    }
                    className="flex-1 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg whitespace-nowrap cursor-pointer"
                  >
                    {lang === 'id' ? 'Aktifkan 100 ABH' : 'Activate 100 ABH'}
                  </button>
                </form>
              )}

              <div>
                <button
                  type="button"
                  onClick={() => openSuperAppTab('home')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-800 hover:text-sky-950 underline underline-offset-4 cursor-pointer"
                >
                  <span>
                    {lang === 'id'
                      ? 'Langsung Coba Dashboard Super-App Demo (7 Tab Aktif)'
                      : 'Try Live Super-App Demo Dashboard (7 Active Tabs)'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Hero Visual */}
          <div className="lg:col-span-6 flex">
            <div className="relative w-full rounded-2xl overflow-hidden border border-amber-200/80 bg-sky-50 min-h-[280px] lg:h-full">
              {!heroImgError ? (
                <img
                  src={HERO_IMAGE}
                  alt={
                    lang === 'id'
                      ? 'Arsitektur peradaban ABHYUDAYA dengan terasering hijau, panel surya biru langit, dan matahari terbit keemasan'
                      : 'ABHYUDAYA civilization citadel with terraces, sky-blue solar canopies, and golden sunrise'
                  }
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full min-h-[320px] bg-gradient-to-br from-sky-100 via-white to-amber-100 flex flex-col items-center justify-center p-8 text-center">
                  <Sun className="w-12 h-12 text-amber-600 mb-3" />
                  <p className="font-display text-xl font-bold text-slate-900">ABHYUDAYA SABHYATA</p>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-900/40 to-transparent p-5 sm:p-6 text-white">
                <p className="text-xs font-medium text-amber-200">
                  {lang === 'id' ? 'Stabilitas Nilai Aset Nyata · 0% Inflasi Liar' : 'Real-Asset Parity · Zero Speculative Volatility'}
                </p>
                <p className="text-sm sm:text-base font-semibold mt-0.5">
                  1 ABH = 1 Kg {lang === 'id' ? 'Beras' : 'Rice'} + 1 L{' '}
                  {lang === 'id' ? 'Air Bersih' : 'Clean Water'} + 1 kWh{' '}
                  {lang === 'id' ? 'Listrik' : 'Electricity'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Statistik Hidup (4-column KPI strip below hero) */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200/90 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">Total Supply ABH</p>
            <p className="font-mono-tabular text-2xl font-bold text-slate-900 mt-1.5">
              8.000.000.000 ABH
            </p>
            <p className="text-xs text-sky-700 font-medium mt-1">
              {lang === 'id' ? '1 untuk setiap manusia di bumi' : '1 share per human on Earth'}
            </p>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">
              {lang === 'id' ? 'Jaringan Node Abadi' : 'Eternal Mesh Nodes'}
            </p>
            <p className="font-mono-tabular text-2xl font-bold text-slate-900 mt-1.5">
              1.000.000+ Node
            </p>
            <p className="text-xs text-slate-600 font-medium mt-1">
              {lang === 'id' ? 'Darat, Laut, Satelit & Bulan' : 'Land, Ocean, Satellite & Moon'}
            </p>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">
              {lang === 'id' ? 'Tingkat Korupsi Sistem' : 'System Corruption Rate'}
            </p>
            <p className="font-mono-tabular text-2xl font-bold text-emerald-700 mt-1.5">
              0% {lang === 'id' ? 'Korupsi' : 'Corruption'}
            </p>
            <p className="text-xs text-slate-600 font-medium mt-1 font-mono-tabular">
              {dailyTransactionsAbh.toLocaleString('id-ID')} ABH {lang === 'id' ? 'diaudit hari ini' : 'audited today'}
            </p>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">
              {lang === 'id' ? 'Target Masa Operasi' : 'Operational Horizon'}
            </p>
            <p className="font-display text-2xl font-bold text-amber-800 mt-1.5">
              {lang === 'id' ? 'Miliaran Tahun' : 'Billions of Years'}
            </p>
            <p className="text-xs text-slate-600 font-medium mt-1 font-mono-tabular">
              {prosperousHumans.toLocaleString('id-ID')} {lang === 'id' ? 'warga sejahtera' : 'citizens thriving'}
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 01: 8 LAPIS KECERDASAN (KARTU YANG BISA DIKLIK) */}
      <section className="border-t border-slate-200/80 bg-white py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold text-amber-800">
              01 · {lang === 'id' ? 'Arsitektur 8 Lapis Kecerdasan' : '8-Layer Intelligence Architecture'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-2">
              {lang === 'id'
                ? 'Dari AI Pekerja Harian hingga AOI Penjaga Abadi'
                : 'From Daily Worker AI to Eternal Sovereign AOI'}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              {lang === 'id'
                ? 'Klik kartu lapisan mana pun untuk membaca peran utamanya dengan bahasa sederhana.'
                : 'Click any layer card below to inspect its role in plain, clear language.'}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {INTELLIGENCE_LAYERS.map((layer) => {
                const isActive = layer.level === selectedLayerLevel;
                return (
                  <button
                    key={layer.level}
                    type="button"
                    onClick={() => setSelectedLayerLevel(layer.level)}
                    className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-sky-50 border-sky-600'
                        : 'bg-[#FDFCF9] border-slate-200 hover:border-amber-400'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono-tabular font-bold text-amber-800">
                        {lang === 'id' ? `Lapis ${layer.level}` : `Layer ${layer.level}`} · {layer.code}
                      </span>
                      <span className="text-slate-500">
                        {layer.autonomous
                          ? lang === 'id'
                            ? 'Otonom'
                            : 'Autonomous'
                          : lang === 'id'
                          ? 'Terpadu'
                          : 'Core'}
                      </span>
                    </div>
                    <p className="font-display font-bold text-slate-900 mt-1">
                      {lang === 'id' ? layer.nameId : layer.nameEn}
                    </p>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {lang === 'id' ? layer.smpLineId : layer.smpLineEn}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-5 bg-[#FDFCF9] border border-amber-300/90 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <div>
                  <p className="text-xs font-semibold text-sky-800">
                    {lang === 'id' ? `Detail Lapis ${selectedLayer.level}` : `Layer ${selectedLayer.level} Detail`}
                  </p>
                  <h3 className="font-display text-xl font-bold text-slate-900 mt-0.5">
                    {lang === 'id' ? selectedLayer.nameId : selectedLayer.nameEn}
                  </h3>
                </div>
                <Layers className="w-7 h-7 text-amber-700 shrink-0" />
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                {lang === 'id' ? selectedLayer.summaryId : selectedLayer.summaryEn}
              </p>
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <p className="text-xs font-semibold text-slate-500">
                  {lang === 'id' ? 'Contoh Nyata' : 'Real-World Example'}
                </p>
                <p className="text-sm font-medium text-slate-900 mt-1">
                  {lang === 'id' ? selectedLayer.exampleId : selectedLayer.exampleEn}
                </p>
              </div>
              <button
                type="button"
                onClick={() => openSuperAppTab('home')}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-xl transition-colors cursor-pointer"
              >
                {lang === 'id' ? 'Lihat Simulasi Langsung di Super-App' : 'Inspect Live Simulation in Super-App'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 02: KENAPA WEB4? & 5 TEKNOLOGI KEABADIAN */}
      <section className="border-t border-slate-200/80 bg-[#FDFCF9] py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div>
            <p className="text-xs font-semibold text-sky-800">
              02 · {lang === 'id' ? 'Kenapa Web4?' : 'Why Web4?'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-2">
              {lang === 'id'
                ? 'Evolusi Menuju Internet yang Hidup Sendiri & Digital Soul'
                : 'Evolution Toward a Living Internet & Digital Soul'}
            </h2>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {webEvolution.map((item, idx) => (
                <div
                  key={item.era}
                  className={`rounded-xl p-5 border ${
                    idx === 3
                      ? 'bg-gradient-to-br from-amber-50 via-white to-sky-50 border-amber-400'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <p className={`text-xs font-semibold ${idx === 3 ? 'text-amber-800' : 'text-slate-500'}`}>
                    {item.era}
                  </p>
                  <h3 className="font-display text-lg font-bold text-slate-900 mt-1">
                    {lang === 'id' ? item.titleId : item.titleEn}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                    {lang === 'id' ? item.descId : item.descEn}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col">
              <div className="aspect-[4/3] bg-sky-50 overflow-hidden">
                {!netImgError ? (
                  <img
                    src={NETWORK_IMAGE}
                    alt={lang === 'id' ? 'Node abadi surya dan kuantum' : 'Solar and quantum eternal node'}
                    referrerPolicy="no-referrer"
                    onError={() => setNetImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Globe2 className="w-12 h-12 text-sky-700" />
                  </div>
                )}
              </div>
              <div className="p-6 space-y-2">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {lang === 'id' ? 'Digital Soul — Identitas Abadi Warga' : 'Digital Soul — Eternal Citizen Identity'}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {lang === 'id'
                    ? 'Tidak bisa dicuri dan tidak bisa dihapus. Menyimpan saldo ABH, reputasi, kesehatan, pendidikan, serta hak suara 1 manusia 1 suara secara publik dan aman.'
                    : 'Unstealable and indelible. Holds ABH balance, integrity reputation, health, education, and 1-person-1-vote rights safely.'}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 divide-y divide-slate-200 border border-slate-200 rounded-2xl bg-white">
              {ETERNITY_TECHNOLOGIES.map((t) => (
                <div key={t.num} className="p-4 sm:p-5 flex items-start gap-4">
                  <span className="font-mono-tabular text-sm font-bold text-amber-800 shrink-0 pt-0.5">
                    {t.num}
                  </span>
                  <div>
                    <h4 className="font-display text-base font-bold text-slate-900">
                      {lang === 'id' ? t.titleId : t.titleEn}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                      {lang === 'id' ? t.detailId : t.detailEn}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 03: TOKENOMICS ABH (DIAGRAM + TABEL) */}
      <section className="border-t border-slate-200/80 bg-white py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold text-amber-800">
              03 · Tokenomics ABH (Total Supply: 8.000.000.000 ABH)
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-2">
              {lang === 'id'
                ? '99% Untuk Rakyat & Dunia · 1% Genesis Fee Pemeliharaan Sistem'
                : '99% for Citizens & World · 1% Genesis Fee for System Stewardship'}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* SVG Donut Diagram */}
            <div className="lg:col-span-4 bg-[#FDFCF9] border border-slate-200 rounded-2xl p-6 flex flex-col items-center">
              <svg viewBox="0 0 180 180" className="w-56 h-56" role="img" aria-label="ABH Tokenomics Distribution Chart">
                <g transform="rotate(-90 90 90)">
                  {TOKENOMICS_ALLOCATIONS.map((slice) => {
                    const dashLength = (slice.pct / 100) * circumference;
                    const dashOffset = -((cumulativePct / 100) * circumference);
                    cumulativePct += slice.pct;
                    return (
                      <circle
                        key={slice.id}
                        cx="90"
                        cy="90"
                        r={radius}
                        fill="transparent"
                        stroke={slice.color}
                        strokeWidth="22"
                        strokeDasharray={`${dashLength} ${circumference}`}
                        strokeDashoffset={dashOffset}
                      />
                    );
                  })}
                </g>
                <text
                  x="90"
                  y="84"
                  textAnchor="middle"
                  className="fill-slate-900 font-bold text-sm"
                  style={{ fontFamily: 'Outfit, sans-serif' }}
                >
                  8 Miliar ABH
                </text>
                <text
                  x="90"
                  y="102"
                  textAnchor="middle"
                  className="fill-slate-500 text-[10px]"
                  style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                >
                  99% Dunia · 1% Fee
                </text>
              </svg>
              <p className="text-xs text-slate-600 text-center mt-3">
                1 ABH = 1 Kg {lang === 'id' ? 'Beras' : 'Rice'} + 1 L {lang === 'id' ? 'Air' : 'Water'} + 1 kWh {lang === 'id' ? 'Listrik' : 'Electricity'}
              </p>
            </div>

            {/* Allocation Table */}
            <div className="lg:col-span-8 overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-3 px-4 font-semibold">{lang === 'id' ? 'Alokasi' : 'Allocation'}</th>
                    <th className="py-3 px-4 font-semibold text-right">{lang === 'id' ? 'Porsi' : 'Share'}</th>
                    <th className="py-3 px-4 font-semibold text-right">ABH</th>
                    <th className="py-3 px-4 font-semibold">{lang === 'id' ? 'Manfaat Nyata' : 'Real Purpose'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {TOKENOMICS_ALLOCATIONS.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        <span className="inline-flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-sm shrink-0"
                            style={{ backgroundColor: row.color }}
                          />
                          <span>{lang === 'id' ? row.labelId : row.labelEn}</span>
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular font-bold text-slate-900">
                        {row.pct}%
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-slate-700 whitespace-nowrap">
                        {row.amountAbh}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        {lang === 'id' ? row.noteId : row.noteEn}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 04: ROADMAP TIMELINE + VISUAL IDENTITY */}
      <section className="border-t border-slate-200/80 bg-[#FDFCF9] py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-sky-800">
                  04 · {lang === 'id' ? 'Roadmap Miliaran Tahun' : 'Billion-Year Roadmap'}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                  {lang === 'id'
                    ? 'Empat Fase Menuju Keabadian Peradaban'
                    : 'Four Phases Toward Civilizational Eternity'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMainView('roadmap');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-sm font-semibold text-sky-800 hover:underline cursor-pointer"
              >
                {lang === 'id' ? 'Buka Tampilan Timeline Lengkap →' : 'Open Full Timeline View →'}
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {ROADMAP_PHASES.map((p) => (
                <div key={p.phase} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono-tabular">
                    <span className="font-bold text-amber-800">{p.phase}</span>
                    <span className="text-slate-500">{p.years}</span>
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {lang === 'id' ? p.titleId : p.titleEn}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {lang === 'id' ? p.summaryId : p.summaryEn}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* OUTPUT 5: Visual Identity & Official Symbol Strip */}
          <div className="bg-white border border-amber-300/80 rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <AbhyudayaLogo className="w-16 h-16 shrink-0" />
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-amber-800">
                  {lang === 'id' ? 'Identitas Visual Resmi · Versi Teks: ☀️ ABHYUDAYA' : 'Official Visual Identity · Text Mark: ☀️ ABHYUDAYA'}
                </p>
                <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                  {lang === 'id'
                    ? 'Matahari Terbit Emas dengan 8 Sinar di Atas Lingkaran Dunia Biru'
                    : 'Golden Rising Sun with 8 Rays Above a Sky-Blue World Circle'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600">
                  {lang === 'id'
                    ? 'Delapan sinar emas (#FFD700) melambangkan 8 Lapis Kecerdasan yang menerangi bumi biru langit (#00A8FF) di atas kanvas putih suci (#FFFFFF).'
                    : 'Eight gold rays (#FFD700) symbolize the 8 Intelligence Layers illuminating a sky-blue world (#00A8FF) upon a pure white canvas (#FFFFFF).'}
                </p>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
              <button
                type="button"
                onClick={() => openSuperAppTab('home')}
                className="px-5 py-3 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-xl transition-colors cursor-pointer"
              >
                {lang === 'id' ? 'Buka Demo Super-App (7 Tab)' : 'Open Super-App Demo (7 Tabs)'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMainView('github');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-5 py-3 text-sm font-semibold text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors cursor-pointer"
              >
                {lang === 'id' ? 'Panduan Logo & GitHub' : 'Logo & GitHub Guide'}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
