import React, { useState } from 'react';
import { ArrowUpRight, Coins, ShieldCheck } from 'lucide-react';
import { useAbhyudaya } from '../../context/AbhyudayaContext';

export const WalletTab: React.FC = () => {
  const {
    lang,
    digitalSoulId,
    citizenName,
    balanceAbh,
    ubiClaimedCount,
    earnedCertificates,
    claimDailyUbi,
    sendAbh,
    openSuperAppTab,
  } = useAbhyudaya();

  const [recipient, setRecipient] = useState('Koperasi Tani Nusantara');
  const [amount, setAmount] = useState('2');
  const [note, setNote] = useState(lang === 'id' ? 'Dukungan Pangan Lokal' : 'Local Food Support');

  const parsedAmount = Number(amount) || 0;

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = sendAbh(recipient, parsedAmount, note);
    if (ok) setAmount('2');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Public Pioneer Wallet */}
      <section className="lg:col-span-5 bg-white border border-amber-300/80 rounded-2xl p-6 space-y-5">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <p className="text-xs font-semibold text-amber-800">
              Digital Soul · Public Demo
            </p>
            <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">
              {citizenName}
            </h2>
            <p className="font-mono-tabular text-xs text-slate-500 mt-1">{digitalSoulId}</p>
          </div>
          <ShieldCheck className="w-7 h-7 text-sky-700 shrink-0" />
        </div>

        <div>
          <p className="text-xs font-medium text-slate-500">
            {lang === 'id' ? 'Saldo Anda (Bonus Pioneer)' : 'Your Balance (Pioneer Bonus)'}
          </p>
          <p className="font-mono-tabular text-3xl sm:text-4xl font-bold text-slate-900 mt-1">
            {balanceAbh} <span className="text-amber-700 text-xl">ABH</span>
          </p>
          <p className="text-xs text-slate-600 mt-2">
            {lang === 'id' ? 'Setara dengan:' : 'Backed by:'}{' '}
            <span className="font-mono-tabular font-semibold text-slate-900">
              {balanceAbh} Kg {lang === 'id' ? 'Beras' : 'Rice'} · {balanceAbh} L{' '}
              {lang === 'id' ? 'Air' : 'Water'} · {balanceAbh} kWh
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={claimDailyUbi}
          className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-amber-950 bg-[#FFD700] hover:bg-amber-400 rounded-xl transition-colors cursor-pointer"
        >
          <Coins className="w-4 h-4" />
          <span>
            {lang === 'id' ? 'Terima UBI +1 ABH Harian' : 'Claim Daily UBI +1 ABH'}
          </span>
        </button>

        <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-3 text-center">
          <div className="bg-[#FDFCF9] border border-slate-200 rounded-xl p-3">
            <p className="text-[11px] text-slate-500">
              {lang === 'id' ? 'Total Klaim UBI' : 'UBI Claims'}
            </p>
            <p className="font-mono-tabular text-sm font-bold text-slate-900 mt-0.5">
              {ubiClaimedCount}x
            </p>
          </div>
          <div className="bg-[#FDFCF9] border border-slate-200 rounded-xl p-3">
            <p className="text-[11px] text-slate-500">
              {lang === 'id' ? 'Ijazah Edu Gratis' : 'Free Diplomas'}
            </p>
            <p className="font-mono-tabular text-sm font-bold text-slate-900 mt-0.5">
              {earnedCertificates.length}
            </p>
          </div>
        </div>
      </section>

      {/* Right: Kirim ABH */}
      <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              {lang === 'id' ? 'Kirim ABH (Biaya 0 ABH)' : 'Send ABH (0 ABH Fee)'}
            </h2>
            <p className="text-xs text-slate-500">
              {lang === 'id'
                ? 'Setiap kiriman langsung muncul di ABHYUDAYA SCAN'
                : 'Every transfer appears immediately in ABHYUDAYA SCAN'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => openSuperAppTab('scan')}
            className="text-xs font-semibold text-sky-800 hover:underline cursor-pointer"
          >
            {lang === 'id' ? 'Cek di SCAN →' : 'View in SCAN →'}
          </button>
        </div>

        <form onSubmit={handleTransfer} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {lang === 'id' ? 'Penerima' : 'Recipient'}
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {['Koperasi Tani Nusantara', 'Sekolah Desa Harapan', 'Klinik Komunitas'].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setRecipient(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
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
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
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
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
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

          <div className="bg-[#FDFCF9] border border-slate-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>
              {lang === 'id' ? '99% Ekosistem Warga' : '99% Citizen Ecosystem'} ·{' '}
              {lang === 'id' ? '1% Genesis Fee Pemeliharaan' : '1% Maintenance Genesis Fee'}
            </span>
            <span className="font-mono-tabular font-bold text-emerald-700">Fee: 0 ABH</span>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-xl transition-colors cursor-pointer"
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>{lang === 'id' ? 'Kirim ABH Sekarang' : 'Send ABH Now'}</span>
          </button>
        </form>
      </section>
    </div>
  );
};
