import React, { useState } from 'react';
import {
  ArrowRight,
  Coins,
  Layers,
  ShieldCheck,
  ShoppingBag,
  Sprout,
  Trophy,
  UserCheck,
  X,
} from 'lucide-react';
import { useAbhyudaya } from '../context/AbhyudayaContext';
import {
  FARMER_IMAGE,
  HERO_IMAGE,
  INTELLIGENCE_LAYERS,
} from '../data/initialData';

export const LandingView: React.FC = () => {
  const {
    lang,
    setLang,
    setMainView,
    openSuperAppTab,
    joinAsAbhyudayan,
    transactions,
    balanceAbh,
    invitedFromRef,
  } = useAbhyudaya();

  const [showJoinModal, setShowJoinModal] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [selectedLayerLevel, setSelectedLayerLevel] = useState<number>(8);
  const [heroImgErr, setHeroImgErr] = useState(false);
  const [farmerImgErr, setFarmerImgErr] = useState(false);

  const latestThree = transactions.slice(0, 3);
  const selectedLayer =
    INTELLIGENCE_LAYERS.find((l) => l.level === selectedLayerLevel) ?? INTELLIGENCE_LAYERS[7];

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowJoinModal(false);
    joinAsAbhyudayan(nameInput);
  };

  return (
    <div className="bg-[#FDFCF9] text-slate-900">
      {/* Sub-Header Official Subtitle & Language Switcher */}
      <div className="bg-white border-b border-amber-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs sm:text-sm font-semibold text-slate-800">
            {lang === 'id'
              ? 'Peradaban Yang Makmur, Sejahtera, Damai dan Sentosa · v2.0 The ABHYUDAYAN Era'
              : 'A Prosperous, Peaceful, Abundant Civilization · v2.0 The ABHYUDAYAN Era'}
          </p>

          <div
            className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200"
            role="group"
            aria-label="Language switcher"
          >
            <button
              type="button"
              onClick={() => setLang('id')}
              className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer ${
                lang === 'id' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Indonesia
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer ${
                lang === 'en' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              English
            </button>
          </div>
        </div>
      </div>

      {/* HERO SECTION: Full-bleed Background of Futuristic Terraced Sunrise City with Dark Overlay */}
      <section className="relative w-full overflow-hidden bg-slate-950">
        {!heroImgErr && (
          <img
            src={HERO_IMAGE}
            alt="Kota masa depan ABHYUDAYA dengan sawah terasering dan matahari terbit"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgErr(true)}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-950/65 to-slate-950/85" />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28 text-center text-white space-y-6">
          {invitedFromRef && (
            <p className="text-xs sm:text-sm font-semibold text-amber-300">
              {lang === 'id'
                ? `Anda diundang oleh ${invitedFromRef} (+5 ABH Bonus Referral)`
                : `Invited by ${invitedFromRef} (+5 ABH Referral Bonus)`}
            </p>
          )}

          <p className="text-xs sm:text-sm font-bold tracking-wider text-sky-300">
            {lang === 'id'
              ? 'Bukan Pioneer. Kami ABHYUDAYAN - Pembangun Peradaban Baru.'
              : 'Not Pioneers. We Are ABHYUDAYAN - Builders of a New Civilization.'}
          </p>

          <h1
            className="font-display font-extrabold tracking-tight text-white leading-none"
            style={{ fontSize: 'clamp(2.75rem, 6.5vw, 5.25rem)', textWrap: 'balance' }}
          >
            ABHYUDAYA
          </h1>

          <p className="text-lg sm:text-2xl font-semibold text-amber-100 max-w-3xl mx-auto leading-snug">
            {lang === 'id'
              ? 'Web4 Pertama di Dunia. 1 ABH = 1 Kg Beras + 1 L Air + 1 kWh Listrik.'
              : 'World’s First Web4. 1 ABH = 1 Kg Rice + 1 L Water + 1 kWh Electricity.'}
          </p>

          {/* SINGLE PRIMARY CTA + Small SCAN Link Below */}
          <div className="pt-3 flex flex-col items-center gap-3.5">
            <button
              type="button"
              onClick={() => setShowJoinModal(true)}
              className="w-full sm:w-auto px-7 sm:px-9 py-4 sm:py-4.5 text-base sm:text-lg font-extrabold text-slate-950 bg-[#FFD700] hover:bg-amber-300 rounded-2xl shadow-lg transition-transform active:scale-[0.99] cursor-pointer min-h-[54px]"
            >
              {lang === 'id'
                ? 'Coba Gratis, Dapet 100 ABH - Jadi ABHYUDAYAN'
                : 'Try Free, Get 100 ABH - Become ABHYUDAYAN'}
            </button>

            <button
              type="button"
              onClick={() => openSuperAppTab('scan')}
              className="text-sm sm:text-base font-semibold text-sky-200 hover:text-white underline underline-offset-4 cursor-pointer py-1"
            >
              {lang === 'id' ? 'Lihat Bukti Transaksi Live di SCAN' : 'View Live Transaction Proof on SCAN'}
            </button>
          </div>
        </div>
      </section>

      {/* STRIP BUKTI LIVE (Social Proof Bar right below Hero) */}
      <div className="bg-sky-900 text-white border-y border-sky-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <p className="text-center font-mono-tabular text-xs sm:text-sm font-semibold tracking-wide text-sky-50">
            {transactions.length}+ {lang === 'id' ? 'Transaksi Live' : 'Live Transactions'}
            <span className="mx-2 text-amber-300">|</span>
            Fee 0 ABH
            <span className="mx-2 text-amber-300">|</span>
            {lang === 'id' ? 'Petani Subak Nusantara Terhubung' : 'Subak Nusantara Farmers Connected'}
            <span className="mx-2 text-amber-300">|</span>
            UBI +1 ABH / {lang === 'id' ? 'Hari' : 'Day'}
            <span className="mx-2 text-amber-300">|</span>
            {balanceAbh} ABH = {balanceAbh} Kg {lang === 'id' ? 'Beras' : 'Rice'}
          </p>
        </div>
      </div>

      {/* SECTION CARA KERJA (3 Langkah Mudah) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-bold text-amber-800 tracking-wide">
            {lang === 'id' ? 'CARA KERJA DALAM 30 DETIK' : 'HOW IT WORKS IN 30 SECONDS'}
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900 mt-1.5">
            {lang === 'id' ? 'Tiga Langkah Menjadi ABHYUDAYAN' : 'Three Steps to Become ABHYUDAYAN'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
              <UserCheck className="w-6 h-6" />
            </div>
            <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900">
              1. {lang === 'id' ? 'Jadi ABHYUDAYAN - Daftar gratis 10 detik' : 'Become ABHYUDAYAN - Free 10s signup'}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              {lang === 'id'
                ? 'Langsung terima Digital Soul abadi (DS-ABHYUDAYAN-001) dan saldo awal tanpa biaya sepeser pun.'
                : 'Instantly receive an eternal Digital Soul (DS-ABHYUDAYAN-001) and starting balance at zero cost.'}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-sky-100 text-sky-800 flex items-center justify-center">
              <Coins className="w-6 h-6" />
            </div>
            <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900">
              2. {lang === 'id' ? 'Klaim UBI +1 ABH Setiap Hari' : 'Claim +1 ABH UBI Every Day'}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              {lang === 'id'
                ? 'Jaga Streak UBI 7 hari berturut-turut untuk bonus tambahan +7 ABH yang dijamin cadangan pangan & energi nyata.'
                : 'Keep a 7-day UBI Streak for an automatic +7 ABH bonus backed by real rice, water, and electricity.'}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900">
              3. {lang === 'id' ? 'Belanja Langsung ke Petani Tanpa Tengkulak, Fee 0' : 'Shop Direct from Farmers, 0 Fee'}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              {lang === 'id'
                ? 'Bayar pakai QR atau beli langsung di Toko Petani. 100% hasil penjualan langsung diterima petani dalam 1 detik.'
                : 'Pay via QR or direct in Toko Petani. Growers receive 100% instant settlement with zero middlemen.'}
            </p>
          </div>
        </div>
      </section>

      {/* SECTION BUKTI SCAN LIVE (3 Transaksi Terakhir) */}
      <section className="bg-white border-y border-slate-200 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-emerald-700">
                {lang === 'id' ? 'BUKTI NYATA ANTI-KORUPSI' : 'LIVE ZERO-CORRUPTION PROOF'}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                {lang === 'id' ? '3 Transaksi Terakhir di ABHYUDAYA SCAN' : 'Latest 3 Live Transactions on SCAN'}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => openSuperAppTab('scan')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-sky-900 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl cursor-pointer whitespace-nowrap"
            >
              <span>{lang === 'id' ? 'Buka Semua di SCAN' : 'View All on SCAN'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="divide-y divide-slate-200 border border-slate-200 rounded-2xl bg-[#FDFCF9] overflow-hidden">
            {latestThree.map((tx) => (
              <div
                key={tx.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono-tabular font-extrabold text-amber-800">{tx.txCode}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-emerald-700 inline-flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Terverifikasi ABHYUDAYAN
                    </span>
                  </div>
                  <p className="text-sm sm:text-base font-bold text-slate-900">
                    {lang === 'id' ? tx.titleId : tx.titleEn}
                  </p>
                  <p className="text-xs text-slate-600">
                    {tx.from} → {tx.to}
                  </p>
                </div>

                <div className="sm:text-right shrink-0">
                  <p className="font-mono-tabular text-base sm:text-lg font-extrabold text-slate-900">
                    {tx.signedLabel}
                  </p>
                  <p className="font-mono-tabular text-xs font-semibold text-emerald-700">Fee 0 ABH</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION PETANI: Dari Luragung Untuk Dunia */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="bg-white border border-amber-300/80 rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 min-h-[260px] bg-emerald-50">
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
                <Sprout className="w-12 h-12 text-emerald-700" />
              </div>
            )}
          </div>

          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-4">
            <p className="text-xs font-bold text-emerald-800 tracking-wide">
              {lang === 'id' ? 'KISAH NYATA TOKO PETANI' : 'FARMERS DIRECT STORY'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
              {lang === 'id'
                ? 'Dari Luragung Untuk Dunia - Petani Dapat Uang Langsung Tanpa Tengkulak'
                : 'From Luragung to the World - Farmers Receive Direct Payment With Zero Middlemen'}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {lang === 'id'
                ? 'Biasanya petani kopi di Luragung dan petani padi di Subak Nusantara kehilangan hingga separuh keuntungan karena rantai tengkulak panjang. Di ABHYUDAYA, pembeli dari mana saja memindai QR atau klik Beli Langsung—dana ABH masuk ke tangan petani dalam 1 detik dengan Fee 0.'
                : 'Traditionally, coffee growers in Luragung and rice farmers in Subak lose half their harvest value to long broker chains. Inside ABHYUDAYA, buyers anywhere scan QR or buy direct—ABH settles directly to farmers in 1 second with 0 Fee.'}
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => openSuperAppTab('market')}
                className="px-6 py-3.5 text-sm font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl transition-colors cursor-pointer"
              >
                {lang === 'id' ? 'Belanja di Toko Petani Sekarang' : 'Shop Toko Petani Now'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMainView('leaderboard');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-bold text-amber-950 bg-amber-100 hover:bg-amber-200 rounded-xl transition-colors cursor-pointer"
              >
                <Trophy className="w-4 h-4" />
                <span>{lang === 'id' ? 'Lihat Peringkat ABHYUDAYAN' : 'View ABHYUDAYAN Leaderboard'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* COMPACT 8-LAYER INTELLIGENCE EXPLORER */}
      <section className="bg-white border-t border-slate-200 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="max-w-2xl">
            <p className="text-xs font-bold text-sky-800">
              {lang === 'id' ? 'TEKNOLOGI INTI WEB4' : 'CORE WEB4 ARCHITECTURE'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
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
                  className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                    active ? 'bg-sky-700 border-sky-700 text-white' : 'bg-[#FDFCF9] border-slate-200 text-slate-900 hover:border-amber-400'
                  }`}
                >
                  <div className={`font-mono-tabular text-xs font-bold ${active ? 'text-amber-300' : 'text-amber-800'}`}>
                    Lapis {l.level}
                  </div>
                  <div className="text-xs font-bold mt-0.5 truncate">{l.code}</div>
                </button>
              );
            })}
          </div>

          <div className="bg-[#FDFCF9] border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-800">
                <Layers className="w-4 h-4" />
                <span>Lapis {selectedLayer.level} · {selectedLayer.code}</span>
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                {lang === 'id' ? selectedLayer.nameId : selectedLayer.nameEn}
              </h3>
              <p className="text-sm text-slate-600">
                {lang === 'id' ? selectedLayer.smpLineId : selectedLayer.smpLineEn}
              </p>
            </div>
            <button
              type="button"
              onClick={() => openSuperAppTab('home')}
              className="px-5 py-3 text-sm font-bold text-white bg-sky-700 hover:bg-sky-800 rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
            >
              {lang === 'id' ? 'Masuk Dashboard Super-App' : 'Enter Super-App Dashboard'}
            </button>
          </div>
        </div>
      </section>

      {/* TAHAP 1 - GABUNG CEPAT MODAL */}
      {showJoinModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-amber-300 rounded-2xl max-w-md w-full p-6 sm:p-7 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-amber-800">TAHAP 1 · GABUNG CEPAT</p>
                <h3 className="font-display text-xl font-extrabold text-slate-900 mt-0.5">
                  {lang === 'id' ? 'Gabung Jadi ABHYUDAYAN' : 'Join as ABHYUDAYAN'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowJoinModal(false)}
                aria-label="Tutup"
                className="p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              {lang === 'id'
                ? 'Langsung masuk ke dashboard dengan saldo 101 ABH & Digital Soul DS-ABHYUDAYAN-001. Setelah masuk, kamu bisa melengkapi profil untuk bonus +5 ABH.'
                : 'Enter the dashboard immediately with 101 ABH and DS-ABHYUDAYAN-001. Then optionally complete your profile for a +5 ABH bonus.'}
            </p>

            <form onSubmit={handleJoinSubmit} className="space-y-4">
              <div>
                <label className="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">
                  {lang === 'id'
                    ? 'Nama Panggilan ABHYUDAYAN (Opsional)'
                    : 'Your ABHYUDAYAN Nickname (Optional)'}
                </label>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Contoh: ABHYUDAYAN #001"
                  className="w-full px-4 py-3 text-base bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-5 text-base font-extrabold text-slate-950 bg-[#FFD700] hover:bg-amber-300 rounded-xl transition-colors cursor-pointer min-h-[50px]"
              >
                {lang === 'id' ? 'Masuk & Klaim Akses ABHYUDAYAN' : 'Enter & Activate ABHYUDAYAN'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
