import React from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { useAbhyudaya } from '../context/AbhyudayaContext';
import { AbhyudayanProfileForm } from './AbhyudayanProfileForm';

export const CompleteProfileModal: React.FC = () => {
  const { lang, showCompleteProfileModal, setShowCompleteProfileModal } = useAbhyudaya();

  if (!showCompleteProfileModal) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="complete-profile-title"
    >
      <div className="bg-white border-2 border-amber-300 rounded-2xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Sticky Header */}
        <div className="bg-gradient-to-r from-amber-50 via-white to-sky-50 border-b border-amber-200 px-5 sm:px-7 py-4 sm:py-5 flex items-start justify-between gap-4 shrink-0">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-800">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span>TAHAP 2 · VERIFIKASI ABHYUDAYAN (+5 ABH)</span>
            </div>
            <h2
              id="complete-profile-title"
              className="font-display text-lg sm:text-2xl font-extrabold text-slate-900 leading-snug"
            >
              {lang === 'id'
                ? 'Lengkapi Profil ABHYUDAYAN Kamu, Dapet +5 ABH & Jadi Terverifikasi ✅'
                : 'Complete Your ABHYUDAYAN Profile, Get +5 ABH & Verified Status ✅'}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowCompleteProfileModal(false)}
            aria-label="Lewati untuk sekarang"
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-7 overflow-y-auto flex-1">
          <AbhyudayanProfileForm
            submitLabel={
              lang === 'id'
                ? 'Simpan Profil & Dapatkan +5 ABH ✅'
                : 'Save Profile & Claim +5 ABH ✅'
            }
            cancelLabel={lang === 'id' ? 'Lewati Dulu (Isi Nanti di Profil)' : 'Skip for Now'}
            onCancel={() => setShowCompleteProfileModal(false)}
          />
        </div>
      </div>
    </div>
  );
};
