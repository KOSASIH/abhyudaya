import React, { useState } from 'react';
import { Lock, X } from 'lucide-react';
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
  const { lang, verifyTransactionPin } = useAbhyudaya();
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyTransactionPin(pin)) {
      setError(
        lang === 'id'
          ? 'PIN 4 digit salah. Silakan coba lagi.'
          : 'Incorrect 4-digit PIN. Please try again.'
      );
      return;
    }
    setPin('');
    setError(null);
    onClose();
    onConfirmSuccess();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white border border-amber-300 rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 text-amber-900">
            <Lock className="w-5 h-5" />
            <h3 className="font-display text-lg font-extrabold text-slate-900">
              {lang === 'id' ? 'Konfirmasi PIN Transaksi' : 'Confirm Transaction PIN'}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setPin('');
              setError(null);
              onClose();
            }}
            aria-label="Tutup"
            className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3 font-medium">
          {actionSummary}
        </p>

        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5">
              {lang === 'id' ? 'Masukkan PIN 4 Digit Kamu' : 'Enter Your 4-Digit PIN'}
            </label>
            <input
              type="password"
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
              className="w-full px-4 py-3 text-center text-xl font-mono-tabular tracking-[0.5em] bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
            {error && <p className="text-xs font-semibold text-red-600 mt-1.5">{error}</p>}
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 text-sm font-extrabold text-slate-950 bg-[#FFD700] hover:bg-amber-300 rounded-xl cursor-pointer min-h-[46px]"
          >
            {lang === 'id' ? 'Konfirmasi & Eksekusi (Fee 0)' : 'Confirm & Execute (0 Fee)'}
          </button>
        </form>
      </div>
    </div>
  );
};
