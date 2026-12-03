import React, { useState } from 'react';
import { CreditCard, Download, Loader2, ShieldCheck, X } from 'lucide-react';
import { useAbhyudaya } from '../context/AbhyudayaContext';
import { KsatriaAvatar, getKsatriaInitials } from './KsatriaAvatar';
import { AbhyudayaLogo } from './AbhyudayaLogo';

interface KsatriaIdCardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const KsatriaIdCardModal: React.FC<KsatriaIdCardModalProps> = ({ isOpen, onClose }) => {
  const { lang, digitalSoulId, ksatriaCode, isFounder, citizenName, profile, balanceAbh } =
    useAbhyudaya();
  const [downloading, setDownloading] = useState(false);

  if (!isOpen) return null;

  const displayName = profile.fullName || citizenName;
  const regionLabel =
    [profile.village, profile.regency, profile.province].filter(Boolean).join(', ') ||
    'Nusantara, Bumi';
  const roleLabel = isFounder
    ? profile.ksatriaRole || 'FOUNDER - Pendiri ABHYUDAYA'
    : profile.ksatriaRole || 'KSATRIA';

  const handleDownloadPng = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      const width = 960;
      const height = 560;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Background gradient
      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      bgGrad.addColorStop(0, '#FFFBEB');
      bgGrad.addColorStop(0.55, '#FFFFFF');
      bgGrad.addColorStop(1, '#E0F2FE');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Gold border frame
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 8;
      ctx.strokeRect(16, 16, width - 32, height - 32);

      // Top header bar
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(16, 16, width - 32, 84);

      ctx.fillStyle = '#FFD700';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText('☀️ ABHYUDAYA SABHYATA · KARTU ID KSATRIA', 48, 68);

      ctx.fillStyle = '#38BDF8';
      ctx.font = 'bold 18px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(digitalSoulId, width - 48, 66);
      ctx.textAlign = 'left';

      // Avatar box
      const avX = 52;
      const avY = 138;
      const avSize = 180;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(avX, avY, avSize, avSize, 24);
      ctx.clip();

