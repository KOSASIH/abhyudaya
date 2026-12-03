import React, { useState } from 'react';
import { Check, Copy, GitFork, ShieldCheck, Terminal } from 'lucide-react';
import { useAbhyudaya } from '../context/AbhyudayaContext';
import { AbhyudayaLogo } from './AbhyudayaLogo';

const README_SNIPPET = `# ☀️ ABHYUDAYA — ABHYUDAYA SABHYATA

> "Peradaban Yang Makmur, Sejahtera, Damai dan Sentosa - Untuk Semua Makhluk, Untuk Selamanya."

Badges: Web4 | Omni Intelligence | Eternal System | Public | v2.0 The ABHYUDAYAN Era

ABHYUDAYA bukan sekedar aplikasi — ini adalah cetak biru peradaban digital yang hidup untuk menghapus kemiskinan, kelaparan, dan korupsi melalui 8 Lapis Kecerdasan, mata uang ABH berjaminan aset nyata (1 ABH = 1 Kg Beras + 1 L Air Bersih + 1 kWh Listrik), serta ketahanan operasional miliaran tahun.

Live Website: https://abhyudaya-alpha.vercel.app

## Cara Install & Jalankan
git clone https://github.com/abhyudaya-sabhyata/abhyudaya.git
cd abhyudaya
npm install
npm run dev
# Buka http://localhost:3000`;

