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
    <div className="min-h-screen flex flex-col bg-[#FDFCF9] text-slate-900">
      <TopBar />

      {/* Global Toast Notification for Landing / Public Views (Logout, Login, Reset PIN) */}
      {lastToast && mainView !== 'app' && mainView !== 'profile' && (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4">
          <div className="flex items-center justify-between gap-3 bg-emerald-50 border border-emerald-300 text-emerald-950 rounded-xl px-4 py-3 text-xs sm:text-sm shadow-sm">
            <div className="flex items-center gap-2.5 min-w-0">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span className="font-bold">{lastToast.message}</span>
            </div>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Tutup notifikasi"
              className="p-1 text-emerald-800 hover:text-emerald-950 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <div className="flex-1">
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

      {/* Clean V2 Public Footer */}
      {mainView !== 'app' && (
        <footer className="border-t border-slate-200 bg-white py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-600">
            <div className="space-y-1">
              <div>
                <span className="font-display font-bold text-slate-900">☀️ ABHYUDAYA</span>
                <span className="mx-2" aria-hidden="true">
                  ·
                </span>
                <span className="font-semibold text-amber-800">
                  {lang === 'id'
                    ? 'Bukan Pioneer. Kami ABHYUDAYAN - Pembangun Peradaban Baru.'
                    : 'Not Pioneers. We are ABHYUDAYAN - Builders of a New Civilization.'}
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
                className="font-semibold text-sky-800 hover:underline cursor-pointer"
              >
                GitHub Public
              </button>
              <button
                type="button"
                onClick={() => {
                  setMainView('whitepaper');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="font-semibold text-slate-700 hover:underline cursor-pointer"
              >
                Whitepaper
              </button>
              <button
                type="button"
                onClick={() => {
                  setMainView('roadmap');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="font-semibold text-slate-700 hover:underline cursor-pointer"
              >
                Roadmap
              </button>
              <a
                href="https://abhyudaya-alpha.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-emerald-700 hover:underline"
              >
                Vercel Live
              </a>
            </div>
          </div>
        </footer>
      )}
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
