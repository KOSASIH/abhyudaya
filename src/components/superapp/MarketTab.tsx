import React, { useState } from 'react';
import {
  AlertCircle,
  Camera,
  ImagePlus,
  Loader2,
  Minus,
  PackageCheck,
  Plus,
  QrCode,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Sprout,
  Trash2,
} from 'lucide-react';
import { useAbhyudaya } from '../../context/AbhyudayaContext';
import { QrPaymentModal } from '../QrPaymentModal';
import { PinConfirmModal } from '../PinConfirmModal';
import { MarketProduct } from '../../types/abhyudaya';
import {
  analyzeCropPhotoWithAoi,
  askFarmerAdvisor,
  VisionCropResponse,
} from '../../services/aoiClient';

async function compressImageToJpegBase64(file: File): Promise<{
  base64: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  previewUrl: string;
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('File gambar tidak dapat diproses.'));
      img.onload = () => {
        const maxDim = 1024;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas tidak tersedia.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.84);
        const base64 = dataUrl.split(',')[1] || '';
        resolve({ base64, mimeType: 'image/jpeg', previewUrl: dataUrl });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const MarketTab: React.FC = () => {
  const { lang, profile, marketProducts, buyMarketProduct, checkoutMarketCart, balanceAbh } =
    useAbhyudaya();
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrModalMode, setQrModalMode] = useState<'show' | 'scan'>('scan');
  const [pendingProduct, setPendingProduct] = useState<MarketProduct | null>(null);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [pendingCartCheckout, setPendingCartCheckout] = useState(false);

  // Smart Farmer & Agronomy AI Advisor State
  const [advisorQuery, setAdvisorQuery] = useState('');
  const [advisorAnswer, setAdvisorAnswer] = useState<string | null>(null);
  const [advisorLoading, setAdvisorLoading] = useState(false);
  const [advisorError, setAdvisorError] = useState<string | null>(null);

  // Multimodal Vision Crop & Harvest Scanner State
  const [cropNote, setCropNote] = useState('');
  const [cropPreview, setCropPreview] = useState<string | null>(null);
  const [cropImageData, setCropImageData] = useState<{
    base64: string;
    mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  } | null>(null);
  const [visionLoading, setVisionLoading] = useState(false);
  const [visionError, setVisionError] = useState<string | null>(null);
  const [visionResult, setVisionResult] = useState<VisionCropResponse | null>(null);

  const handleBuyClick = (item: MarketProduct) => {
    setPendingProduct(item);
  };

  const adjustCartQty = (item: MarketProduct, delta: number) => {
    setCart((prev) => {
      const current = prev[item.id] || 0;
      const next = Math.max(0, Math.min(item.stock, current + delta));
      if (next === 0) {
        const copy = { ...prev };
        delete copy[item.id];
        return copy;
      }
      return { ...prev, [item.id]: next };
    });
  };

  const cartItems = marketProducts
    .map((p) => ({ product: p, qty: cart[p.id] || 0 }))
    .filter((entry) => entry.qty > 0);
  const totalCartQty = cartItems.reduce((s, e) => s + e.qty, 0);
  const totalCartAbh = Number(
    cartItems.reduce((s, e) => s + e.product.priceAbh * e.qty, 0).toFixed(2)
  );

  const handleCheckoutCartClick = () => {
    if (cartItems.length === 0) return;
    setPendingCartCheckout(true);
  };

  const handleAskAdvisor = async (qOverride?: string) => {
    const q = (qOverride ?? advisorQuery).trim();
    if (!q || advisorLoading) return;
    if (qOverride) setAdvisorQuery(qOverride);
    setAdvisorLoading(true);
    setAdvisorError(null);
    try {
      const region = profile.regency
        ? `${profile.village ? `${profile.village}, ` : ''}${profile.regency}`
        : 'Luragung, Kuningan';
      const { answer } = await askFarmerAdvisor({
        question: q,
        region,
        balanceAbh,
        lang,
      });
      setAdvisorAnswer(answer);
    } catch (err) {
      setAdvisorError(err instanceof Error ? err.message : 'Gagal menghubungi Konsultan AI.');
    } finally {
      setAdvisorLoading(false);
    }
  };

  const handleSelectCropFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVisionError(null);
    setVisionResult(null);
    try {
      const compressed = await compressImageToJpegBase64(file);
      setCropPreview(compressed.previewUrl);
      setCropImageData({ base64: compressed.base64, mimeType: compressed.mimeType });
    } catch (err) {
      setVisionError(err instanceof Error ? err.message : 'Gagal memproses gambar.');
    }
  };

  const handleAnalyzeCropPhoto = async () => {
    if (!cropImageData || visionLoading) return;
    setVisionLoading(true);
    setVisionError(null);
    try {
      const res = await analyzeCropPhotoWithAoi({
        imageBase64: cropImageData.base64,
        mimeType: cropImageData.mimeType,
        note: cropNote,
        lang,
      });
      setVisionResult(res);
    } catch (err) {
      setVisionError(err instanceof Error ? err.message : 'Gagal menganalisa foto panen.');
    } finally {
      setVisionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header: Toko Petani + QR Buttons */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-bold text-emerald-700">TANPA TENGKULAK · FEE 0 ABH</p>
          <h2 className="font-display text-2xl font-extrabold text-slate-900">
            {lang === 'id' ? 'Toko Petani ABHYUDAYA' : 'ABHYUDAYA Farmers Market'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            {lang === 'id'
              ? `Saldo Anda: ${balanceAbh} ABH. Beli langsung dari petani atau gunakan QR Bayar dalam 1 detik.`
              : `Your balance: ${balanceAbh} ABH. Buy directly from growers or pay via QR in 1 second.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setQrModalMode('show');
              setQrModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-3 text-sm font-bold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer min-h-[48px]"
          >
            <QrCode className="w-4 h-4" />
            <span>{lang === 'id' ? 'Bayar Pakai QR' : 'Pay with QR'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setQrModalMode('scan');
              setQrModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-3 text-sm font-bold text-slate-950 bg-[#FFD700] hover:bg-amber-300 rounded-xl cursor-pointer min-h-[48px]"
          >
            <Camera className="w-4 h-4" />
            <span>{lang === 'id' ? 'Scan QR Petani' : 'Scan Farmer QR'}</span>
          </button>
        </div>
      </div>

      {/* Keranjang Toko Petani Bar */}
      {cartItems.length > 0 && (
        <section className="bg-amber-50/90 border border-amber-300 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-extrabold text-amber-950">
              <ShoppingCart className="w-4 h-4 text-amber-800" />
              <span>
                {lang === 'id'
                  ? `Keranjang Toko Petani (${totalCartQty} item)`
                  : `Farmers Market Cart (${totalCartQty} items)`}
              </span>
            </div>
            <div className="flex flex-wrap gap-2 text-xs text-slate-800">
              {cartItems.map(({ product, qty }) => (
                <span
                  key={product.id}
                  className="px-2.5 py-1 rounded-lg bg-white border border-amber-200 font-semibold"
                >
                  {qty}x {lang === 'id' ? product.titleId : product.titleEn} (
                  {Number((product.priceAbh * qty).toFixed(2))} ABH)
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setCart({})}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl cursor-pointer min-h-[44px]"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{lang === 'id' ? 'Kosongkan' : 'Clear'}</span>
            </button>
            <button
              type="button"
              onClick={handleCheckoutCartClick}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-extrabold text-slate-950 bg-[#FFD700] hover:bg-amber-300 rounded-xl cursor-pointer min-h-[44px]"
            >
              <PackageCheck className="w-4 h-4" />
              <span>
                {lang === 'id'
                  ? `Checkout Semua (${totalCartAbh} ABH · Fee 0)`
                  : `Checkout All (${totalCartAbh} ABH · 0 Fee)`}
              </span>
            </button>
          </div>
        </section>
      )}

      {/* 3 Toko Petani Products with Photos & Live Stock */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {marketProducts.map((item) => {
          const hasImg = item.image && !imgErrors[item.id];
          return (
            <article
              key={item.id}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[4/3] w-full bg-amber-50 overflow-hidden">
                  {hasImg ? (
                    <img
                      src={item.image}
                      alt={lang === 'id' ? item.titleId : item.titleEn}
                      referrerPolicy="no-referrer"
                      onError={() => setImgErrors((prev) => ({ ...prev, [item.id]: true }))}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ShoppingBag className="w-10 h-10 text-amber-700" />
                    </div>
                  )}
                </div>

                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{item.originRegion}</span>
                    <span className="font-mono-tabular font-bold text-emerald-700">
                      {lang === 'id' ? `Stok: ${item.stock}` : `Stock: ${item.stock}`}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-extrabold text-slate-900">
                    {lang === 'id' ? item.titleId : item.titleEn}
                  </h3>
                  <p className="text-xs font-semibold text-sky-800">{item.sellerName}</p>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {lang === 'id' ? item.descriptionId : item.descriptionEn}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-3 border-t border-slate-100 space-y-3">
                <div className="flex items-baseline justify-between">
                  <span className="font-mono-tabular text-2xl font-extrabold text-slate-900">
                    {item.priceAbh} ABH
                  </span>
                  <span className="text-xs text-slate-500">
                    {lang === 'id' ? item.unitId : item.unitEn}
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    disabled={item.stock <= 0}
                    onClick={() => handleBuyClick(item)}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-3 text-sm font-bold text-white bg-sky-700 hover:bg-sky-800 disabled:bg-slate-300 rounded-xl transition-colors cursor-pointer min-h-[48px]"
                  >
                    <PackageCheck className="w-4 h-4 shrink-0" />
                    <span>
                      {item.stock > 0
                        ? lang === 'id'
                          ? `Beli (${item.priceAbh} ABH)`
                          : `Buy (${item.priceAbh} ABH)`
                        : lang === 'id'
                        ? 'Stok Habis'
                        : 'Out of Stock'}
                    </span>
                  </button>

                  {item.stock > 0 && (cart[item.id] || 0) === 0 ? (
                    <button
                      type="button"
                      onClick={() => adjustCartQty(item, 1)}
                      className="inline-flex items-center justify-center gap-1.5 py-3 px-3.5 text-xs font-extrabold text-amber-950 bg-[#FFD700] hover:bg-amber-300 rounded-xl cursor-pointer min-h-[48px] shrink-0"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span>{lang === 'id' ? '+ Keranjang' : '+ Cart'}</span>
                    </button>
                  ) : item.stock > 0 ? (
                    <div className="inline-flex items-center justify-between gap-2 px-2.5 bg-amber-50 border border-amber-300 rounded-xl min-h-[48px] shrink-0">
                      <button
                        type="button"
                        onClick={() => adjustCartQty(item, -1)}
                        aria-label="Kurangi jumlah"
                        className="w-8 h-8 rounded-lg bg-white border border-amber-200 flex items-center justify-center text-slate-900 hover:bg-amber-100 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-mono-tabular text-sm font-extrabold text-slate-900 min-w-[20px] text-center">
                        {cart[item.id]}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustCartQty(item, 1)}
                        disabled={(cart[item.id] || 0) >= item.stock}
                        aria-label="Tambah jumlah"
                        className="w-8 h-8 rounded-lg bg-white border border-amber-200 disabled:opacity-40 flex items-center justify-center text-slate-900 hover:bg-amber-100 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Row: Vision Crop Scanner + Smart Farmer AI Advisor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Multimodal Vision AI Crop & Harvest Scanner */}
        <section className="lg:col-span-6 bg-white border border-amber-300/90 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs font-bold text-amber-800">VISION AI · LAPIS 2 SI + LAPIS 3 HI</p>
              <h3 className="font-display text-lg font-extrabold text-slate-900 mt-0.5">
                {lang === 'id'
                  ? 'Scan Foto Panen & Tanaman (Vision AI)'
                  : 'Scan Harvest & Crop Photo (Vision AI)'}
              </h3>
            </div>
            <ImagePlus className="w-6 h-6 text-amber-700 shrink-0" />
          </div>

          <p className="text-xs sm:text-sm text-slate-600">
            {lang === 'id'
              ? 'Unggah atau foto beras, biji kopi, sayur, atau daun tanaman untuk cek mutu panen & deteksi hama otomatis.'
              : 'Upload or snap rice, coffee beans, greens, or leaves for instant AI quality grading & pest inspection.'}
          </p>

          <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-amber-300 bg-[#FDFCF9] hover:bg-amber-50/50 rounded-xl p-4 cursor-pointer text-center">
            {cropPreview ? (
              <img
                src={cropPreview}
                alt="Preview panen"
                className="max-h-44 rounded-lg object-contain"
              />
            ) : (
              <>
                <Camera className="w-7 h-7 text-amber-700" />
                <span className="text-xs sm:text-sm font-bold text-slate-800">
                  {lang === 'id' ? 'Pilih atau Foto Hasil Panen (JPG/PNG)' : 'Choose or Snap Crop Photo'}
                </span>
              </>
            )}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              capture="environment"
              onChange={handleSelectCropFile}
              className="sr-only"
            />
          </label>

          <input
            type="text"
            value={cropNote}
            onChange={(e) => setCropNote(e.target.value)}
            placeholder={
              lang === 'id' ? 'Catatan opsional (misal: Daun padi agak kuning)' : 'Optional note (e.g., yellowing leaves)'
            }
            className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
          />

          <button
            type="button"
            disabled={!cropImageData || visionLoading}
            onClick={handleAnalyzeCropPhoto}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-extrabold text-slate-950 bg-[#FFD700] hover:bg-amber-300 disabled:bg-slate-200 disabled:text-slate-500 rounded-xl cursor-pointer min-h-[46px]"
          >
            {visionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>
              {visionLoading
                ? lang === 'id'
                  ? 'Menganalisa Foto dengan Vision AI...'
                  : 'Analyzing Photo with Vision AI...'
                : lang === 'id'
                ? 'Analisa Foto Panen Sekarang'
                : 'Analyze Harvest Photo'}
            </span>
          </button>

          {visionError && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{visionError}</span>
            </div>
          )}

          {visionResult && (
            <div className="bg-emerald-50/70 border border-emerald-300 rounded-xl p-4 space-y-2 text-xs sm:text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 font-extrabold text-emerald-950">
                <span>{visionResult.subject}</span>
                <span className="px-2.5 py-0.5 rounded-lg bg-white border border-emerald-300 text-emerald-800 text-xs">
                  {visionResult.qualityGrade}
                </span>
              </div>
              <p className="text-slate-800 leading-relaxed">
                <strong>{lang === 'id' ? 'Temuan Visual:' : 'Findings:'}</strong> {visionResult.healthFindings}
              </p>
              <p className="text-emerald-950 leading-relaxed">
                <strong>{lang === 'id' ? 'Rekomendasi:' : 'Action:'}</strong> {visionResult.recommendedAction}
              </p>
            </div>
          )}
        </section>

        {/* Smart Farmer & Agronomy AI Advisor */}
        <section className="lg:col-span-6 bg-white border border-emerald-300/90 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs font-bold text-emerald-800">LAPIS 2 SI + LAPIS 3 HI · AGRONOMI CERDAS</p>
              <h3 className="font-display text-lg font-extrabold text-slate-900 mt-0.5">
                {lang === 'id'
                  ? 'Konsultan Tani & Gizi Cerdas ABHYUDAYA'
                  : 'ABHYUDAYA Smart Farmer & Food Advisor'}
              </h3>
            </div>
            <Sprout className="w-6 h-6 text-emerald-700 shrink-0" />
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              'Rekomendasi paket pangan hemat dari saldo ABH saya',
              'Tips menyimpan beras Subak Nusantara agar tahan berbulan-bulan',
              'Cara petani kopi Luragung tingkatkan kualitas panen organik',
            ].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleAskAdvisor(q)}
                className="px-3 py-1.5 text-xs font-semibold text-emerald-950 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg cursor-pointer text-left"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAskAdvisor();
            }}
            className="flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="text"
              value={advisorQuery}
              onChange={(e) => setAdvisorQuery(e.target.value)}
              placeholder={
                lang === 'id'
                  ? 'Tanya soal pupuk organik, simpan hasil panen, atau paket pangan ABH...'
                  : 'Ask about organic harvest, rice storage, or ABH food bundles...'
              }
              className="flex-1 px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
            <button
              type="submit"
              disabled={advisorLoading}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold text-white bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-400 rounded-xl cursor-pointer shrink-0 min-h-[46px]"
            >
              {advisorLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{lang === 'id' ? 'Tanya Konsultan' : 'Ask Advisor'}</span>
            </button>
          </form>

          {advisorError && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{advisorError}</span>
            </div>
          )}

          {advisorAnswer && (
            <div className="bg-[#FDFCF9] border border-emerald-200 rounded-xl p-4 text-sm text-slate-800 leading-relaxed whitespace-pre-line">
              {advisorAnswer}
            </div>
          )}
        </section>
      </div>

      <QrPaymentModal
        isOpen={qrModalOpen}
        initialMode={qrModalMode}
        onClose={() => setQrModalOpen(false)}
      />

      <PinConfirmModal
        isOpen={Boolean(pendingProduct) || pendingCartCheckout}
        actionSummary={
          pendingProduct
            ? lang === 'id'
              ? `Beli ${pendingProduct.titleId} (${pendingProduct.priceAbh} ABH) ke ${pendingProduct.sellerName}`
              : `Buy ${pendingProduct.titleEn} (${pendingProduct.priceAbh} ABH) from ${pendingProduct.sellerName}`
            : pendingCartCheckout
            ? lang === 'id'
              ? `Checkout Keranjang ${totalCartQty} item (${totalCartAbh} ABH · Fee 0)`
              : `Checkout Cart of ${totalCartQty} items (${totalCartAbh} ABH · 0 Fee)`
            : ''
        }
        onClose={() => {
          setPendingProduct(null);
          setPendingCartCheckout(false);
        }}
        onConfirmSuccess={() => {
          if (pendingProduct) {
            buyMarketProduct(pendingProduct, 'Indonesia');
            setPendingProduct(null);
            return;
          }
          if (pendingCartCheckout) {
            if (checkoutMarketCart(cartItems, 'Indonesia')) {
              setCart({});
            }
            setPendingCartCheckout(false);
          }
        }}
      />
    </div>
  );
};
