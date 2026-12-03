import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  ImagePlus,
  Loader2,
  RotateCw,
  Trash2,
  Upload,
  ZoomIn,
} from 'lucide-react';
import { useAbhyudaya } from '../context/AbhyudayaContext';

interface ProfilePictureUploaderProps {
  value?: string;
  displayName: string;
  onChange: (nextDataUrl: string) => void;
  compact?: boolean;
}

const MAX_SOURCE_BYTES = 10 * 1024 * 1024;
const TARGET_SIZE_PX = 256;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'KS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

async function renderTransformedAvatar(
  sourceUrl: string,
  rotationDeg: number,
  zoom: number
): Promise<string> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    el.src = sourceUrl;
  });

  const canvas = document.createElement('canvas');
  canvas.width = TARGET_SIZE_PX;
  canvas.height = TARGET_SIZE_PX;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser tidak mendukung pemrosesan gambar.');
  }

  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const minSide = Math.min(w, h);
  const cropSide = minSide / Math.max(1, zoom);
  const sx = Math.max(0, (w - cropSide) / 2);
  const sy = Math.max(0, (h - cropSide) / 2);

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, TARGET_SIZE_PX, TARGET_SIZE_PX);

  ctx.save();
  ctx.translate(TARGET_SIZE_PX / 2, TARGET_SIZE_PX / 2);
  ctx.rotate((rotationDeg * Math.PI) / 180);
  ctx.drawImage(
    img,
    sx,
    sy,
    cropSide,
    cropSide,
    -TARGET_SIZE_PX / 2,
    -TARGET_SIZE_PX / 2,
    TARGET_SIZE_PX,
    TARGET_SIZE_PX
  );
  ctx.restore();

  let encoded = canvas.toDataURL('image/jpeg', 0.85);
  if (encoded.length > 350_000) {
    encoded = canvas.toDataURL('image/jpeg', 0.72);
  }
  return encoded;
}

