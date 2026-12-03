import React, { useRef, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Camera,
  Check,
  Coins,
  Copy,
  CreditCard,
  Droplets,
  Flame,
  History,
  MapPin,
  PackageCheck,
  QrCode,
  Send,
  ShieldCheck,
  Truck,
  Users,
  Wheat,
  Zap,
} from 'lucide-react';
import { useAbhyudaya } from '../../context/AbhyudayaContext';
import { RedeemItemType } from '../../types/abhyudaya';
import { QrPaymentModal } from '../QrPaymentModal';
import { PinConfirmModal } from '../PinConfirmModal';
import { KsatriaAvatar } from '../KsatriaAvatar';
import { KsatriaIdCardModal } from '../KsatriaIdCardModal';
import { CountUpNumber } from '../CountUpNumber';

export const WalletTab: React.FC = () => {
  const {
    lang,
    digitalSoulId,
    ksatriaCode,
    isFounder,
    citizenName,
    profile,
    balanceAbh,
    balanceHistory,
    transactions,
    streakDays,
    claimedToday,
    referralLink,
    referralCount,
    claimDailyUbi,
    simulateReferralJoin,
    sendAbh,
    redeemOrders,
    redeemRealBenefit,
    advanceRedeemStatus,
    openSuperAppTab,
    setMainView,
  } = useAbhyudaya();

  const [recipient, setRecipient] = useState('Kelompok Tani Subak Nusantara');
  const [amount, setAmount] = useState('2');
  const [note, setNote] = useState(lang === 'id' ? 'Dukungan Panen' : 'Harvest Support');
  const [friendNameInput, setFriendNameInput] = useState('');
  const [copiedRef, setCopiedRef] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrModalMode, setQrModalMode] = useState<'show' | 'scan'>('show');
  const [idCardOpen, setIdCardOpen] = useState(false);
  const [pendingPinAction, setPendingPinAction] = useState<
    'send' | 'ubi-today' | 'ubi-simulate' | 'redeem' | null
  >(null);
  const [pendingRedeemItem, setPendingRedeemItem] = useState<RedeemItemType | null>(null);

  const sendSectionRef = useRef<HTMLElement | null>(null);

  const parsedAmount = Number(amount) || 0;
  const streakPercent = Math.min(100, Math.max(8, Math.round((streakDays / 7) * 100)));
  const recentTxs = transactions.slice(0, 7);

  // Mini SVG Balance Chart Coordinates
  const maxVal = Math.max(...balanceHistory, 105);
  const minVal = Math.min(...balanceHistory, 95);
  const range = Math.max(1, maxVal - minVal);
  const chartPoints = balanceHistory
    .map((val, idx) => {
      const x = balanceHistory.length <= 1 ? 120 : (idx / (balanceHistory.length - 1)) * 220 + 10;
      const y = 52 - ((val - minVal) / range) * 40;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const handleCopyReferral = () => {
    try {
      navigator.clipboard.writeText(`https://${referralLink}`);
      setCopiedRef(true);
      window.setTimeout(() => setCopiedRef(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const executeTransfer = () => {
    const ok = sendAbh(recipient, parsedAmount, note);
    if (ok) setAmount('2');
  };

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    setPendingPinAction('send');
  };

  const handleUbiAction = (advanceDay: boolean) => {
    setPendingPinAction(advanceDay ? 'ubi-simulate' : 'ubi-today');
  };

  const scrollToSend = () => {
    sendSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="space-y-6">
      {/* Row 1: Hologram Main Balance Card + Glowing Gold UBI Streak */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 relative overflow-hidden rounded-[20px] p-6 sm:p-7 space-y-5 bg-white dark:bg-gradient-to-br dark:from-[#050A12] dark:via-[#0A1428] dark:to-[#070E1C] border border-amber-300 dark:border-[#FFD700]/55 shadow-sm dark:shadow-[0_0_34px_rgba(255,215,0,0.16)]">
          {/* Shimmer sweep overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-[20px]"
          >
            <div className="hidden dark:block ksatria-shimmer-sweep absolute -top-1/2 -left-1/3 w-1/3 h-[200%] bg-gradient-to-r from-transparent via-[#FFD700]/10 to-transparent" />
          </div>

          <div className="relative flex items-start justify-between gap-4 border-b border-slate-100 dark:border-[#FFD700]/20 pb-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <KsatriaAvatar
                src={profile.avatarDataUrl}
                name={profile.fullName || citizenName}
                sizeClass="w-12 h-12 sm:w-14 sm:h-14"
                textClass="text-lg"
                roundedClass="rounded-xl"
                borderClass="border-2 border-amber-400 dark:border-[#FFD700] dark:shadow-[0_0_16px_rgba(0,229,255,0.35)]"
              />
              <div className="space-y-1 min-w-0">
                <p className="text-[11px] font-bold tracking-widest uppercase text-amber-800 dark:text-[#00E5FF]">
                  WEB4 DIGITAL SOUL WALLET
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                    {profile.fullName || citizenName}
                  </h2>
                  {isFounder && (
                    <span className="founder-gold-pulse inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-gradient-to-r from-[#FFD700] via-[#FFF3B0] to-[#FFD700] border border-amber-500 text-xs font-extrabold text-slate-950">
                      👑 FOUNDER
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono-tabular font-bold text-slate-700 dark:text-[#00E5FF]">
                    {ksatriaCode} · {digitalSoulId}
                  </span>
                  {isFounder && (
                    <span className="px-2.5 py-0.5 rounded-lg bg-amber-50 dark:bg-[#FFD700]/15 border border-amber-300 dark:border-[#FFD700]/45 font-bold text-amber-950 dark:text-[#FFF3B0]">
                      {profile.ksatriaRole || 'FOUNDER - Pendiri ABHYUDAYA'}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <ShieldCheck className="w-7 h-7 text-sky-700 dark:text-[#00E5FF] shrink-0" />
          </div>

          <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-[#94A3B8]">
                {lang === 'id' ? 'Saldo KSATRIA Aktif' : 'Active KSATRIA Balance'}
              </p>
              <p className="font-mono-tabular text-4xl sm:text-5xl font-black mt-1 tracking-tight text-gold-gradient">
                <CountUpNumber value={balanceAbh} />{' '}
                <span className="text-2xl sm:text-3xl text-amber-700 dark:text-[#FFF3B0]">ABH</span>
              </p>
            </div>

            {/* Mini Balance Growth Chart */}
            <div className="bg-[#FDFCF9] dark:bg-white/[0.04] border border-slate-200 dark:border-[#00E5FF]/25 rounded-xl p-3">
              <p className="text-[11px] font-semibold text-slate-500 dark:text-[#94A3B8] mb-1">
                {lang === 'id' ? 'Grafik Pertumbuhan Saldo' : 'Balance Growth'}
              </p>
              <svg viewBox="0 0 240 60" className="w-full h-14 overflow-visible" aria-label="Balance chart">
                <polyline
                  fill="none"
                  stroke="#00E5FF"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={chartPoints}
                />
              </svg>
            </div>
          </div>

          {/* Real-Asset Parity */}
          <div className="relative bg-[#FDFCF9] dark:bg-white/[0.04] border border-slate-200 dark:border-[#FFD700]/25 rounded-xl p-4 space-y-2.5">
            <p className="text-xs font-bold text-slate-700 dark:text-[#FFF3B0]">
              {lang === 'id'
                ? `Setara: ${balanceAbh} Kg Beras + ${balanceAbh} L Air + ${balanceAbh} kWh`
                : `Backed by: ${balanceAbh} Kg Rice + ${balanceAbh} L Water + ${balanceAbh} kWh`}
            </p>
            <div className="grid grid-cols-3 gap-2 text-xs font-bold">
              <div className="flex items-center gap-1.5 text-amber-900 dark:text-[#FFD700] bg-amber-50 dark:bg-[#FFD700]/10 border border-amber-200 dark:border-[#FFD700]/30 rounded-lg px-2.5 py-2">
                <Wheat className="w-4 h-4 shrink-0" />
                <span className="font-mono-tabular truncate">{balanceAbh} Kg Beras</span>
              </div>
              <div className="flex items-center gap-1.5 text-sky-900 dark:text-[#00E5FF] bg-sky-50 dark:bg-[#00E5FF]/10 border border-sky-200 dark:border-[#00E5FF]/30 rounded-lg px-2.5 py-2">
                <Droplets className="w-4 h-4 shrink-0" />
                <span className="font-mono-tabular truncate">{balanceAbh} L Air</span>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-900 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-400/30 rounded-lg px-2.5 py-2">
                <Zap className="w-4 h-4 shrink-0" />
                <span className="font-mono-tabular truncate">{balanceAbh} kWh</span>
              </div>
            </div>
            <p className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 pt-0.5">
              {lang === 'id'
                ? `Ketahanan Pangan Pribadi: Cukup untuk ±${Math.floor(balanceAbh / 0.5)} hari kebutuhan beras individu.`
                : `Personal Food Resilience: Covers ~${Math.floor(balanceAbh / 0.5)} days of daily rice supply.`}
            </p>
          </div>

          {/* Quick Actions: Kirim ABH, Klaim UBI, Lihat ID Card, Bayar QR, Scan QR Petani */}
          <div className="relative grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            <button
              type="button"
              onClick={scrollToSend}
              className="btn-gold-holo inline-flex items-center justify-center gap-1.5 py-3 px-3 text-xs font-extrabold rounded-xl cursor-pointer min-h-[46px]"
            >
              <Send className="w-3.5 h-3.5 shrink-0" />
              <span>{lang === 'id' ? 'Kirim ABH' : 'Send ABH'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleUbiAction(false)}
              className="btn-gold-holo inline-flex items-center justify-center gap-1.5 py-3 px-3 text-xs font-extrabold rounded-xl cursor-pointer min-h-[46px]"
            >
              <Coins className="w-3.5 h-3.5 shrink-0" />
              <span>{lang === 'id' ? 'Klaim UBI' : 'Claim UBI'}</span>
            </button>
            <button
              type="button"
              onClick={() => setIdCardOpen(true)}
              className="btn-cyan-holo inline-flex items-center justify-center gap-1.5 py-3 px-3 text-xs font-bold rounded-xl cursor-pointer min-h-[46px]"
            >
              <CreditCard className="w-3.5 h-3.5 shrink-0" />
              <span>{lang === 'id' ? 'Lihat ID Card' : 'ID Card'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setQrModalMode('show');
                setQrModalOpen(true);
              }}
              className="btn-cyan-holo inline-flex items-center justify-center gap-1.5 py-3 px-3 text-xs font-bold rounded-xl cursor-pointer min-h-[46px]"
            >
              <QrCode className="w-3.5 h-3.5 shrink-0" />
              <span>{lang === 'id' ? 'Bayar QR' : 'Pay QR'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setQrModalMode('scan');
                setQrModalOpen(true);
              }}
              className="col-span-2 sm:col-span-1 btn-cyan-holo inline-flex items-center justify-center gap-1.5 py-3 px-3 text-xs font-bold rounded-xl cursor-pointer min-h-[46px]"
            >
              <Camera className="w-3.5 h-3.5 shrink-0" />
              <span>{lang === 'id' ? 'Scan Petani' : 'Scan QR'}</span>
            </button>
          </div>
        </section>

        {/* Right: Glowing Gold UBI Streak Progress */}
        <section className="lg:col-span-5 holo-card p-6 space-y-5">
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-white/10 pb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-orange-700 dark:text-[#FFD700]">
                STREAK UBI HARIAN
              </p>
              <h2 className="font-display text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                {streakDays} / 7 Hari Berturut-turut 🔥
              </h2>
            </div>
            <Flame className="w-7 h-7 text-orange-600 dark:text-[#FFD700] shrink-0" />
          </div>

          {/* Glowing Gold Progress Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-slate-600 dark:text-[#94A3B8]">
                {lang === 'id' ? 'Progress Bonus +7 ABH' : 'Progress to +7 ABH Bonus'}
              </span>
              <span className="font-mono-tabular text-amber-800 dark:text-[#FFD700]">
                {streakDays}/7 ({streakPercent}%)
              </span>
            </div>
            <div className="w-full h-3.5 rounded-full bg-slate-200 dark:bg-[#050A12] border border-slate-300 dark:border-[#FFD700]/30 overflow-hidden p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#FFD700] via-[#FFF3B0] to-[#00E5FF] shadow-[0_0_14px_rgba(255,215,0,0.85)] transition-all duration-500"
                style={{ width: `${streakPercent}%` }}
              />
            </div>
          </div>

          <div className="bg-amber-50/80 dark:bg-[#FFD700]/10 border border-amber-300 dark:border-[#FFD700]/35 rounded-xl p-3.5 text-xs sm:text-sm font-semibold text-amber-950 dark:text-[#FFF3B0]">
            {claimedToday
              ? lang === 'id'
                ? `Streak hari ini terjaga (${streakDays}/7). Klaim penuh 7 hari untuk bonus otomatis +7 ABH!`
                : `Today’s streak secured (${streakDays}/7). Complete 7 days for an automatic +7 ABH bonus!`
              : lang === 'id'
              ? 'Klaim UBI hari ini untuk jaga streak kamu! (7 hari berturut-turut = Bonus +7 ABH)'
              : 'Claim UBI today to keep your streak alive! (7 days in a row = +7 ABH Bonus)'}
          </div>

          {/* 7-Day Mini Calendar */}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {[1, 2, 3, 4, 5, 6, 7].map((day) => {
              const filled = day <= streakDays;
              return (
                <div
                  key={day}
                  className={`rounded-xl border py-2.5 px-1 text-center transition-all ${
                    filled
                      ? 'bg-[#FFD700]/30 dark:bg-[#FFD700]/20 border-amber-500 dark:border-[#FFD700] text-amber-950 dark:text-[#FFD700] dark:shadow-[0_0_12px_rgba(255,215,0,0.28)]'
                      : 'bg-slate-50 dark:bg-white/[0.03] border-slate-200 dark:border-white/15 text-slate-400 dark:text-slate-500'
                  }`}
                >
                  <div className="text-[10px] font-bold">H{day}</div>
                  <div className="text-sm font-extrabold mt-0.5">
                    {filled ? '✓' : day === 7 ? '+7' : '•'}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => handleUbiAction(false)}
              className="btn-gold-holo w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 text-sm sm:text-base rounded-xl cursor-pointer min-h-[50px]"
            >
              <Coins className="w-5 h-5" />
              <span>
                {lang === 'id' ? 'Terima UBI +1 ABH Harian' : 'Claim Daily UBI +1 ABH'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleUbiAction(true)}
              className="btn-cyan-holo w-full py-2.5 px-4 text-xs rounded-xl cursor-pointer"
            >
              {lang === 'id'
                ? `Simulasi Klaim Hari Berikutnya (Hari ke-${streakDays >= 7 ? 1 : streakDays + 1} / Bonus +7 ABH)`
                : `Simulate Next Day Claim (Advance to Day ${streakDays >= 7 ? 1 : streakDays + 1})`}
            </button>
          </div>
        </section>
      </div>

      {/* V4.1: Tukar ABH ke Manfaat Nyata (Kirim ke Alamat Profil) + Pelacakan Pengiriman */}
      <section className="holo-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 dark:border-white/10 pb-4">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-[#FFD700]">
              PARITAS ASET NYATA · KIRIM KE ALAMAT KSATRIA
            </p>
            <h3 className="font-display text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
              {lang === 'id'
                ? 'Tukar ABH ke Beras, Air & Listrik Surya'
                : 'Redeem ABH for Real Rice, Clean Water & Solar Power'}
            </h3>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-[#94A3B8]">
              <MapPin className="w-3.5 h-3.5 text-sky-700 dark:text-[#00E5FF] shrink-0" />
              <span>
                {profile.village || profile.regency
                  ? [
                      profile.streetAddress,
                      profile.village ? `Desa ${profile.village}` : '',
                      profile.district ? `Kec. ${profile.district}` : '',
                      profile.regency ? `Kab. ${profile.regency}` : '',
                      profile.province,
                    ]
                      .filter(Boolean)
                      .join(', ')
                  : lang === 'id'
                  ? 'Alamat pengiriman belum lengkap'
                  : 'Delivery address not completed yet'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setMainView('profile');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="font-bold text-sky-800 dark:text-[#00E5FF] hover:underline cursor-pointer"
              >
                {lang === 'id' ? 'Ubah Alamat' : 'Edit Address'}
              </button>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/40 text-xs font-bold text-emerald-900 dark:text-emerald-300 self-start">
            <Truck className="w-4 h-4" />
            <span>{lang === 'id' ? 'Ongkir 0 ABH · Jaminan Paritas 1:1' : '0 ABH Shipping · 1:1 Parity'}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              type: 'rice' as RedeemItemType,
              title: lang === 'id' ? 'Beras Organik Subak (5 Kg)' : 'Subak Organic Rice (5 Kg)',
              desc: lang === 'id' ? 'Langsung dari lumbung petani ke pintu rumah Anda.' : 'Direct from farmer rice barns to your door.',
              cost: 5,
              badge: '5 Kg Beras',
              icon: Wheat,
              accent: 'text-amber-800 dark:text-[#FFD700] bg-amber-50 dark:bg-[#FFD700]/15 border-amber-200 dark:border-[#FFD700]/40',
            },
            {
              type: 'water' as RedeemItemType,
              title: lang === 'id' ? 'Air Minum Higienis (5 L)' : 'Clean Drinking Water (5 L)',
              desc: lang === 'id' ? 'Koperasi mata air pegunungan steril siap konsumsi.' : 'Sterile mountain spring water co-op supply.',
              cost: 5,
              badge: '5 Liter Air',
              icon: Droplets,
              accent: 'text-sky-800 dark:text-[#00E5FF] bg-sky-50 dark:bg-[#00E5FF]/15 border-sky-200 dark:border-[#00E5FF]/40',
            },
            {
              type: 'electricity' as RedeemItemType,
              title: lang === 'id' ? 'Token Listrik Surya (10 kWh)' : 'Solar Power Token (10 kWh)',
              desc: lang === 'id' ? 'Kode token kWh energi bersih aktif instan.' : 'Instant clean microgrid kWh power token.',
              cost: 10,
              badge: '10 kWh Listrik',
              icon: Zap,
              accent: 'text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-400/40',
            },
          ].map((item) => {
            const Icon = item.icon;
            const insufficient = balanceAbh < item.cost;
            return (
              <div
                key={item.type}
                className="rounded-2xl border border-slate-200 dark:border-white/15 bg-slate-50/75 dark:bg-white/[0.04] p-4 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${item.accent}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-mono-tabular text-xs font-extrabold px-2.5 py-1 rounded-lg bg-white dark:bg-[#050A12] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-[#FFD700]">
                      {item.cost} ABH
                    </span>
                  </div>
                  <div>
                    <h4 className="font-display text-base font-extrabold text-slate-900 dark:text-white">
                      {item.title}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-[#94A3B8] mt-1 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={insufficient}
                  onClick={() => {
                    setPendingRedeemItem(item.type);
                    setPendingPinAction('redeem');
                  }}
                  className="btn-gold-holo w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-extrabold rounded-xl cursor-pointer min-h-[44px] disabled:opacity-45"
                >
                  <PackageCheck className="w-4 h-4 shrink-0" />
                  <span>
                    {insufficient
                      ? lang === 'id'
                        ? `Butuh ${item.cost} ABH`
                        : `Need ${item.cost} ABH`
                      : lang === 'id'
                      ? `Tukar ${item.cost} ABH & Kirim`
                      : `Redeem ${item.cost} ABH`}
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Pelacakan Pengiriman Aktif */}
        {redeemOrders.length > 0 && (
          <div className="pt-2 border-t border-slate-100 dark:border-white/10 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-sky-800 dark:text-[#00E5FF]">
              {lang === 'id'
                ? `Pelacakan Pengiriman Manfaat (${redeemOrders.length})`
                : `Benefit Delivery Tracking (${redeemOrders.length})`}
            </p>
            <div className="space-y-3">
              {redeemOrders.slice(0, 4).map((order) => {
                const stepIndex =
                  order.status === 'processing' ? 1 : order.status === 'dispatched' ? 2 : 3;
                return (
                  <div
                    key={order.id}
                    className="rounded-xl border border-slate-200 dark:border-[#00E5FF]/30 bg-white dark:bg-[#050A12]/75 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-tabular text-xs font-extrabold text-amber-800 dark:text-[#FFD700]">
                            {order.orderCode}
                          </span>
                          <span className="text-xs text-slate-400">·</span>
                          <span className="text-xs font-mono-tabular text-slate-500 dark:text-[#94A3B8]">
                            {order.createdAt} ({order.etaLabel})
                          </span>
                        </div>
                        <h5 className="font-display text-sm sm:text-base font-extrabold text-slate-900 dark:text-white mt-0.5">
                          {lang === 'id' ? order.titleId : order.titleEn}
                        </h5>
                        <p className="text-xs text-slate-600 dark:text-[#94A3B8] mt-0.5">
                          {lang === 'id' ? 'Tujuan:' : 'Destination:'} {order.destinationAddress}
                        </p>
                      </div>

                      {order.status !== 'delivered' ? (
                        <button
                          type="button"
                          onClick={() => advanceRedeemStatus(order.id)}
                          className="btn-cyan-holo px-3 py-1.5 text-xs rounded-lg cursor-pointer shrink-0"
                        >
                          {order.status === 'processing'
                            ? lang === 'id'
                              ? 'Kirim Kurir Subak →'
                              : 'Dispatch Courier →'
                            : lang === 'id'
                            ? 'Konfirmasi Diterima ✓'
                            : 'Confirm Delivered ✓'}
                        </button>
                      ) : (
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/20 border border-emerald-300 dark:border-emerald-400/50 text-xs font-extrabold text-emerald-800 dark:text-emerald-300">
                          ✅ {lang === 'id' ? 'Selesai Diterima' : 'Delivered'}
                        </span>
                      )}
                    </div>

                    {/* 3-Step Delivery Progress Bar */}
                    <div className="grid grid-cols-3 gap-2 text-[11px] font-bold">
                      {[
                        { num: 1, label: lang === 'id' ? '1. Diproses Gudang' : '1. Processing' },
                        { num: 2, label: lang === 'id' ? '2. Kurir Subak' : '2. On the Way' },
                        { num: 3, label: lang === 'id' ? '3. Diterima KSATRIA' : '3. Delivered' },
                      ].map((step) => {
                        const active = stepIndex >= step.num;
                        return (
                          <div
                            key={step.num}
                            className={`px-2.5 py-2 rounded-lg border text-center transition-colors ${
                              active
                                ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-400 dark:border-emerald-400/60 text-emerald-900 dark:text-emerald-300'
                                : 'bg-slate-50 dark:bg-white/[0.03] border-slate-200 dark:border-white/10 text-slate-400 dark:text-slate-500'
                            }`}
                          >
                            {step.label}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Row 2: Glass Transaction History List inside Wallet */}
      <section className="holo-card-cyan p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-sky-50 dark:bg-[#00E5FF]/15 border border-sky-200 dark:border-[#00E5FF]/35 flex items-center justify-center">
              <History className="w-4 h-4 text-sky-700 dark:text-[#00E5FF]" />
            </div>
            <div>
              <h3 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                {lang === 'id' ? 'Riwayat Transaksi Dompet' : 'Wallet Transaction History'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                {lang === 'id'
                  ? 'Semua mutasi masuk & keluar terbaru tercatat real-time (Fee 0 ABH)'
                  : 'All recent incoming & outgoing mutations logged in real-time (0 Fee)'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openSuperAppTab('scan')}
            className="btn-cyan-holo px-4 py-2 text-xs rounded-xl cursor-pointer"
          >
            {lang === 'id' ? 'Buka Semua di SCAN →' : 'View All in SCAN →'}
          </button>
        </div>

        <div className="space-y-2.5">
          {recentTxs.map((tx) => {
            const isIncoming = tx.signedLabel.trim().startsWith('+');
            const counterparty = isIncoming ? tx.from : tx.to;
            return (
              <div
                key={tx.id}
                onClick={() => openSuperAppTab('scan')}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.04] hover:border-amber-400 dark:hover:border-[#00E5FF]/45 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                      isIncoming
                        ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-400/45 text-emerald-700 dark:text-emerald-400'
                        : 'bg-rose-50 dark:bg-rose-500/15 border-rose-200 dark:border-rose-400/45 text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {isIncoming ? (
                      <ArrowDownLeft className="w-5 h-5" />
                    ) : (
                      <ArrowUpRight className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                      {lang === 'id' ? tx.titleId : tx.titleEn}
                    </p>
                    <p className="text-[11px] sm:text-xs text-slate-500 dark:text-[#94A3B8] truncate">
                      {isIncoming
                        ? `${lang === 'id' ? 'Dari' : 'From'}: ${counterparty}`
                        : `${lang === 'id' ? 'Ke' : 'To'}: ${counterparty}`}{' '}
                      · <span className="font-mono-tabular">{tx.timestamp}</span>
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p
                    className={`font-mono-tabular text-sm sm:text-base font-extrabold ${
                      isIncoming
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {tx.signedLabel}
                  </p>
                  <p className="text-[10px] font-mono-tabular text-slate-400 dark:text-slate-500">
                    {tx.txCode}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Row 3: Referral KSATRIA + Kirim ABH */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Box: Undang KSATRIA Baru, Dapet ABH */}
        <section className="lg:col-span-5 holo-card-cyan p-6 space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-white/10 pb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-sky-800 dark:text-[#00E5FF]">
                SISTEM REFERRAL KSATRIA
              </p>
              <h3 className="font-display text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
                {lang === 'id' ? 'Undang KSATRIA Baru, Dapet ABH (+5 ABH)' : 'Invite New KSATRIA, Earn +5 ABH'}
              </h3>
            </div>
            <Users className="w-6 h-6 text-sky-700 dark:text-[#00E5FF] shrink-0" />
          </div>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-[#94A3B8] leading-relaxed">
            {lang === 'id'
              ? 'Bagikan link unik Anda. Jika teman gabung via link ini, pengundang dan teman sama-sama mendapat +5 ABH dan tercatat di SCAN sebagai Bonus Referral KSATRIA.'
              : 'Share your unique link. When a friend joins, both receive +5 ABH recorded on SCAN as KSATRIA Referral Bonus.'}
          </p>

          <div className="bg-slate-50 dark:bg-[#050A12]/80 border border-slate-200 dark:border-[#00E5FF]/30 rounded-xl p-3 flex items-center justify-between gap-2">
            <span className="font-mono-tabular text-xs font-semibold text-slate-800 dark:text-[#00E5FF] truncate">
              {referralLink}
            </span>
            <button
              type="button"
              onClick={handleCopyReferral}
              className="btn-gold-holo inline-flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg shrink-0 cursor-pointer"
            >
              {copiedRef ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedRef ? 'Tersalin' : 'Salin Link'}</span>
            </button>
          </div>

          <div className="flex items-center justify-between text-xs bg-amber-50 dark:bg-[#FFD700]/10 border border-amber-200 dark:border-[#FFD700]/30 rounded-xl px-4 py-3">
            <span className="font-semibold text-amber-950 dark:text-[#FFF3B0]">
              {lang === 'id' ? 'KSATRIA Berhasil Diundang:' : 'KSATRIA Successfully Invited:'}
            </span>
            <span className="font-mono-tabular text-base font-extrabold text-amber-900 dark:text-[#FFD700]">
              {referralCount} KSATRIA
            </span>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              simulateReferralJoin(friendNameInput);
              setFriendNameInput('');
            }}
            className="flex items-center gap-2 pt-1"
          >
            <input
              type="text"
              value={friendNameInput}
              onChange={(e) => setFriendNameInput(e.target.value)}
              placeholder={lang === 'id' ? 'Nama teman (opsional)' : 'Friend name (optional)'}
              className="holo-input flex-1 min-w-0 px-3 py-2.5 text-xs sm:text-sm rounded-xl"
            />
            <button
              type="submit"
              className="btn-cyan-holo px-4 py-2.5 text-xs sm:text-sm rounded-xl whitespace-nowrap cursor-pointer"
            >
              {lang === 'id' ? '+ Undang (+5 ABH)' : '+ Invite (+5 ABH)'}
            </button>
          </form>
        </section>

        {/* Kirim ABH */}
        <section ref={sendSectionRef} id="kirim-abh-section" className="lg:col-span-7 holo-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-white/10 pb-4">
            <div>
              <h3 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                {lang === 'id' ? 'Kirim ABH ke Sesama KSATRIA (Fee 0)' : 'Send ABH to Fellow KSATRIA (0 Fee)'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                {lang === 'id'
                  ? 'Langsung tercatat di SCAN dan terverifikasi KSATRIA'
                  : 'Instantly recorded on SCAN & verified KSATRIA'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => openSuperAppTab('scan')}
              className="text-xs font-bold text-sky-800 dark:text-[#00E5FF] hover:underline cursor-pointer"
            >
              {lang === 'id' ? 'Cek di SCAN →' : 'View SCAN →'}
            </button>
          </div>

          <form onSubmit={handleTransfer} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-[#FFF3B0] mb-1.5">
                {lang === 'id' ? 'Penerima' : 'Recipient'}
              </label>
              <div className="flex flex-wrap gap-2 mb-2.5">
                {['Kelompok Tani Subak Nusantara', 'KSATRIA #002', 'Petani Kopi Luragung'].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setRecipient(p)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      recipient === p
                        ? 'bg-sky-50 dark:bg-[#00E5FF]/15 border-sky-600 dark:border-[#00E5FF] text-sky-900 dark:text-[#00E5FF]'
                        : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                required
                className="holo-input w-full px-3.5 py-2.5 text-sm rounded-xl"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-[#FFF3B0] mb-1.5">
                  {lang === 'id' ? 'Jumlah (ABH)' : 'Amount (ABH)'}
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  max={balanceAbh}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  className="holo-input w-full px-3.5 py-2.5 text-sm font-mono-tabular rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-[#FFF3B0] mb-1.5">
                  {lang === 'id' ? 'Catatan' : 'Note'}
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="holo-input w-full px-3.5 py-2.5 text-sm rounded-xl"
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn-gold-holo w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 text-base rounded-xl cursor-pointer min-h-[48px]"
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>{lang === 'id' ? 'Kirim ABH (Fee 0)' : 'Send ABH (0 Fee)'}</span>
            </button>
          </form>
        </section>
      </div>

      <QrPaymentModal
        isOpen={qrModalOpen}
        initialMode={qrModalMode}
        onClose={() => setQrModalOpen(false)}
      />

      <PinConfirmModal
        isOpen={Boolean(pendingPinAction)}
        actionSummary={
          pendingPinAction === 'ubi-today'
            ? lang === 'id'
              ? 'Konfirmasi Klaim UBI Harian (+1 ABH)'
              : 'Confirm Daily UBI Claim (+1 ABH)'
            : pendingPinAction === 'ubi-simulate'
            ? lang === 'id'
              ? `Konfirmasi Simulasi Klaim UBI (Hari ke-${streakDays >= 7 ? 1 : streakDays + 1})`
              : `Confirm UBI Simulation Claim (Day ${streakDays >= 7 ? 1 : streakDays + 1})`
            : pendingPinAction === 'redeem'
            ? lang === 'id'
              ? `Tukar ABH ke ${
                  pendingRedeemItem === 'rice'
                    ? 'Beras Organik Subak 5 Kg (5 ABH)'
                    : pendingRedeemItem === 'water'
                    ? 'Air Minum Higienis 5 L (5 ABH)'
                    : 'Token Listrik Surya 10 kWh (10 ABH)'
                }`
              : `Redeem ABH for physical ${pendingRedeemItem || 'benefit'}`
            : lang === 'id'
            ? `Kirim ${parsedAmount} ABH ke ${recipient}`
            : `Send ${parsedAmount} ABH to ${recipient}`
        }
        onClose={() => {
          setPendingPinAction(null);
          setPendingRedeemItem(null);
        }}
        onConfirmSuccess={() => {
          const action = pendingPinAction;
          const redeemTarget = pendingRedeemItem;
          setPendingPinAction(null);
          setPendingRedeemItem(null);
          if (action === 'ubi-today') {
            claimDailyUbi(false);
          } else if (action === 'ubi-simulate') {
            claimDailyUbi(true);
          } else if (action === 'send') {
            executeTransfer();
          } else if (action === 'redeem' && redeemTarget) {
            redeemRealBenefit(redeemTarget);
          }
        }}
      />
      <KsatriaIdCardModal
        isOpen={idCardOpen}
        onClose={() => setIdCardOpen(false)}
      />
    </div>
  );
};
