import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  LogIn,
  LogOut,
  Menu,
  RefreshCw,
  UserCircle2,
  Wallet,
  X,
} from 'lucide-react';
import { useAbhyudaya } from '../context/AbhyudayaContext';
import { MainView } from '../types/abhyudaya';
import { AbhyudayaLogo } from './AbhyudayaLogo';
import { KsatriaAvatar } from './KsatriaAvatar';

export const TopBar: React.FC = () => {
  const {
    lang,
    theme,
    toggleTheme,
    mainView,
    setMainView,
    openSuperAppTab,
    isLoggedIn,
    isFounder,
    ksatriaCode,
    citizenName,
    profile,
    balanceAbh,
    setShowLoginModal,
    setShowJoinModal,
    setShowLogoutModal,
  } = useAbhyudaya();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const navItems: { id: MainView; labelId: string; labelEn: string }[] = [
    { id: 'landing', labelId: 'Beranda', labelEn: 'Home' },
    { id: 'leaderboard', labelId: 'Peringkat', labelEn: 'Leaderboard' },
    { id: 'whitepaper', labelId: 'Whitepaper', labelEn: 'Whitepaper' },
    { id: 'roadmap', labelId: 'Roadmap', labelEn: 'Roadmap' },
    { id: 'github', labelId: 'GitHub', labelEn: 'GitHub' },
  ];

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleNav = (view: MainView) => {
    setMainView(view);
    setMobileMenuOpen(false);
    setDropdownOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const displayName = profile.fullName || citizenName;

  const themeToggleLabel =
    theme === 'futuristic'
      ? lang === 'id'
        ? 'Mode Terang ☀️'
        : 'Light Mode ☀️'
      : lang === 'id'
      ? 'Mode Futuristik 🌌'
      : 'Futuristic 🌌';

  return (
    <header className="sticky top-0 w-full bg-white/95 dark:bg-[#050A12]/80 backdrop-blur-xl border-b border-slate-200 dark:border-[#FFD700]/30 z-40 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-3 sm:gap-5">
        {/* Zone 1: Glowing Sun Logo + ABHYUDAYA Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('landing')}
          className="flex items-center gap-2 sm:gap-3 text-left whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF] rounded-md py-1 cursor-pointer"
        >
          <AbhyudayaLogo className="w-9 h-9 sm:w-10 sm:h-10 shrink-0" />
          <span className="font-display text-base sm:text-2xl font-black tracking-wide text-slate-900 dark:text-[#FFD700] dark:drop-shadow-[0_0_12px_rgba(255,215,0,0.45)]">
            ABHYUDAYA
          </span>
        </button>

        {/* Zone 2: Clean single-line nav links */}
        <nav className="hidden lg:flex items-center gap-5 text-sm font-semibold text-slate-600 dark:text-slate-300">
          {navItems.map((item) => {
            const active = mainView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-amber-500 text-slate-900 dark:border-[#FFD700] dark:text-[#FFD700]'
                    : 'border-transparent hover:text-slate-900 hover:border-sky-300 dark:hover:text-[#00E5FF] dark:hover:border-[#00E5FF]/60'
                }`}
              >
                {lang === 'id' ? item.labelId : item.labelEn}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme Toggle + Auth OR Logged-In Avatar Dropdown */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            title={
              theme === 'futuristic'
                ? 'Ganti ke Mode Terang'
                : 'Ganti ke Mode Futuristik Hologram'
            }
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl border border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-white/5 dark:border-[#00E5FF]/40 dark:text-[#00E5FF] dark:hover:bg-[#00E5FF]/15 transition-all whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] active:scale-[0.98]"
          >
            <span>{themeToggleLabel}</span>
          </button>

          {!isLoggedIn ? (
            <>
              <button
                type="button"
                onClick={() => setShowLoginModal(true)}
                className="btn-cyan-holo inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs sm:text-sm rounded-xl whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
              >
                <LogIn className="w-4 h-4" />
                <span>{lang === 'id' ? 'Masuk' : 'Sign In'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowJoinModal(true)}
                className="btn-gold-holo hidden sm:inline-flex items-center justify-center px-4 sm:px-5 py-2 text-xs sm:text-sm rounded-xl whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
              >
                {lang === 'id' ? 'Jadi KSATRIA - Gratis' : 'Become KSATRIA - Free'}
              </button>
            </>
          ) : (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                aria-expanded={dropdownOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-2 sm:gap-2.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-amber-300 bg-amber-50/70 hover:bg-amber-100/70 text-slate-900 dark:bg-white/5 dark:border-[#FFD700]/45 dark:hover:border-[#FFD700]/80 dark:hover:bg-white/10 dark:text-white dark:shadow-[0_0_16px_rgba(255,215,0,0.16)] transition-all cursor-pointer min-h-[44px]"
              >
                <KsatriaAvatar
                  src={profile.avatarDataUrl}
                  name={displayName}
                  sizeClass="w-8 h-8"
                  textClass="text-xs"
                  roundedClass="rounded-lg"
                  borderClass="border border-amber-500 dark:border-[#00E5FF]/70"
                />
                <span className="text-left hidden sm:block">
                  <span className="flex items-center gap-1 text-xs font-extrabold text-slate-900 dark:text-white max-w-[140px] truncate leading-tight">
                    <span className="truncate">{citizenName}</span>
                    {isFounder && <span aria-hidden="true">👑</span>}
                  </span>
                  <span className="block font-mono-tabular text-[11px] font-bold text-emerald-800 dark:text-[#FFD700] leading-tight">
                    {balanceAbh} ABH
                  </span>
                </span>
                <span className="sm:hidden font-mono-tabular text-xs font-extrabold text-amber-900 dark:text-[#FFD700]">
                  {balanceAbh} ABH
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-600 dark:text-[#00E5FF] transition-transform ${
                    dropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {dropdownOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 bg-white dark:bg-[#070E1C]/95 backdrop-blur-xl border border-slate-200 dark:border-[#FFD700]/45 rounded-2xl shadow-2xl py-2 z-50"
                >
                  <div className="px-4 py-2.5 border-b border-slate-100 dark:border-white/10 flex items-center gap-2.5">
                    <KsatriaAvatar
                      src={profile.avatarDataUrl}
                      name={displayName}
                      sizeClass="w-9 h-9"
                      textClass="text-xs"
                      roundedClass="rounded-lg"
                    />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                          {citizenName}
                        </p>
                        {isFounder && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-[#FFD700] text-slate-950 shadow-[0_0_10px_rgba(255,215,0,0.55)] shrink-0">
                            👑 FOUNDER
                          </span>
                        )}
                      </div>
                      <p className="font-mono-tabular text-[11px] font-semibold text-sky-800 dark:text-[#00E5FF]">
                        {ksatriaCode} ·{' '}
                        <span className="text-amber-800 dark:text-[#FFD700] font-bold">
                          {balanceAbh} ABH
                        </span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleNav('profile')}
                    className="w-full px-4 py-2.5 text-left text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-white/10 flex items-center gap-2.5 cursor-pointer"
                  >
                    <UserCircle2 className="w-4 h-4 text-sky-700 dark:text-[#00E5FF]" />
                    <span>{lang === 'id' ? 'Lihat Profil Saya' : 'View My Profile'}</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setDropdownOpen(false);
                      openSuperAppTab('wallet');
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-white/10 flex items-center gap-2.5 cursor-pointer"
                  >
                    <Wallet className="w-4 h-4 text-emerald-700 dark:text-[#FFD700]" />
                    <span>{lang === 'id' ? 'Wallet Saya' : 'My Wallet'}</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setDropdownOpen(false);
                      setShowLoginModal(true);
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-white/10 flex items-center gap-2.5 cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4 text-amber-700 dark:text-amber-300" />
                    <span>
                      {lang === 'id' ? 'Ganti Akun / Masuk Akun Lain' : 'Switch Account'}
                    </span>
                  </button>

                  <div className="my-1 border-t border-slate-100 dark:border-white/10" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setDropdownOpen(false);
                      setShowLogoutModal(true);
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm font-bold text-red-700 dark:text-rose-400 hover:bg-red-50 dark:hover:bg-rose-500/10 flex items-center gap-2.5 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 text-red-600 dark:text-rose-400" />
                    <span>{lang === 'id' ? 'Keluar / Logout' : 'Log Out'}</span>
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation' : 'Open navigation'}
            className="lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-700 dark:text-[#FFD700] hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-[#FFD700]/25 bg-white dark:bg-[#050A12]/95 backdrop-blur-xl px-4 py-3 space-y-1.5">
          <button
            type="button"
            onClick={toggleTheme}
            className="w-full text-left px-4 py-3 rounded-xl text-sm font-bold border border-slate-200 dark:border-[#00E5FF]/40 bg-slate-50 dark:bg-white/5 text-slate-800 dark:text-[#00E5FF] min-h-[46px] flex items-center justify-between cursor-pointer"
          >
            <span>{lang === 'id' ? 'Tampilan Web App' : 'App Theme'}</span>
            <span>{themeToggleLabel}</span>
          </button>

          {navItems.map((item) => {
            const active = mainView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-left px-4 py-3 rounded-xl text-base font-semibold transition-colors min-h-[48px] flex items-center justify-between ${
                  active
                    ? 'bg-amber-50 text-amber-950 dark:bg-[#FFD700]/15 dark:text-[#FFD700] dark:border dark:border-[#FFD700]/40'
                    : 'text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5'
                }`}
              >
                <span>{lang === 'id' ? item.labelId : item.labelEn}</span>
              </button>
            );
          })}

          {!isLoggedIn ? (
            <div className="pt-2 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowLoginModal(true);
                }}
                className="btn-cyan-holo w-full text-center px-4 py-3 rounded-xl text-base min-h-[48px]"
              >
                {lang === 'id' ? 'Masuk / Login' : 'Sign In'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowJoinModal(true);
                }}
                className="btn-gold-holo w-full text-center px-4 py-3.5 rounded-xl text-base min-h-[48px]"
              >
                {lang === 'id' ? 'Jadi KSATRIA - Gratis' : 'Become KSATRIA - Free'}
              </button>
            </div>
          ) : (
            <div className="pt-2 space-y-1.5 border-t border-slate-100 dark:border-white/10">
              <button
                type="button"
                onClick={() => handleNav('profile')}
                className="w-full text-left px-4 py-3 rounded-xl text-base font-semibold text-slate-800 dark:text-white hover:bg-slate-50 dark:hover:bg-white/5 min-h-[48px] flex items-center justify-between"
              >
                <span>{lang === 'id' ? 'Lihat Profil Saya' : 'View My Profile'}</span>
                <span className="font-mono-tabular text-xs font-bold text-amber-800 dark:text-[#FFD700]">
                  {balanceAbh} ABH
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openSuperAppTab('wallet');
                }}
                className="w-full text-left px-4 py-3 rounded-xl text-base font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 min-h-[48px]"
              >
                {lang === 'id' ? 'Wallet Saya' : 'My Wallet'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowLoginModal(true);
                }}
                className="w-full text-left px-4 py-3 rounded-xl text-base font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 min-h-[48px]"
              >
                {lang === 'id' ? 'Ganti Akun / Masuk Akun Lain' : 'Switch Account'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowLogoutModal(true);
                }}
                className="w-full text-left px-4 py-3 rounded-xl text-base font-bold text-red-700 dark:text-rose-400 hover:bg-red-50 dark:hover:bg-rose-500/10 min-h-[48px]"
              >
                {lang === 'id' ? 'Keluar / Logout' : 'Log Out'}
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
