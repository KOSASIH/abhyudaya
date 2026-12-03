import React, { useState } from 'react';
import {
  ArrowUpRight,
  Camera,
  Check,
  Coins,
  Copy,
  Droplets,
  Flame,
  QrCode,
  ShieldCheck,
  Users,
  Wheat,
  Zap,
} from 'lucide-react';
import { useAbhyudaya } from '../../context/AbhyudayaContext';
import { QrPaymentModal } from '../QrPaymentModal';
import { PinConfirmModal } from '../PinConfirmModal';
import { KsatriaAvatar } from '../KsatriaAvatar';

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
    streakDays,
    claimedToday,
    referralLink,
    referralCount,
    claimDailyUbi,
    simulateReferralJoin,
    sendAbh,
    openSuperAppTab,
  } = useAbhyudaya();

  const [recipient, setRecipient] = useState('Kelompok Tani Subak Nusantara');
  const [amount, setAmount] = useState('2');
  const [note, setNote] = useState(lang === 'id' ? 'Dukungan Panen' : 'Harvest Support');
  const [friendNameInput, setFriendNameInput] = useState('');
  const [copiedRef, setCopiedRef] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrModalMode, setQrModalMode] = useState<'show' | 'scan'>('show');
  const [pendingPinAction, setPendingPinAction] = useState<
    'send' | 'ubi-today' | 'ubi-simulate' | null
  >(null);

  const parsedAmount = Number(amount) || 0;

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

  return (
    <div className="space-y-6">
      {/* Row 1: Balance + Mini Chart + Real-Asset Parity + QR Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-6 bg-white border border-amber-300/90 rounded-2xl p-6 space-y-5">
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <KsatriaAvatar
                src={profile.avatarDataUrl}
                name={profile.fullName || citizenName}
                sizeClass="w-12 h-12 sm:w-14 sm:h-14"
                textClass="text-lg"
                roundedClass="rounded-xl"
                borderClass="border-2 border-amber-400"
              />
              <div className="space-y-1 min-w-0">
                <p className="text-xs font-bold text-amber-800">WEB4 DIGITAL SOUL WALLET</p>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                    {profile.fullName || citizenName}
                  </h2>
                  {isFounder && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-amber-300 via-[#FFD700] to-amber-300 border border-amber-500 text-xs font-extrabold text-slate-950 shadow-[0_0_16px_rgba(255,215,0,0.75)]">
                      👑 FOUNDER
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono-tabular font-bold text-slate-700">
                    {ksatriaCode} · {digitalSoulId}
                  </span>
                  {isFounder && (
                    <span className="px-2.5 py-0.5 rounded-lg bg-amber-50 border border-amber-400 font-bold text-amber-950 shadow-[0_0_10px_rgba(255,215,0,0.35)]">
                      {profile.ksatriaRole || 'FOUNDER - Pendiri ABHYUDAYA'}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <ShieldCheck className="w-7 h-7 text-sky-700 shrink-0" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <p className="text-xs font-semibold text-slate-500">
                {lang === 'id' ? 'Saldo KSATRIA' : 'KSATRIA Balance'}
              </p>
              <p className="font-mono-tabular text-4xl font-extrabold text-slate-900 mt-1">
                {balanceAbh} <span className="text-amber-700 text-2xl">ABH</span>
              </p>
            </div>

            {/* Mini Balance Growth Chart */}
            <div className="bg-[#FDFCF9] border border-slate-200 rounded-xl p-3">
              <p className="text-[11px] font-semibold text-slate-500 mb-1">
                {lang === 'id' ? 'Grafik Pertumbuhan Saldo' : 'Balance Growth'}
              </p>
              <svg viewBox="0 0 240 60" className="w-full h-14 overflow-visible" aria-label="Balance chart">
                <polyline
                  fill="none"
                  stroke="#0284C7"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={chartPoints}
                />
              </svg>
            </div>
          </div>

          {/* Real-Asset Parity with Icons */}
          <div className="bg-[#FDFCF9] border border-slate-200 rounded-xl p-4 space-y-2">
            <p className="text-xs font-bold text-slate-700">
              {lang === 'id'
                ? `Setara dengan: ${balanceAbh} Kg Beras - ${balanceAbh} L Air - ${balanceAbh} kWh`
                : `Backed by: ${balanceAbh} Kg Rice - ${balanceAbh} L Water - ${balanceAbh} kWh`}
            </p>
            <div className="grid grid-cols-3 gap-2 text-xs font-bold">
              <div className="flex items-center gap-1.5 text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-2">
                <Wheat className="w-4 h-4 shrink-0" />
                <span className="font-mono-tabular truncate">{balanceAbh} Kg Beras</span>
              </div>
              <div className="flex items-center gap-1.5 text-sky-900 bg-sky-50 border border-sky-200 rounded-lg px-2.5 py-2">
                <Droplets className="w-4 h-4 shrink-0" />
                <span className="font-mono-tabular truncate">{balanceAbh} L Air</span>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-2">
                <Zap className="w-4 h-4 shrink-0" />
                <span className="font-mono-tabular truncate">{balanceAbh} kWh</span>
              </div>
            </div>
            <p className="text-[11px] font-semibold text-emerald-800 pt-1">
              {lang === 'id'
                ? `Ketahanan Pangan Pribadi: Cukup untuk ±${Math.floor(balanceAbh / 0.5)} hari kebutuhan beras individu.`
                : `Personal Food Resilience: Covers ~${Math.floor(balanceAbh / 0.5)} days of daily rice supply.`}
            </p>
          </div>

          {/* QR Scan Bayar Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setQrModalMode('show');
                setQrModalOpen(true);
              }}
              className="inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-bold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer min-h-[48px]"
            >
              <QrCode className="w-4 h-4" />
              <span>{lang === 'id' ? 'Bayar Pakai QR' : 'Pay with QR'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setQrModalMode('scan');
                setQrModalOpen(true);
              }}
              className="inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl cursor-pointer min-h-[48px]"
            >
              <Camera className="w-4 h-4" />
              <span>{lang === 'id' ? 'Scan QR Petani' : 'Scan Farmer QR'}</span>
            </button>
          </div>
        </section>

        {/* Right: Streak UBI Harian (7-Day Calendar + +7 ABH Bonus) */}
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs font-bold text-orange-700">STREAK UBI HARIAN</p>
              <h2 className="font-display text-xl font-extrabold text-slate-900 mt-0.5">
                Streak UBI: {streakDays} Hari Berturut-turut 🔥
              </h2>
            </div>
            <Flame className="w-7 h-7 text-orange-600 shrink-0" />
          </div>

          <div className="bg-amber-50/80 border border-amber-300 rounded-xl p-3.5 text-xs sm:text-sm font-semibold text-amber-950">
            {claimedToday
              ? lang === 'id'
                ? `Streak hari ini terjaga (${streakDays}/7). Klaim penuh 7 hari untuk bonus otomatis +7 ABH!`
                : `Today’s streak secured (${streakDays}/7). Complete 7 days for an automatic +7 ABH bonus!`
              : lang === 'id'
              ? 'Klaim UBI hari ini untuk jaga streak kamu! (7 hari berturut-turut = Bonus +7 ABH)'
              : 'Claim UBI today to keep your streak alive! (7 days in a row = +7 ABH Bonus)'}
          </div>

          {/* 7-Day Mini Calendar */}
          <div className="grid grid-cols-7 gap-2">
            {[1, 2, 3, 4, 5, 6, 7].map((day) => {
              const filled = day <= streakDays;
              return (
                <div
                  key={day}
                  className={`rounded-xl border py-2.5 px-1 text-center ${
                    filled
                      ? 'bg-[#FFD700]/35 border-amber-500 text-amber-950'
                      : 'bg-slate-50 border-slate-200 text-slate-400'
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
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 text-base font-extrabold text-slate-950 bg-[#FFD700] hover:bg-amber-300 rounded-xl transition-colors cursor-pointer min-h-[50px]"
            >
              <Coins className="w-5 h-5" />
              <span>
                {lang === 'id' ? 'Terima UBI +1 ABH Harian' : 'Claim Daily UBI +1 ABH'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleUbiAction(true)}
              className="w-full py-2.5 px-4 text-xs font-bold text-sky-900 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl cursor-pointer"
            >
              {lang === 'id'
                ? `Simulasi Klaim Hari Berikutnya (Menuju Hari ke-${streakDays >= 7 ? 1 : streakDays + 1} / Bonus +7 ABH)`
                : `Simulate Next Day Claim (Advance to Day ${streakDays >= 7 ? 1 : streakDays + 1})`}
            </button>
          </div>
        </section>
      </div>

      {/* Row 2: Referral KSATRIA + Kirim ABH */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Box: Undang KSATRIA Baru, Dapet ABH */}
        <section className="lg:col-span-5 bg-white border border-sky-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs font-bold text-sky-800">SISTEM REFERRAL KSATRIA</p>
              <h3 className="font-display text-lg font-extrabold text-slate-900 mt-0.5">
                {lang === 'id' ? 'Undang KSATRIA Baru, Dapet ABH (+5 ABH)' : 'Invite New KSATRIA, Earn +5 ABH'}
              </h3>
            </div>
            <Users className="w-6 h-6 text-sky-700 shrink-0" />
          </div>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {lang === 'id'
              ? 'Bagikan link unik Anda. Jika teman gabung via link ini, pengundang dan teman sama-sama mendapat +5 ABH dan tercatat di SCAN sebagai Bonus Referral KSATRIA.'
              : 'Share your unique link. When a friend joins, both receive +5 ABH recorded on SCAN as KSATRIA Referral Bonus.'}
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between gap-2">
            <span className="font-mono-tabular text-xs font-semibold text-slate-800 truncate">
              {referralLink}
            </span>
            <button
              type="button"
              onClick={handleCopyReferral}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-white bg-sky-700 hover:bg-sky-800 rounded-lg shrink-0 cursor-pointer"
            >
              {copiedRef ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedRef ? 'Tersalin' : 'Salin Link'}</span>
            </button>
          </div>

          <div className="flex items-center justify-between text-xs bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
            <span className="font-semibold text-amber-950">
              {lang === 'id' ? 'KSATRIA Berhasil Diundang:' : 'KSATRIA Successfully Invited:'}
            </span>
            <span className="font-mono-tabular text-base font-extrabold text-amber-900">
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
              className="flex-1 min-w-0 px-3 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl"
            />
            <button
              type="submit"
              className="px-4 py-2.5 text-xs sm:text-sm font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl whitespace-nowrap cursor-pointer"
            >
              {lang === 'id' ? '+ Undang (+5 ABH)' : '+ Invite (+5 ABH)'}
            </button>
          </form>
        </section>

        {/* Kirim ABH */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-display text-lg font-extrabold text-slate-900">
                {lang === 'id' ? 'Kirim ABH ke Sesama KSATRIA (Fee 0)' : 'Send ABH to Fellow KSATRIA (0 Fee)'}
              </h3>
              <p className="text-xs text-slate-500">
                {lang === 'id'
                  ? 'Langsung tercatat di SCAN dan terverifikasi KSATRIA'
                  : 'Instantly recorded on SCAN & verified KSATRIA'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => openSuperAppTab('scan')}
              className="text-xs font-bold text-sky-800 hover:underline cursor-pointer"
            >
              {lang === 'id' ? 'Cek di SCAN →' : 'View SCAN →'}
            </button>
          </div>

          <form onSubmit={handleTransfer} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {lang === 'id' ? 'Penerima' : 'Recipient'}
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {['Kelompok Tani Subak Nusantara', 'KSATRIA #002', 'Petani Kopi Luragung'].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setRecipient(p)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                      recipient === p
                        ? 'bg-sky-50 border-sky-600 text-sky-900'
                        : 'bg-slate-50 border-slate-200 text-slate-700'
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
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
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
                  className="w-full px-3.5 py-2.5 text-sm font-mono-tabular bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {lang === 'id' ? 'Catatan' : 'Note'}
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 text-base font-bold text-white bg-sky-700 hover:bg-sky-800 rounded-xl transition-colors cursor-pointer min-h-[48px]"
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
            : lang === 'id'
            ? `Kirim ${parsedAmount} ABH ke ${recipient}`
            : `Send ${parsedAmount} ABH to ${recipient}`
        }
        onClose={() => setPendingPinAction(null)}
        onConfirmSuccess={() => {
          const action = pendingPinAction;
          setPendingPinAction(null);
          if (action === 'ubi-today') {
            claimDailyUbi(false);
          } else if (action === 'ubi-simulate') {
            claimDailyUbi(true);
          } else if (action === 'send') {
            executeTransfer();
          }
        }}
      />
    </div>
  );
};
