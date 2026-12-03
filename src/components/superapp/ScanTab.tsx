import React, { useState } from 'react';
import { AlertCircle, Download, Loader2, Lock, Search, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useAbhyudaya } from '../../context/AbhyudayaContext';
import { ScanFilter, ScanTransaction } from '../../types/abhyudaya';
import { auditScanWithAoi } from '../../services/aoiClient';

export const ScanTab: React.FC = () => {
  const { lang, transactions } = useAbhyudaya();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<ScanFilter>('all');
  const [selectedTx, setSelectedTx] = useState<ScanTransaction | null>(null);

  const [auditLoading, setAuditLoading] = useState(false);
  const [auditReport, setAuditReport] = useState<string | null>(null);
  const [auditError, setAuditError] = useState<string | null>(null);

  const filterButtons: { id: ScanFilter; labelId: string; labelEn: string }[] = [
    { id: 'all', labelId: 'Semua', labelEn: 'All' },
    { id: 'abhyudayan', labelId: 'ABHYUDAYAN', labelEn: 'ABHYUDAYAN' },
    { id: 'petani', labelId: 'Petani', labelEn: 'Farmers' },
    { id: 'ubi', labelId: 'UBI', labelEn: 'UBI' },
  ];

  const filtered = transactions.filter((tx) => {
    const matchesTag = filter === 'all' || tx.tags.includes(filter);
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      tx.txCode.toLowerCase().includes(q) ||
      tx.hash.toLowerCase().includes(q) ||
      tx.titleId.toLowerCase().includes(q) ||
      tx.titleEn.toLowerCase().includes(q) ||
      tx.from.toLowerCase().includes(q) ||
      tx.to.toLowerCase().includes(q) ||
      tx.verifiedByLayer.toLowerCase().includes(q);
    return matchesTag && matchesSearch;
  });

  const handleRunAudit = async () => {
    if (auditLoading) return;
    setAuditLoading(true);
    setAuditError(null);
    try {
      const res = await auditScanWithAoi({ transactions, lang });
      setAuditReport(res.auditReport);
    } catch (err) {
      setAuditError(err instanceof Error ? err.message : 'Gagal menjalankan Audit AI.');
    } finally {
      setAuditLoading(false);
    }
  };

  const triggerDownload = (filename: string, mimeType: string, content: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const escapeCsvCell = (val: string | number) => {
    const s = String(val ?? '');
    if (/[",\n\r]/.test(s)) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const exportLedgerCsv = () => {
    const headers = [
      'TX_Code',
      'Block',
      'Timestamp',
      'Category',
      'Description',
      'From',
      'To',
      'Signed_Amount',
      'Citizen_Pool_99pct',
      'Maintenance_1pct',
      'Citizen_Fee_ABH',
      'Verified_By',
      'Storage_Proof',
      'Hash',
    ];
    const rows = filtered.map((tx) =>
      [
        tx.txCode,
        tx.blockNumber,
        tx.timestamp,
        tx.category,
        lang === 'id' ? tx.titleId : tx.titleEn,
        tx.from,
        tx.to,
        tx.signedLabel,
        tx.citizenShareAbh,
        tx.genesisFeeAbh,
        tx.feeAbh,
        tx.verifiedByLayer,
        tx.storageProof,
        tx.hash,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
    const csvContent = `\uFEFF${headers.join(',')}\n${rows.join('\n')}`;
    triggerDownload('abhyudaya-scan-ledger.csv', 'text/csv;charset=utf-8;', csvContent);
  };

  const exportLedgerJson = () => {
    const payload = {
      network: 'ABHYUDAYA CHAIN · Web4 Public Ledger',
      exportedAt: new Date().toISOString(),
      filter,
      totalRecords: filtered.length,
      transactions: filtered,
    };
    triggerDownload(
      'abhyudaya-scan-ledger.json',
      'application/json;charset=utf-8;',
      JSON.stringify(payload, null, 2)
    );
  };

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
                ? 'Seluruh transaksi dari Wallet, Toko Petani, QR Bayar, Referral, Streak UBI, Verifikasi Profil, Health, Edu, dan Vote otomatis tercatat permanen dengan Fee 0.'
                : 'All activity across Wallet, Toko Petani, QR Pay, Referral, UBI Streaks, Profile Verification, Health, Edu, and Vote is logged permanently at 0 Fee.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  lang === 'id' ? 'Cari TX #001, beras, ABHYUDAYAN...' : 'Search TX #001, rice, ABHYUDAYAN...'
                }
                className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>

            <button
              type="button"
              disabled={auditLoading}
              onClick={handleRunAudit}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-950 bg-[#FFD700] hover:bg-amber-300 disabled:bg-slate-200 rounded-xl cursor-pointer whitespace-nowrap min-h-[44px]"
            >
              {auditLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{lang === 'id' ? 'Audit Cerdas AOI' : 'Run AI Audit'}</span>
            </button>

            <button
              type="button"
              onClick={exportLedgerCsv}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-bold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl cursor-pointer whitespace-nowrap min-h-[44px]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>

            <button
              type="button"
              onClick={exportLedgerJson}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-bold text-sky-900 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl cursor-pointer whitespace-nowrap min-h-[44px]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>JSON</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {filterButtons.map((btn) => {
            const active = filter === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFilter(btn.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer min-h-[40px] ${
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

        {auditError && (
          <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{auditError}</span>
          </div>
        )}

        {auditReport && (
          <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-extrabold text-emerald-900">
              <span>Lapis 8 AOI · Laporan Audit Transparansi Live</span>
              <button
                type="button"
                onClick={() => setAuditReport(null)}
                className="text-emerald-800 hover:underline cursor-pointer"
              >
                Tutup
              </button>
            </div>
            <p className="text-xs sm:text-sm text-emerald-950 leading-relaxed whitespace-pre-line">
              {auditReport}
            </p>
          </div>
        )}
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
                <th className="py-3 px-4 font-semibold text-right">{lang === 'id' ? 'Verifikasi' : 'Verification'}</th>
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
                    <div className="font-mono-tabular text-[11px] text-slate-500">Fee: 0 ABH</div>
                  </td>

                  <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      <span>{lang === 'id' ? 'Terverifikasi ABHYUDAYAN' : 'Verified ABHYUDAYAN'}</span>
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
                  {selectedTx.txCode} · {lang === 'id' ? 'Terverifikasi ABHYUDAYAN' : 'Verified ABHYUDAYAN'}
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
