import React from 'react';
import { LogOut, ShieldCheck, X } from 'lucide-react';
import { useAbhyudaya } from '../context/AbhyudayaContext';

export const LogoutConfirmModal: React.FC = () => {
  const { lang, showLogoutModal, setShowLogoutModal, logout, citizenName, balanceAbh } =
    useAbhyudaya();

  if (!showLogoutModal) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#050A12]/80 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-confirm-title"
    >
      <div className="bg-white dark:bg-[#070E1C]/95 dark:backdrop-blur-xl border-2 border-slate-200 dark:border-[#FFD700]/50 rounded-[20px] max-w-md w-full p-6 space-y-5 shadow-2xl dark:shadow-[0_0_40px_rgba(0,229,255,0.2)]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 text-red-700 dark:text-rose-400">
            <LogOut className="w-5 h-5 shrink-0" />
            <h3
              id="logout-confirm-title"
              className="font-display text-lg font-extrabold text-slate-900 dark:text-white"
            >
              {lang === 'id' ? 'Konfirmasi Keluar / Logout' : 'Confirm Logout'}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowLogoutModal(false)}
            aria-label="Tutup"
            className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-slate-700 dark:text-[#94A3B8] leading-relaxed">
          {lang === 'id'
            ? 'Yakin mau keluar, KSATRIA? Saldo ABH kamu aman tersimpan. Kamu bisa login lagi kapanpun dengan Email & PIN.'
            : 'Are you sure you want to log out, KSATRIA? Your ABH balance stays safely stored. You can sign back in anytime with Email & PIN.'}
        </p>

        <div className="bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/40 rounded-xl px-4 py-3 flex items-center justify-between text-xs font-bold text-emerald-950 dark:text-emerald-300">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <span>{citizenName}</span>
          </span>
          <span className="font-mono-tabular dark:text-[#FFD700]">{balanceAbh} ABH Aman</span>
        </div>

        <div className="flex flex-col-reverse sm:flex-row gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => setShowLogoutModal(false)}
            className="btn-cyan-holo flex-1 py-3 px-4 text-sm rounded-xl cursor-pointer min-h-[48px]"
          >
            {lang === 'id' ? 'Batal' : 'Cancel'}
          </button>
          <button
            type="button"
            onClick={logout}
            className="flex-1 py-3 px-4 text-sm font-extrabold text-white bg-red-600 hover:bg-red-700 rounded-xl cursor-pointer min-h-[48px]"
          >
            {lang === 'id' ? 'Ya, Keluar' : 'Yes, Log Out'}
          </button>
        </div>
      </div>
    </div>
  );
};
