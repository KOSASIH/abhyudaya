import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useAbhyudaya } from '../context/AbhyudayaContext';

export const QuickJoinModal: React.FC = () => {
  const {
    lang,
    showJoinModal,
    setShowJoinModal,
    setShowLoginModal,
    joinAsKsatria,
    accounts,
  } = useAbhyudaya();

  const [nameInput, setNameInput] = useState('');

  if (!showJoinModal) return null;

  const maxExistingNum = accounts.reduce((max, acc) => {
    const m = acc.digitalSoulId.match(/(\d+)$/);
    const n = m ? Number.parseInt(m[1], 10) : 0;
    return Math.max(max, Number.isFinite(n) ? n : 0);
  }, accounts.length);
  const nextNum = Math.max(2, maxExistingNum + 1);
  const numStr = String(nextNum).padStart(3, '0');
  const nextDsId = `DS-KSATRIA-${numStr}`;

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chosen = nameInput.trim();
    setNameInput('');
    joinAsKsatria(chosen);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-join-title"
    >
      <div className="bg-white border border-amber-300 rounded-2xl max-w-md w-full p-6 sm:p-7 space-y-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-amber-800">TAHAP 1 · GABUNG CEPAT</p>
            <h3
              id="quick-join-title"
              className="font-display text-xl font-extrabold text-slate-900 mt-0.5"
            >
              {lang === 'id' ? 'Jadi KSATRIA - Gratis' : 'Join as KSATRIA'}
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
            ? `Langsung masuk ke dashboard dengan saldo 101 ABH & Digital Soul ${nextDsId}. Setelah masuk, lengkapi profil & buat PIN 4 digit untuk bonus +5 ABH.`
            : `Enter the dashboard immediately with 101 ABH and ${nextDsId}. Then complete your profile & 4-digit PIN for a +5 ABH bonus.`}
        </p>

        <form onSubmit={handleJoinSubmit} className="space-y-4">
          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">
              {lang === 'id'
                ? 'Nama Panggilan KSATRIA (Opsional)'
                : 'Your KSATRIA Nickname (Optional)'}
            </label>
            <input
              type="text"
              autoFocus
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder={`Contoh: Raka Luragung / KSATRIA #${numStr}`}
              className="w-full px-4 py-3 text-base bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-5 text-base font-extrabold text-slate-950 bg-[#FFD700] hover:bg-amber-300 rounded-xl transition-colors cursor-pointer min-h-[50px]"
          >
            {lang === 'id' ? 'Masuk & Klaim Akses KSATRIA' : 'Enter & Activate KSATRIA'}
          </button>
        </form>

        <div className="pt-2 border-t border-slate-100 text-center">
          <button
            type="button"
            onClick={() => {
              setShowJoinModal(false);
              setShowLoginModal(true);
            }}
            className="text-xs sm:text-sm font-bold text-sky-800 hover:underline cursor-pointer py-1"
          >
            {lang === 'id'
              ? 'Sudah punya akun (termasuk KSATRIA #001)? Masuk / Login'
              : 'Already have an account? Sign In'}
          </button>
        </div>
      </div>
    </div>
  );
};
