import React, { useState } from 'react';
import { CheckCircle2, Menu, UserCircle2, X } from 'lucide-react';
import { useAbhyudaya } from '../context/AbhyudayaContext';
import { MainView } from '../types/abhyudaya';
import { AbhyudayaLogo } from './AbhyudayaLogo';

export const TopBar: React.FC = () => {
  const { lang, mainView, setMainView, openSuperAppTab, profile, citizenName } = useAbhyudaya();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: MainView; labelId: string; labelEn: string }[] = [
    { id: 'landing', labelId: 'Beranda', labelEn: 'Home' },
    { id: 'leaderboard', labelId: 'Peringkat', labelEn: 'Leaderboard' },
    { id: 'whitepaper', labelId: 'Whitepaper', labelEn: 'Whitepaper' },
    { id: 'roadmap', labelId: 'Roadmap', labelEn: 'Roadmap' },
    { id: 'github', labelId: 'GitHub', labelEn: 'GitHub' },
  ];

  const handleNav = (view: MainView) => {
    setMainView(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="w-full bg-white border-b border-slate-200 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
        {/* Zone 1: Big Rising Sun Logo + ABHYUDAYA Wordmark (never clipped) */}
        <button
          type="button"
          onClick={() => handleNav('landing')}
          className="flex items-center gap-2.5 sm:gap-3 text-left whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded-md py-1 cursor-pointer"
        >
          <AbhyudayaLogo className="w-9 h-9 sm:w-10 sm:h-10 shrink-0" />
          <span className="font-display text-lg sm:text-2xl font-extrabold tracking-tight text-slate-900">
            ABHYUDAYA
          </span>
        </button>

        {/* Zone 2: Clean single-line nav links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-600">
          {navItems.map((item) => {
            const active = mainView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-amber-500 text-slate-900'
                    : 'border-transparent hover:text-slate-900 hover:border-sky-300'
                }`}
              >
                {lang === 'id' ? item.labelId : item.labelEn}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Profile Icon + Primary Super-App Action */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('profile')}
            aria-label={lang === 'id' ? 'Buka Profil ABHYUDAYAN' : 'Open ABHYUDAYAN Profile'}
            className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs sm:text-sm font-bold transition-colors cursor-pointer min-h-[42px] ${
              mainView === 'profile'
                ? 'bg-amber-50 border-amber-400 text-amber-950'
                : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800'
            }`}
          >
            <UserCircle2 className="w-5 h-5 text-sky-700 shrink-0" />
            <span className="hidden md:inline max-w-[130px] truncate">{citizenName}</span>
            {profile.isVerified ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <span className="text-[11px] font-extrabold text-amber-800">+5 ABH</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              if (mainView === 'app') {
                handleNav('landing');
              } else {
                openSuperAppTab('home');
              }
            }}
            className="hidden sm:inline-flex items-center justify-center px-4 sm:px-5 py-2.5 text-sm font-bold text-white bg-sky-700 hover:bg-sky-800 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[42px]"
          >
            {mainView === 'app'
              ? lang === 'id'
                ? 'Beranda'
                : 'Overview'
              : lang === 'id'
              ? 'Buka Super-App'
              : 'Open Super-App'}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation' : 'Open navigation'}
            className="lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1.5">
          {navItems.map((item) => {
            const active = mainView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-left px-4 py-3 rounded-xl text-base font-semibold transition-colors min-h-[48px] flex items-center justify-between ${
                  active ? 'bg-amber-50 text-amber-950' : 'text-slate-800 hover:bg-slate-50'
                }`}
              >
                <span>{lang === 'id' ? item.labelId : item.labelEn}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleNav('profile')}
            className={`w-full text-left px-4 py-3 rounded-xl text-base font-semibold transition-colors min-h-[48px] flex items-center justify-between ${
              mainView === 'profile' ? 'bg-amber-50 text-amber-950' : 'text-slate-800 hover:bg-slate-50'
            }`}
          >
            <span>{lang === 'id' ? 'Profil ABHYUDAYAN' : 'ABHYUDAYAN Profile'}</span>
            <span className="text-xs font-extrabold text-amber-800">
              {profile.isVerified ? '✅ Terverifikasi' : '⚠️ +5 ABH'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              openSuperAppTab('home');
            }}
            className="w-full text-center px-4 py-3.5 rounded-xl text-base font-bold bg-sky-700 text-white min-h-[48px]"
          >
            {lang === 'id' ? 'Buka Super-App (7 Tab)' : 'Open Super-App (7 Tabs)'}
          </button>
        </div>
      )}
    </header>
  );
};
