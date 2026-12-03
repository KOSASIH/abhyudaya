import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useAbhyudaya } from '../context/AbhyudayaContext';
import { MainView } from '../types/abhyudaya';
import { AbhyudayaLogo } from './AbhyudayaLogo';

export const TopBar: React.FC = () => {
  const { lang, mainView, setMainView, openSuperAppTab } = useAbhyudaya();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: MainView; labelId: string; labelEn: string }[] = [
    { id: 'landing', labelId: 'Beranda', labelEn: 'Overview' },
    { id: 'whitepaper', labelId: 'Whitepaper', labelEn: 'Whitepaper' },
    { id: 'roadmap', labelId: 'Roadmap', labelEn: 'Roadmap' },
    { id: 'github', labelId: 'GitHub Public', labelEn: 'GitHub Public' },
  ];

  const handleNav = (view: MainView) => {
    setMainView(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('landing')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded-md py-1 cursor-pointer"
        >
          <AbhyudayaLogo className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
          <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900">
            ABHYUDAYA
          </span>
        </button>

        {/* Zone 2: Clean single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          {navItems.map((item) => {
            const active = mainView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-amber-500 text-slate-900 font-semibold'
                    : 'border-transparent hover:text-slate-900 hover:border-sky-300'
                }`}
              >
                {lang === 'id' ? item.labelId : item.labelEn}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (mainView === 'app') {
                handleNav('landing');
              } else {
                openSuperAppTab('home');
              }
            }}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
          >
            {mainView === 'app'
              ? lang === 'id'
                ? 'Beranda Utama'
                : 'Main Overview'
              : lang === 'id'
              ? 'Demo Super-App'
              : 'Super-App Demo'}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation' : 'Open navigation'}
            className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          {navItems.map((item) => {
            const active = mainView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-left px-3 py-3 rounded-lg text-sm font-medium transition-colors min-h-[44px] flex items-center justify-between ${
                  active ? 'bg-amber-50 text-amber-900 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span>{lang === 'id' ? item.labelId : item.labelEn}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              openSuperAppTab('home');
            }}
            className="w-full text-left px-3 py-3 rounded-lg text-sm font-semibold bg-sky-600 text-white min-h-[44px]"
          >
            {lang === 'id' ? 'Buka Demo Super-App (7 Tab)' : 'Open Super-App Demo (7 Tabs)'}
          </button>
        </div>
      )}
    </header>
  );
};
