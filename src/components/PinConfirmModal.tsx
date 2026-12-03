import React, { useState } from 'react';
import { Eye, EyeOff, Lock, ShieldCheck, X } from 'lucide-react';
import { useAbhyudaya } from '../context/AbhyudayaContext';

interface PinConfirmModalProps {
  isOpen: boolean;
  actionSummary: string;
  onClose: () => void;
  onConfirmSuccess: () => void;
}

export const PinConfirmModal: React.FC<PinConfirmModalProps> = ({
  isOpen,
  actionSummary,
  onClose,
  onConfirmSuccess,
}) => {
  const { lang, profile, verifyTransactionPin, setupQuickPinForSession } = useAbhyudaya();
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const needsCreatePin = !profile.transactionPin || !/^\d{4}$/.test(profile.transactionPin);

  const resetAndClose = () => {
    setPin('');
    setConfirmPin('');
    setShowPin(false);
    setError(null);
    onClose();
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();

    if (needsCreatePin) {
      if (!/^\d{4}$/.test(pin)) {
        setError(
          lang === 'id'
            ? 'PIN wajib tepat 4 digit angka.'
            : 'PIN must be exactly 4 digits.'
        );
        return;
      }
      if (pin !== confirmPin) {
        setError(
          lang === 'id'
            ? 'Konfirmasi PIN 4 digit belum cocok.'
            : 'PIN confirmation does not match.'
        );
        return;
      }
      const res = setupQuickPinForSession(pin);
      if (!res.ok) {
        setError(res.error || 'Gagal menyimpan PIN.');
        return;
      }
      resetAndClose();
      onConfirmSuccess();
      return;
    }

    if (!verifyTransactionPin(pin)) {
      setError(
        lang === 'id'
          ? 'PIN 4 digit salah. Silakan coba lagi.'
          : 'Incorrect 4-digit PIN. Please try again.'
      );
      return;
    }
    resetAndClose();
    onConfirmSuccess();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#050A12]/80 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white dark:bg-[#070E1C]/95 dark:backdrop-blur-xl border-2 border-amber-300 dark:border-[#FFD700]/60 rounded-[20px] max-w-sm w-full p-6 space-y-4 shadow-2xl dark:shadow-[0_0_45px_rgba(0,229,255,0.2)]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 text-amber-900 dark:text-[#FFD700]">
            {needsCreatePin ? <ShieldCheck className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            <h3 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
              {needsCreatePin
                ? lang === 'id'
                  ? 'Buat PIN Keamanan 4 Digit'
                  : 'Create 4-Digit Security PIN'
                : lang === 'id'
                ? 'Konfirmasi PIN Transaksi'
                : 'Confirm Transaction PIN'}
            </h3>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Tutup"
            className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 dark:text-[#00E5FF] bg-slate-50 dark:bg-white/[0.05] border border-slate-200 dark:border-[#00E5FF]/30 rounded-xl p-3 font-medium">
          {actionSummary}
        </p>

        {needsCreatePin && (
          <p className="text-xs text-amber-900 dark:text-[#FFF3B0] bg-amber-50 dark:bg-[#FFD700]/10 border border-amber-200 dark:border-[#FFD700]/35 rounded-xl px-3 py-2 font-semibold">
            {lang === 'id'
              ? 'Setiap transaksi Kirim ABH, Beli, dan Klaim UBI wajib diamankan dengan PIN 4 digit.'
              : 'Every Send ABH, Purchase, and UBI Claim requires a 4-digit PIN.'}
          </p>
        )}

        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-[#FFF3B0] mb-1.5">
              {needsCreatePin
                ? lang === 'id'
                  ? 'Buat PIN 4 Digit Kamu'
                  : 'Create Your 4-Digit PIN'
                : lang === 'id'
                ? 'Masukkan PIN 4 Digit Kamu'
                : 'Enter Your 4-Digit PIN'}
            </label>
            <div className="relative">
              <input
                type={showPin ? 'text' : 'password'}
                inputMode="numeric"
                maxLength={4}
                autoFocus
                required
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                  if (error) setError(null);
                }}
                placeholder="••••"
                className="holo-input w-full px-4 py-3 text-center text-xl font-mono-tabular tracking-[0.5em] rounded-xl pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPin((v) => !v)}
                aria-label="Lihat atau sembunyikan PIN"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-[#00E5FF] hover:text-slate-900 dark:hover:text-white p-1 cursor-pointer"
              >
                {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {needsCreatePin && (
            <div>
              <label className="block text-xs font-bold text-slate-800 dark:text-[#FFF3B0] mb-1.5">
                {lang === 'id' ? 'Konfirmasi PIN 4 Digit' : 'Confirm 4-Digit PIN'}
              </label>
              <input
                type={showPin ? 'text' : 'password'}
                inputMode="numeric"
                maxLength={4}
                required
                value={confirmPin}
                onChange={(e) => {
                  setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                  if (error) setError(null);
                }}
                placeholder="••••"
                className="holo-input w-full px-4 py-3 text-center text-xl font-mono-tabular tracking-[0.5em] rounded-xl"
              />
            </div>
          )}

          {error && <p className="text-xs font-semibold text-red-600 dark:text-rose-400">{error}</p>}

          <button
            type="submit"
            className="btn-gold-holo w-full py-3.5 px-4 text-sm rounded-xl cursor-pointer min-h-[48px]"
          >
            {needsCreatePin
              ? lang === 'id'
                ? 'Simpan PIN & Lanjutkan'
                : 'Save PIN & Continue'
              : lang === 'id'
              ? 'Konfirmasi & Eksekusi (Fee 0)'
              : 'Confirm & Execute (0 Fee)'}
          </button>
        </form>
      </div>
    </div>
  );
};
