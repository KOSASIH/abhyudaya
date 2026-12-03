import React, { useState } from 'react';
import { Camera, PackageCheck, QrCode, ShoppingBag } from 'lucide-react';
import { useAbhyudaya } from '../../context/AbhyudayaContext';
import { QrPaymentModal } from '../QrPaymentModal';

export const MarketTab: React.FC = () => {
  const { lang, marketProducts, buyMarketProduct, balanceAbh } = useAbhyudaya();
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrModalMode, setQrModalMode] = useState<'show' | 'scan'>('scan');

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

                <button
                  type="button"
                  disabled={item.stock <= 0}
                  onClick={() => buyMarketProduct(item, 'Indonesia')}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm sm:text-base font-bold text-white bg-sky-700 hover:bg-sky-800 disabled:bg-slate-300 rounded-xl transition-colors cursor-pointer min-h-[48px]"
                >
                  <PackageCheck className="w-4 h-4" />
                  <span>
                    {item.stock > 0
                      ? lang === 'id'
                        ? `Beli Langsung (${item.priceAbh} ABH)`
                        : `Buy Direct (${item.priceAbh} ABH)`
                      : lang === 'id'
                      ? 'Stok Habis'
                      : 'Out of Stock'}
                  </span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <QrPaymentModal
        isOpen={qrModalOpen}
        initialMode={qrModalMode}
        onClose={() => setQrModalOpen(false)}
      />
    </div>
  );
};
