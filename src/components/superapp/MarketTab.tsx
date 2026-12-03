import React, { useState } from 'react';
import { Globe2, PackageCheck, ShoppingBag } from 'lucide-react';
import { useAbhyudaya } from '../../context/AbhyudayaContext';

export const MarketTab: React.FC = () => {
  const { lang, marketProducts, buyMarketProduct, balanceAbh, claimDailyUbi } = useAbhyudaya();
  const [buyerCountry, setBuyerCountry] = useState('Indonesia');
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-bold text-slate-900">
            {lang === 'id'
              ? 'ABHYUDAYA MARKET — Pasar Rakyat Tanpa Perantara'
              : 'ABHYUDAYA MARKET — Direct Citizens Market'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            {lang === 'id'
              ? 'Beli langsung dari petani & pengrajin. Saldo ABH otomatis berkurang dan transaksi muncul di SCAN.'
              : 'Buy directly from growers & artisans. ABH updates instantly and records on SCAN.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            <Globe2 className="w-4 h-4 text-sky-700" />
            <select
              value={buyerCountry}
              onChange={(e) => setBuyerCountry(e.target.value)}
              aria-label="Destination"
              className="text-xs font-semibold text-slate-800 bg-transparent focus:outline-none"
            >
              <option value="Indonesia">Tujuan: Indonesia</option>
              <option value="Amerika Serikat">Tujuan: Amerika Serikat</option>
              <option value="Jepang">Tujuan: Jepang</option>
              <option value="India">Tujuan: India</option>
            </select>
          </div>
          {balanceAbh < 5 && (
            <button
              type="button"
              onClick={claimDailyUbi}
              className="px-3 py-2 text-xs font-semibold text-amber-950 bg-[#FFD700] rounded-xl cursor-pointer"
            >
              +1 ABH UBI
            </button>
          )}
        </div>
      </div>

      {/* 3 Featured Public Products */}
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
                    <span className="text-emerald-700 font-medium">
                      {lang === 'id' ? `Hemat ${item.middlemanSavedPct}%` : `Saves ${item.middlemanSavedPct}%`}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    {lang === 'id' ? item.titleId : item.titleEn}
                  </h3>
                  <p className="text-xs font-medium text-sky-800">{item.sellerName}</p>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {lang === 'id' ? item.descriptionId : item.descriptionEn}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-3 border-t border-slate-100 space-y-3">
                <div className="flex items-baseline justify-between">
                  <span className="font-mono-tabular text-2xl font-bold text-slate-900">
                    {item.priceAbh} ABH
                  </span>
                  <span className="text-xs text-slate-500">
                    {lang === 'id' ? item.unitId : item.unitEn}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => buyMarketProduct(item, buyerCountry)}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-xl transition-colors cursor-pointer"
                >
                  <PackageCheck className="w-4 h-4" />
                  <span>{lang === 'id' ? `Beli (${item.priceAbh} ABH)` : `Buy (${item.priceAbh} ABH)`}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
