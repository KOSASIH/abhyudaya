import React, { useState } from 'react';
import { Camera, CheckCircle2, QrCode, X } from 'lucide-react';
import { useAbhyudaya } from '../context/AbhyudayaContext';
import { PinConfirmModal } from './PinConfirmModal';

interface QrPaymentModalProps {
  isOpen: boolean;
  initialMode?: 'show' | 'scan';
  onClose: () => void;
}

export const QrPaymentModal: React.FC<QrPaymentModalProps> = ({
  isOpen,
  initialMode = 'show',
  onClose,
}) => {
  const { lang, citizenName, digitalSoulId, balanceAbh, payFarmerViaQr } = useAbhyudaya();
  const [mode, setMode] = useState<'show' | 'scan'>(initialMode);
  const [scanning, setScanning] = useState(false);
  const [paidSuccess, setPaidSuccess] = useState(false);
  const [qrPinOpen, setQrPinOpen] = useState(false);

  if (!isOpen) return null;

  const executeScanFarmerQr = () => {
    if (scanning) return;
    setScanning(true);
    setPaidSuccess(false);
    window.setTimeout(() => {
      const ok = payFarmerViaQr();
      setScanning(false);
      if (ok) setPaidSuccess(true);
    }, 900);
  };

  const handleScanFarmerQr = () => {
    if (scanning) return;
    setQrPinOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#050A12]/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#070E1C]/95 dark:backdrop-blur-xl border-2 border-amber-300 dark:border-[#FFD700]/60 rounded-[20px] max-w-md w-full p-6 space-y-5 shadow-2xl dark:shadow-[0_0_45px_rgba(0,229,255,0.22)]">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-white/10 pb-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-[#00E5FF]">
              ABHYUDAYA QR PAY · FEE 0
            </p>
            <h3 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
              {mode === 'show'
                ? lang === 'id'
                  ? 'QR Code KSATRIA'
                  : 'KSATRIA QR Code'
                : lang === 'id'
                ? 'Scan QR Petani (Simulasi Kamera)'
                : 'Scan Farmer QR (Camera Sim)'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal QR"
            className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-white/5 rounded-xl border border-transparent dark:border-white/10">
          <button
            type="button"
            onClick={() => {
              setMode('show');
              setPaidSuccess(false);
            }}
            className={`py-2 px-3 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              mode === 'show'
                ? 'bg-white dark:bg-[#FFD700]/20 text-slate-900 dark:text-[#FFD700] shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {lang === 'id' ? 'QR Saya' : 'My QR'}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('scan');
              setPaidSuccess(false);
            }}
            className={`py-2 px-3 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              mode === 'scan'
                ? 'bg-white dark:bg-[#00E5FF]/20 text-slate-900 dark:text-[#00E5FF] shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {lang === 'id' ? 'Scan QR Petani' : 'Scan Farmer QR'}
          </button>
        </div>

        {mode === 'show' ? (
          <div className="text-center space-y-4">
            <div className="inline-block p-4 bg-white border-2 border-slate-900 dark:border-[#FFD700] rounded-2xl shadow-lg dark:shadow-[0_0_24px_rgba(255,215,0,0.3)]">
              <svg viewBox="0 0 120 120" className="w-44 h-44 mx-auto" aria-label="QR Code KSATRIA">
                <rect width="120" height="120" fill="#FFFFFF" />
                <rect x="8" y="8" width="28" height="28" fill="none" stroke="#0F172A" strokeWidth="5" />
                <rect x="16" y="16" width="12" height="12" fill="#0F172A" />
                <rect x="84" y="8" width="28" height="28" fill="none" stroke="#0F172A" strokeWidth="5" />
                <rect x="92" y="16" width="12" height="12" fill="#0F172A" />
                <rect x="8" y="84" width="28" height="28" fill="none" stroke="#0F172A" strokeWidth="5" />
                <rect x="16" y="92" width="12" height="12" fill="#0F172A" />
                <rect x="44" y="12" width="8" height="8" fill="#0F172A" />
                <rect x="56" y="12" width="8" height="8" fill="#0284C7" />
                <rect x="68" y="20" width="8" height="8" fill="#0F172A" />
                <rect x="44" y="28" width="16" height="8" fill="#0F172A" />
                <rect x="12" y="44" width="8" height="16" fill="#0F172A" />
                <rect x="28" y="48" width="12" height="8" fill="#D97706" />
                <rect x="48" y="48" width="24" height="24" rx="4" fill="#FFD700" stroke="#0F172A" strokeWidth="3" />
                <rect x="80" y="44" width="12" height="8" fill="#0F172A" />
                <rect x="96" y="52" width="12" height="12" fill="#0284C7" />
                <rect x="16" y="68" width="16" height="8" fill="#0F172A" />
                <rect x="44" y="80" width="8" height="12" fill="#0F172A" />
                <rect x="60" y="84" width="12" height="8" fill="#0F172A" />
                <rect x="80" y="76" width="12" height="12" fill="#0F172A" />
                <rect x="96" y="88" width="12" height="16" fill="#0F172A" />
                <rect x="52" y="100" width="24" height="8" fill="#0284C7" />
              </svg>
            </div>
            <div>
              <p className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                {citizenName}
              </p>
              <p className="font-mono-tabular text-xs text-slate-500 dark:text-[#00E5FF]">
                {digitalSoulId}
              </p>
              <p className="font-mono-tabular text-sm font-bold text-amber-800 dark:text-[#FFD700] mt-1">
                {lang === 'id' ? 'Saldo Tersedia:' : 'Available:'} {balanceAbh} ABH
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMode('scan')}
              className="btn-cyan-holo w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm rounded-xl cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span>{lang === 'id' ? 'Beralih ke Scan QR Petani' : 'Switch to Scan Farmer QR'}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl bg-slate-950 text-white p-6 text-center space-y-3 border-2 border-[#00E5FF] shadow-[0_0_24px_rgba(0,229,255,0.2)]">
              <QrCode className="w-12 h-12 text-[#FFD700] mx-auto" />
              <p className="text-sm font-bold">
                {scanning
                  ? lang === 'id'
                    ? 'Memindai QR Kelompok Tani Subak Nusantara...'
                    : 'Scanning Kelompok Tani Subak Nusantara QR...'
                  : lang === 'id'
                  ? 'Arahkan ke QR Kelompok Tani Subak Nusantara (2 ABH · Fee 0)'
                  : 'Point at Kelompok Tani Subak Nusantara QR (2 ABH · 0 Fee)'}
              </p>
              <p className="text-xs text-[#00E5FF]">
                {lang === 'id'
                  ? 'Beras Premium 2 Kg · 100% langsung ke petani'
                  : '2 Kg Premium Rice · 100% direct to farmer'}
              </p>
            </div>

            {paidSuccess ? (
              <div className="bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-300 dark:border-emerald-400/50 rounded-xl p-4 flex items-start gap-2.5 text-emerald-950 dark:text-emerald-300 text-sm font-semibold">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  Terima kasih KSATRIA! Petani menerima 2 ABH langsung tanpa tengkulak.
                </span>
              </div>
            ) : (
              <button
                type="button"
                disabled={scanning}
                onClick={handleScanFarmerQr}
                className="btn-gold-holo w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 text-base rounded-xl cursor-pointer disabled:opacity-60"
              >
                <Camera className="w-5 h-5" />
                <span>
                  {scanning
                    ? lang === 'id'
                      ? 'Menyelesaikan Pembayaran (-2 ABH)...'
                      : 'Settling Payment (-2 ABH)...'
                    : lang === 'id'
                    ? 'Scan QR Petani & Bayar 2 ABH'
                    : 'Scan Farmer QR & Pay 2 ABH'}
                </span>
              </button>
            )}
          </div>
        )}
      </div>

      <PinConfirmModal
        isOpen={qrPinOpen}
        actionSummary={
          lang === 'id'
            ? 'Bayar QR Petani: 2 ABH ke Kelompok Tani Subak Nusantara (Fee 0)'
            : 'QR Farmer Pay: 2 ABH to Kelompok Tani Subak Nusantara (0 Fee)'
        }
        onClose={() => setQrPinOpen(false)}
        onConfirmSuccess={executeScanFarmerQr}
      />
    </div>
  );
};
