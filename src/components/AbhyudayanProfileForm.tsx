import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  MapPin,
  Sparkles,
  User,
} from 'lucide-react';
import { useAbhyudaya } from '../context/AbhyudayaContext';
import { KsatriaProfile } from '../types/abhyudaya';
import { ProfilePictureUploader } from './ProfilePictureUploader';

interface AbhyudayanProfileFormProps {
  submitLabel?: string;
  onCancel?: () => void;
  cancelLabel?: string;
  onSaved?: (bonusAwarded: boolean) => void;
}

const OCCUPATION_OPTIONS = [
  'Petani',
  'Pedagang',
  'Pelajar/Mahasiswa',
  'Guru',
  'Wiraswasta',
  'Ibu Rumah Tangga',
  'Lainnya',
];

const ROLE_OPTIONS = [
  'KSATRIA',
  'Petani Subak Nusantara',
  'Pedagang Pasar',
  'Relawan Edukasi',
];

export const AbhyudayanProfileForm: React.FC<AbhyudayanProfileFormProps> = ({
  submitLabel,
  onCancel,
  cancelLabel,
  onSaved,
}) => {
  const { lang, profile, saveProfile, setShowCompleteProfileModal, setShowLoginModal } =
    useAbhyudaya();

  const [form, setForm] = useState<KsatriaProfile>({
    ...profile,
    gender: profile.gender || 'Pria',
    occupation: profile.occupation || 'Petani',
    ksatriaRole: profile.ksatriaRole || 'KSATRIA',
  });
  const [confirmPin, setConfirmPin] = useState<string>(profile.transactionPin || '');
  const [showPin, setShowPin] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [duplicateIdentifier, setDuplicateIdentifier] = useState<string | null>(null);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      avatarDataUrl: profile.avatarDataUrl,
    }));
  }, [profile.avatarDataUrl]);

  const occupationChoices =
    profile.isFounder && !OCCUPATION_OPTIONS.includes('Founder ABHYUDAYA')
      ? ['Founder ABHYUDAYA', ...OCCUPATION_OPTIONS]
      : OCCUPATION_OPTIONS;

  const roleChoices =
    profile.isFounder && !ROLE_OPTIONS.includes('FOUNDER - Pendiri ABHYUDAYA')
      ? ['FOUNDER - Pendiri ABHYUDAYA', ...ROLE_OPTIONS]
      : ROLE_OPTIONS;

  const updateField = <K extends keyof KsatriaProfile>(key: K, value: KsatriaProfile[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errorMsg) setErrorMsg(null);
    if (duplicateIdentifier) setDuplicateIdentifier(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
    if (!emailOk) {
      setErrorMsg(
        lang === 'id'
          ? 'Format email belum valid. Contoh: raka@abhyudaya.id'
          : 'Invalid email format. Example: raka@abhyudaya.id'
      );
      return;
    }

    if (!/^\d{4}$/.test(form.transactionPin)) {
      setErrorMsg(
        lang === 'id'
          ? 'PIN Transaksi wajib tepat 4 digit angka (contoh: 1234).'
          : 'Transaction PIN must be exactly 4 digits.'
      );
      return;
    }

    if (form.transactionPin !== confirmPin) {
      setErrorMsg(
        lang === 'id'
          ? 'Konfirmasi PIN 4 digit belum cocok dengan PIN di atas.'
          : '4-digit PIN confirmation does not match.'
      );
      return;
    }

    const res = saveProfile(form);
    if (!res.ok) {
      setErrorMsg(res.error || 'Mohon lengkapi semua data wajib.');
      if (res.duplicateAccount) {
        setDuplicateIdentifier(res.duplicateIdentifier || form.email.trim());
      }
      return;
    }

    onSaved?.(res.bonusAwarded);
  };

  const inputCls = 'holo-input w-full px-4 py-3 text-base rounded-xl';
  const labelCls = 'block text-xs sm:text-sm font-bold text-slate-800 dark:text-[#FFF3B0] mb-1.5';

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 dark:bg-rose-500/15 border border-red-300 dark:border-rose-400/50 text-red-900 dark:text-rose-200 text-xs sm:text-sm font-semibold space-y-2">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
          {duplicateIdentifier && (
            <button
              type="button"
              onClick={() => {
                setShowCompleteProfileModal(false);
                setShowLoginModal(true, duplicateIdentifier);
              }}
              className="btn-gold-holo ml-7 px-4 py-2 text-xs rounded-lg cursor-pointer"
            >
              {lang === 'id' ? 'Masuk / Login Sekarang →' : 'Sign In Now →'}
            </button>
          )}
        </div>
      )}

      {/* A. DATA DIRI */}
      <fieldset className="bg-[#FDFCF9] dark:bg-white/[0.04] border border-slate-200 dark:border-[#00E5FF]/30 rounded-2xl p-4 sm:p-5 space-y-4">
        <legend className="px-2 inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-sky-900 dark:text-[#00E5FF]">
          <User className="w-4 h-4 text-sky-700 dark:text-[#00E5FF]" />
          <span>A. {lang === 'id' ? 'DATA DIRI' : 'PERSONAL IDENTITY'}</span>
        </legend>

        <ProfilePictureUploader
          value={form.avatarDataUrl}
          displayName={form.fullName || form.nickname || 'KSATRIA'}
          onChange={(nextDataUrl) => updateField('avatarDataUrl', nextDataUrl)}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>
              {lang === 'id' ? 'Nama Lengkap (Wajib, sesuai KTP)' : 'Full Legal Name (Required)'} *
            </label>
            <input
              type="text"
              required
              value={form.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              placeholder={lang === 'id' ? 'Contoh: Raka Pratama' : 'e.g., Raka Pratama'}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>
              {lang === 'id' ? 'Nama Panggilan KSATRIA (Wajib)' : 'KSATRIA Nickname (Required)'} *
            </label>
            <input
              type="text"
              required
              value={form.nickname}
              onChange={(e) => updateField('nickname', e.target.value)}
              placeholder={lang === 'id' ? 'Contoh: Raka Luragung' : 'e.g., Raka Luragung'}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Email (Wajib) *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="Contoh: raka@abhyudaya.id"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>
              {lang === 'id' ? 'No WhatsApp / HP (Wajib)' : 'WhatsApp / Mobile No (Required)'} *
            </label>
            <input
              type="tel"
              required
              value={form.whatsapp}
              onChange={(e) => updateField('whatsapp', e.target.value)}
              placeholder="Contoh: 0812-3456-7890"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>{lang === 'id' ? 'Tanggal Lahir' : 'Date of Birth'}</label>
            <input
              type="date"
              value={form.birthDate}
              onChange={(e) => updateField('birthDate', e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>{lang === 'id' ? 'Jenis Kelamin' : 'Gender'}</label>
            <div className="grid grid-cols-3 gap-2">
              {(['Pria', 'Wanita', 'Lainnya'] as const).map((g) => {
                const picked = form.gender === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => updateField('gender', g)}
                    className={`py-3 px-2 rounded-xl border text-xs sm:text-sm font-bold transition-colors cursor-pointer min-h-[48px] ${
                      picked
                        ? 'bg-sky-700 dark:bg-[#00E5FF]/20 border-sky-700 dark:border-[#00E5FF] text-white dark:text-[#00E5FF]'
                        : 'bg-white dark:bg-[#050A12]/80 border-slate-300 dark:border-white/20 text-slate-700 dark:text-slate-300 hover:border-amber-400 dark:hover:border-[#FFD700]'
                    }`}
                  >
                    {g}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </fieldset>

      {/* B. ALAMAT LENGKAP */}
      <fieldset className="bg-[#FDFCF9] dark:bg-white/[0.04] border border-slate-200 dark:border-[#FFD700]/30 rounded-2xl p-4 sm:p-5 space-y-4">
        <legend className="px-2 inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-emerald-900 dark:text-emerald-400">
          <MapPin className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          <span>B. {lang === 'id' ? 'ALAMAT LENGKAP (PENGIRIMAN MANFAAT & BERAS)' : 'FULL ADDRESS'}</span>
        </legend>

        <div>
          <label className={labelCls}>
            {lang === 'id' ? 'Alamat Lengkap / Dusun / RT RW (Wajib)' : 'Street / Village / RT RW (Required)'} *
          </label>
          <input
            type="text"
            required
            value={form.streetAddress}
            onChange={(e) => updateField('streetAddress', e.target.value)}
            placeholder="Contoh: Dusun Pahing RT 02 RW 01"
            className={inputCls}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>{lang === 'id' ? 'Desa / Kelurahan (Wajib)' : 'Village (Required)'} *</label>
            <input
              type="text"
              required
              value={form.village}
              onChange={(e) => updateField('village', e.target.value)}
              placeholder="Contoh: Luragung"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>{lang === 'id' ? 'Kecamatan (Wajib)' : 'District (Required)'} *</label>
            <input
              type="text"
              required
              value={form.district}
              onChange={(e) => updateField('district', e.target.value)}
              placeholder="Contoh: Luragung"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>
              {lang === 'id' ? 'Kabupaten / Kota (Wajib)' : 'Regency / City (Required)'} *
            </label>
            <input
              type="text"
              required
              value={form.regency}
              onChange={(e) => updateField('regency', e.target.value)}
              placeholder="Contoh: Kuningan"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>{lang === 'id' ? 'Provinsi (Wajib)' : 'Province (Required)'} *</label>
            <input
              type="text"
              required
              value={form.province}
              onChange={(e) => updateField('province', e.target.value)}
              placeholder="Contoh: Jawa Barat"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>{lang === 'id' ? 'Kode Pos (Opsional)' : 'Postal Code (Optional)'}</label>
            <input
              type="text"
              inputMode="numeric"
              value={form.postalCode}
              onChange={(e) => updateField('postalCode', e.target.value)}
              placeholder="Contoh: 45581"
              className={inputCls}
            />
          </div>
        </div>
      </fieldset>

      {/* C. DATA PERADABAN */}
      <fieldset className="bg-[#FDFCF9] dark:bg-white/[0.04] border border-slate-200 dark:border-[#FFD700]/30 rounded-2xl p-4 sm:p-5 space-y-4">
        <legend className="px-2 inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-amber-900 dark:text-[#FFD700]">
          <Sparkles className="w-4 h-4 text-amber-700 dark:text-[#FFD700]" />
          <span>C. {lang === 'id' ? 'DATA PERADABAN' : 'CIVILIZATION PROFILE'}</span>
        </legend>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>{lang === 'id' ? 'Pekerjaan' : 'Occupation'}</label>
            <select
              value={form.occupation}
              onChange={(e) => updateField('occupation', e.target.value)}
              className={inputCls}
            >
              {occupationChoices.map((opt) => (
                <option key={opt} value={opt} className="bg-white dark:bg-[#050A12] text-slate-900 dark:text-white">
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>{lang === 'id' ? 'Peran di ABHYUDAYA' : 'Role in ABHYUDAYA'}</label>
            <select
              value={form.ksatriaRole}
              onChange={(e) => updateField('ksatriaRole', e.target.value)}
              className={inputCls}
            >
              {roleChoices.map((opt) => (
                <option key={opt} value={opt} className="bg-white dark:bg-[#050A12] text-slate-900 dark:text-white">
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className={labelCls}>
            {lang === 'id' ? 'Tentang Saya / Motto Peradaban' : 'About Me / Civilization Motto'}
          </label>
          <textarea
            rows={2}
            value={form.motto}
            onChange={(e) => updateField('motto', e.target.value)}
            placeholder="Contoh: Bangun Luragung Makmur!"
            className={inputCls}
          />
        </div>
      </fieldset>

      {/* D. KEAMANAN */}
      <fieldset className="bg-amber-50/50 dark:bg-[#FFD700]/[0.06] border border-amber-300 dark:border-[#FFD700]/45 rounded-2xl p-4 sm:p-5 space-y-4">
        <legend className="px-2 inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-amber-950 dark:text-[#FFD700]">
          <Lock className="w-4 h-4 text-amber-800 dark:text-[#FFD700]" />
          <span>D. {lang === 'id' ? 'KEAMANAN TRANSAKSI' : 'TRANSACTION SECURITY'}</span>
        </legend>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>
              {lang === 'id'
                ? 'Buat PIN Transaksi 4 Digit (Wajib, untuk konfirmasi beli / kirim ABH)'
                : 'Create 4-Digit Transaction PIN (Required)'}{' '}
              *
            </label>
            <div className="relative">
              <input
                type={showPin ? 'text' : 'password'}
                inputMode="numeric"
                maxLength={4}
                required
                value={form.transactionPin}
                onChange={(e) => updateField('transactionPin', e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="••••"
                className={`${inputCls} font-mono-tabular tracking-[0.4em] pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPin((v) => !v)}
                aria-label="Toggle PIN visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-[#00E5FF] hover:text-slate-900 dark:hover:text-white p-1 cursor-pointer"
              >
                {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className={labelCls}>
              {lang === 'id' ? 'Konfirmasi PIN 4 Digit' : 'Confirm 4-Digit PIN'} *
            </label>
            <input
              type={showPin ? 'text' : 'password'}
              inputMode="numeric"
              maxLength={4}
              required
              value={confirmPin}
              onChange={(e) => {
                setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="••••"
              className={`${inputCls} font-mono-tabular tracking-[0.4em]`}
            />
          </div>
        </div>

        <p className="text-xs font-bold text-amber-950 dark:text-[#FFF3B0] bg-amber-100/80 dark:bg-[#FFD700]/10 border border-amber-200 dark:border-[#FFD700]/30 rounded-xl px-3.5 py-2.5">
          {lang === 'id'
            ? 'PIN ini untuk mengamankan ABH kamu. Jangan bagikan ke siapapun.'
            : 'This PIN secures your ABH balance. Never share it with anyone.'}
        </p>
      </fieldset>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="btn-cyan-holo w-full sm:w-auto px-5 py-3.5 text-sm rounded-xl cursor-pointer min-h-[48px]"
          >
            {cancelLabel || (lang === 'id' ? 'Batal' : 'Cancel')}
          </button>
        )}
        <button
          type="submit"
          className="btn-gold-holo w-full flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 text-base rounded-xl cursor-pointer min-h-[52px]"
        >
          <CheckCircle2 className="w-5 h-5" />
          <span>
            {submitLabel ||
              (profile.verificationBonusClaimed
                ? lang === 'id'
                  ? 'Simpan Profil'
                  : 'Save Profile'
                : lang === 'id'
                ? 'Simpan Profil & Klaim +5 ABH'
                : 'Save Profile & Claim +5 ABH')}
          </span>
        </button>
      </div>

      {/* 3. PRIVASI */}
      <p className="text-[11px] sm:text-xs text-slate-500 dark:text-[#94A3B8] text-center leading-relaxed pt-1">
        {lang === 'id'
          ? 'Data kamu hanya untuk verifikasi KSATRIA & pengiriman manfaat. Tidak dibagikan ke pihak lain tanpa izin. Tercatat aman di SCAN.'
          : 'Your data is used strictly for KSATRIA verification and benefit delivery. Never shared without consent. Recorded safely on SCAN.'}
      </p>
    </form>
  );
};
