import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import {
  AlertCircle,
  Camera,
  CameraOff,
  Check,
  CheckCircle2,
  ClipboardPaste,
  Copy,
  Download,
  ExternalLink,
  ImagePlus,
  QrCode,
  RefreshCw,
  ScanLine,
  ShieldCheck,
  Store,
  UserCheck,
  X,
} from 'lucide-react';
import { useAbhyudaya } from '../context/AbhyudayaContext';
import { PinConfirmModal } from './PinConfirmModal';

interface QrPaymentModalProps {
  isOpen: boolean;
  initialMode?: 'show' | 'scan';
  onClose: () => void;
}

interface ParsedQrTarget {
  raw: string;
  recipientName: string;
  recipientId?: string;
  amountAbh: number;
  amountLocked: boolean;
  note: string;
  isMerchant: boolean;
  kind: 'abhyudaya-pay' | 'ksatria-id' | 'merchant' | 'raw-text';
}

const PRESET_FARMER_QRS = [
  {
    label: 'Kelompok Tani Subak Nusantara',
    subtitle: 'Beras Organik 2 Kg · Bali',
    amount: 2,
    payload:
      'abhyudaya://pay?ds=DS-PETANI-SUBAK-01&name=Kelompok%20Tani%20Subak%20Nusantara&amount=2&note=Beras%20Premium%202%20Kg&merchant=1',
  },
  {
    label: 'Petani Kopi Luragung',
    subtitle: 'Kopi Arabika 500g · Kuningan',
    amount: 3,
    payload:
      'abhyudaya://pay?ds=DS-PETANI-LURAGUNG-02&name=Petani%20Kopi%20Luragung&amount=3&note=Kopi%20Organik%20Luragung&merchant=1',
  },
  {
    label: 'Koperasi Air Bersih Ciremai',
    subtitle: 'Air Higienis 19 L · Jawa Barat',
    amount: 1,
    payload:
      'abhyudaya://pay?ds=DS-KOPERASI-AIR-03&name=Koperasi%20Air%20Bersih%20Ciremai&amount=1&note=Air%20Minum%20Bersih&merchant=1',
  },
];

