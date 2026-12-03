import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogIn,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAbhyudaya } from '../context/AbhyudayaContext';
import { AbhyudayaLogo } from './AbhyudayaLogo';

type ModalMode = 'login' | 'first-pin' | 'reset-pin';

export const LoginModal: React.FC = () => {
  const {
    lang,
    showLoginModal,
    loginPrefill,
    setShowLoginModal,
    setShowJoinModal,
    findAccountByIdentifier,
    loginWithCredentials,
    setupFirstPinAndLogin,
    resetAccountPin,
  } = useAbhyudaya();

  const [mode, setMode] = useState<ModalMode>('login');
  const [identifier, setIdentifier] = useState('');
  const [pin, setPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmNewPin, setConfirmNewPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [legacyAccountName, setLegacyAccountName] = useState('ABHYUDAYAN #001');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (showLoginModal) {
      setMode('login');
      setIdentifier(loginPrefill || '');
      setPin('');
      setNewPin('');
      setConfirmNewPin('');
      setShowPin(false);
      setErrorMsg(null);
    }
  }, [showLoginModal, loginPrefill]);

  if (!showLoginModal) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!identifier.trim()) {
      setErrorMsg(
        lang === 'id'
          ? 'Email / No WhatsApp wajib diisi.'
          : 'Email / WhatsApp is required.'
      );
      return;
    }

    const matched = findAccountByIdentifier(identifier);
    if (matched && (!matched.transactionPin || !/^\d{4}$/.test(matched.transactionPin))) {
      setLegacyAccountName(matched.nickname || 'ABHYUDAYAN #001');
      setMode('first-pin');
      setNewPin('');
      setConfirmNewPin('');
      return;
    }

    if (!/^\d{4}$/.test(pin)) {
      setErrorMsg(
        lang === 'id'
          ? 'Email / WA atau PIN salah. Coba lagi.'
          : 'Invalid Email / WhatsApp or PIN. Please try again.'
      );
      return;
    }

    const res = loginWithCredentials(identifier, pin);
    if (res.needsPinSetup) {
      setLegacyAccountName(res.accountNickname || 'ABHYUDAYAN #001');
      setMode('first-pin');
      return;
    }
    if (!res.ok) {
      setErrorMsg(
        res.error ||
          (lang === 'id'
            ? 'Email / WA atau PIN salah. Coba lagi.'
            : 'Invalid Email / WhatsApp or PIN. Please try again.')
      );
    }
  };

  const handleFirstPinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!/^\d{4}$/.test(newPin)) {
      setErrorMsg(
        lang === 'id'
          ? 'PIN wajib tepat 4 digit angka.'
          : 'PIN must be exactly 4 numeric digits.'
      );
      return;
    }
    if (newPin !== confirmNewPin) {
      setErrorMsg(
        lang === 'id'
          ? 'Konfirmasi PIN 4 digit belum cocok.'
          : '4-digit PIN confirmation does not match.'
      );
      return;
    }
    const res = setupFirstPinAndLogin(identifier, newPin);
    if (!res.ok) {
      setErrorMsg(res.error || 'Gagal menyimpan PIN.');
    }
  };

  const handleResetPinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!identifier.trim()) {
      setErrorMsg(
        lang === 'id'
          ? 'Masukkan Email atau No WhatsApp yang terdaftar.'
          : 'Enter your registered Email or WhatsApp.'
      );
      return;
    }
    if (!/^\d{4}$/.test(newPin)) {
      setErrorMsg(
        lang === 'id'
          ? 'PIN baru wajib tepat 4 digit angka.'
          : 'New PIN must be exactly 4 digits.'
      );
      return;
    }
    if (newPin !== confirmNewPin) {
      setErrorMsg(
        lang === 'id'
          ? 'Konfirmasi PIN baru belum cocok.'
          : 'New PIN confirmation does not match.'
      );
      return;
    }
    const res = resetAccountPin(identifier, newPin);
    if (!res.ok) {
      setErrorMsg(res.error || 'Gagal mereset PIN.');
      return;
    }
    setPin('');
    setNewPin('');
    setConfirmNewPin('');
    setMode('login');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="abhyudaya-login-title"
    >
      <div className="bg-white border-2 border-amber-300 rounded-2xl max-w-md w-full p-6 sm:p-7 space-y-5 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <AbhyudayaLogo className="w-10 h-10 shrink-0" />
            <div>
              <p className="text-xs font-extrabold text-amber-800">
                {mode === 'login'
                  ? 'AKSES AKUN ABHYUDAYAN'
                  : mode === 'first-pin'
                  ? 'KEAMANAN AKUN LAMA'
                  : 'RESET PIN KEAMANAN'}
              </p>
              <h2
                id="abhyudaya-login-title"
                className="font-display text-lg sm:text-xl font-extrabold text-slate-900 mt-0.5"
              >
                {mode === 'login'
                  ? lang === 'id'
                    ? 'Selamat Datang Kembali, ABHYUDAYAN!'
                    : 'Welcome Back, ABHYUDAYAN!'
                  : mode === 'first-pin'
                  ? lang === 'id'
                    ? 'Buat PIN 4 Digit Pertama Kali'
                    : 'Create First 4-Digit PIN'
                  : lang === 'id'
                  ? 'Reset PIN via Email / WA'
                  : 'Reset PIN via Email / WhatsApp'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowLoginModal(false)}
            aria-label="Tutup"
            className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          {mode === 'login'
            ? lang === 'id'
              ? 'Masukkan Email / No WhatsApp & PIN kamu untuk kembali ke Peradaban.'
              : 'Enter your Email / WhatsApp & PIN to return to Civilization.'
            : mode === 'first-pin'
            ? lang === 'id'
              ? `Akun ${legacyAccountName} terdeteksi belum memiliki PIN keamanan. Buat PIN 4 Digit dulu untuk melindungi saldo ABH kamu.`
              : `Account ${legacyAccountName} does not have a PIN yet. Create a 4-digit PIN to protect your ABH balance.`
            : lang === 'id'
            ? 'Masukkan Email atau No WhatsApp akun ABHYUDAYAN kamu lalu buat PIN 4 Digit baru.'
            : 'Enter your registered Email or WhatsApp and create a new 4-digit PIN.'}
        </p>

        {errorMsg && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-300 text-red-900 text-xs sm:text-sm font-semibold">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">
                {lang === 'id' ? 'Email / No WhatsApp' : 'Email / WhatsApp No'}
              </label>
              <input
                type="text"
                autoFocus
                required
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="Contoh: raka@abhyudaya.id / 0812xxx / ABHYUDAYAN #001"
                className="w-full px-4 py-3 text-base bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">
                {lang === 'id' ? 'PIN Transaksi 4 Digit' : '4-Digit PIN'}
              </label>
              <div className="relative">
                <input
                  type={showPin ? 'text' : 'password'}
                  inputMode="numeric"
                  maxLength={4}
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="••••"
                  className="w-full px-4 py-3 text-lg font-mono-tabular tracking-[0.45em] bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600 focus:bg-white pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPin((v) => !v)}
                  aria-label="Lihat atau sembunyikan PIN"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-900 p-1.5 cursor-pointer"
                >
                  {showPin ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                {lang === 'id'
                  ? 'Jika akun ABHYUDAYAN #001 lama belum punya PIN, kosongkan PIN lalu klik Masuk untuk membuat PIN baru.'
                  : 'Legacy ABHYUDAYAN #001 without a PIN will be guided to set a 4-digit PIN.'}
              </p>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 text-base font-extrabold text-slate-950 bg-[#FFD700] hover:bg-amber-300 rounded-xl shadow-sm transition-colors cursor-pointer min-h-[52px]"
            >
              <LogIn className="w-5 h-5" />
              <span>{lang === 'id' ? 'Masuk ke ABHYUDAYA' : 'Sign In to ABHYUDAYA'}</span>
            </button>

            <div className="pt-2 space-y-2.5 text-center border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setShowLoginModal(false);
                  setShowJoinModal(true);
                }}
                className="block w-full text-xs sm:text-sm font-bold text-emerald-800 hover:underline cursor-pointer py-1"
              >
                {lang === 'id'
                  ? 'Belum punya akun? Daftar Gratis, Dapet 100 ABH'
                  : 'Don’t have an account? Register Free, Get 100 ABH'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode('reset-pin');
                  setErrorMsg(null);
                  setNewPin('');
                  setConfirmNewPin('');
                }}
                className="block w-full text-xs font-semibold text-sky-800 hover:underline cursor-pointer py-1"
              >
                {lang === 'id'
                  ? 'Lupa PIN? Reset PIN via Email / WA'
                  : 'Forgot PIN? Reset PIN via Email / WhatsApp'}
              </button>
            </div>
          </form>
        )}

        {mode === 'first-pin' && (
          <form onSubmit={handleFirstPinSubmit} className="space-y-4">
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center gap-2 text-xs font-bold text-emerald-900">
              <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-700" />
              <span>Akun: {legacyAccountName}</span>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">
                {lang === 'id' ? 'Buat PIN Baru 4 Digit' : 'Create New 4-Digit PIN'}
              </label>
              <div className="relative">
                <input
                  type={showPin ? 'text' : 'password'}
                  inputMode="numeric"
                  maxLength={4}
                  autoFocus
                  required
                  value={newPin}
                  onChange={(e) => {
                    setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="••••"
                  className="w-full px-4 py-3 text-lg font-mono-tabular tracking-[0.45em] bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600 pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPin((v) => !v)}
                  aria-label="Lihat atau sembunyikan PIN"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-900 p-1.5 cursor-pointer"
                >
                  {showPin ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">
                {lang === 'id' ? 'Konfirmasi PIN 4 Digit' : 'Confirm 4-Digit PIN'}
              </label>
              <input
                type={showPin ? 'text' : 'password'}
                inputMode="numeric"
                maxLength={4}
                required
                value={confirmNewPin}
                onChange={(e) => {
                  setConfirmNewPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="••••"
                className="w-full px-4 py-3 text-lg font-mono-tabular tracking-[0.45em] bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg(null);
                }}
                className="px-4 py-3 text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer min-h-[48px]"
              >
                {lang === 'id' ? 'Kembali' : 'Back'}
              </button>
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 text-sm sm:text-base font-extrabold text-slate-950 bg-[#FFD700] hover:bg-amber-300 rounded-xl cursor-pointer min-h-[48px]"
              >
                <Lock className="w-4 h-4" />
                <span>{lang === 'id' ? 'Simpan PIN & Masuk' : 'Save PIN & Enter'}</span>
              </button>
            </div>
          </form>
        )}

        {mode === 'reset-pin' && (
          <form onSubmit={handleResetPinSubmit} className="space-y-4">
            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">
                {lang === 'id' ? 'Email / No WhatsApp Terdaftar' : 'Registered Email / WhatsApp'}
              </label>
              <input
                type="text"
                autoFocus
                required
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="Contoh: raka@abhyudaya.id / 0812xxx"
                className="w-full px-4 py-3 text-base bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">
                {lang === 'id' ? 'PIN Baru 4 Digit' : 'New 4-Digit PIN'}
              </label>
              <div className="relative">
                <input
                  type={showPin ? 'text' : 'password'}
                  inputMode="numeric"
                  maxLength={4}
                  required
                  value={newPin}
                  onChange={(e) => {
                    setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="••••"
                  className="w-full px-4 py-3 text-lg font-mono-tabular tracking-[0.45em] bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600 pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPin((v) => !v)}
                  aria-label="Lihat atau sembunyikan PIN"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-900 p-1.5 cursor-pointer"
                >
                  {showPin ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">
                {lang === 'id' ? 'Konfirmasi PIN Baru 4 Digit' : 'Confirm New 4-Digit PIN'}
              </label>
              <input
                type={showPin ? 'text' : 'password'}
                inputMode="numeric"
                maxLength={4}
                required
                value={confirmNewPin}
                onChange={(e) => {
                  setConfirmNewPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="••••"
                className="w-full px-4 py-3 text-lg font-mono-tabular tracking-[0.45em] bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg(null);
                }}
                className="px-4 py-3 text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer min-h-[48px]"
              >
                {lang === 'id' ? 'Batal' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 text-sm sm:text-base font-extrabold text-slate-950 bg-[#FFD700] hover:bg-amber-300 rounded-xl cursor-pointer min-h-[48px]"
              >
                <KeyRound className="w-4 h-4" />
                <span>{lang === 'id' ? 'Simpan PIN Baru' : 'Save New PIN'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