export const ProfilePictureUploader: React.FC<ProfilePictureUploaderProps> = ({
  value,
  displayName,
  onChange,
  compact = false,
}) => {
  const { lang } = useAbhyudaya();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const [sourceDataUrl, setSourceDataUrl] = useState<string | null>(null);
  const [rotationDeg, setRotationDeg] = useState<number>(0);
  const [zoom, setZoom] = useState<number>(1);
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [imgBroken, setImgBroken] = useState(false);

  const initials = getInitials(displayName);
  const hasAvatar = Boolean(value && !imgBroken);

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject(new Error('Gagal membaca file gambar.'));
        }
      };
      reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
      reader.readAsDataURL(file);
    });

  const handleFile = async (file?: File | null) => {
    if (!file) return;
    setErrorMsg(null);
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      setErrorMsg(
        lang === 'id'
          ? 'Gunakan file gambar berformat JPG, PNG, atau WEBP.'
          : 'Please upload a JPG, PNG, or WEBP image file.'
      );
      return;
    }
    if (file.size > MAX_SOURCE_BYTES) {
      setErrorMsg(
        lang === 'id' ? 'Ukuran file maksimal 10 MB.' : 'Maximum file size is 10 MB.'
      );
      return;
    }

    setProcessing(true);
    try {
      const rawUrl = await readFileAsDataUrl(file);
      const nextEncoded = await renderTransformedAvatar(rawUrl, 0, 1);
      setSourceDataUrl(rawUrl);
      setRotationDeg(0);
      setZoom(1);
      setImgBroken(false);
      onChange(nextEncoded);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : lang === 'id'
          ? 'Gagal memproses foto profil.'
          : 'Failed to process profile picture.'
      );
    } finally {
      setProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (cameraInputRef.current) cameraInputRef.current.value = '';
    }
  };

  const handleRotate = async () => {
    const baseSource = sourceDataUrl || value;
    if (!baseSource || processing) return;
    setErrorMsg(null);
    setProcessing(true);
    try {
      const nextRot = sourceDataUrl ? (rotationDeg + 90) % 360 : 90;
      const nextZoom = sourceDataUrl ? zoom : 1;
      const nextEncoded = await renderTransformedAvatar(baseSource, nextRot, nextZoom);
      if (sourceDataUrl) {
        setRotationDeg(nextRot);
      }
      setImgBroken(false);
      onChange(nextEncoded);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memutar foto.');
    } finally {
      setProcessing(false);
    }
  };

  const handleZoomChange = async (nextZoom: number) => {
    setZoom(nextZoom);
    const baseSource = sourceDataUrl || value;
    if (!baseSource || processing) return;
    try {
      const nextEncoded = await renderTransformedAvatar(
        baseSource,
        sourceDataUrl ? rotationDeg : 0,
        nextZoom
      );
      setImgBroken(false);
      onChange(nextEncoded);
    } catch {
      // ignore transient slider errors
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    void handleFile(file);
  };

  return (
    <div className="space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => void handleFile(e.target.files?.[0])}
        className="hidden"
        aria-label={lang === 'id' ? 'Unggah foto profil' : 'Upload profile picture'}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="user"
        onChange={(e) => void handleFile(e.target.files?.[0])}
        className="hidden"
        aria-label={lang === 'id' ? 'Ambil foto kamera' : 'Take camera photo'}
      />

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`rounded-xl border p-4 space-y-4 transition-colors ${
          dragging
            ? 'border-sky-600 dark:border-[#00E5FF] bg-sky-50/70 dark:bg-[#00E5FF]/10'
            : 'border-slate-200 dark:border-[#FFD700]/30 bg-white dark:bg-[#050A12]/75'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={processing}
            aria-label={lang === 'id' ? 'Pilih foto profil' : 'Choose profile picture'}
            className={`relative group rounded-2xl overflow-hidden shrink-0 cursor-pointer border-2 border-amber-400 dark:border-[#FFD700] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF] ${
              compact ? 'w-16 h-16' : 'w-20 h-20'
            }`}
          >
            {hasAvatar ? (
              <img
                src={value}
                alt={displayName}
                referrerPolicy="no-referrer"
                onError={() => setImgBroken(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#FFD700] to-amber-400 flex items-center justify-center font-display text-2xl font-extrabold text-slate-950">
                {initials}
              </div>
            )}

            <span className="absolute inset-0 bg-slate-950/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
              {processing ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Camera className="w-5 h-5" />
              )}
            </span>
          </button>

          <div className="flex-1 min-w-0 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-[#FFF3B0]">
                  {lang === 'id' ? 'Foto Profil KSATRIA' : 'KSATRIA Profile Picture'}
                </p>
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                  {lang === 'id'
                    ? 'Pilih file, ambil selfie, atau seret foto ke sini (JPG, PNG, WEBP).'
                    : 'Choose file, take a selfie, or drag & drop here (JPG, PNG, WEBP).'}
                </p>
              </div>

              {hasAvatar && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                  <span>{lang === 'id' ? 'Foto Aktif & Tersimpan' : 'Photo Saved'}</span>
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={processing}
                onClick={() => fileInputRef.current?.click()}
                className="btn-gold-holo inline-flex items-center gap-1.5 px-3.5 py-2 text-xs rounded-lg cursor-pointer min-h-[40px] disabled:opacity-60"
              >
                {processing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : hasAvatar ? (
                  <Upload className="w-3.5 h-3.5" />
                ) : (
                  <ImagePlus className="w-3.5 h-3.5" />
                )}
                <span>
                  {processing
                    ? lang === 'id'
                      ? 'Memproses...'
                      : 'Processing...'
                    : hasAvatar
                    ? lang === 'id'
                      ? 'Ganti Foto'
                      : 'Change Photo'
                    : lang === 'id'
                    ? 'Upload Foto'
                    : 'Upload Photo'}
                </span>
              </button>

              <button
                type="button"
                disabled={processing}
                onClick={() => cameraInputRef.current?.click()}
                className="btn-cyan-holo inline-flex items-center gap-1.5 px-3 py-2 text-xs rounded-lg cursor-pointer min-h-[40px]"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>{lang === 'id' ? 'Kamera' : 'Camera'}</span>
              </button>

              {hasAvatar && (
                <button
                  type="button"
                  disabled={processing}
                  onClick={handleRotate}
                  className="btn-cyan-holo inline-flex items-center gap-1.5 px-3 py-2 text-xs rounded-lg cursor-pointer min-h-[40px]"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>{lang === 'id' ? 'Putar 90°' : 'Rotate 90°'}</span>
                </button>
              )}

              {hasAvatar && (
                <button
                  type="button"
                  disabled={processing}
                  onClick={() => {
                    setErrorMsg(null);
                    setSourceDataUrl(null);
                    setRotationDeg(0);
                    setZoom(1);
                    setImgBroken(false);
                    onChange('');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-red-700 dark:text-rose-400 bg-red-50 dark:bg-rose-500/15 hover:bg-red-100 dark:hover:bg-rose-500/25 border border-red-200 dark:border-rose-400/40 rounded-lg transition-colors cursor-pointer min-h-[40px]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{lang === 'id' ? 'Hapus' : 'Remove'}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {sourceDataUrl && hasAvatar && (
          <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-[#FFF3B0]">
              <ZoomIn className="w-3.5 h-3.5 text-sky-700 dark:text-[#00E5FF]" />
              <span>{lang === 'id' ? 'Zoom Crop:' : 'Crop Zoom:'}</span>
            </div>
            <input
              type="range"
              min="1"
              max="2.2"
              step="0.05"
              value={zoom}
              onChange={(e) => void handleZoomChange(Number(e.target.value))}
              aria-label="Zoom profile picture"
              className="flex-1 min-w-[140px] accent-sky-700 dark:accent-[#00E5FF] cursor-pointer"
            />
            <span className="font-mono-tabular text-xs font-bold text-slate-600 dark:text-[#00E5FF] w-10 text-right">
              {zoom.toFixed(1)}x
            </span>
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="flex items-start gap-2 p-2.5 rounded-xl bg-red-50 dark:bg-rose-500/15 border border-red-200 dark:border-rose-400/40 text-red-900 dark:text-rose-200 text-xs font-semibold">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
};
