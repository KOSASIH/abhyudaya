import React, { useState } from 'react';
import { Globe2, Languages, RefreshCw, Send, ShieldCheck } from 'lucide-react';
import { useAbhyudaya } from '../../context/AbhyudayaContext';
import { INTELLIGENCE_LAYERS } from '../../data/initialData';

export const HomeTab: React.FC = () => {
  const {
    lang,
    prosperousHumans,
    dailyTransactionsAbh,
    earthStatus,
    aoiDailyMessageId,
    aoiDailyMessageEn,
    assistantMessages,
    sendAssistantPrompt,
    triggerAoiRebalance,
    openSuperAppTab,
  } = useAbhyudaya();

  const [promptInput, setPromptInput] = useState('');
  const [targetTranslateLang, setTargetTranslateLang] = useState('Bahasa Indonesia');
  const [activeLayerIdx, setActiveLayerIdx] = useState(7);

  const selectedLayer = INTELLIGENCE_LAYERS[activeLayerIdx];

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptInput.trim()) return;
    sendAssistantPrompt(promptInput, targetTranslateLang);
    setPromptInput('');
  };

  return (
    <div className="space-y-6">
      {/* Exact Public Home Dashboard Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">
            {lang === 'id' ? 'Total Manusia Sejahtera Hari Ini' : 'Prosperous Humans Today'}
          </p>
          <p className="font-mono-tabular text-2xl font-bold text-slate-900 mt-1.5">
            {prosperousHumans.toLocaleString('id-ID')}
          </p>
          <p className="text-xs text-sky-700 mt-1">
            {lang === 'id' ? 'Warga aktif penerima manfaat' : 'Active citizen beneficiaries'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">
            {lang === 'id' ? 'Total Transaksi Hari Ini' : 'Total Transactions Today'}
          </p>
          <p className="font-mono-tabular text-2xl font-bold text-slate-900 mt-1.5">
            {dailyTransactionsAbh.toLocaleString('id-ID')} ABH
          </p>
          <p className="text-xs text-amber-800 mt-1">
            {lang === 'id' ? '0% biaya transaksi · 0% korupsi' : '0% fee · 0% corruption'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">
            {lang === 'id' ? 'Nilai Stabil 1 ABH' : 'Stable 1 ABH Parity'}
          </p>
          <p className="font-mono-tabular text-2xl font-bold text-slate-900 mt-1.5">
            1.00 ABH
          </p>
          <p className="text-xs text-slate-700 mt-1">
            = 1 Kg {lang === 'id' ? 'Beras' : 'Rice'} + 1 L {lang === 'id' ? 'Air' : 'Water'} + 1 kWh
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">
            {lang === 'id' ? 'Status Bumi' : 'Earth Status'}
          </p>
          <div className="flex items-center gap-2 mt-1.5">
            <ShieldCheck className="w-6 h-6 text-emerald-700 shrink-0" />
            <span className="font-display text-2xl font-bold text-emerald-800">
              {earthStatus === 'healthy' ? 'SEHAT' : 'SIAGA'}
            </span>
          </div>
          <p className="text-xs text-slate-600 mt-1">
            {lang === 'id' ? '1.000.000+ Node Abadi Aktif' : '1,000,000+ Eternal Nodes Active'}
          </p>
        </div>
      </div>

      {/* Pesan AOI */}
      <div className="bg-gradient-to-r from-amber-50/80 via-white to-sky-50/80 border border-amber-300/80 rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
            <Globe2 className="w-4 h-4 text-sky-700" />
            <span>{lang === 'id' ? 'Pesan AOI Hari Ini' : 'Daily AOI Message'}</span>
          </div>
          <p className="text-base sm:text-lg font-semibold text-slate-900">
            “{lang === 'id' ? aoiDailyMessageId : aoiDailyMessageEn}”
          </p>
        </div>
        <button
          type="button"
          onClick={() => openSuperAppTab('scan')}
          className="px-4 py-2.5 text-xs sm:text-sm font-semibold text-sky-900 bg-white border border-sky-200 hover:bg-sky-50 rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
        >
          {lang === 'id' ? 'Buka ABHYUDAYA SCAN' : 'Open ABHYUDAYA SCAN'}
        </button>
      </div>

      {/* Assistant & 8-Layer Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                ABHYUDAYA ASSISTANT
              </h2>
              <p className="text-xs text-slate-500">
                {lang === 'id' ? 'Lapis 1 AI · Asisten gratis 7.000 bahasa' : 'Layer 1 AI · Free 7,000-language assistant'}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <Languages className="w-4 h-4 text-sky-700" />
              <select
                value={targetTranslateLang}
                onChange={(e) => setTargetTranslateLang(e.target.value)}
                aria-label="Target language"
                className="text-xs font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
              >
                <option value="Bahasa Indonesia">Bahasa Indonesia</option>
                <option value="English">English</option>
                <option value="Basa Jawa">Basa Jawa</option>
                <option value="Sunda">Basa Sunda</option>
                <option value="Arabic">العربية</option>
                <option value="Mandarin">中文</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              lang === 'id' ? 'Cek harga beras & nilai ABH' : 'Check rice price & ABH value',
              lang === 'id' ? 'Cara terima UBI +1 ABH harian' : 'How to claim +1 ABH daily UBI',
            ].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendAssistantPrompt(q, targetTranslateLang)}
                className="px-3 py-1.5 text-xs font-medium text-sky-900 bg-sky-50 hover:bg-sky-100 border border-sky-200/80 rounded-lg transition-colors cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
            {assistantMessages.map((msg) => (
              <div
                key={msg.id}
                className={`p-3.5 rounded-xl text-xs sm:text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-sky-700 text-white ml-8'
                    : 'bg-[#FDFCF9] border border-slate-200 text-slate-800 mr-4'
                }`}
              >
                <p>{msg.text}</p>
              </div>
            ))}
          </div>

          <form onSubmit={handleAsk} className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder={lang === 'id' ? 'Tanya asisten AI...' : 'Ask AI assistant...'}
              className="flex-1 min-w-0 px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-xl cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>{lang === 'id' ? 'Kirim' : 'Ask'}</span>
            </button>
          </form>
        </section>

        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              {lang === 'id' ? '8 Lapis Kecerdasan Aktif' : '8 Active Intelligence Layers'}
            </h2>
            <p className="text-xs text-slate-500">
              {lang === 'id' ? 'Klik lapisan untuk melihat cara kerjanya' : 'Select any layer to inspect its function'}
            </p>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {INTELLIGENCE_LAYERS.map((layer, idx) => {
              const active = idx === activeLayerIdx;
              return (
                <button
                  key={layer.level}
                  type="button"
                  onClick={() => setActiveLayerIdx(idx)}
                  className={`py-2 px-1 rounded-lg border text-center transition-colors cursor-pointer ${
                    active
                      ? 'bg-amber-50 border-amber-500 text-amber-950 font-bold'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-sky-400'
                  }`}
                >
                  <div className="font-mono-tabular text-[11px]">L{layer.level}</div>
                  <div className="text-[11px] font-semibold truncate">{layer.code.replace('Autonomous ', 'A-')}</div>
                </button>
              );
            })}
          </div>

          <div className="bg-[#FDFCF9] border border-slate-200 rounded-xl p-4 space-y-2">
            <p className="font-mono-tabular text-xs font-semibold text-amber-800">
              {lang === 'id' ? `Lapis ${selectedLayer.level}` : `Layer ${selectedLayer.level}`} ·{' '}
              {selectedLayer.code}
            </p>
            <h3 className="font-display text-base font-bold text-slate-900">
              {lang === 'id' ? selectedLayer.nameId : selectedLayer.nameEn}
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {lang === 'id' ? selectedLayer.smpLineId : selectedLayer.smpLineEn}
            </p>
          </div>

          <button
            type="button"
            onClick={() => triggerAoiRebalance(selectedLayer.level, selectedLayer.code)}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-xl transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>
              {lang === 'id'
                ? `Jalankan Siklus ${selectedLayer.code} ke SCAN`
                : `Run ${selectedLayer.code} Cycle to SCAN`}
            </span>
          </button>
        </section>
      </div>
    </div>
  );
};