      if (profile.avatarDataUrl) {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const el = new Image();
          el.onload = () => resolve(el);
          el.onerror = reject;
          el.src = profile.avatarDataUrl!;
        });
        ctx.drawImage(img, avX, avY, avSize, avSize);
      } else {
        const avGrad = ctx.createLinearGradient(avX, avY, avX + avSize, avY + avSize);
        avGrad.addColorStop(0, '#FFD700');
        avGrad.addColorStop(1, '#F59E0B');
        ctx.fillStyle = avGrad;
        ctx.fillRect(avX, avY, avSize, avSize);
        ctx.fillStyle = '#0F172A';
        ctx.font = 'bold 64px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(getKsatriaInitials(displayName), avX + avSize / 2, avY + avSize / 2);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
      }
      ctx.restore();

      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(avX, avY, avSize, avSize, 24);
      ctx.stroke();

      // Identity Details
      const infoX = 264;
      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 42px sans-serif';
      ctx.fillText(displayName.slice(0, 26), infoX, 182);

      ctx.fillStyle = '#0369A1';
      ctx.font = 'bold 22px monospace';
      ctx.fillText(`${ksatriaCode}  ·  ${balanceAbh} ABH`, infoX, 222);

      if (isFounder) {
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.roundRect(infoX, 244, 340, 42, 10);
        ctx.fill();
        ctx.strokeStyle = '#B45309';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#0F172A';
        ctx.font = 'bold 19px sans-serif';
        ctx.fillText(`👑 ${roleLabel}`, infoX + 14, 272);
      } else {
        ctx.fillStyle = '#047857';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText(`✅ ${roleLabel}`, infoX, 272);
      }

      ctx.fillStyle = '#334155';
      ctx.font = '18px sans-serif';
      ctx.fillText(`Wilayah: ${regionLabel.slice(0, 48)}`, infoX, 326);

      if (profile.motto) {
        ctx.fillStyle = '#475569';
        ctx.font = 'italic 17px sans-serif';
        ctx.fillText(`"${profile.motto.slice(0, 62)}"`, infoX, 360);
      }

      // Bottom Parity Strip
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(48, 412, width - 96, 100);
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2;
      ctx.strokeRect(48, 412, width - 96, 100);

      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('WEB4 DIGITAL SOUL IDENTITY · VERIFIED ON ABHYUDAYA SCAN', 72, 452);
      ctx.fillStyle = '#0369A1';
      ctx.font = '16px monospace';
      ctx.fillText(
        '1 ABH = 1 Kg Beras + 1 L Air Bersih + 1 kWh Listrik  ·  Fee 0  ·  0% Korupsi',
        72,
        486
      );

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `${ksatriaCode.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-id-card.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ksatria-id-card-title"
    >
      <div className="bg-white border-2 border-amber-300 rounded-2xl max-w-xl w-full p-5 sm:p-6 space-y-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-amber-700" />
            <h3 id="ksatria-id-card-title" className="font-display text-lg font-extrabold text-slate-900">
              {lang === 'id' ? 'Kartu Identitas Digital KSATRIA' : 'KSATRIA Digital ID Card'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Kartu ID"
            className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Visual Digital ID Card */}
        <div className="rounded-2xl border-2 border-amber-400 bg-gradient-to-br from-amber-50 via-white to-sky-50 overflow-hidden shadow-md">
          <div className="bg-slate-950 text-white px-5 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AbhyudayaLogo className="w-6 h-6 shrink-0" />
              <span className="font-display text-xs sm:text-sm font-extrabold text-[#FFD700] tracking-wide">
                ABHYUDAYA · KARTU KSATRIA
              </span>
            </div>
            <span className="font-mono-tabular text-[11px] font-bold text-sky-300">
              {digitalSoulId}
            </span>
          </div>

          <div className="p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <KsatriaAvatar
              src={profile.avatarDataUrl}
              name={displayName}
              sizeClass="w-20 h-20 sm:w-24 sm:h-24"
              textClass="text-2xl sm:text-3xl"
              roundedClass="rounded-2xl"
              borderClass="border-2 border-amber-500"
            />
            <div className="space-y-1.5 min-w-0 flex-1">
              <h4 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 truncate">
                {displayName}
              </h4>
              <p className="font-mono-tabular text-xs font-extrabold text-sky-900">
                {ksatriaCode} · {balanceAbh} ABH
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                {isFounder ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-extrabold text-slate-950 bg-gradient-to-r from-[#FFD700] via-amber-300 to-[#FFD700] border border-amber-500 shadow-[0_0_12px_rgba(255,215,0,0.65)]">
                    👑 {roleLabel}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800">
                    <ShieldCheck className="w-4 h-4 text-emerald-700" />
                    <span>{profile.isVerified ? '✅ KSATRIA Terverifikasi' : roleLabel}</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 truncate">{regionLabel}</p>
              {profile.motto && (
                <p className="text-[11px] italic text-slate-500 line-clamp-2">“{profile.motto}”</p>
              )}
            </div>
          </div>

          <div className="px-5 py-2.5 bg-white/80 border-t border-amber-200/80 text-[11px] font-mono-tabular text-slate-600 flex flex-wrap items-center justify-between gap-2">
            <span>Web4 Digital Soul · ABHYUDAYA CHAIN</span>
            <span className="font-bold text-emerald-800">1 ABH = 1 Kg Beras + 1 L Air + 1 kWh</span>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
          >
            {lang === 'id' ? 'Tutup' : 'Close'}
          </button>
          <button
            type="button"
            disabled={downloading}
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 bg-[#FFD700] hover:bg-amber-300 disabled:opacity-60 rounded-xl cursor-pointer"
          >
            {downloading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>{lang === 'id' ? 'Unduh Kartu ID (PNG)' : 'Download ID Card (PNG)'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