export const GitHubPublicView: React.FC = () => {
  const { lang, setMainView, openSuperAppTab } = useAbhyudaya();
  const [copiedReadme, setCopiedReadme] = useState(false);
  const [copiedHtmlLogo, setCopiedHtmlLogo] = useState(false);

  const handleCopy = (text: string, setter: (v: boolean) => void) => {
    try {
      navigator.clipboard.writeText(text);
      setter(true);
      window.setTimeout(() => setter(false), 2200);
    } catch {
      // ignore clipboard errors in restricted frames
    }
  };

  return (
    <div className="bg-[#FDFCF9] py-10 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Repo Header */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span className="font-mono-tabular font-semibold text-sky-800">
                github.com/abhyudaya-sabhyata/abhyudaya
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-emerald-700">PUBLIC REPOSITORY</span>
              <span aria-hidden="true">·</span>
              <span>v2.0 The ABHYUDAYAN Era</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              {lang === 'id'
                ? 'Repositori Publik GitHub ABHYUDAYA'
                : 'ABHYUDAYA Public GitHub Repository'}
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl">
              {lang === 'id'
                ? 'Versi publik resmi yang transparan untuk dunia. Tidak memuat kunci pribadi, kredensial, atau data rahasia Founder.'
                : 'Official public edition transparent to the world. Contains zero private keys, credentials, or Founder secrets.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleCopy(README_SNIPPET, setCopiedReadme)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl cursor-pointer"
            >
              {copiedReadme ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
              <span>{copiedReadme ? 'README Disalin' : 'Salin README.md'}</span>
            </button>
            <button
              type="button"
              onClick={() => openSuperAppTab('home')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-xl cursor-pointer"
            >
              <span>{lang === 'id' ? 'Uji Demo Super-App' : 'Try Super-App Demo'}</span>
            </button>
          </div>
        </div>

        {/* Public Badges & Security Guarantee */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* README & Setup Guide */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <GitFork className="w-5 h-5 text-sky-700" />
                <h2 className="font-display text-lg font-bold text-slate-900">README.md (Public)</h2>
              </div>
              <span className="text-xs font-mono-tabular text-slate-500">
                Web4 · Omni Intelligence · Eternal System
              </span>
            </div>

            <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
              <p className="font-medium text-slate-900">
                “ABHYUDAYA bukan sekedar aplikasi — ini adalah cetak biru peradaban digital yang hidup untuk memastikan setiap manusia memperoleh hak hidup bermartabat sejak hari pertama.”
              </p>

              <div className="bg-slate-900 text-slate-100 rounded-xl p-4 font-mono-tabular text-xs space-y-1.5 overflow-x-auto">
                <div className="flex items-center gap-2 text-amber-300 pb-1">
                  <Terminal className="w-3.5 h-3.5" />
                  <span>{lang === 'id' ? 'Cara Install & Jalankan' : 'Install & Run Locally'}</span>
                </div>
                <div>git clone https://github.com/abhyudaya-sabhyata/abhyudaya.git</div>
                <div>cd abhyudaya</div>
                <div>npm install</div>
                <div>npm run dev</div>
                <div className="text-sky-300"># Buka http://localhost:3000</div>
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-base font-bold text-slate-900">
                  {lang === 'id' ? 'Cara Kontribusi & Code of Conduct Damai' : 'How to Contribute & Peaceful Code of Conduct'}
                </h3>
                <ol className="list-decimal pl-5 space-y-1 text-xs sm:text-sm text-slate-600">
                  <li>Fork repositori <code className="font-mono-tabular text-slate-800">abhyudaya</code> dan buat branch fitur baru.</li>
                  <li>Pastikan kontribusi bersih tanpa kredensial atau kunci rahasia apa pun.</li>
                  <li>Ajukan Pull Request dengan penjelasan manfaatnya bagi warga dan bumi.</li>
                  <li>Junjung tinggi etika damai, anti-kekerasan, dan saling menghormati antar makhluk.</li>
                </ol>
              </div>

              <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 text-xs text-amber-950">
                <strong>Disclaimer:</strong> Ini adalah versi <strong>v2.0 The ABHYUDAYAN Era (Public Demo)</strong>. Sistem inti AOI dan jaringan node abadi masih dalam pengembangan bertahap sesuai Roadmap Miliaran Tahun.
              </div>
            </div>
          </div>

          {/* OUTPUT 5: LOGO & IDENTITAS VISUAL */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="border-b border-slate-100 pb-4">
              <p className="text-xs font-semibold text-amber-800">OUTPUT 5 · IDENTITAS VISUAL</p>
              <h2 className="font-display text-lg font-bold text-slate-900 mt-0.5">
                {lang === 'id' ? 'Logo & Panduan Merek ABHYUDAYA' : 'ABHYUDAYA Logo & Visual Identity'}
              </h2>
            </div>

            <div className="flex items-center gap-5 p-5 rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50/60 via-white to-sky-50/60">
              <AbhyudayaLogo className="w-20 h-20 shrink-0" />
              <div className="space-y-1">
                <p className="font-display text-xl font-bold text-slate-900">☀️ ABHYUDAYA</p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {lang === 'id'
                    ? 'Matahari terbit emas di atas lingkaran dunia biru dengan 8 sinar yang melambangkan 8 lapis kecerdasan.'
                    : 'Golden rising sun above a blue world circle with 8 rays symbolizing the 8 intelligence layers.'}
                </p>
              </div>
            </div>

            {/* Official Color Palette */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-700">
                {lang === 'id' ? 'Palet Warna Resmi' : 'Official Color Palette'}
              </p>
              <div className="grid grid-cols-3 gap-2.5 text-xs">
                <div className="p-3 rounded-xl border border-slate-200">
                  <div className="h-7 rounded-md mb-2" style={{ backgroundColor: '#FFD700' }} />
                  <p className="font-semibold text-slate-900">Emas</p>
                  <p className="font-mono-tabular text-slate-500">#FFD700</p>
                </div>
                <div className="p-3 rounded-xl border border-slate-200">
                  <div className="h-7 rounded-md border border-slate-200 mb-2" style={{ backgroundColor: '#FFFFFF' }} />
                  <p className="font-semibold text-slate-900">Putih</p>
                  <p className="font-mono-tabular text-slate-500">#FFFFFF</p>
                </div>
                <div className="p-3 rounded-xl border border-slate-200">
                  <div className="h-7 rounded-md mb-2" style={{ backgroundColor: '#00A8FF' }} />
                  <p className="font-semibold text-slate-900">Biru Langit</p>
                  <p className="font-mono-tabular text-slate-500">#00A8FF</p>
                </div>
              </div>
            </div>

            {/* Copyable HTML Text Logo */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-700">
                  {lang === 'id' ? 'Versi Teks Logo HTML' : 'HTML Text Logo Snippet'}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy('<span class="abhyudaya-logo">☀️ ABHYUDAYA</span>', setCopiedHtmlLogo)
                  }
                  className="text-xs font-semibold text-sky-800 hover:underline cursor-pointer"
                >
                  {copiedHtmlLogo ? 'Tersalin' : 'Salin HTML'}
                </button>
              </div>
              <pre className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-mono-tabular text-slate-800 overflow-x-auto">
                {'<span class="abhyudaya-logo">☀️ ABHYUDAYA</span>'}
              </pre>
            </div>

            <div className="flex items-start gap-2.5 text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl p-3.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                {lang === 'id'
                  ? 'Keamanan Publik Terverifikasi: Tidak ada kunci pribadi, kata sandi, atau kode rahasia Founder yang dipublikasikan.'
                  : 'Public Security Verified: Zero private keys, passwords, or Founder secrets are exposed.'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setMainView('whitepaper');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full py-2.5 px-4 text-xs sm:text-sm font-semibold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded-xl transition-colors cursor-pointer"
            >
              {lang === 'id' ? 'Baca Whitepaper 10 Bab Lengkap' : 'Read Full 10-Chapter Whitepaper'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
