import React, { useEffect, useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import QRCode from 'qrcode';
import {
  Camera,
  Download,
  Loader2,
  MapPin,
  Share2,
  Sun,
  X,
} from 'lucide-react';
import { useAbhyudaya } from '../context/AbhyudayaContext';
import { getKsatriaInitials } from './KsatriaAvatar';

interface KsatriaIdCardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_SOURCE_BYTES = 10 * 1024 * 1024;

async function compressUploadedAvatar(file: File): Promise<string> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error('Gunakan file foto JPG, PNG, atau WEBP.');
  }
  if (file.size > MAX_SOURCE_BYTES) {
    throw new Error('Ukuran file maksimal 10 MB.');
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Gagal membaca file gambar.'));
      el.src = objectUrl;
    });
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas tidak tersedia.');

    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    const minSide = Math.min(w, h);
    const sx = Math.max(0, Math.floor((w - minSide) / 2));
    const sy = Math.max(0, Math.floor((h - minSide) / 2));

    ctx.fillStyle = '#050A12';
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
    return canvas.toDataURL('image/jpeg', 0.85);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export const KsatriaIdCardModal: React.FC<KsatriaIdCardModalProps> = ({ isOpen, onClose }) => {
  const {
    lang,
    digitalSoulId,
    ksatriaCode,
    isFounder,
    citizenName,
    profile,
    balanceAbh,
    referralCode,
    updateProfileAvatar,
  } = useAbhyudaya();

  const cardRef = useRef<HTMLDivElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [downloading, setDownloading] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const displayName = (profile.fullName || citizenName || ksatriaCode).trim();
  const regionLabel =
    [profile.village, profile.regency, profile.province].filter(Boolean).join(', ') ||
    'Nusantara, Bumi';
  const mottoText =
    profile.motto?.trim() ||
    (isFounder
      ? 'Bangun Peradaban Baru Dari Luragung Untuk Dunia'
      : 'Bersama Membangun Peradaban Makmur Tanpa Kemiskinan');
  const referralUrl = `https://abhyudaya-alpha.vercel.app/?ref=${encodeURIComponent(referralCode)}`;

  const badgeText = isFounder
    ? '⭐ FOUNDER - Pendiri ABHYUDAYA'
    : 'KSATRIA - ABHYUDAYA';

  const whatsappShareText = isFounder
    ? `Saya ${displayName} - ${ksatriaCode} 👑 FOUNDER ABHYUDAYA! Gabung jadi KSATRIA, dapet 100 ABH Gratis: ${referralUrl}`
    : `Saya ${displayName} - ${ksatriaCode} ABHYUDAYA! Gabung jadi KSATRIA, dapet 100 ABH Gratis: ${referralUrl}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(whatsappShareText)}`;

  useEffect(() => {
    setAvatarFailed(false);
  }, [profile.avatarDataUrl]);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    QRCode.toDataURL(referralUrl, {
      width: 220,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#00E5FF',
        light: '#050A12',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [isOpen, referralUrl]);

  if (!isOpen) return null;

  const handleDownloadPng = async () => {
    if (!cardRef.current || downloading) return;
    setActionError(null);
    setDownloading(true);
    try {
      const canvas = await html2canvas(cardRef.current, {
        scale: 3,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#050A12',
        logging: false,
        onclone: (clonedDoc) => {
          // Ensure solid high-contrast gold color for the name in html2canvas export
          const nameEl = clonedDoc.querySelector('[data-idcard-name="true"]') as HTMLElement | null;
          if (nameEl) {
            nameEl.style.background = 'none';
            nameEl.style.setProperty('-webkit-background-clip', 'border-box');
            nameEl.style.setProperty('-webkit-text-fill-color', '#FFD700');
            nameEl.style.color = '#FFD700';
          }
          // Hide animated sweep overlay during static capture
          const shimmerEl = clonedDoc.querySelector('[data-idcard-shimmer="true"]') as HTMLElement | null;
          if (shimmerEl) {
            shimmerEl.style.display = 'none';
          }
          const holoEl = clonedDoc.querySelector('[data-idcard-hologram="true"]') as HTMLElement | null;
          if (holoEl) {
            holoEl.style.opacity = '0.08';
          }
        },
      });
      const pngUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = `${ksatriaCode.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-hologram-id.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch {
      setActionError(
        lang === 'id'
          ? 'Gagal membuat file PNG ID Card. Coba ulangi.'
          : 'Failed to export PNG ID Card. Please try again.'
      );
    } finally {
      setDownloading(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setActionError(null);
    setUploadingPhoto(true);
    try {
      const encoded = await compressUploadedAvatar(file);
      updateProfileAvatar(encoded);
      setAvatarFailed(false);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Gagal memperbarui foto profil.'
      );
    } finally {
      setUploadingPhoto(false);
      if (photoInputRef.current) photoInputRef.current.value = '';
    }
  };

  const cutCornerClip =
    'polygon(18px 0%, calc(100% - 18px) 0%, 100% 18px, 100% calc(100% - 18px), calc(100% - 18px) 100%, 18px 100%, 0% calc(100% - 18px), 0% 18px)';

  const avatarClip =
    'polygon(10px 0%, 100% 0%, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0% 100%, 0% 10px)';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      style={{ backgroundColor: 'rgba(2, 6, 14, 0.84)', backdropFilter: 'blur(8px)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ksatria-id-card-title"
    >
      <div
        className="w-full max-w-[440px] rounded-2xl p-4 sm:p-5 space-y-4 my-auto"
        style={{
          background: 'linear-gradient(165deg, #070D19 0%, #0C1830 100%)',
          border: '1px solid rgba(255, 215, 0, 0.4)',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.75), 0 0 36px rgba(0, 229, 255, 0.16)',
        }}
      >
        {/* Modal Top Control Bar */}
        <div className="flex items-center justify-between gap-3 pb-2" style={{ borderBottom: '1px solid rgba(255, 215, 0, 0.2)' }}>
          <div className="min-w-0">
            <h3
              id="ksatria-id-card-title"
              className="font-display text-sm sm:text-base font-extrabold truncate"
              style={{ color: '#FFD700', letterSpacing: '0.04em' }}
            >
              {lang === 'id' ? 'KARTU ID KSATRIA HOLOGRAM' : 'HOLOGRAM KSATRIA ID CARD'}
            </h3>
            <p className="text-[11px] font-mono-tabular" style={{ color: '#7DD3FC' }}>
              Web4 Futuristik · {ksatriaCode}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Kartu ID"
            className="p-2 rounded-lg cursor-pointer transition-colors"
            style={{ color: '#94A3B8', backgroundColor: 'rgba(255,255,255,0.06)' }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Hidden photo input for "Ganti Foto Profil" */}
        <input
          ref={photoInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => void handlePhotoUpload(e)}
          className="hidden"
          aria-label="Ganti foto profil ID Card"
        />

        {/* FUTURISTIC 3:4 HOLOGRAM CARD (Captured via html2canvas) */}
        <div className="flex justify-center">
          <div
            className="w-full max-w-[380px] transition-all duration-300 hover:-translate-y-1.5 group"
            style={{
              filter: 'drop-shadow(0 0 18px rgba(255, 215, 0, 0.25)) drop-shadow(0 0 28px rgba(0, 229, 255, 0.2))',
            }}
          >
            {/* Outer Gold + Cyan Double Glow Frame Container */}
            <div
              ref={cardRef}
              className="relative w-full overflow-hidden flex flex-col justify-between"
              style={{
                aspectRatio: '3 / 4',
                minHeight: '465px',
                background: 'linear-gradient(155deg, #050A12 0%, #0A1428 52%, #050A12 100%)',
                clipPath: cutCornerClip,
                border: '2px solid #FFD700',
                boxShadow:
                  'inset 0 0 0 2px rgba(0, 229, 255, 0.55), inset 0 0 32px rgba(0, 229, 255, 0.12)',
              }}
            >
              {/* 1. Thin Rainbow Hologram Edge Layer (20% opacity) */}
              <div
                data-idcard-hologram="true"
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  opacity: 0.2,
                  background:
                    'linear-gradient(125deg, rgba(255,0,128,0.6) 0%, rgba(255,215,0,0.65) 22%, rgba(0,229,255,0.7) 48%, rgba(168,85,247,0.65) 75%, rgba(255,215,0,0.6) 100%)',
                  maskImage:
                    'radial-gradient(circle at center, transparent 58%, black 100%)',
                  WebkitMaskImage:
                    'radial-gradient(circle at center, transparent 58%, black 100%)',
                }}
              />

              {/* 2. Circuit / Motherboard Thin Gold + Cyan SVG Lines */}
              <svg
                aria-hidden="true"
                viewBox="0 0 360 480"
                className="absolute inset-0 w-full h-full pointer-events-none"
                style={{ opacity: 0.18 }}
              >
                {/* Gold motherboard traces */}
                <path
                  d="M24 72 H112 L134 94 H280 M44 420 H148 L172 396 H336 M18 220 H66 L84 202 V145"
                  fill="none"
                  stroke="#FFD700"
                  strokeWidth="1.2"
                />
                <circle cx="112" cy="72" r="2.6" fill="#FFD700" />
                <circle cx="280" cy="94" r="2.6" fill="#FFD700" />
                <circle cx="148" cy="420" r="2.6" fill="#FFD700" />
                {/* Cyan motherboard traces */}
                <path
                  d="M342 120 H268 L244 144 H140 M338 290 H260 L236 314 H72 M22 336 H96 L118 358 H210"
                  fill="none"
                  stroke="#00E5FF"
                  strokeWidth="1.2"
                />
                <circle cx="244" cy="144" r="2.5" fill="#00E5FF" />
                <circle cx="72" cy="314" r="2.5" fill="#00E5FF" />
                <circle cx="210" cy="358" r="2.5" fill="#00E5FF" />
              </svg>

              {/* 3. Glassmorphism Transparent Sheen Layer */}
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(10,20,40,0.02) 48%, rgba(0,229,255,0.05) 100%)',
                }}
              />

              {/* 4. Faint Large Dark-Gold Rising Sun Watermark Behind Lower Section */}
              <svg
                aria-hidden="true"
                viewBox="0 0 260 150"
                className="absolute bottom-8 left-1/2 -translate-x-1/2 w-[250px] pointer-events-none"
                style={{ opacity: 0.14 }}
              >
                <path
                  d="M130 16 V34 M86 26 L95 42 M174 26 L165 42 M52 52 L66 64 M208 52 L194 64 M32 88 L50 92 M228 88 L210 92"
                  stroke="#D97706"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <path
                  d="M66 112 A64 64 0 0 1 194 112 Z"
                  fill="#B45309"
                />
                <path
                  d="M24 122 Q78 112 130 122 T236 122 M40 136 Q86 128 130 136 T220 136"
                  fill="none"
                  stroke="#D97706"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>

              {/* 5. Animated Shimmer Sweep Every 3s */}
              <div
                data-idcard-shimmer="true"
                aria-hidden="true"
                className="ksatria-shimmer-sweep absolute -inset-y-12 left-0 w-24 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(255, 215, 0, 0.24) 45%, rgba(0, 229, 255, 0.22) 60%, transparent 100%)',
                }}
              />

              {/* Sci-Fi Corner Accents (Gold + Cyan SVG Brackets) */}
              <svg
                aria-hidden="true"
                viewBox="0 0 360 480"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                <polyline points="2,34 2,18 18,2 42,2" fill="none" stroke="#00E5FF" strokeWidth="2.5" />
                <polyline points="318,2 342,2 358,18 358,34" fill="none" stroke="#00E5FF" strokeWidth="2.5" />
                <polyline points="2,446 2,462 18,478 42,478" fill="none" stroke="#00E5FF" strokeWidth="2.5" />
                <polyline points="318,478 342,478 358,462 358,446" fill="none" stroke="#00E5FF" strokeWidth="2.5" />
              </svg>

              {/* === CARD CONTENT (Z-10) === */}
              <div className="relative z-10 flex flex-col justify-between h-full">
                {/* 2. TOP HEADER BAR + DS-KSATRIA ID */}
                <div>
                  <div
                    className="px-4 py-2.5 flex items-center justify-center text-center"
                    style={{
                      backgroundColor: '#050A12',
                      borderBottom: '1.5px solid #FFD700',
                      boxShadow: '0 4px 16px rgba(255, 215, 0, 0.14)',
                    }}
                  >
                    <span
                      className="font-display text-xs sm:text-[13px] font-extrabold tracking-[0.16em]"
                      style={{ color: '#FFD700' }}
                    >
                      ABHYUDAYA • KARTU KSATRIA
                    </span>
                  </div>

                  {/* Top-right DS-KSATRIA-001 under header */}
                  <div className="px-4 pt-2 flex items-center justify-between gap-2">
                    <span
                      className="text-[10px] font-mono-tabular tracking-widest"
                      style={{ color: 'rgba(255, 243, 176, 0.72)' }}
                    >
                      WEB4 CITIZEN
                    </span>
                    <span
                      className="text-[11px] sm:text-xs font-mono-tabular font-bold"
                      style={{
                        color: '#00E5FF',
                        textShadow: '0 0 10px rgba(0, 229, 255, 0.65)',
                      }}
                    >
                      {digitalSoulId}
                    </span>
                  </div>
                </div>

                {/* 3. FOTO & NAMA + BADGE */}
                <div className="px-4 pt-2 flex items-center gap-3.5">
                  {/* Futuristic Double-Framed Photo Box */}
                  <div
                    className="p-[3px] shrink-0"
                    style={{
                      clipPath: avatarClip,
                      background: 'linear-gradient(135deg, #FFD700 0%, #00E5FF 100%)',
                      boxShadow:
                        '0 0 18px rgba(255, 215, 0, 0.4), 0 0 14px rgba(0, 229, 255, 0.35)',
                    }}
                  >
                    <div
                      className="w-20 h-20 sm:w-24 sm:h-24 overflow-hidden flex items-center justify-center"
                      style={{
                        clipPath: avatarClip,
                        backgroundColor: '#070E1D',
                        border: '1.5px solid #050A12',
                      }}
                    >
                      {profile.avatarDataUrl && !avatarFailed ? (
                        <img
                          src={profile.avatarDataUrl}
                          alt={displayName}
                          referrerPolicy="no-referrer"
                          onError={() => setAvatarFailed(true)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div
                          className="w-full h-full flex items-center justify-center font-display text-2xl sm:text-3xl font-extrabold"
                          style={{
                            background: 'linear-gradient(135deg, #FFD700 0%, #D97706 100%)',
                            color: '#050A12',
                          }}
                        >
                          {getKsatriaInitials(displayName)}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Side of Photo: Name, Code + Balance, Role Badge */}
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <h4
                      data-idcard-name="true"
                      className="font-display text-xl sm:text-2xl font-black leading-tight break-words"
                      style={{
                        background: 'linear-gradient(90deg, #FFD700 0%, #FFF3B0 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        textShadow: '0 0 18px rgba(255, 215, 0, 0.42)',
                      }}
                    >
                      {displayName}
                    </h4>

                    <p
                      className="font-mono-tabular text-xs sm:text-[13px] font-extrabold leading-tight"
                      style={{
                        color: '#00E5FF',
                        textShadow: '0 0 10px rgba(0, 229, 255, 0.45)',
                      }}
                    >
                      {ksatriaCode} • {balanceAbh} ABH
                    </p>

                    <div className="pt-0.5">
                      {isFounder ? (
                        <span
                          className="founder-gold-pulse inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-extrabold leading-tight"
                          style={{
                            background: 'linear-gradient(180deg, #FFF3B0 0%, #FFD700 52%, #D97706 100%)',
                            color: '#1A0F00',
                            border: '1px solid #FFF3B0',
                          }}
                        >
                          <Sun className="w-3 h-3 shrink-0" style={{ color: '#451A03' }} />
                          <span>{badgeText}</span>
                        </span>
                      ) : (
                        <span
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-extrabold leading-tight"
                          style={{
                            background: 'linear-gradient(90deg, rgba(0,229,255,0.2) 0%, rgba(255,215,0,0.18) 100%)',
                            color: '#E0F2FE',
                            border: '1px solid rgba(0, 229, 255, 0.65)',
                          }}
                        >
                          <Sun className="w-3 h-3 shrink-0" style={{ color: '#FFD700' }} />
                          <span>{badgeText}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* 4. INFO TENGAH: ALAMAT & MOTTO */}
                <div
                  className="mx-4 px-3.5 py-3 rounded-xl space-y-2"
                  style={{
                    backgroundColor: 'rgba(5, 10, 18, 0.62)',
                    border: '1px solid rgba(0, 229, 255, 0.25)',
                  }}
                >
                  <div className="flex items-center justify-center gap-1.5 text-xs font-semibold">
                    <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: '#00E5FF' }} />
                    <span className="text-center break-words" style={{ color: '#FFFFFF' }}>
                      {regionLabel}
                    </span>
                  </div>
                  <p
                    className="text-[11px] sm:text-xs italic text-center leading-relaxed"
                    style={{ color: '#A5F3FC' }}
                  >
                    “{mottoText}”
                  </p>
                </div>

                {/* 5. BAGIAN BAWAH: CHIP + LOGO MATAHARI TERBIT + QR FUTURISTIK */}
                <div className="px-4 pt-1 pb-2 flex items-end justify-between gap-2">
                  {/* Bottom Left: Metallic Gold Hologram Chip */}
                  <div className="flex flex-col items-start gap-1">
                    <div
                      className="w-14 h-10 rounded-lg p-1 flex items-center justify-center"
                      style={{
                        background:
                          'linear-gradient(135deg, #FFF3B0 0%, #FFD700 45%, #B45309 75%, #FDE047 100%)',
                        border: '1px solid rgba(255, 243, 176, 0.9)',
                        boxShadow: '0 0 12px rgba(255, 215, 0, 0.45)',
                      }}
                    >
                      <svg viewBox="0 0 48 34" className="w-full h-full">
                        <rect
                          x="2"
                          y="2"
                          width="44"
                          height="30"
                          rx="4"
                          fill="none"
                          stroke="#451A03"
                          strokeWidth="1.5"
                        />
                        <path
                          d="M2 12 H16 M2 22 H16 M32 12 H46 M32 22 H46 M16 2 V32 M32 2 V32 M16 17 H32"
                          fill="none"
                          stroke="#451A03"
                          strokeWidth="1.4"
                        />
                      </svg>
                    </div>
                    <span
                      className="font-mono-tabular text-[9px] tracking-wider"
                      style={{ color: '#FDE68A' }}
                    >
                      SOUL CHIP
                    </span>
                  </div>

                  {/* Bottom Center: Glowing Gold Rising Sun + Waves Logo */}
                  <div className="flex flex-col items-center justify-center pb-1">
                    <div
                      className="p-1.5 rounded-full"
                      style={{
                        boxShadow: '0 0 22px rgba(255, 215, 0, 0.45)',
                      }}
                    >
                      <svg viewBox="0 0 80 56" className="w-16 h-11">
                        <defs>
                          <linearGradient id="sunGlowGold" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#FFF3B0" />
                            <stop offset="100%" stopColor="#D97706" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M40 4 V13 M24 9 L28 17 M56 9 L52 17 M12 19 L19 24 M68 19 L61 24 M6 32 H15 M65 32 H74"
                          stroke="#FFD700"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                        />
                        <path d="M20 35 A20 20 0 0 1 60 35 Z" fill="url(#sunGlowGold)" />
                        <path
                          d="M8 41 Q24 36 40 41 T72 41"
                          fill="none"
                          stroke="#00E5FF"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                        />
                        <path
                          d="M14 48 Q27 44 40 48 T66 48"
                          fill="none"
                          stroke="#FFD700"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                    <span
                      className="text-[9px] font-display font-bold tracking-[0.14em]"
                      style={{ color: '#FFD700' }}
                    >
                      ABHYUDAYA
                    </span>
                  </div>

                  {/* Bottom Right: Futuristic QR Code Frame */}
                  <div className="flex flex-col items-end gap-1">
                    <div
                      className="p-[2px] rounded-xl"
                      style={{
                        background: 'linear-gradient(135deg, #FFD700 0%, #00E5FF 100%)',
                        boxShadow:
                          '0 0 14px rgba(0, 229, 255, 0.45), 0 0 10px rgba(255, 215, 0, 0.35)',
                      }}
                    >
                      <div
                        className="w-[74px] h-[74px] sm:w-[82px] sm:h-[82px] rounded-[10px] p-1 flex items-center justify-center"
                        style={{ backgroundColor: '#050A12' }}
                      >
                        {qrDataUrl ? (
                          <img
                            src={qrDataUrl}
                            alt={`QR ${referralCode}`}
                            className="w-full h-full object-contain rounded"
                          />
                        ) : (
                          <span className="text-[9px] font-mono-tabular" style={{ color: '#00E5FF' }}>
                            QR...
                          </span>
                        )}
                      </div>
                    </div>
                    <span
                      className="font-mono-tabular text-[8.5px]"
                      style={{ color: '#00E5FF' }}
                    >
                      SCAN JOIN
                    </span>
                  </div>
                </div>

                {/* 6. FOOTER BAR */}
                <div
                  className="px-3 py-2 text-center"
                  style={{
                    backgroundColor: '#050A12',
                    borderTop: '1px solid rgba(255, 215, 0, 0.5)',
                  }}
                >
                  <p
                    className="font-mono-tabular text-[9px] sm:text-[10px] font-semibold leading-snug"
                    style={{ color: '#FDE68A' }}
                  >
                    Web4 Digital Soul • ABHYUDAYA CHAIN | 1 ABH = 1 Kg Beras + 1 L Air + 1 kWh
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {actionError && (
          <div
            className="p-2.5 rounded-xl text-xs font-semibold text-center"
            style={{
              backgroundColor: 'rgba(127, 29, 29, 0.45)',
              border: '1px solid rgba(248, 113, 113, 0.5)',
              color: '#FECACA',
            }}
          >
            {actionError}
          </div>
        )}

        {/* 7. ACTION BUTTONS: Download PNG, Bagikan ID Card (WhatsApp), Ganti Foto Profil */}
        <div className="space-y-2.5 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={downloading}
              onClick={handleDownloadPng}
              className="inline-flex items-center justify-center gap-2 py-3 px-4 text-xs sm:text-sm font-extrabold rounded-xl cursor-pointer transition-opacity disabled:opacity-60 min-h-[46px]"
              style={{
                background: 'linear-gradient(180deg, #FFE44D 0%, #FFD700 100%)',
                color: '#050A12',
                boxShadow: '0 0 18px rgba(255, 215, 0, 0.35)',
              }}
            >
              {downloading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span>
                {downloading
                  ? lang === 'id'
                    ? 'Membuat PNG...'
                    : 'Rendering PNG...'
                  : 'Download ID Card (PNG)'}
              </span>
            </button>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 py-3 px-4 text-xs sm:text-sm font-extrabold rounded-xl cursor-pointer transition-colors min-h-[46px]"
              style={{
                backgroundColor: 'rgba(0, 229, 255, 0.14)',
                color: '#00E5FF',
                border: '1.5px solid rgba(0, 229, 255, 0.65)',
              }}
            >
              <Share2 className="w-4 h-4" />
              <span>{lang === 'id' ? 'Bagikan ID Card' : 'Share ID Card'}</span>
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={uploadingPhoto}
              onClick={() => photoInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-bold rounded-xl cursor-pointer min-h-[42px]"
              style={{
                backgroundColor: 'rgba(255, 215, 0, 0.1)',
                color: '#FFF3B0',
                border: '1px solid rgba(255, 215, 0, 0.45)',
              }}
            >
              {uploadingPhoto ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Camera className="w-4 h-4" />
              )}
              <span>{lang === 'id' ? 'Ganti Foto Profil' : 'Change Profile Photo'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-4 text-xs font-bold rounded-xl cursor-pointer min-h-[42px]"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                color: '#CBD5E1',
                border: '1px solid rgba(148, 163, 184, 0.25)',
              }}
            >
              {lang === 'id' ? 'Tutup' : 'Close'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
