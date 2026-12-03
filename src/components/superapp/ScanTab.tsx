import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Download,
  Loader2,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useAbhyudaya } from '../../context/AbhyudayaContext';
import { ScanFilter, ScanTransaction } from '../../types/abhyudaya';
import { auditScanWithAoi } from '../../services/aoiClient';
import { KsatriaAvatar } from '../KsatriaAvatar';

export const ScanTab: React.FC = () => {
  const { lang, transactions, profile, citizenName } = useAbhyudaya();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<ScanFilter>('all');
  const [selectedTx, setSelectedTx] = useState<ScanTransaction | null>(null);

  const [auditLoading, setAuditLoading] = useState(false);
  const [auditReport, setAuditReport] = useState<string | null>(null);
  const [auditError, setAuditError] = useState<string | null>(null);

  const filterButtons: { id: ScanFilter; labelId: string; labelEn: string }[] = [
    { id: 'all', labelId: 'Semua', labelEn: 'All' },
    { id: 'ksatria', labelId: 'KSATRIA', labelEn: 'KSATRIA' },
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

  const getPrimaryActor = (tx: ScanTransaction) => {
    const isIncoming = tx.signedLabel.trim().startsWith('+');
    return isIncoming ? tx.to : tx.from;
  };

  return (
    <div className="space-y-6">
      <div className="holo-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-[#00E5FF]">
              REAL-TIME TRANSPARENCY EXPLORER
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              {lang === 'id'
                ? 'ABHYUDAYA SCAN — Explorer Transparansi Publik'
                : 'ABHYUDAYA SCAN — Public Transparency Explorer'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-[#94A3B8]">
              {lang === 'id'
                ? 'Seluruh transaksi dari Wallet, Toko Petani, QR Bayar, Referral, Streak UBI, Verifikasi Profil, Health, Edu, dan Vote otomatis tercatat permanen dengan Fee 0.'
                : 'All activity across Wallet, Toko Petani, QR Pay, Referral, UBI Streaks, Profile Verification, Health, Edu, and Vote is logged permanently at 0 Fee.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-60">
              <Search className="w-4 h-4 text-slate-400 dark:text-[#00E5FF] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  lang === 'id' ? 'Cari TX #001, beras, KSATRIA...' : 'Search TX #001, rice, KSATRIA...'
                }
                className="holo-input w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-xl"
              />
            </div>

            <button
              type="button"
              disabled={auditLoading}
              onClick={handleRunAudit}
              className="btn-gold-holo inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm rounded-xl cursor-pointer whitespace-nowrap min-h-[44px] disabled:opacity-50"
            >
              {auditLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{lang === 'id' ? 'Audit Cerdas AOI' : 'Run AI Audit'}</span>
            </button>

            <button
              type="button"
              onClick={exportLedgerCsv}
              className="btn-cyan-holo inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs rounded-xl cursor-pointer whitespace-nowrap min-h-[44px]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>

            <button
              type="button"
              onClick={exportLedgerJson}
              className="btn-cyan-holo inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs rounded-xl cursor-pointer whitespace-nowrap min-h-[44px]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>JSON</span>
            </button>
          </div>
        </div>

        {/* Futuristic Pill Filter Buttons */}
        <div className="flex flex-wrap gap-2">
          {filterButtons.map((btn) => {
            const active = filter === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFilter(btn.id)}
                className={`px-4 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer min-h-[38px] ${
                  active
                    ? 'bg-sky-700 dark:bg-[#00E5FF]/20 border-sky-700 dark:border-[#00E5FF] text-white dark:text-[#00E5FF] dark:shadow-[0_0_16px_rgba(0,229,255,0.28)]'
                    : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-300 hover:border-amber-400 dark:hover:border-[#FFD700]/60'
                }`}
              >
                {lang === 'id' ? btn.labelId : btn.labelEn}
              </button>
            );
          })}
        </div>

        {auditError && (
          <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 dark:bg-rose-500/15 border border-red-200 dark:border-rose-400/40 text-red-900 dark:text-rose-200 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{auditError}</span>
          </div>
        )}

        {auditReport && (
          <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-300 dark:border-emerald-400/40 rounded-xl p-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-extrabold text-emerald-900 dark:text-emerald-300">
              <span>Lapis 8 AOI · Laporan Audit Transparansi Live</span>
              <button
                type="button"
                onClick={() => setAuditReport(null)}
                className="text-emerald-800 dark:text-[#00E5FF] hover:underline cursor-pointer"
              >
                Tutup
              </button>
            </div>
            <p className="text-xs sm:text-sm text-emerald-950 dark:text-slate-200 leading-relaxed whitespace-pre-line">
              {auditReport}
            </p>
          </div>
        )}
      </div>

      {/* Selected Transaction Detail Inspector */}
      {selectedTx && (
        <div className="holo-card p-6 space-y-4 border-amber-400 dark:border-[#FFD700]/65">
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 dark:border-white/10 pb-4">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-sky-700 dark:text-[#00E5FF]" />
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {selectedTx.txCode} ·{' '}
                  <span className="text-emerald-700 dark:text-emerald-400">Terverifikasi ✅</span>
                </h3>
                <p className="font-mono-tabular text-xs text-slate-500 dark:text-[#94A3B8]">
                  {selectedTx.hash}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedTx(null)}
              aria-label="Close detail"
              className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-[#FDFCF9] dark:bg-white/[0.04] border border-slate-200 dark:border-white/15">
              <p className="text-slate-500 dark:text-[#94A3B8]">
                {lang === 'id' ? 'Nilai Transaksi' : 'Amount'}
              </p>
              <p className="font-mono-tabular text-base font-bold text-slate-900 dark:text-[#FFD700] mt-0.5">
                {selectedTx.signedLabel}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FDFCF9] dark:bg-white/[0.04] border border-slate-200 dark:border-white/15">
              <p className="text-slate-500 dark:text-[#94A3B8]">
                {lang === 'id' ? 'Porsi Warga (99%)' : 'Citizen Pool (99%)'}
              </p>
              <p className="font-mono-tabular text-base font-bold text-sky-800 dark:text-[#00E5FF] mt-0.5">
                {selectedTx.citizenShareAbh} ABH
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FDFCF9] dark:bg-white/[0.04] border border-slate-200 dark:border-white/15">
              <p className="text-slate-500 dark:text-[#94A3B8]">
                {lang === 'id' ? 'Genesis Fee Pemeliharaan (1%)' : 'Maintenance Fee (1%)'}
              </p>
              <p className="font-mono-tabular text-base font-bold text-amber-800 dark:text-[#FFF3B0] mt-0.5">
                {selectedTx.genesisFeeAbh} ABH
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FDFCF9] dark:bg-white/[0.04] border border-slate-200 dark:border-white/15">
              <p className="text-slate-500 dark:text-[#94A3B8]">
                {lang === 'id' ? 'Penyimpanan' : 'Storage Proof'}
              </p>
              <p className="font-semibold text-emerald-800 dark:text-emerald-400 mt-0.5">
                {selectedTx.storageProof}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Futuristic Glass Ledger Cards */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="holo-card p-8 text-center text-sm text-slate-500 dark:text-[#94A3B8]">
            {lang === 'id'
              ? 'Tidak ada transaksi yang cocok dengan pencarian Anda.'
              : 'No transactions matched your search.'}
          </div>
        ) : (
          filtered.map((tx) => {
            const actorName = getPrimaryActor(tx);
            const isCurrentUserActor =
              actorName.toLowerCase().includes(citizenName.toLowerCase()) ||
              actorName.toLowerCase().includes('kosasih') ||
              actorName.toLowerCase().includes('ksatria #001');
            const isSelected = selectedTx?.id === tx.id;
            return (
              <article
                key={tx.id}
                onClick={() => setSelectedTx(tx)}
                className={`holo-card p-4 sm:p-5 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  isSelected
                    ? 'border-amber-500 dark:border-[#00E5FF] dark:shadow-[0_0_26px_rgba(0,229,255,0.28)]'
                    : ''
                }`}
              >
                {/* Left: Gold Avatar + Title + From/To */}
                <div className="flex items-start gap-3.5 min-w-0">
                  <KsatriaAvatar
                    src={isCurrentUserActor ? profile.avatarDataUrl : undefined}
                    name={actorName}
                    sizeClass="w-11 h-11"
                    textClass="text-sm"
                    roundedClass="rounded-xl"
                    borderClass="border-2 border-amber-400 dark:border-[#FFD700]/75"
                  />

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono-tabular font-extrabold text-amber-800 dark:text-[#FFD700]">
                        {tx.txCode}
                      </span>
                      <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-[#00E5FF]">
                        #{tx.blockNumber.toLocaleString('id-ID')}
                      </span>
                      <span className="text-[11px] text-slate-400 dark:text-slate-500">
                        · {tx.timestamp}
                      </span>
                    </div>

                    <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug">
                      {lang === 'id' ? tx.titleId : tx.titleEn}
                    </h3>

                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600 dark:text-[#94A3B8]">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {tx.from}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-sky-600 dark:text-[#00E5FF] shrink-0" />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {tx.to}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {tx.verifiedByLayer} · {tx.storageProof}
                    </p>
                  </div>
                </div>

                {/* Right: Gold/Cyan Amount + Neon Green Verification Badge */}
                <div className="flex md:flex-col items-center md:items-end justify-between gap-2 shrink-0 border-t md:border-t-0 border-slate-100 dark:border-white/10 pt-3 md:pt-0">
                  <div className="text-left md:text-right">
                    <div className="font-mono-tabular text-base sm:text-lg font-extrabold text-slate-900 dark:text-[#FFD700]">
                      {tx.signedLabel}
                    </div>
                    <div className="font-mono-tabular text-[11px] text-slate-500 dark:text-[#94A3B8]">
                      Fee: 0 ABH
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/45 px-3 py-1 rounded-full">
                    <span>{lang === 'id' ? 'Terverifikasi ✅' : 'Verified ✅'}</span>
                  </span>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};