function parseAbhyudayaQrPayload(rawText: string): ParsedQrTarget | null {
  const raw = rawText.trim();
  if (!raw) return null;

  // 1. Custom ABHYUDAYA URI: abhyudaya://pay?ds=...&name=...&amount=...&note=...
  if (/^abhyudaya:\/\//i.test(raw)) {
    try {
      const normalized = raw.replace(/^abhyudaya:\/\//i, 'https://abhyudaya.local/');
      const url = new URL(normalized);
      const ds = (url.searchParams.get('ds') || url.searchParams.get('id') || '').trim();
      const name = (url.searchParams.get('name') || ds || 'KSATRIA ABHYUDAYA').trim();
      const amtStr = url.searchParams.get('amount') || '0';
      const amt = Number.parseFloat(amtStr);
      const note = (url.searchParams.get('note') || '').trim();
      const isMerchant =
        url.searchParams.get('merchant') === '1' ||
        ds.includes('PETANI') ||
        ds.includes('KOPERASI');

      return {
        raw,
        recipientName: name,
        recipientId: ds || undefined,
        amountAbh: Number.isFinite(amt) && amt > 0 ? amt : 2,
        amountLocked: Number.isFinite(amt) && amt > 0,
        note: note || (isMerchant ? 'Pembelian Langsung Tanpa Tengkulak' : 'Transfer QR KSATRIA'),
        isMerchant,
        kind: isMerchant ? 'merchant' : 'abhyudaya-pay',
      };
    } catch {
      // fall through
    }
  }

  // 2. Web URL / ID Card QR: https://abhyudaya-alpha.vercel.app/?ref=KSATRIA-001
  if (/^https?:\/\//i.test(raw)) {
    try {
      const url = new URL(raw);
      const ref = (url.searchParams.get('ref') || url.searchParams.get('ds') || '').trim();
      const name = (url.searchParams.get('name') || '').trim();
      const amt = Number.parseFloat(url.searchParams.get('amount') || '0');
      if (ref) {
        const cleanRef = ref.toUpperCase();
        const dsId = cleanRef.startsWith('DS-') ? cleanRef : `DS-${cleanRef}`;
        const codeMatch = cleanRef.match(/(\d+)$/);
        const ksatriaLabel = codeMatch ? `KSATRIA #${codeMatch[1]}` : cleanRef;
        return {
          raw,
          recipientName: name || ksatriaLabel,
          recipientId: dsId,
          amountAbh: Number.isFinite(amt) && amt > 0 ? amt : 2,
          amountLocked: Number.isFinite(amt) && amt > 0,
          note: 'Transfer via QR Kartu ID KSATRIA',
          isMerchant: false,
          kind: 'ksatria-id',
        };
      }
    } catch {
      // fall through
    }
  }

  // 3. JSON Payload
  if (raw.startsWith('{') && raw.endsWith('}')) {
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const ds = typeof parsed.ds === 'string' ? parsed.ds.trim() : '';
      const name =
        typeof parsed.name === 'string' && parsed.name.trim()
          ? parsed.name.trim()
          : ds || 'Penerima QR ABHYUDAYA';
      const amt = Number(parsed.amount);
      const note = typeof parsed.note === 'string' ? parsed.note.trim() : '';
      const isMerchant = Boolean(parsed.merchant);
      return {
        raw,
        recipientName: name,
        recipientId: ds || undefined,
        amountAbh: Number.isFinite(amt) && amt > 0 ? amt : 2,
        amountLocked: Number.isFinite(amt) && amt > 0,
        note: note || 'Pembayaran QR ABHYUDAYA',
        isMerchant,
        kind: isMerchant ? 'merchant' : 'abhyudaya-pay',
      };
    } catch {
      // fall through
    }
  }

  // 4. Direct Digital Soul ID or KSATRIA Code (e.g. DS-KSATRIA-002 or KSATRIA #002)
  const dsMatch = raw.match(/^(?:DS-)?KSATRIA[- #\s]*(\d+)$/i);
  if (dsMatch) {
    const num = dsMatch[1].padStart(3, '0');
    return {
      raw,
      recipientName: `KSATRIA #${num}`,
      recipientId: `DS-KSATRIA-${num}`,
      amountAbh: 2,
      amountLocked: false,
      note: 'Transfer QR Langsung',
      isMerchant: false,
      kind: 'ksatria-id',
    };
  }

  // 5. Generic fallback text
  return {
    raw,
    recipientName: raw.length > 44 ? `${raw.slice(0, 44)}...` : raw,
    amountAbh: 2,
    amountLocked: false,
    note: 'Pembayaran QR Eksternal',
    isMerchant: false,
    kind: 'raw-text',
  };
}

function decodeQrFromCanvas(canvas: HTMLCanvasElement): string | null {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx || canvas.width === 0 || canvas.height === 0) return null;
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const decoded = jsQR(imgData.data, imgData.width, imgData.height, {
    inversionAttempts: 'attemptBoth',
  });
  return decoded?.data ? decoded.data.trim() : null;
}

export const QrPaymentModal: React.FC<QrPaymentModalProps> = ({
  isOpen,
  initialMode = 'show',
  onClose,
}) => {
  const {
    lang,
    citizenName,
    ksatriaCode,
    digitalSoulId,
    balanceAbh,
    payQrTransaction,
    openSuperAppTab,
  } = useAbhyudaya();

  const [mode, setMode] = useState<'show' | 'scan'>(initialMode);

  // "QR Saya" generator states
  const [requestAmount, setRequestAmount] = useState<string>('0');
  const [requestNote, setRequestNote] = useState<string>('Terima ABH KSATRIA');
  const [myQrDataUrl, setMyQrDataUrl] = useState<string>('');
  const [copiedPayload, setCopiedPayload] = useState(false);

  // "Scan QR" camera & decode states
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const scanCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualCodeInput, setManualCodeInput] = useState('');
  const [scanError, setScanError] = useState<string | null>(null);

  // Decoded QR payment review state
  const [decodedTarget, setDecodedTarget] = useState<ParsedQrTarget | null>(null);
  const [payAmountInput, setPayAmountInput] = useState<string>('2');
  const [payNoteInput, setPayNoteInput] = useState<string>('');
  const [qrPinOpen, setQrPinOpen] = useState(false);
  const [paidSuccessInfo, setPaidSuccessInfo] = useState<{
    recipient: string;
    amount: number;
    isMerchant: boolean;
  } | null>(null);

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setCameraStarting(false);
  }, []);

  // Reset modal state cleanly every time modal opens/changes initialMode
  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setDecodedTarget(null);
      setPaidSuccessInfo(null);
      setScanError(null);
      setCameraError(null);
      setQrPinOpen(false);
    } else {
      stopCamera();
    }
  }, [isOpen, initialMode, stopCamera]);

  // Stop camera on unmount or when switching to "QR Saya"
  useEffect(() => {
    if (mode !== 'scan') {
      stopCamera();
    }
    return () => {
      if (mode !== 'scan') stopCamera();
    };
  }, [mode, stopCamera]);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  const myQrPayload = useMemo(() => {
    const parsedReq = Number.parseFloat(requestAmount);
    const validReq = Number.isFinite(parsedReq) && parsedReq > 0 ? parsedReq : 0;
    const params = new URLSearchParams({
      ds: digitalSoulId,
      name: citizenName,
      amount: String(validReq),
      note: requestNote.trim() || 'Pembayaran KSATRIA',
    });
    return `abhyudaya://pay?${params.toString()}`;
  }, [digitalSoulId, citizenName, requestAmount, requestNote]);

  // Generate real scannable QR code image for "QR Saya"
  useEffect(() => {
    if (!isOpen || mode !== 'show') return;
    let active = true;
    QRCode.toDataURL(myQrPayload, {
      width: 300,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#050A12',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setMyQrDataUrl(url);
      })
      .catch(() => {
        if (active) setMyQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [isOpen, mode, myQrPayload]);

  const applyDecodedRawString = useCallback(
    (rawString: string) => {
      const parsed = parseAbhyudayaQrPayload(rawString);
      if (!parsed) {
        setScanError(
          lang === 'id'
            ? 'Format kode QR tidak dikenali.'
            : 'QR code format could not be parsed.'
        );
        return;
      }
      stopCamera();
      setScanError(null);
      setPaidSuccessInfo(null);
      setDecodedTarget(parsed);
      setPayAmountInput(String(parsed.amountAbh));
      setPayNoteInput(parsed.note);
    },
    [lang, stopCamera]
  );

  const startCamera = useCallback(async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        lang === 'id'
          ? 'Browser atau pratinjau ini tidak mendukung akses kamera langsung. Gunakan Upload Foto QR, Tempel Kode, atau pilih QR Petani di bawah.'
          : 'Live camera access is unavailable in this browser/iframe. Use Upload QR Image, Paste Code, or select a Farmer QR below.'
      );
      return;
    }

    stopCamera();
    setCameraError(null);
    setScanError(null);
    setCameraStarting(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 720 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;
      const videoEl = videoRef.current;
      if (!videoEl) {
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        setCameraStarting(false);
        return;
      }

      videoEl.srcObject = stream;
      await videoEl.play();
      setCameraStarting(false);
      setCameraActive(true);

      const tick = () => {
        const video = videoRef.current;
        const canvas = scanCanvasRef.current;
        if (!video || !canvas || !streamRef.current) return;

        if (video.readyState === video.HAVE_ENOUGH_DATA && video.videoWidth > 0) {
          const maxScanDim = 640;
          const scale = Math.min(1, maxScanDim / Math.max(video.videoWidth, video.videoHeight));
          canvas.width = Math.round(video.videoWidth * scale);
          canvas.height = Math.round(video.videoHeight * scale);
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const result = decodeQrFromCanvas(canvas);
            if (result) {
              applyDecodedRawString(result);
              return;
            }
          }
        }
        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    } catch (err) {
      stopCamera();
      const errName = err instanceof DOMException ? err.name : '';
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        setCameraError(
          lang === 'id'
            ? 'Izin kamera ditolak. Izinkan akses kamera di browser atau gunakan Upload Foto QR / QR Petani di bawah.'
            : 'Camera permission was denied. Allow camera access or use Upload QR Photo / Farmer QR below.'
        );
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        setCameraError(
          lang === 'id'
            ? 'Kamera tidak ditemukan pada perangkat ini. Gunakan Upload Foto QR atau pilih QR Petani di bawah.'
            : 'No camera device found. Upload a QR photo or select a Farmer QR below.'
        );
      } else {
        setCameraError(
          lang === 'id'
            ? 'Kamera tidak dapat dibuka di pratinjau ini. Gunakan Upload Foto QR, Tempel Kode, atau pilih QR Petani di bawah.'
            : 'Unable to open camera in this environment. Use Upload QR Photo, Paste Code, or select a Farmer QR below.'
        );
      }
    }
  }, [lang, stopCamera, applyDecodedRawString]);

  // Auto-open camera when entering scan mode with no decoded result yet
  useEffect(() => {
    if (isOpen && mode === 'scan' && !decodedTarget && !paidSuccessInfo) {
      void startCamera();
    }
  }, [isOpen, mode, decodedTarget, paidSuccessInfo, startCamera]);

  if (!isOpen) return null;

  const handleUploadQrImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScanError(null);

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const maxSide = 1024;
        const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          setScanError(lang === 'id' ? 'Gagal memproses gambar.' : 'Failed to process image.');
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const found = decodeQrFromCanvas(canvas);
        if (found) {
          applyDecodedRawString(found);
        } else {
          setScanError(
            lang === 'id'
              ? 'QR Code tidak ditemukan pada gambar tersebut. Pastikan gambar QR jelas dan tidak terpotong.'
              : 'No QR code detected in that image. Make sure the QR code is sharp and uncropped.'
          );
        }
      } finally {
        URL.revokeObjectURL(objectUrl);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setScanError(lang === 'id' ? 'File gambar tidak valid.' : 'Invalid image file.');
    };
    img.src = objectUrl;
  };

  const handleManualParse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCodeInput.trim()) return;
    applyDecodedRawString(manualCodeInput);
  };

  const handleCopyMyQr = () => {
    try {
      navigator.clipboard.writeText(myQrPayload);
      setCopiedPayload(true);
      window.setTimeout(() => setCopiedPayload(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadMyQr = () => {
    if (!myQrDataUrl) return;
    const link = document.createElement('a');
    link.href = myQrDataUrl;
    link.download = `${ksatriaCode.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-qr.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const parsedPayAmount = Number.parseFloat(payAmountInput) || 0;
  const canSubmitPayment =
    Boolean(decodedTarget) && parsedPayAmount > 0 && parsedPayAmount <= balanceAbh;

  const handleConfirmQrPayment = () => {
    if (!decodedTarget) return;
    const ok = payQrTransaction({
      recipientName: decodedTarget.recipientName,
      recipientId: decodedTarget.recipientId,
      amountAbh: parsedPayAmount,
      note: payNoteInput,
      isMerchant: decodedTarget.isMerchant,
    });
    if (ok) {
      setPaidSuccessInfo({
        recipient: decodedTarget.recipientName,
        amount: parsedPayAmount,
        isMerchant: decodedTarget.isMerchant,
      });
      setDecodedTarget(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#050A12]/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
    >
      <div className="bg-white dark:bg-[#070E1C]/95 dark:backdrop-blur-xl border-2 border-amber-300 dark:border-[#FFD700]/60 rounded-[20px] max-w-lg w-full p-5 sm:p-6 space-y-4 shadow-2xl dark:shadow-[0_0_45px_rgba(0,229,255,0.22)] my-auto max-h-[94vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-white/10 pb-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-[#00E5FF]">
              ABHYUDAYA QR PAY · FEE 0 ABH
            </p>
            <h3
              id="qr-modal-title"
              className="font-display text-xl font-extrabold text-slate-900 dark:text-white"
            >
              {mode === 'show'
                ? lang === 'id'
                  ? 'QR Terima ABH KSATRIA'
                  : 'KSATRIA Receive QR Code'
                : lang === 'id'
                ? 'Scan QR Bayar & Petani'
                : 'Scan Payment & Farmer QR'}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            aria-label="Tutup modal QR"
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-white/5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-white/5 rounded-xl border border-slate-200 dark:border-white/10">
          <button
            type="button"
            onClick={() => {
              setMode('show');
              setPaidSuccessInfo(null);
              setScanError(null);
            }}
            className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-bold cursor-pointer transition-colors min-h-[42px] ${
              mode === 'show'
                ? 'bg-white dark:bg-[#FFD700]/20 text-slate-900 dark:text-[#FFD700] shadow-sm border border-amber-300 dark:border-[#FFD700]/45'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span>{lang === 'id' ? 'QR Saya (Terima)' : 'My QR (Receive)'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('scan');
              setPaidSuccessInfo(null);
              setScanError(null);
            }}
            className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-bold cursor-pointer transition-colors min-h-[42px] ${
              mode === 'scan'
                ? 'bg-white dark:bg-[#00E5FF]/20 text-slate-900 dark:text-[#00E5FF] shadow-sm border border-sky-300 dark:border-[#00E5FF]/45'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <ScanLine className="w-4 h-4" />
            <span>{lang === 'id' ? 'Scan QR (Bayar)' : 'Scan QR (Pay)'}</span>
          </button>
        </div>

        {mode === 'show' ? (
          <div className="space-y-4">
            {/* Real Generated Scannable QR Code */}
            <div className="text-center">
              <div className="inline-block p-3.5 bg-white border-2 border-slate-900 dark:border-[#FFD700] rounded-2xl shadow-lg dark:shadow-[0_0_26px_rgba(255,215,0,0.28)]">
                {myQrDataUrl ? (
                  <img
                    src={myQrDataUrl}
                    alt={`QR Code ${ksatriaCode}`}
                    className="w-48 h-48 mx-auto rounded-lg"
                  />
                ) : (
                  <div className="w-48 h-48 flex items-center justify-center text-xs font-mono-tabular text-slate-500">
                    Membuat QR...
                  </div>
                )}
              </div>
              <div className="mt-3">
                <p className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                  {citizenName}
                </p>
                <p className="font-mono-tabular text-xs font-bold text-sky-800 dark:text-[#00E5FF]">
                  {ksatriaCode} · {digitalSoulId}
                </p>
                <p className="font-mono-tabular text-sm font-bold text-amber-800 dark:text-[#FFD700] mt-1">
                  {lang === 'id' ? 'Saldo Aktif:' : 'Active Balance:'} {balanceAbh} ABH
                </p>
              </div>
            </div>

            {/* Optional Request Amount & Note */}
            <div className="bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-700 dark:text-[#FFF3B0]">
                  {lang === 'id' ? 'Nominal Permintaan QR (Opsional)' : 'Requested Amount (Optional)'}
                </span>
                <div className="flex items-center gap-1">
                  {['0', '1', '2', '5'].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setRequestAmount(amt)}
                      className={`px-2 py-1 rounded-md text-[11px] font-mono-tabular font-bold cursor-pointer border ${
                        requestAmount === amt
                          ? 'bg-amber-100 border-amber-500 text-amber-950 dark:bg-[#FFD700]/20 dark:border-[#FFD700] dark:text-[#FFD700]'
                          : 'bg-white border-slate-200 text-slate-700 dark:bg-[#050A12] dark:border-white/15 dark:text-slate-300'
                      }`}
                    >
                      {amt === '0' ? 'Bebas' : `${amt}`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={requestAmount}
                  onChange={(e) => setRequestAmount(e.target.value)}
                  placeholder="Nominal ABH (0 = bebas)"
                  className="holo-input px-3 py-2 text-xs font-mono-tabular rounded-lg"
                />
                <input
                  type="text"
                  value={requestNote}
                  onChange={(e) => setRequestNote(e.target.value)}
                  placeholder={lang === 'id' ? 'Catatan transaksi QR' : 'QR payment note'}
                  className="holo-input px-3 py-2 text-xs rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleCopyMyQr}
                className="btn-cyan-holo inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs rounded-xl cursor-pointer min-h-[44px]"
              >
                {copiedPayload ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>
                  {copiedPayload
                    ? lang === 'id'
                      ? 'Kode QR Tersalin'
                      : 'QR Payload Copied'
                    : lang === 'id'
                    ? 'Salin Kode QR'
                    : 'Copy QR Code'}
                </span>
              </button>

              <button
                type="button"
                disabled={!myQrDataUrl}
                onClick={handleDownloadMyQr}
                className="btn-gold-holo inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs rounded-xl cursor-pointer min-h-[44px] disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                <span>{lang === 'id' ? 'Simpan PNG' : 'Save PNG'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Hidden canvas used for live video frame QR decoding */}
            <canvas ref={scanCanvasRef} className="hidden" />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleUploadQrImage}
              className="hidden"
              aria-label="Upload gambar QR Code"
            />

            {paidSuccessInfo ? (
              <div className="space-y-4">
                <div className="bg-emerald-50 dark:bg-emerald-500/15 border-2 border-emerald-400 dark:border-emerald-400/60 rounded-2xl p-5 text-center space-y-2.5">
                  <CheckCircle2 className="w-12 h-12 text-emerald-700 dark:text-emerald-400 mx-auto" />
                  <h4 className="font-display text-lg font-extrabold text-emerald-950 dark:text-white">
                    {lang === 'id' ? 'Pembayaran QR Berhasil!' : 'QR Payment Succeeded!'}
                  </h4>
                  <p className="text-sm text-emerald-900 dark:text-emerald-200 leading-relaxed">
                    {paidSuccessInfo.isMerchant
                      ? `Terima kasih KSATRIA! ${paidSuccessInfo.recipient} menerima ${paidSuccessInfo.amount} ABH langsung tanpa tengkulak (Fee 0).`
                      : `${paidSuccessInfo.amount} ABH terkirim instan ke ${paidSuccessInfo.recipient} (Fee 0).`}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPaidSuccessInfo(null);
                      setDecodedTarget(null);
                      void startCamera();
                    }}
                    className="btn-cyan-holo py-3 px-4 text-xs sm:text-sm rounded-xl cursor-pointer min-h-[44px]"
                  >
                    {lang === 'id' ? 'Scan QR Lain' : 'Scan Another QR'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopCamera();
                      onClose();
                      openSuperAppTab('scan');
                    }}
                    className="btn-gold-holo inline-flex items-center justify-center gap-1.5 py-3 px-4 text-xs sm:text-sm rounded-xl cursor-pointer min-h-[44px]"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>{lang === 'id' ? 'Lihat di SCAN' : 'View on SCAN'}</span>
                  </button>
                </div>
              </div>
            ) : decodedTarget ? (
              /* Decoded QR Confirmation & Custom Amount Card */
              <div className="space-y-4">
                <div className="rounded-2xl bg-slate-50 dark:bg-[#050A12]/80 border-2 border-sky-400 dark:border-[#00E5FF] p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-[#FFD700]/20 border border-amber-300 dark:border-[#FFD700]/50 flex items-center justify-center shrink-0">
                        {decodedTarget.isMerchant ? (
                          <Store className="w-5 h-5 text-amber-800 dark:text-[#FFD700]" />
                        ) : (
                          <UserCheck className="w-5 h-5 text-sky-800 dark:text-[#00E5FF]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                          {decodedTarget.isMerchant
                            ? 'QR PETANI / KOPERASI · 0% TENGKULAK'
                            : 'QR TERDEKODE · TERVERIFIKASI'}
                        </p>
                        <h4 className="font-display text-base sm:text-lg font-extrabold text-slate-900 dark:text-white truncate">
                          {decodedTarget.recipientName}
                        </h4>
                        {decodedTarget.recipientId && (
                          <p className="font-mono-tabular text-xs text-sky-800 dark:text-[#00E5FF]">
                            {decodedTarget.recipientId}
                          </p>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setDecodedTarget(null);
                        void startCamera();
                      }}
                      className="text-xs font-bold text-slate-600 dark:text-slate-300 hover:underline shrink-0 cursor-pointer"
                    >
                      {lang === 'id' ? 'Scan Ulang' : 'Rescan'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-[#FFF3B0] mb-1">
                        {lang === 'id' ? 'Jumlah Bayar (ABH)' : 'Amount (ABH)'}
                      </label>
                      <input
                        type="number"
                        min="0.5"
                        step="0.5"
                        max={balanceAbh}
                        value={payAmountInput}
                        onChange={(e) => setPayAmountInput(e.target.value)}
                        className="holo-input w-full px-3 py-2.5 text-sm font-mono-tabular font-bold rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-[#FFF3B0] mb-1">
                        {lang === 'id' ? 'Catatan' : 'Note'}
                      </label>
                      <input
                        type="text"
                        value={payNoteInput}
                        onChange={(e) => setPayNoteInput(e.target.value)}
                        className="holo-input w-full px-3 py-2.5 text-sm rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1 text-slate-600 dark:text-[#94A3B8]">
                    <span>
                      {lang === 'id' ? 'Saldo Anda:' : 'Your Balance:'}{' '}
                      <strong className="font-mono-tabular text-slate-900 dark:text-[#FFD700]">
                        {balanceAbh} ABH
                      </strong>
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Fee 0 ABH
                    </span>
                  </div>
                </div>

                {parsedPayAmount > balanceAbh && (
                  <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 dark:bg-rose-500/15 border border-red-200 dark:border-rose-400/50 text-red-900 dark:text-rose-200 text-xs font-semibold">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      {lang === 'id'
                        ? `Saldo (${balanceAbh} ABH) tidak cukup untuk membayar ${parsedPayAmount} ABH.`
                        : `Balance (${balanceAbh} ABH) is insufficient to pay ${parsedPayAmount} ABH.`}
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  disabled={!canSubmitPayment}
                  onClick={() => setQrPinOpen(true)}
                  className="btn-gold-holo w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 text-sm sm:text-base rounded-xl cursor-pointer min-h-[48px] disabled:opacity-45"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span>
                    {lang === 'id'
                      ? `Bayar ${parsedPayAmount} ABH Sekarang (Fee 0)`
                      : `Pay ${parsedPayAmount} ABH Now (0 Fee)`}
                  </span>
                </button>
              </div>
            ) : (
              /* Live Camera Scanner + Upload + Paste + Farmer Presets */
              <div className="space-y-3.5">
                <div className="relative rounded-2xl overflow-hidden bg-[#050A12] border-2 border-sky-400 dark:border-[#00E5FF] shadow-[0_0_24px_rgba(0,229,255,0.22)]">
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    autoPlay
                    className={`w-full aspect-square max-h-60 object-cover ${
                      cameraActive ? 'block' : 'hidden'
                    }`}
                  />

                  {cameraActive && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 flex items-center justify-center"
                    >
                      <div className="relative w-44 h-44 border border-[#00E5FF]/40 rounded-xl">
                        <span className="absolute -top-0.5 -left-0.5 w-6 h-6 border-t-4 border-l-4 border-[#FFD700] rounded-tl-lg" />
                        <span className="absolute -top-0.5 -right-0.5 w-6 h-6 border-t-4 border-r-4 border-[#FFD700] rounded-tr-lg" />
                        <span className="absolute -bottom-0.5 -left-0.5 w-6 h-6 border-b-4 border-l-4 border-[#FFD700] rounded-bl-lg" />
                        <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 border-b-4 border-r-4 border-[#FFD700] rounded-br-lg" />
                        <div className="absolute inset-x-2 top-1/2 h-0.5 bg-gradient-to-r from-transparent via-[#00E5FF] to-transparent shadow-[0_0_12px_#00E5FF] animate-pulse" />
                      </div>
                      <span className="absolute bottom-2.5 px-3 py-1 rounded-lg bg-[#050A12]/80 text-[11px] font-bold text-[#00E5FF] border border-[#00E5FF]/40">
                        {lang === 'id'
                          ? 'Arahkan kamera ke QR Code ABHYUDAYA / Petani...'
                          : 'Point camera at ABHYUDAYA / Farmer QR code...'}
                      </span>
                    </div>
                  )}

                  {!cameraActive && (
                    <div className="p-5 text-center space-y-2.5">
                      <Camera className="w-10 h-10 text-[#FFD700] mx-auto" />
                      <p className="text-xs sm:text-sm font-bold text-white">
                        {cameraStarting
                          ? lang === 'id'
                            ? 'Mengaktifkan kamera perangkat...'
                            : 'Starting device camera...'
                          : lang === 'id'
                          ? 'Kamera QR Siap Dipindai'
                          : 'QR Camera Ready'}
                      </p>
                      {cameraError && (
                        <p className="text-xs text-amber-200 leading-relaxed">{cameraError}</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Camera & File Upload Action Row */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (cameraActive) {
                        stopCamera();
                      } else {
                        void startCamera();
                      }
                    }}
                    className="btn-cyan-holo inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs rounded-xl cursor-pointer min-h-[44px]"
                  >
                    {cameraActive ? (
                      <>
                        <CameraOff className="w-4 h-4" />
                        <span>{lang === 'id' ? 'Matikan Kamera' : 'Stop Camera'}</span>
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-4 h-4" />
                        <span>{lang === 'id' ? 'Buka Kamera Live' : 'Start Live Camera'}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="btn-gold-holo inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs rounded-xl cursor-pointer min-h-[44px]"
                  >
                    <ImagePlus className="w-4 h-4" />
                    <span>{lang === 'id' ? 'Upload / Foto QR' : 'Upload QR Photo'}</span>
                  </button>
                </div>

                {scanError && (
                  <div className="flex items-start gap-2 p-2.5 rounded-xl bg-red-50 dark:bg-rose-500/15 border border-red-200 dark:border-rose-400/50 text-red-900 dark:text-rose-200 text-xs font-semibold">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{scanError}</span>
                  </div>
                )}

                {/* Paste QR Code / ID / Link */}
                <form onSubmit={handleManualParse} className="flex items-center gap-2">
                  <div className="relative flex-1 min-w-0">
                    <ClipboardPaste className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={manualCodeInput}
                      onChange={(e) => setManualCodeInput(e.target.value)}
                      placeholder={
                        lang === 'id'
                          ? 'Tempel kode QR / link ?ref= / DS-KSATRIA-002'
                          : 'Paste QR link / ?ref= / DS-KSATRIA-002'
                      }
                      className="holo-input w-full pl-9 pr-3 py-2.5 text-xs rounded-xl"
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn-cyan-holo px-3.5 py-2.5 text-xs rounded-xl whitespace-nowrap cursor-pointer min-h-[40px]"
                  >
                    {lang === 'id' ? 'Proses' : 'Decode'}
                  </button>
                </form>

                {/* Quick Scannable Farmer QR Presets */}
                <div className="space-y-1.5 pt-1 border-t border-slate-100 dark:border-white/10">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#94A3B8]">
                    {lang === 'id'
                      ? 'QR Petani & Koperasi Terdekat (Langsung Scan):'
                      : 'Nearby Farmer & Co-op QRs (Instant Scan):'}
                  </p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {PRESET_FARMER_QRS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => applyDecodedRawString(preset.payload)}
                        className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] hover:border-amber-400 dark:hover:border-[#00E5FF]/60 text-left transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {preset.label}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-[#94A3B8] truncate">
                            {preset.subtitle}
                          </p>
                        </div>
                        <span className="font-mono-tabular text-xs font-extrabold text-amber-800 dark:text-[#FFD700] shrink-0">
                          {preset.amount} ABH →
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <PinConfirmModal
        isOpen={qrPinOpen}
        actionSummary={
          decodedTarget
            ? lang === 'id'
              ? `Bayar QR: ${parsedPayAmount} ABH ke ${decodedTarget.recipientName} (Fee 0)`
              : `QR Pay: ${parsedPayAmount} ABH to ${decodedTarget.recipientName} (0 Fee)`
            : ''
        }
        onClose={() => setQrPinOpen(false)}
        onConfirmSuccess={handleConfirmQrPayment}
      />
    </div>
  );
};
