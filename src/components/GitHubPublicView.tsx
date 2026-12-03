import React, { useState } from 'react';
import { Check, Copy, GitFork, ShieldCheck, Terminal } from 'lucide-react';
import { useAbhyudaya } from '../context/AbhyudayaContext';
import { AbhyudayaLogo } from './AbhyudayaLogo';

const README_SNIPPET = `# ☀️ ABHYUDAYA — ABHYUDAYA SABHYATA

> "Peradaban Yang Makmur, Sejahtera, Damai dan Sentosa - Untuk Semua Makhluk, Untuk Selamanya."

Badges: Web4 | Omni Intelligence | Eternal System | Public | v4.0 The KSATRIA Era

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
    <div className="py-10 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Repo Header */}
        <div className="holo-card p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-[#94A3B8]">
              <span className="font-mono-tabular font-semibold text-sky-800 dark:text-[#00E5FF]">
                github.com/abhyudaya-sabhyata/abhyudaya
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                PUBLIC REPOSITORY
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-amber-700 dark:text-[#FFD700]">v4.0 The KSATRIA Era</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {lang === 'id'
                ? 'Repositori Publik GitHub ABHYUDAYA'
                : 'ABHYUDAYA Public GitHub Repository'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-[#94A3B8] max-w-2xl">
              {lang === 'id'
                ? 'Versi publik resmi yang transparan untuk dunia. Tidak memuat kunci pribadi, kredensial, atau data rahasia Founder.'
                : 'Official public edition transparent to the world. Contains zero private keys, credentials, or Founder secrets.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleCopy(README_SNIPPET, setCopiedReadme)}
              className="btn-cyan-holo inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm rounded-xl cursor-pointer"
            >
              {copiedReadme ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              <span>{copiedReadme ? 'README Disalin' : 'Salin README.md'}</span>
            </button>
            <button
              type="button"
              onClick={() => openSuperAppTab('home')}
              className="btn-gold-holo inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm rounded-xl cursor-pointer"
            >
              <span>{lang === 'id' ? 'Uji Demo Super-App' : 'Try Super-App Demo'}</span>
            </button>
          </div>
        </div>

        {/* Public Badges & Security Guarantee */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 holo-card-cyan p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <GitFork className="w-5 h-5 text-sky-700 dark:text-[#00E5FF]" />
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  README.md (Public)
                </h2>
              </div>
              <span className="text-xs font-mono-tabular text-slate-500 dark:text-[#94A3B8]">
                Web4 · Omni Intelligence · Eternal System
              </span>
            </div>

            <div className="space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              <p className="font-medium text-slate-900 dark:text-[#FFF3B0]">
                “ABHYUDAYA bukan sekedar aplikasi — ini adalah cetak biru peradaban digital yang hidup untuk memastikan setiap manusia memperoleh hak hidup bermartabat sejak hari pertama.”
              </p>

              <div className="bg-slate-900 dark:bg-[#050A12] border border-slate-700 dark:border-[#00E5FF]/35 text-slate-100 rounded-xl p-4 font-mono-tabular text-xs space-y-1.5 overflow-x-auto">
                <div className="flex items-center gap-2 text-amber-300 dark:text-[#FFD700] pb-1">
                  <Terminal className="w-3.5 h-3.5" />
                  <span>{lang === 'id' ? 'Cara Install & Jalankan' : 'Install & Run Locally'}</span>
                </div>
                <div>git clone https://github.com/abhyudaya-sabhyata/abhyudaya.git</div>
                <div>cd abhyudaya</div>
                <div>npm install</div>
                <div>npm run dev</div>
                <div className="text-sky-300 dark:text-[#00E5FF]"># Buka http://localhost:3000</div>
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {lang === 'id' ? 'Cara Kontribusi & Code of Conduct Damai' : 'How to Contribute & Peaceful Code of Conduct'}
                </h3>
                <ol className="list-decimal pl-5 space-y-1 text-xs sm:text-sm text-slate-600 dark:text-[#94A3B8]">
                  <li>
                    Fork repositori{' '}
                    <code className="font-mono-tabular text-slate-800 dark:text-[#00E5FF]">abhyudaya</code> dan buat branch fitur baru.
                  </li>
                  <li>Pastikan kontribusi bersih tanpa kredensial atau kunci rahasia apa pun.</li>
                  <li>Ajukan Pull Request dengan penjelasan manfaatnya bagi warga dan bumi.</li>
                  <li>Junjung tinggi etika damai, anti-kekerasan, dan saling menghormati antar makhluk.</li>
                </ol>
              </div>

              <div className="bg-amber-50/70 dark:bg-[#FFD700]/10 border border-amber-200 dark:border-[#FFD700]/35 rounded-xl p-4 text-xs text-amber-950 dark:text-[#FFF3B0]">
                <strong>Disclaimer:</strong> Ini adalah versi{' '}
                <strong>v4.0 The KSATRIA Era (Public Demo)</strong>. Sistem inti AOI dan jaringan node abadi masih dalam pengembangan bertahap sesuai Roadmap Miliaran Tahun.
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 holo-card p-6 space-y-5">
            <div className="border-b border-slate-100 dark:border-white/10 pb-4">
              <p className="text-xs font-bold text-amber-800 dark:text-[#FFD700]">OUTPUT 5 · IDENTITAS VISUAL</p>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                {lang === 'id' ? 'Logo & Panduan Merek ABHYUDAYA' : 'ABHYUDAYA Logo & Visual Identity'}
              </h2>
            </div>

            <div className="flex items-center gap-5 p-5 rounded-2xl border border-amber-200 dark:border-[#FFD700]/35 bg-gradient-to-br from-amber-50/60 via-white to-sky-50/60 dark:from-[#0A1428] dark:via-[#050A12] dark:to-[#0D1B2A]">
              <AbhyudayaLogo className="w-20 h-20 shrink-0" />
              <div className="space-y-1">
                <p className="font-display text-xl font-bold text-gold-gradient">☀️ ABHYUDAYA</p>
                <p className="text-xs text-slate-600 dark:text-[#94A3B8] leading-relaxed">
                  {lang === 'id'
                    ? 'Matahari terbit emas di atas lingkaran dunia cyan dengan 8 sinar yang melambangkan 8 lapis kecerdasan.'
                    : 'Golden rising sun above a cyan world circle with 8 rays symbolizing the 8 intelligence layers.'}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-700 dark:text-[#FFF3B0]">
                {lang === 'id' ? 'Palet Warna Resmi' : 'Official Color Palette'}
              </p>
              <div className="grid grid-cols-3 gap-2.5 text-xs">
                <div className="p-3 rounded-xl border border-slate-200 dark:border-[#FFD700]/35 bg-white dark:bg-white/[0.04]">
                  <div className="h-7 rounded-md mb-2" style={{ backgroundColor: '#FFD700' }} />
                  <p className="font-semibold text-slate-900 dark:text-white">Emas</p>
                  <p className="font-mono-tabular text-slate-500 dark:text-[#FFD700]">#FFD700</p>
                </div>
                <div className="p-3 rounded-xl border border-slate-200 dark:border-white/20 bg-white dark:bg-white/[0.04]">
                  <div className="h-7 rounded-md border border-slate-200 mb-2" style={{ backgroundColor: '#050A12' }} />
                  <p className="font-semibold text-slate-900 dark:text-white">Obsidian</p>
                  <p className="font-mono-tabular text-slate-500 dark:text-[#94A3B8]">#050A12</p>
                </div>
                <div className="p-3 rounded-xl border border-slate-200 dark:border-[#00E5FF]/35 bg-white dark:bg-white/[0.04]">
                  <div className="h-7 rounded-md mb-2" style={{ backgroundColor: '#00E5FF' }} />
                  <p className="font-semibold text-slate-900 dark:text-white">Cyan Neon</p>
                  <p className="font-mono-tabular text-slate-500 dark:text-[#00E5FF]">#00E5FF</p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-700 dark:text-[#FFF3B0]">
                  {lang === 'id' ? 'Versi Teks Logo HTML' : 'HTML Text Logo Snippet'}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy('<span class="abhyudaya-logo">☀️ ABHYUDAYA</span>', setCopiedHtmlLogo)
                  }
                  className="text-xs font-semibold text-sky-800 dark:text-[#00E5FF] hover:underline cursor-pointer"
                >
                  {copiedHtmlLogo ? 'Tersalin' : 'Salin HTML'}
                </button>
              </div>
              <pre className="bg-slate-50 dark:bg-[#050A12] border border-slate-200 dark:border-[#00E5FF]/30 rounded-xl p-3 text-xs font-mono-tabular text-slate-800 dark:text-[#00E5FF] overflow-x-auto">
                {'<span class="abhyudaya-logo">☀️ ABHYUDAYA</span>'}
              </pre>
            </div>

            <div className="flex items-start gap-2.5 text-xs text-emerald-900 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/40 rounded-xl p-3.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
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
              className="btn-gold-holo w-full py-2.5 px-4 text-xs sm:text-sm rounded-xl cursor-pointer"
            >
              {lang === 'id' ? 'Baca Whitepaper 10 Bab Lengkap' : 'Read Full 10-Chapter Whitepaper'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
