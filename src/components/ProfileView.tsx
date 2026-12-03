import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  CreditCard,
  Edit3,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  MapPin,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { useAbhyudaya } from '../context/AbhyudayaContext';
import { AbhyudayanProfileForm } from './AbhyudayanProfileForm';
import { KsatriaAvatar } from './KsatriaAvatar';
import { KsatriaIdCardModal } from './KsatriaIdCardModal';
import { ProfilePictureUploader } from './ProfilePictureUploader';

export const ProfileView: React.FC = () => {
  const {
    lang,
    digitalSoulId,
    ksatriaCode,
    isFounder,
    citizenName,
    profile,
    balanceAbh,
    openSuperAppTab,
    lastToast,
    changeAccountPin,
    updateProfileAvatar,
    setShowLogoutModal,
  } = useAbhyudaya();

  const [isEditing, setIsEditing] = useState<boolean>(!profile.isVerified);
  const [showPhotoUploader, setShowPhotoUploader] = useState(false);
  const [showIdCardModal, setShowIdCardModal] = useState(false);
  const [showChangePin, setShowChangePin] = useState(false);
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmNewPin, setConfirmNewPin] = useState('');
  const [showPinDigits, setShowPinDigits] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);

  const displayName = profile.fullName || citizenName;

  const handleChangePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPinError(null);
    if (!/^\d{4}$/.test(newPin)) {
      setPinError(
        lang === 'id'
          ? 'PIN baru wajib tepat 4 digit angka.'
          : 'New PIN must be exactly 4 digits.'
      );
      return;
    }
    if (newPin !== confirmNewPin) {
      setPinError(
        lang === 'id'
          ? 'Konfirmasi PIN baru belum cocok.'
          : 'New PIN confirmation does not match.'
      );
      return;
    }
    const res = changeAccountPin(oldPin, newPin);
    if (!res.ok) {
      setPinError(res.error || 'Gagal mengganti PIN.');
      return;
    }
    setOldPin('');
    setNewPin('');
    setConfirmNewPin('');
    setShowChangePin(false);
  };

  const renderField = (label: string, value?: string) => (
    <div className="bg-white dark:bg-[#050A12]/70 border border-slate-200 dark:border-[#00E5FF]/25 rounded-xl p-3.5">
      <p className="text-[11px] font-semibold text-slate-500 dark:text-[#FFF3B0]">{label}</p>
      <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5 break-words">
        {value && value.trim() ? value : lang === 'id' ? 'Belum diisi' : 'Not set'}
      </p>
    </div>
  );

  return (
    <div className="py-8 sm:py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Back to Super-App */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => openSuperAppTab('home')}
            className="inline-flex items-center gap-2 text-sm font-bold text-sky-800 dark:text-[#00E5FF] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{lang === 'id' ? 'Kembali ke Dashboard Super-App' : 'Back to Super-App Dashboard'}</span>
          </button>

          <button
            type="button"
            onClick={() => openSuperAppTab('scan')}
            className="text-xs font-bold text-emerald-800 dark:text-[#FFD700] hover:underline cursor-pointer"
          >
            {lang === 'id' ? 'Cek Riwayat di ABHYUDAYA SCAN →' : 'Check ABHYUDAYA SCAN →'}
          </button>
        </div>

        {/* Live Toast inside Profile Page */}
        {lastToast && (
          <div className="flex items-center gap-2.5 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-300 dark:border-emerald-400/50 text-emerald-950 dark:text-emerald-300 rounded-xl px-4 py-3 text-sm font-bold">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span>{lastToast.message}</span>
          </div>
        )}

        {/* Identity Header Card */}
        <section className="holo-card p-6 sm:p-7 space-y-5 border-amber-300/90 dark:border-[#FFD700]/55">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setShowPhotoUploader((v) => !v)}
                aria-label={lang === 'id' ? 'Ubah foto profil' : 'Change profile picture'}
                className="relative group rounded-2xl shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
              >
                <KsatriaAvatar
                  src={profile.avatarDataUrl}
                  name={displayName}
                  sizeClass="w-16 h-16 sm:w-20 sm:h-20"
                  textClass="text-2xl sm:text-3xl"
                  roundedClass="rounded-2xl"
                  borderClass="border-2 border-amber-500 dark:border-[#FFD700]"
                />
                <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-white dark:bg-[#0A1428] border border-slate-300 dark:border-[#00E5FF] shadow-sm flex items-center justify-center text-slate-800 dark:text-[#00E5FF] group-hover:bg-[#FFD700] group-hover:text-slate-950 transition-colors">
                  <Camera className="w-3.5 h-3.5" />
                </span>
              </button>

              <div className="space-y-1.5">
                <p className="font-mono-tabular text-xs font-bold text-sky-800 dark:text-[#00E5FF]">
                  {digitalSoulId}
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {profile.fullName ? profile.fullName : citizenName}
                </h1>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-tabular text-xs sm:text-sm font-extrabold text-slate-900 dark:text-[#00E5FF]">
                    {ksatriaCode}
                  </span>
                  {isFounder && (
                    <span className="founder-gold-pulse inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold text-slate-950 bg-gradient-to-r from-[#FFD700] via-[#FFF3B0] to-[#FFD700] border border-amber-500">
                      👑 FOUNDER
                    </span>
                  )}
                  <span className="text-slate-300 dark:text-slate-600">·</span>
                  <span className="font-mono-tabular text-xs sm:text-sm font-extrabold text-amber-800 dark:text-[#FFD700]">
                    {balanceAbh} ABH
                  </span>
                </div>
                {isFounder && (
                  <div>
                    <span className="inline-block px-3 py-1 rounded-lg text-xs font-extrabold text-amber-950 dark:text-[#FFF3B0] bg-amber-100/90 dark:bg-[#FFD700]/15 border border-amber-400 dark:border-[#FFD700]/45">
                      FOUNDER - Pendiri ABHYUDAYA
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowIdCardModal(true)}
                className="btn-cyan-holo inline-flex items-center justify-center gap-2 px-4 py-3 text-sm rounded-xl cursor-pointer min-h-[48px]"
              >
                <CreditCard className="w-4 h-4" />
                <span>{lang === 'id' ? 'Kartu ID KSATRIA' : 'KSATRIA ID Card'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowPhotoUploader((v) => !v)}
                className="btn-gold-holo inline-flex items-center justify-center gap-2 px-4 py-3 text-sm rounded-xl cursor-pointer min-h-[48px]"
              >
                <Camera className="w-4 h-4" />
                <span>
                  {showPhotoUploader
                    ? lang === 'id'
                      ? 'Tutup Uploader'
                      : 'Close Uploader'
                    : profile.avatarDataUrl
                    ? lang === 'id'
                      ? 'Ganti Foto'
                      : 'Change Photo'
                    : lang === 'id'
                    ? 'Upload Foto'
                    : 'Upload Photo'}
                </span>
              </button>

              {!isEditing && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="btn-cyan-holo inline-flex items-center justify-center gap-2 px-5 py-3 text-sm rounded-xl cursor-pointer min-h-[48px]"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>{lang === 'id' ? 'Edit Profil' : 'Edit Profile'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowLogoutModal(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold text-red-700 dark:text-rose-400 bg-red-50 dark:bg-rose-500/15 hover:bg-red-100 dark:hover:bg-rose-500/25 border border-red-200 dark:border-rose-400/40 rounded-xl transition-colors cursor-pointer min-h-[48px]"
              >
                <LogOut className="w-4 h-4" />
                <span>{lang === 'id' ? 'Keluar' : 'Logout'}</span>
              </button>
            </div>
          </div>

          {showPhotoUploader && (
            <div className="pt-1">
              <ProfilePictureUploader
                value={profile.avatarDataUrl}
                displayName={displayName}
                onChange={(nextDataUrl) => {
                  updateProfileAvatar(nextDataUrl || null);
                }}
              />
            </div>
          )}

          {/* Verification Status Banner */}
          {profile.isVerified ? (
            <div className="flex flex-wrap items-center justify-between gap-3 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-300 dark:border-emerald-400/45 rounded-xl px-4 py-3 text-emerald-950 dark:text-emerald-300">
              <div className="flex items-center gap-2.5 text-sm font-extrabold">
                <ShieldCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span>✅ KSATRIA Terverifikasi</span>
              </div>
              <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                {lang === 'id'
                  ? 'Siap menerima UBI, kiriman beras & manfaat penuh · Tercatat aman di SCAN'
                  : 'Verified for UBI, rice delivery & full benefits · Logged on SCAN'}
              </span>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-amber-50 dark:bg-[#FFD700]/15 border border-amber-300 dark:border-[#FFD700]/50 rounded-xl px-4 py-3.5 text-amber-950 dark:text-[#FFF3B0]">
              <div className="flex items-center gap-2.5 text-sm font-extrabold">
                <AlertTriangle className="w-5 h-5 text-amber-700 dark:text-[#FFD700] shrink-0" />
                <span>⚠️ Profil Belum Lengkap - Lengkapi &amp; Dapet +5 ABH</span>
              </div>
              {!isEditing && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="btn-gold-holo px-4 py-2 text-xs rounded-lg cursor-pointer shrink-0"
                >
                  {lang === 'id' ? 'Lengkapi Sekarang (+5 ABH)' : 'Complete Now (+5 ABH)'}
                </button>
              )}
            </div>
          )}
        </section>

        {/* Edit Mode OR Read-Only Summary */}
        {isEditing ? (
          <section className="holo-card p-5 sm:p-7 space-y-4">
            <div className="border-b border-slate-100 dark:border-white/10 pb-4">
              <h2 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                {profile.isVerified
                  ? lang === 'id'
                    ? 'Edit Data Profil KSATRIA'
                    : 'Edit KSATRIA Profile'
                  : lang === 'id'
                  ? 'Lengkapi Profil KSATRIA (+5 ABH Bonus Verifikasi)'
                  : 'Complete KSATRIA Profile (+5 ABH Bonus)'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-[#94A3B8] mt-0.5">
                {lang === 'id'
                  ? 'Isi data lengkap untuk verifikasi dan pengiriman manfaat UBI & pangan langsung ke alamat Anda.'
                  : 'Provide complete details for verification and direct UBI & food benefit delivery.'}
              </p>
            </div>

            <AbhyudayanProfileForm
              submitLabel={lang === 'id' ? 'Simpan Profil' : 'Save Profile'}
              onCancel={profile.isVerified ? () => setIsEditing(false) : undefined}
              onSaved={() => {
                setIsEditing(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </section>
        ) : (
          <div className="space-y-5">
            {/* A. Data Diri */}
            <section className="holo-card-cyan p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2 text-sm font-extrabold text-sky-900 dark:text-[#00E5FF]">
                <User className="w-4 h-4 text-sky-700 dark:text-[#00E5FF]" />
                <span>A. {lang === 'id' ? 'DATA DIRI' : 'PERSONAL IDENTITY'}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {renderField('Nama Lengkap (sesuai KTP)', profile.fullName)}
                {renderField('Nama Panggilan KSATRIA', profile.nickname)}
                {renderField('Email', profile.email)}
                {renderField('No WhatsApp / HP', profile.whatsapp)}
                {renderField('Tanggal Lahir', profile.birthDate)}
                {renderField('Jenis Kelamin', profile.gender)}
              </div>
            </section>

            {/* B. Alamat Lengkap */}
            <section className="holo-card p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-900 dark:text-emerald-400">
                <MapPin className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span>B. {lang === 'id' ? 'ALAMAT LENGKAP' : 'FULL ADDRESS'}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div className="sm:col-span-2 lg:col-span-3">
                  {renderField('Alamat Lengkap / Dusun / RT RW', profile.streetAddress)}
                </div>
                {renderField('Desa / Kelurahan', profile.village)}
                {renderField('Kecamatan', profile.district)}
                {renderField('Kabupaten / Kota', profile.regency)}
                {renderField('Provinsi', profile.province)}
                {renderField('Kode Pos', profile.postalCode)}
              </div>
            </section>

            {/* C. Data Peradaban & D. Keamanan */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <section className="lg:col-span-7 holo-card p-5 sm:p-6 space-y-4">
                <div className="flex items-center gap-2 text-sm font-extrabold text-amber-900 dark:text-[#FFD700]">
                  <Sparkles className="w-4 h-4 text-amber-700 dark:text-[#FFD700]" />
                  <span>C. {lang === 'id' ? 'DATA PERADABAN' : 'CIVILIZATION DATA'}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {renderField('Pekerjaan', profile.occupation)}
                  {renderField('Peran di ABHYUDAYA', profile.ksatriaRole)}
                  <div className="sm:col-span-2">
                    {renderField('Tentang Saya / Motto Peradaban', profile.motto)}
                  </div>
                </div>
              </section>

              <section className="lg:col-span-5 holo-card-cyan p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-amber-950 dark:text-[#FFD700]">
                    <Lock className="w-4 h-4 text-amber-800 dark:text-[#FFD700]" />
                    <span>D. {lang === 'id' ? 'KEAMANAN' : 'SECURITY'}</span>
                  </div>
                  {!showChangePin && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowChangePin(true);
                        setPinError(null);
                      }}
                      className="btn-gold-holo inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>{lang === 'id' ? 'Ganti PIN' : 'Change PIN'}</span>
                    </button>
                  )}
                </div>

                {renderField(
                  'PIN Transaksi 4 Digit',
                  profile.transactionPin ? '•••• (Aktif untuk Kirim, Beli & Klaim UBI)' : 'Belum diatur'
                )}

                {showChangePin && (
                  <form
                    onSubmit={handleChangePinSubmit}
                    className="bg-[#FDFCF9] dark:bg-[#050A12]/80 border border-amber-300 dark:border-[#FFD700]/45 rounded-xl p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                        {lang === 'id' ? 'Ubah PIN 4 Digit' : 'Update 4-Digit PIN'}
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowPinDigits((v) => !v)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-800 dark:text-[#00E5FF] cursor-pointer"
                      >
                        {showPinDigits ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        <span>{showPinDigits ? 'Sembunyikan' : 'Lihat'}</span>
                      </button>
                    </div>

                    {profile.transactionPin && (
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 dark:text-[#FFF3B0] mb-1">
                          {lang === 'id' ? 'PIN Lama (4 Digit)' : 'Current PIN (4 Digits)'}
                        </label>
                        <input
                          type={showPinDigits ? 'text' : 'password'}
                          inputMode="numeric"
                          maxLength={4}
                          required
                          value={oldPin}
                          onChange={(e) => setOldPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          placeholder="••••"
                          className="holo-input w-full px-3.5 py-2.5 text-base font-mono-tabular tracking-[0.4em] rounded-xl"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-[#FFF3B0] mb-1">
                        {lang === 'id' ? 'PIN Baru (4 Digit)' : 'New PIN (4 Digits)'}
                      </label>
                      <input
                        type={showPinDigits ? 'text' : 'password'}
                        inputMode="numeric"
                        maxLength={4}
                        required
                        value={newPin}
                        onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="••••"
                        className="holo-input w-full px-3.5 py-2.5 text-base font-mono-tabular tracking-[0.4em] rounded-xl"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-[#FFF3B0] mb-1">
                        {lang === 'id' ? 'Konfirmasi PIN Baru (4 Digit)' : 'Confirm New PIN'}
                      </label>
                      <input
                        type={showPinDigits ? 'text' : 'password'}
                        inputMode="numeric"
                        maxLength={4}
                        required
                        value={confirmNewPin}
                        onChange={(e) =>
                          setConfirmNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))
                        }
                        placeholder="••••"
                        className="holo-input w-full px-3.5 py-2.5 text-base font-mono-tabular tracking-[0.4em] rounded-xl"
                      />
                    </div>

                    {pinError && (
                      <div className="flex items-start gap-1.5 text-xs font-semibold text-red-700 dark:text-rose-400">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{pinError}</span>
                      </div>
                    )}

                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setShowChangePin(false);
                          setPinError(null);
                        }}
                        className="btn-cyan-holo px-3.5 py-2 text-xs rounded-lg cursor-pointer"
                      >
                        {lang === 'id' ? 'Batal' : 'Cancel'}
                      </button>
                      <button
                        type="submit"
                        className="btn-gold-holo flex-1 py-2 px-4 text-xs rounded-lg cursor-pointer"
                      >
                        {lang === 'id' ? 'Simpan PIN Baru' : 'Save New PIN'}
                      </button>
                    </div>
                  </form>
                )}

                <p className="text-xs text-slate-600 dark:text-[#94A3B8] leading-relaxed">
                  PIN ini untuk mengamankan ABH kamu. Jangan bagikan ke siapapun.
                </p>
              </section>
            </div>

            {/* Privacy Note */}
            <p className="text-xs text-slate-500 dark:text-[#94A3B8] text-center pt-1">
              Data kamu hanya untuk verifikasi KSATRIA &amp; pengiriman manfaat. Tidak dibagikan ke pihak lain tanpa izin. Tercatat aman di SCAN.
            </p>
          </div>
        )}
      </div>

      <KsatriaIdCardModal
        isOpen={showIdCardModal}
        onClose={() => setShowIdCardModal(false)}
      />
    </div>
  );
};
