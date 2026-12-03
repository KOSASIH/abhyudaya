import React, { useState } from 'react';
import { Lock, Search, ShieldCheck, X } from 'lucide-react';
import { useAbhyudaya } from '../../context/AbhyudayaContext';
import { ScanCategory, ScanTransaction } from '../../types/abhyudaya';

export const ScanTab: React.FC = () => {
  const { lang, transactions } = useAbhyudaya();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<ScanCategory>('all');
  const [selectedTx, setSelectedTx] = useState<ScanTransaction | null>(null);

  const filterButtons: { id: ScanCategory; labelId: string; labelEn: string }[] = [
    { id: 'all', labelId: 'Semua Transaksi', labelEn: 'All Transactions' },
    { id: 'wallet', labelId: 'Wallet & UBI', labelEn: 'Wallet & UBI' },
    { id: 'market', labelId: 'Market', labelEn: 'Market' },
    { id: 'health', labelId: 'Health', labelEn: 'Health' },
    { id: 'edu', labelId: 'Edu', labelEn: 'Edu' },
    { id: 'governance', labelId: 'Governance', labelEn: 'Governance' },
    { id: 'public', labelId: 'Audit Publik', labelEn: 'Public Audit' },
  ];

  const filtered = transactions.filter((tx) => {
    const matchesCat = category === 'all' || tx.category === category;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      tx.txCode.toLowerCase().includes(q) ||
      tx.hash.toLowerCase().includes(q) ||
      tx.titleId.toLowerCase().includes(q) ||
      tx.titleEn.toLowerCase().includes(q) ||
      tx.from.toLowerCase().includes(q) ||
      tx.to.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-slate-900">
              {lang === 'id'
                ? 'ABHYUDAYA SCAN — Explorer Transparansi Publik'
                : 'ABHYUDAYA SCAN — Public Transparency Explorer'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              {lang === 'id'
                ? 'Semua transaksi dari Wallet, Market, Health, Edu, dan Governance otomatis muncul di sini secara transparan tanpa data rahasia.'
                : 'All activity across Wallet, Market, Health, Edu, and Governance appears here automatically with zero private secrets.'}
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={lang === 'id' ? 'Cari TX #001, beras, hash...' : 'Search TX #001, rice, hash...'}
              className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {filterButtons.map((btn) => {
            const active = category === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => setCategory(btn.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-sky-700 border-sky-700 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-amber-400'
                }`}
              >
                {lang === 'id' ? btn.labelId : btn.labelEn}
              </button>
            );
          })}
        </div>
      </div>

      {/* Ledger */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="py-3 px-4 font-semibold">ID / Blok</th>
                <th className="py-3 px-4 font-semibold">{lang === 'id' ? 'Transaksi' : 'Transaction'}</th>
                <th className="py-3 px-4 font-semibold">{lang === 'id' ? 'Dari → Ke' : 'From → To'}</th>
                <th className="py-3 px-4 font-semibold text-right">{lang === 'id' ? 'Nilai' : 'Amount'}</th>
                <th className="py-3 px-4 font-semibold text-right">{lang === 'id' ? 'Status' : 'Status'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((tx) => (
                <tr
                  key={tx.id}
                  onClick={() => setSelectedTx(tx)}
                  className="hover:bg-sky-50/40 transition-colors cursor-pointer"
                >
                  <td className="py-3.5 px-4 align-top whitespace-nowrap">
                    <div className="font-mono-tabular font-bold text-amber-800">{tx.txCode}</div>
                    <div className="font-mono-tabular text-[11px] text-slate-500">
                      #{tx.blockNumber.toLocaleString('id-ID')}
                    </div>
                    <div className="text-[11px] text-slate-400">{tx.timestamp}</div>
                  </td>

                  <td className="py-3.5 px-4 align-top">
                    <p className="font-semibold text-slate-900">
                      {lang === 'id' ? tx.titleId : tx.titleEn}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {tx.verifiedByLayer} · {tx.storageProof}
                    </p>
                  </td>

                  <td className="py-3.5 px-4 align-top text-xs text-slate-700">
                    <div>{tx.from}</div>
                    <div className="text-slate-400">→ {tx.to}</div>
                  </td>

                  <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                    <div className="font-mono-tabular font-bold text-slate-900">
                      {tx.signedLabel}
                    </div>
                    <div className="font-mono-tabular text-[11px] text-slate-500">
                      Fee: 0 ABH
                    </div>
                  </td>

                  <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
                      <Lock className="w-3.5 h-3.5" />
                      <span>{lang === 'id' ? 'Tercatat' : 'Verified'}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedTx && (
        <div className="bg-white border border-amber-300 rounded-2xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-sky-700" />
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {selectedTx.txCode} · {lang === 'id' ? 'Catatan Publik ABHYUDAYA CHAIN' : 'ABHYUDAYA CHAIN Public Record'}
                </h3>
                <p className="font-mono-tabular text-xs text-slate-500">{selectedTx.hash}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedTx(null)}
              aria-label="Close detail"
              className="p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-[#FDFCF9] border border-slate-200">
              <p className="text-slate-500">{lang === 'id' ? 'Nilai Transaksi' : 'Amount'}</p>
              <p className="font-mono-tabular text-base font-bold text-slate-900 mt-0.5">
                {selectedTx.signedLabel}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FDFCF9] border border-slate-200">
              <p className="text-slate-500">{lang === 'id' ? 'Porsi Warga (99%)' : 'Citizen Pool (99%)'}</p>
              <p className="font-mono-tabular text-base font-bold text-sky-800 mt-0.5">
                {selectedTx.citizenShareAbh} ABH
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FDFCF9] border border-slate-200">
              <p className="text-slate-500">{lang === 'id' ? 'Genesis Fee Pemeliharaan (1%)' : 'Maintenance Fee (1%)'}</p>
              <p className="font-mono-tabular text-base font-bold text-amber-800 mt-0.5">
                {selectedTx.genesisFeeAbh} ABH
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FDFCF9] border border-slate-200">
              <p className="text-slate-500">{lang === 'id' ? 'Penyimpanan' : 'Storage Proof'}</p>
              <p className="font-semibold text-emerald-800 mt-0.5">{selectedTx.storageProof}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
