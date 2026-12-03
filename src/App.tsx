import React from 'react';
import { AbhyudayaProvider, useAbhyudaya } from './context/AbhyudayaContext';
import { TopBar } from './components/TopBar';
import { LandingView } from './components/LandingView';
import { WhitepaperView } from './components/WhitepaperView';
import { RoadmapView } from './components/RoadmapView';
import { GitHubPublicView } from './components/GitHubPublicView';
import { SuperAppShell } from './components/superapp/SuperAppShell';

const AbhyudayaRoot: React.FC = () => {
  const { lang, mainView, setMainView, openSuperAppTab } = useAbhyudaya();

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFCF9] text-slate-900">
      <TopBar />

      <div className="flex-1">
        {mainView === 'landing' && <LandingView />}
        {mainView === 'app' && <SuperAppShell />}
        {mainView === 'whitepaper' && <WhitepaperView />}
        {mainView === 'roadmap' && <RoadmapView />}
        {mainView === 'github' && <GitHubPublicView />}
      </div>

      {/* Quiet Editorial Public Footer */}
      {mainView !== 'app' && (
        <footer className="border-t border-slate-200 bg-white py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-600">
            <div>
              <span className="font-display font-bold text-slate-900">☀️ ABHYUDAYA</span>
              <span className="mx-2" aria-hidden="true">
                ·
              </span>
              <span>
                {lang === 'id'
                  ? 'Dibangun untuk Peradaban, Oleh Founder ABHYUDAYA, Untuk Selamanya. Copyright 2026 ABHYUDAYA.'
                  : 'Built for Civilization, By the Founder of ABHYUDAYA, Forever. Copyright 2026 ABHYUDAYA.'}
              </span>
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
                onClick={() => openSuperAppTab('governance')}
                className="font-semibold text-slate-700 hover:underline cursor-pointer"
              >
                {lang === 'id' ? 'Komunitas & Voting' : 'Community & Voting'}
              </button>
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
