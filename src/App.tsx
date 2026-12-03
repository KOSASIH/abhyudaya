import React from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { AbhyudayaProvider, useAbhyudaya } from './context/AbhyudayaContext';
import { TopBar } from './components/TopBar';
import { LandingView } from './components/LandingView';
import { LeaderboardView } from './components/LeaderboardView';
import { ProfileView } from './components/ProfileView';
import { CompleteProfileModal } from './components/CompleteProfileModal';
import { QuickJoinModal } from './components/QuickJoinModal';
import { LoginModal } from './components/LoginModal';
import { LogoutConfirmModal } from './components/LogoutConfirmModal';
import { WhitepaperView } from './components/WhitepaperView';
import { RoadmapView } from './components/RoadmapView';
import { GitHubPublicView } from './components/GitHubPublicView';
import { SuperAppShell } from './components/superapp/SuperAppShell';

const AbhyudayaRoot: React.FC = () => {
  const { lang, mainView, setMainView, lastToast, dismissToast } = useAbhyudaya();

  return (
    <div className="relative min-h-screen flex flex-col bg-[#FDFCF9] dark:bg-[#050A12] text-slate-900 dark:text-white transition-colors duration-200 overflow-x-hidden">
      {/* Global Futuristic Hologram Canvas Backdrop (Visible in Dark Futuristic Mode) */}
      <div
        aria-hidden="true"
        className="hidden dark:block fixed inset-0 pointer-events-none z-0 overflow-hidden"
        style={{
          background: 'linear-gradient(155deg, #050A12 0%, #0A1428 52%, #0D1B2A 100%)',
        }}
      >
        {/* Top-Right Gold Glow Blur */}
        <div
          className="absolute -top-36 -right-36 w-[540px] h-[540px] rounded-full blur-[130px]"
          style={{ background: 'radial-gradient(circle, rgba(255,215,0,0.16) 0%, transparent 70%)' }}
        />
        {/* Bottom-Left Cyan Glow Blur */}
        <div
          className="absolute -bottom-36 -left-36 w-[560px] h-[560px] rounded-full blur-[140px]"
          style={{ background: 'radial-gradient(circle, rgba(0,229,255,0.15) 0%, transparent 70%)' }}
        />
        {/* Thin Gold + Cyan Motherboard Circuit Traces (8% opacity) */}
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full opacity-[0.08]"
        >
          <path
            d="M40 120 H340 L390 170 H780 M1400 220 H1080 L1020 280 H640 M60 720 H420 L480 660 H920 M1380 760 H1020 L960 700 H580"
            fill="none"
            stroke="#FFD700"
            strokeWidth="1.5"
          />
          <circle cx="340" cy="120" r="4" fill="#FFD700" />
          <circle cx="780" cy="170" r="4" fill="#FFD700" />
          <circle cx="420" cy="720" r="4" fill="#FFD700" />
          <circle cx="1020" cy="760" r="4" fill="#FFD700" />
          <path
            d="M120 340 H460 L510 390 H890 M1320 460 H980 L920 520 H520 M180 560 H540 L600 620 H1120"
            fill="none"
            stroke="#00E5FF"
            strokeWidth="1.5"
          />
          <circle cx="460" cy="340" r="4" fill="#00E5FF" />
          <circle cx="890" cy="390" r="4" fill="#00E5FF" />
          <circle cx="520" cy="520" r="4" fill="#00E5FF" />
          <circle cx="1120" cy="620" r="4" fill="#00E5FF" />
        </svg>
      </div>

      <div className="relative z-10 min-h-screen flex flex-col">
        <TopBar />

        {/* Global Toast Notification for Landing / Public Views (Logout, Login, Reset PIN) */}
        {lastToast && mainView !== 'app' && mainView !== 'profile' && (
          <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4">
            <div className="flex items-center justify-between gap-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-400/50 text-emerald-950 dark:text-emerald-200 rounded-2xl px-4 py-3 text-xs sm:text-sm shadow-sm backdrop-blur-md">
              <div className="flex items-center gap-2.5 min-w-0">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span className="font-bold">{lastToast.message}</span>
              </div>
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Tutup notifikasi"
                className="p-1 text-emerald-800 dark:text-emerald-300 hover:opacity-80 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        <div key={mainView} className="flex-1 animate-page-enter">
          {mainView === 'landing' && <LandingView />}
          {mainView === 'app' && <SuperAppShell />}
          {mainView === 'leaderboard' && <LeaderboardView />}
          {mainView === 'profile' && <ProfileView />}
          {mainView === 'whitepaper' && <WhitepaperView />}
          {mainView === 'roadmap' && <RoadmapView />}
          {mainView === 'github' && <GitHubPublicView />}
        </div>

        <QuickJoinModal />
        <LoginModal />
        <LogoutConfirmModal />
        <CompleteProfileModal />

        {/* Clean V4 Public Footer */}
        {mainView !== 'app' && (
          <footer className="border-t border-slate-200 dark:border-[#FFD700]/25 bg-white dark:bg-[#050A12]/85 backdrop-blur-md py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-600 dark:text-slate-400">
              <div className="space-y-1">
                <div>
                  <span className="font-display font-bold text-slate-900 dark:text-[#FFD700]">
                    ☀️ ABHYUDAYA
                  </span>
                  <span className="mx-2" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-semibold text-amber-800 dark:text-[#00E5FF]">
                    {lang === 'id'
                      ? 'Bukan Pioneer. Kami KSATRIA - Pembangun Peradaban Baru.'
                      : 'Not Pioneers. We are KSATRIA - Builders of a New Civilization.'}
                  </span>
                </div>
                <p>
                  {lang === 'id'
                    ? 'Dibangun untuk Peradaban, Oleh Founder ABHYUDAYA, Untuk Selamanya. Copyright 2026 ABHYUDAYA.'
                    : 'Built for Civilization, By the Founder of ABHYUDAYA, Forever. Copyright 2026 ABHYUDAYA.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => {
                    setMainView('github');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="font-semibold text-sky-800 dark:text-[#00E5FF] hover:underline cursor-pointer"
                >
                  GitHub Public
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMainView('whitepaper');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="font-semibold text-slate-700 dark:text-slate-300 hover:underline cursor-pointer"
                >
                  Whitepaper
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMainView('roadmap');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="font-semibold text-slate-700 dark:text-slate-300 hover:underline cursor-pointer"
                >
                  Roadmap
                </button>
                <a
                  href="https://abhyudaya-alpha.vercel.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                >
                  Vercel Live
                </a>
              </div>
            </div>
          </footer>
        )}
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AbhyudayaProvider>
      <AbhyudayaRoot />
    </AbhyudayaProvider>
  );
}
