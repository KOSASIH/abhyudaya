import React, { useState } from 'react';
import {
  ArrowRight,
  Coins,
  Droplets,
  Layers,
  ShieldCheck,
  ShoppingBag,
  Sprout,
  Trophy,
  UserCheck,
  Wheat,
  Zap,
} from 'lucide-react';
import { useAbhyudaya } from '../context/AbhyudayaContext';
import {
  FARMER_IMAGE,
  HERO_IMAGE,
  INTELLIGENCE_LAYERS,
} from '../data/initialData';
import { CountUpNumber } from './CountUpNumber';
import { KsatriaAvatar } from './KsatriaAvatar';

export const LandingView: React.FC = () => {
  const {
    lang,
    setLang,
    setMainView,
    openSuperAppTab,
    isLoggedIn,
    isFounder,
    ksatriaCode,
    citizenName,
    profile,
    setShowJoinModal,
    setShowLoginModal,
    transactions,
    balanceAbh,
    invitedFromRef,
  } = useAbhyudaya();

  const [selectedLayerLevel, setSelectedLayerLevel] = useState<number>(8);
  const [heroImgErr, setHeroImgErr] = useState(false);
  const [farmerImgErr, setFarmerImgErr] = useState(false);

  const latestThree = transactions.slice(0, 3);
  const selectedLayer =
    INTELLIGENCE_LAYERS.find((l) => l.level === selectedLayerLevel) ?? INTELLIGENCE_LAYERS[7];
  const displayName = (profile.fullName || citizenName || ksatriaCode).trim();

  return (
    <div className="bg-[#FDFCF9] dark:bg-transparent text-slate-900 dark:text-white">
      {/* Sub-Header Official Subtitle & Language Switcher */}
      <div className="bg-white dark:bg-[#050A12]/65 backdrop-blur-md border-b border-amber-200/80 dark:border-[#FFD700]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-300">
            {lang === 'id'
              ? 'Peradaban Yang Makmur, Sejahtera, Damai dan Sentosa · The KSATRIA Era'
              : 'A Prosperous, Peaceful, Abundant Civilization · The KSATRIA Era'}
          </p>

          <div
            className="inline-flex items-center p-0.5 bg-slate-100 dark:bg-white/5 rounded-lg border border-slate-200 dark:border-[#00E5FF]/30"
            role="group"
            aria-label="Language switcher"
          >
            <button
              type="button"
              onClick={() => setLang('id')}
              className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                lang === 'id'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-[#00E5FF]/20 dark:text-[#00E5FF]'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Indonesia
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                lang === 'en'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-[#00E5FF]/20 dark:text-[#00E5FF]'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              English
            </button>
          </div>
        </div>
      </div>

      {/* HERO SECTION: Full-bleed Futuristic Hologram Hero */}
      <section className="relative w-full overflow-hidden bg-[#050A12]">
        {!heroImgErr && (
          <img
            src={HERO_IMAGE}
            alt="Kota masa depan ABHYUDAYA dengan sawah terasering dan matahari terbit"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgErr(true)}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-45"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(5,10,18,0.82) 0%, rgba(10,20,40,0.78) 55%, rgba(5,10,18,0.96) 100%)',
          }}
        />
        {/* Subtle Gold + Cyan Hero Aura */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 28%, rgba(255,215,0,0.16) 0%, rgba(0,229,255,0.08) 42%, transparent 72%)',
          }}
        />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 text-center text-white space-y-6">
          {invitedFromRef && (
            <p className="text-xs sm:text-sm font-semibold text-[#FFD700]">
              {lang === 'id'
                ? `Anda diundang oleh ${invitedFromRef} (+5 ABH Bonus Referral)`
                : `Invited by ${invitedFromRef} (+5 ABH Referral Bonus)`}
            </p>
          )}

          <h1
            className="font-display font-black tracking-wider leading-none"
            style={{
              fontSize: 'clamp(2.5rem, 7vw, 5.25rem)',
              textWrap: 'balance',
              background: 'linear-gradient(90deg, #FFD700 0%, #FFF3B0 50%, #FFD700 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter: 'drop-shadow(0 0 24px rgba(255, 215, 0, 0.45))',
            }}
          >
            ABHYUDAYA
          </h1>

          <p className="text-base sm:text-xl font-bold text-white max-w-3xl mx-auto tracking-wide">
            {lang === 'id'
              ? 'Bukan Pioneer. Kami KSATRIA - Pembangun Peradaban Baru.'
              : 'Not Pioneers. We Are KSATRIA - Builders of a New Civilization.'}
          </p>

          <p className="text-sm sm:text-base font-medium text-[#7DD3FC] max-w-2xl mx-auto">
            {lang === 'id'
              ? 'Web4 Pertama di Dunia · Mata Uang Berjaminan Aset Nyata · Fee 0 · Korupsi 0%'
              : 'World’s First Web4 · Real-Asset Backed Currency · 0 Fee · 0% Corruption'}
          </p>

          {/* 3 Futuristic Glass Cards: 1 ABH = 1 Kg Beras | 1 L Air | 1 kWh Listrik */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 max-w-3xl mx-auto pt-2">
            <div className="relative overflow-hidden rounded-[20px] px-4 py-4 bg-white/5 backdrop-blur-md border border-[#FFD700]/40 shadow-[0_0_24px_rgba(255,215,0,0.14)] hover:-translate-y-1 transition-all duration-200 flex items-center justify-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FFD700]/15 border border-[#FFD700]/50 flex items-center justify-center text-[#FFD700] shrink-0">
                <Wheat className="w-5 h-5" />
              </div>
              <span className="font-mono-tabular text-sm sm:text-base font-extrabold text-white">
                {lang === 'id' ? '1 ABH = 1 Kg Beras' : '1 ABH = 1 Kg Rice'}
              </span>
            </div>

            <div className="relative overflow-hidden rounded-[20px] px-4 py-4 bg-white/5 backdrop-blur-md border border-[#00E5FF]/45 shadow-[0_0_24px_rgba(0,229,255,0.16)] hover:-translate-y-1 transition-all duration-200 flex items-center justify-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#00E5FF]/15 border border-[#00E5FF]/55 flex items-center justify-center text-[#00E5FF] shrink-0">
                <Droplets className="w-5 h-5" />
              </div>
              <span className="font-mono-tabular text-sm sm:text-base font-extrabold text-white">
                {lang === 'id' ? '1 ABH = 1 L Air' : '1 ABH = 1 L Water'}
              </span>
            </div>

            <div className="relative overflow-hidden rounded-[20px] px-4 py-4 bg-white/5 backdrop-blur-md border border-emerald-400/45 shadow-[0_0_24px_rgba(16,185,129,0.16)] hover:-translate-y-1 transition-all duration-200 flex items-center justify-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-400/15 border border-emerald-400/55 flex items-center justify-center text-emerald-300 shrink-0">
                <Zap className="w-5 h-5" />
              </div>
              <span className="font-mono-tabular text-sm sm:text-base font-extrabold text-white">
                {lang === 'id' ? '1 ABH = 1 kWh Listrik' : '1 ABH = 1 kWh Power'}
              </span>
            </div>
          </div>

          {/* Hologram Logged-In User Balance Box */}
          {isLoggedIn && (
            <div className="max-w-2xl mx-auto pt-2">
              <div
                onClick={() => openSuperAppTab('wallet')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') openSuperAppTab('wallet');
                }}
                className="relative overflow-hidden rounded-[20px] p-5 sm:p-6 bg-gradient-to-br from-[#050A12]/90 via-[#0A1428]/90 to-[#050A12]/90 backdrop-blur-xl border border-[#FFD700]/65 shadow-[0_0_32px_rgba(255,215,0,0.22),0_0_24px_rgba(0,229,255,0.18)] hover:-translate-y-1 transition-all duration-200 cursor-pointer text-left"
              >
                {/* 3s Shimmer Sweep */}
                <div
                  aria-hidden="true"
                  className="ksatria-shimmer-sweep absolute -inset-y-10 left-0 w-24 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(90deg, transparent 0%, rgba(255,215,0,0.22) 45%, rgba(0,229,255,0.2) 60%, transparent 100%)',
                  }}
                />
                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <KsatriaAvatar
                      src={profile.avatarDataUrl}
                      name={displayName}
                      sizeClass="w-12 h-12 sm:w-14 sm:h-14"
                      textClass="text-lg"
                      roundedClass="rounded-xl"
                      borderClass="border-2 border-[#00E5FF]"
                    />
                    <div className="min-w-0 space-y-1">
                      <p className="text-[11px] font-mono-tabular font-bold tracking-wider text-[#00E5FF]">
                        {lang === 'id' ? 'SALDO KSATRIA AKTIF' : 'ACTIVE KSATRIA BALANCE'}
                      </p>
                      <p className="font-display text-sm sm:text-base font-extrabold text-white break-words">
                        {displayName} - {ksatriaCode} {isFounder ? '👑 FOUNDER' : ''} -{' '}
                        <span className="text-[#FFD700]">{balanceAbh} ABH</span>
                      </p>
                    </div>
                  </div>
                  <div className="sm:text-right shrink-0">
                    <div className="font-mono-tabular text-3xl sm:text-4xl font-black text-[#FFD700] drop-shadow-[0_0_16px_rgba(255,215,0,0.55)]">
                      <CountUpNumber value={balanceAbh} />{' '}
                      <span className="text-lg text-[#FFF3B0]">ABH</span>
                    </div>
                    <p className="text-[11px] text-[#7DD3FC] font-medium">
                      {lang === 'id'
                        ? `= ${balanceAbh} Kg Beras · Klik buka Wallet →`
                        : `= ${balanceAbh} Kg Rice · Open Wallet →`}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Primary Gold & Secondary Cyan CTA Buttons */}
          <div className="pt-2 flex flex-col items-center gap-4">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
              {isLoggedIn ? (
                <button
                  type="button"
                  onClick={() => openSuperAppTab('home')}
                  className="btn-gold-holo w-full sm:w-auto px-8 py-4 text-base sm:text-lg rounded-2xl cursor-pointer min-h-[54px]"
                >
                  {lang === 'id' ? 'Masuk Dashboard Super-App' : 'Enter Super-App Dashboard'}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setShowJoinModal(true)}
                    className="btn-gold-holo w-full sm:w-auto px-8 py-4 text-base sm:text-lg rounded-2xl cursor-pointer min-h-[54px]"
                  >
                    {lang === 'id' ? 'Jadi KSATRIA - Gratis' : 'Become KSATRIA - Free'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowLoginModal(true)}
                    className="w-full sm:w-auto px-7 py-4 text-base font-bold text-[#00E5FF] border-2 border-[#00E5FF]/80 bg-[#050A12]/40 hover:bg-[#00E5FF]/15 shadow-[0_0_20px_rgba(0,229,255,0.2)] rounded-2xl transition-all active:scale-[0.98] cursor-pointer min-h-[54px]"
                  >
                    {lang === 'id' ? 'Masuk' : 'Sign In'}
                  </button>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => openSuperAppTab('scan')}
              className="text-sm font-semibold text-[#7DD3FC] hover:text-[#00E5FF] underline underline-offset-4 cursor-pointer py-1"
            >
              {lang === 'id'
                ? 'Lihat Bukti Transaksi Live di SCAN'
                : 'View Live Transaction Proof on SCAN'}
            </button>
          </div>
        </div>
      </section>

      {/* STRIP BUKTI LIVE (Social Proof Bar right below Hero) */}
      <div className="bg-sky-900 dark:bg-[#071122]/90 text-white border-y border-sky-800 dark:border-[#00E5FF]/30 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <p className="text-center font-mono-tabular text-xs sm:text-sm font-semibold tracking-wide text-sky-50 dark:text-[#E0F2FE]">
            {transactions.length}+ {lang === 'id' ? 'Transaksi Live' : 'Live Transactions'}
            <span className="mx-2 text-[#FFD700]">|</span>
            Fee 0 ABH
            <span className="mx-2 text-[#FFD700]">|</span>
            {lang === 'id' ? 'Petani Subak Nusantara Terhubung' : 'Subak Nusantara Farmers Connected'}
            <span className="mx-2 text-[#FFD700]">|</span>
            UBI +1 ABH / {lang === 'id' ? 'Hari' : 'Day'}
            <span className="mx-2 text-[#FFD700]">|</span>
            {balanceAbh} ABH = {balanceAbh} Kg {lang === 'id' ? 'Beras' : 'Rice'}
          </p>
        </div>
      </div>

      {/* SECTION CARA KERJA (3 Langkah Mudah) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-bold text-amber-800 dark:text-[#00E5FF] tracking-widest">
            {lang === 'id' ? 'CARA KERJA DALAM 30 DETIK' : 'HOW IT WORKS IN 30 SECONDS'}
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-[#FFD700] mt-1.5">
            {lang === 'id' ? 'Tiga Langkah Menjadi KSATRIA' : 'Three Steps to Become KSATRIA'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="holo-card relative overflow-hidden p-6 sm:p-7 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-800 dark:bg-[#FFD700]/15 dark:border dark:border-[#FFD700]/50 dark:text-[#FFD700] flex items-center justify-center">
              <UserCheck className="w-6 h-6" />
            </div>
            <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              1. {lang === 'id' ? 'Jadi KSATRIA - Daftar gratis 10 detik' : 'Become KSATRIA - Free 10s signup'}
            </h3>
            <p className="text-sm text-slate-600 dark:text-[#94A3B8] leading-relaxed">
              {lang === 'id'
                ? 'Langsung terima Digital Soul abadi (DS-KSATRIA-001) dan saldo awal tanpa biaya sepeser pun.'
                : 'Instantly receive an eternal Digital Soul (DS-KSATRIA-001) and starting balance at zero cost.'}
            </p>
          </div>

          <div className="holo-card-cyan relative overflow-hidden p-6 sm:p-7 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-sky-100 text-sky-800 dark:bg-[#00E5FF]/15 dark:border dark:border-[#00E5FF]/50 dark:text-[#00E5FF] flex items-center justify-center">
              <Coins className="w-6 h-6" />
            </div>
            <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              2. {lang === 'id' ? 'Klaim UBI +1 ABH Setiap Hari' : 'Claim +1 ABH UBI Every Day'}
            </h3>
            <p className="text-sm text-slate-600 dark:text-[#94A3B8] leading-relaxed">
              {lang === 'id'
                ? 'Jaga Streak UBI 7 hari berturut-turut untuk bonus tambahan +7 ABH yang dijamin cadangan pangan & energi nyata.'
                : 'Keep a 7-day UBI Streak for an automatic +7 ABH bonus backed by real rice, water, and electricity.'}
            </p>
          </div>

          <div className="holo-card relative overflow-hidden p-6 sm:p-7 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:border dark:border-emerald-400/50 dark:text-emerald-300 flex items-center justify-center">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              3. {lang === 'id' ? 'Belanja Langsung ke Petani Tanpa Tengkulak, Fee 0' : 'Shop Direct from Farmers, 0 Fee'}
            </h3>
            <p className="text-sm text-slate-600 dark:text-[#94A3B8] leading-relaxed">
              {lang === 'id'
                ? 'Bayar pakai QR atau beli langsung di Toko Petani. 100% hasil penjualan langsung diterima petani dalam 1 detik.'
                : 'Pay via QR or direct in Toko Petani. Growers receive 100% instant settlement with zero middlemen.'}
            </p>
          </div>
        </div>
      </section>

      {/* SECTION BUKTI SCAN LIVE (3 Transaksi Terakhir - Kartu Kaca Futuristik) */}
      <section className="bg-white dark:bg-[#050A12]/55 border-y border-slate-200 dark:border-[#FFD700]/20 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                {lang === 'id' ? 'BUKTI NYATA ANTI-KORUPSI' : 'LIVE ZERO-CORRUPTION PROOF'}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
                {lang === 'id'
                  ? '3 Transaksi Terakhir di ABHYUDAYA SCAN'
                  : 'Latest 3 Live Transactions on SCAN'}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => openSuperAppTab('scan')}
              className="btn-cyan-holo inline-flex items-center gap-2 px-5 py-3 text-sm rounded-xl cursor-pointer whitespace-nowrap"
            >
              <span>{lang === 'id' ? 'Buka Semua di SCAN' : 'View All on SCAN'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3.5">
            {latestThree.map((tx) => (
              <div
                key={tx.id}
                className="holo-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono-tabular font-extrabold text-amber-800 dark:text-[#FFD700]">
                      {tx.txCode}
                    </span>
                    <span aria-hidden="true" className="text-slate-400">
                      ·
                    </span>
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Terverifikasi ✅
                    </span>
                  </div>
                  <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    {lang === 'id' ? tx.titleId : tx.titleEn}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-[#94A3B8]">
                    {tx.from} → {tx.to}
                  </p>
                </div>

                <div className="sm:text-right shrink-0">
                  <p className="font-mono-tabular text-base sm:text-lg font-extrabold text-slate-900 dark:text-[#00E5FF]">
                    {tx.signedLabel}
                  </p>
                  <p className="font-mono-tabular text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    Fee 0 ABH
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION PETANI: Dari Luragung Untuk Dunia */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="holo-card overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 min-h-[260px] bg-emerald-50 dark:bg-[#07131A]">
            {!farmerImgErr ? (
              <img
                src={FARMER_IMAGE}
                alt="Petani Indonesia tersenyum memegang hasil panen segar"
                referrerPolicy="no-referrer"
                onError={() => setFarmerImgErr(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-8">
                <Sprout className="w-12 h-12 text-emerald-700 dark:text-emerald-400" />
              </div>
            )}
          </div>

          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-4">
            <p className="text-xs font-bold text-emerald-800 dark:text-emerald-400 tracking-wide">
              {lang === 'id' ? 'KISAH NYATA TOKO PETANI' : 'FARMERS DIRECT STORY'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
              {lang === 'id'
                ? 'Dari Luragung Untuk Dunia - Petani Dapat Uang Langsung Tanpa Tengkulak'
                : 'From Luragung to the World - Farmers Receive Direct Payment With Zero Middlemen'}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-[#94A3B8] leading-relaxed">
              {lang === 'id'
                ? 'Biasanya petani kopi di Luragung dan petani padi di Subak Nusantara kehilangan hingga separuh keuntungan karena rantai tengkulak panjang. Di ABHYUDAYA, pembeli dari mana saja memindai QR atau klik Beli Langsung—dana ABH masuk ke tangan petani dalam 1 detik dengan Fee 0.'
                : 'Traditionally, coffee growers in Luragung and rice farmers in Subak lose half their harvest value to long broker chains. Inside ABHYUDAYA, buyers anywhere scan QR or buy direct—ABH settles directly to farmers in 1 second with 0 Fee.'}
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => openSuperAppTab('market')}
                className="btn-gold-holo px-6 py-3.5 text-sm rounded-xl cursor-pointer"
              >
                {lang === 'id' ? 'Belanja di Toko Petani Sekarang' : 'Shop Toko Petani Now'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMainView('leaderboard');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="btn-cyan-holo inline-flex items-center gap-2 px-5 py-3.5 text-sm rounded-xl cursor-pointer"
              >
                <Trophy className="w-4 h-4" />
                <span>{lang === 'id' ? 'Lihat Peringkat KSATRIA' : 'View KSATRIA Leaderboard'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* COMPACT 8-LAYER INTELLIGENCE EXPLORER */}
      <section className="bg-white dark:bg-[#050A12]/55 border-t border-slate-200 dark:border-[#FFD700]/20 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="max-w-2xl">
            <p className="text-xs font-bold text-sky-800 dark:text-[#00E5FF]">
              {lang === 'id' ? 'TEKNOLOGI INTI WEB4' : 'CORE WEB4 ARCHITECTURE'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-[#FFD700] mt-1">
              {lang === 'id'
                ? '8 Lapis Kecerdasan Penjaga Peradaban'
                : '8 Intelligence Layers Guarding Civilization'}
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
            {INTELLIGENCE_LAYERS.map((l) => {
              const active = l.level === selectedLayerLevel;
              return (
                <button
                  key={l.level}
                  type="button"
                  onClick={() => setSelectedLayerLevel(l.level)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer active:scale-[0.98] ${
                    active
                      ? 'bg-sky-700 border-sky-700 text-white dark:bg-[#00E5FF]/20 dark:border-[#00E5FF] dark:text-white dark:shadow-[0_0_16px_rgba(0,229,255,0.28)]'
                      : 'bg-[#FDFCF9] border-slate-200 text-slate-900 hover:border-amber-400 dark:bg-white/5 dark:border-white/15 dark:text-slate-200 dark:hover:border-[#FFD700]/60'
                  }`}
                >
                  <div
                    className={`font-mono-tabular text-xs font-bold ${
                      active
                        ? 'text-amber-300 dark:text-[#FFD700]'
                        : 'text-amber-800 dark:text-[#FFD700]'
                    }`}
                  >
                    Lapis {l.level}
                  </div>
                  <div className="text-xs font-bold mt-0.5 truncate">{l.code}</div>
                </button>
              );
            })}
          </div>

          <div className="holo-card-cyan p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-[#FFD700]">
                <Layers className="w-4 h-4" />
                <span>
                  Lapis {selectedLayer.level} · {selectedLayer.code}
                </span>
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {lang === 'id' ? selectedLayer.nameId : selectedLayer.nameEn}
              </h3>
              <p className="text-sm text-slate-600 dark:text-[#94A3B8]">
                {lang === 'id' ? selectedLayer.smpLineId : selectedLayer.smpLineEn}
              </p>
            </div>
            <button
              type="button"
              onClick={() => openSuperAppTab('home')}
              className="btn-gold-holo px-5 py-3 text-sm rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
            >
              {lang === 'id' ? 'Masuk Dashboard Super-App' : 'Enter Super-App Dashboard'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
