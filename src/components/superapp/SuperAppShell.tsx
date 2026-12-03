import React from 'react';
import {
  Activity,
  GraduationCap,
  HeartPulse,
  Home,
  SearchCheck,
  ShoppingBag,
  Trophy,
  UserCircle2,
  Vote,
  Wallet,
  X,
} from 'lucide-react';
import { useAbhyudaya } from '../../context/AbhyudayaContext';
import { AppTab } from '../../types/abhyudaya';
import { HomeTab } from './HomeTab';
import { WalletTab } from './WalletTab';
import { MarketTab } from './MarketTab';
import { HealthTab } from './HealthTab';
import { EduTab } from './EduTab';
import { GovernanceTab } from './GovernanceTab';
import { ScanTab } from './ScanTab';

export const SuperAppShell: React.FC = () => {
  const {
    lang,
    setLang,
    setMainView,
    activeTab,
    setActiveTab,
    digitalSoulId,
    ksatriaCode,
    isFounder,
    citizenName,
    profile,
    isLoggedIn,
    isPendingSignup,
    setShowLoginModal,
    setShowJoinModal,
    setShowCompleteProfileModal,
    balanceAbh,
    streakDays,
    lastToast,
    dismissToast,
  } = useAbhyudaya();

  const tabs: {
    id: AppTab;
    labelId: string;
    labelEn: string;
    shortId: string;
    shortEn: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'home', labelId: 'Home', labelEn: 'Home', shortId: 'Home', shortEn: 'Home', icon: Home },
    { id: 'wallet', labelId: 'Wallet', labelEn: 'Wallet', shortId: 'Wallet', shortEn: 'Wallet', icon: Wallet },
    { id: 'market', labelId: 'Market', labelEn: 'Market', shortId: 'Market', shortEn: 'Market', icon: ShoppingBag },
    { id: 'health', labelId: 'Health', labelEn: 'Health', shortId: 'Health', shortEn: 'Health', icon: HeartPulse },
    { id: 'edu', labelId: 'Edu', labelEn: 'Edu', shortId: 'Edu', shortEn: 'Edu', icon: GraduationCap },
    { id: 'governance', labelId: 'Vote', labelEn: 'Vote', shortId: 'Vote', shortEn: 'Vote', icon: Vote },
    { id: 'scan', labelId: 'Scan', labelEn: 'Scan', shortId: 'Scan', shortEn: 'Scan', icon: SearchCheck },
  ];

  return (
    <div className="min-h-screen bg-[#F7F8FA] dark:bg-transparent pb-20 lg:pb-12">
      {/* KSATRIA Era Banner Strip */}
      <div className="border-b border-amber-200/80 dark:border-[#FFD700]/25 bg-gradient-to-r from-amber-50/80 via-white to-sky-50/80 dark:from-[#070F1E]/90 dark:via-[#0A1428]/85 dark:to-[#070F1E]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-mono-tabular font-bold text-sky-900 dark:text-[#00E5FF]">
            ABHYUDAYA · THE KSATRIA ERA · Web4 Eternal System
          </span>
          <span className="text-slate-700 dark:text-slate-200 font-medium inline-flex items-center gap-1.5">
            {isFounder && (
              <span className="px-2 py-0.5 rounded-md bg-gradient-to-r from-amber-300 via-[#FFD700] to-amber-300 text-slate-950 font-extrabold text-[11px] shadow-[0_0_12px_rgba(255,215,0,0.65)]">
                👑 FOUNDER
              </span>
            )}
            <span>
              {ksatriaCode} · {citizenName} · {digitalSoulId}
            </span>
          </span>
        </div>
      </div>

      {/* Compact Workspace Strip */}
      <div className="bg-white dark:bg-[#050A12]/70 dark:backdrop-blur-xl border-b border-slate-200 dark:border-[#00E5FF]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
            <span className="font-bold text-slate-900 dark:text-slate-300">
              {lang === 'id' ? 'Saldo KSATRIA' : 'KSATRIA Balance'}:
            </span>
            <span className="font-mono-tabular font-extrabold text-amber-800 dark:text-[#FFD700] dark:drop-shadow-[0_0_8px_rgba(255,215,0,0.45)]">
              {balanceAbh} ABH
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
              ·
            </span>
            <span className="font-semibold text-amber-900 dark:text-amber-300">
              Streak: {streakDays} {lang === 'id' ? 'Hari' : 'Days'} 🔥
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!isLoggedIn && !isPendingSignup ? (
              <>
                <button
                  type="button"
                  onClick={() => setShowLoginModal(true)}
                  className="btn-cyan-holo px-3 py-1.5 text-xs rounded-lg cursor-pointer"
                >
                  {lang === 'id' ? 'Masuk / Login' : 'Sign In'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowJoinModal(true)}
                  className="btn-gold-holo px-3 py-1.5 text-xs rounded-lg cursor-pointer"
                >
                  {lang === 'id' ? 'Jadi KSATRIA - Gratis' : 'Become KSATRIA - Free'}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (!profile.isVerified) {
                    setShowCompleteProfileModal(true);
                  } else {
                    setMainView('profile');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-colors ${
                  profile.isVerified
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/40 dark:hover:bg-emerald-500/25'
                    : 'bg-[#FFD700]/40 text-amber-950 border border-amber-400 hover:bg-[#FFD700]/60 dark:bg-[#FFD700]/20 dark:text-[#FFD700] dark:border-[#FFD700]/60'
                }`}
              >
                <UserCircle2 className="w-3.5 h-3.5" />
                <span>
                  {profile.isVerified
                    ? '✅ Terverifikasi'
                    : lang === 'id'
                    ? 'Lengkapi Profil (+5 ABH)'
                    : 'Verify Profile (+5 ABH)'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setMainView('leaderboard');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-amber-950 bg-amber-100 hover:bg-amber-200 dark:bg-[#FFD700]/15 dark:text-[#FFD700] dark:border dark:border-[#FFD700]/40 dark:hover:bg-[#FFD700]/25 rounded-lg cursor-pointer transition-colors"
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>{lang === 'id' ? 'Peringkat #1' : 'Rank #1'}</span>
            </button>

            <div className="inline-flex items-center p-0.5 bg-slate-100 dark:bg-white/5 rounded-lg border border-slate-200 dark:border-white/15">
              <button
                type="button"
                onClick={() => setLang('id')}
                className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                  lang === 'id'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-[#00E5FF]/20 dark:text-[#00E5FF]'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                  lang === 'en'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-[#00E5FF]/20 dark:text-[#00E5FF]'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </div>

        {/* 7-Tab Navigation (Home, Wallet, Market, Health, Edu, Vote, Scan) */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-x-auto">
          <nav
            aria-label="ABHYUDAYA 7-Tab Super-App"
            className="flex items-center gap-1 border-t border-slate-100 dark:border-white/10 pt-1"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-bold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[48px] ${
                    isActive
                      ? 'border-sky-700 text-sky-950 bg-sky-50/60 dark:border-[#FFD700] dark:text-[#FFD700] dark:bg-[#FFD700]/10'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-[#00E5FF] hover:bg-slate-50 dark:hover:bg-white/5'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${
                      isActive
                        ? 'text-amber-700 dark:text-[#00E5FF]'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  />
                  <span>{lang === 'id' ? tab.labelId : tab.labelEn}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Live Toast */}
      {lastToast && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="flex items-center justify-between gap-3 bg-emerald-50 dark:bg-emerald-950/65 border border-emerald-300 dark:border-emerald-400/50 text-emerald-950 dark:text-emerald-200 rounded-2xl px-4 py-3 text-xs sm:text-sm backdrop-blur-md">
            <div className="flex items-center gap-2.5 min-w-0">
              <Activity className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <span className="font-semibold truncate">{lastToast.message}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {activeTab !== 'scan' && (
                <button
                  type="button"
                  onClick={() => setActiveTab('scan')}
                  className="px-3 py-1.5 text-xs font-bold text-sky-900 dark:text-[#00E5FF] bg-white dark:bg-[#050A12]/80 border border-sky-200 dark:border-[#00E5FF]/50 rounded-lg hover:bg-sky-50 dark:hover:bg-[#00E5FF]/15 cursor-pointer whitespace-nowrap"
                >
                  {lang === 'id' ? 'Lihat di SCAN' : 'View in SCAN'}
                </button>
              )}
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Dismiss"
                className="p-1 text-emerald-800 dark:text-emerald-300 hover:opacity-80 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Active Tab View */}
      <main key={activeTab} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 animate-page-enter">
        {activeTab === 'home' && <HomeTab />}
        {activeTab === 'wallet' && <WalletTab />}
        {activeTab === 'market' && <MarketTab />}
        {activeTab === 'health' && <HealthTab />}
        {activeTab === 'edu' && <EduTab />}
        {activeTab === 'governance' && <GovernanceTab />}
        {activeTab === 'scan' && <ScanTab />}
      </main>

      {/* Mobile Bottom Thumb-Zone Navigation (7 tabs) */}
      <nav
        aria-label="Mobile Quick Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#050A12]/95 backdrop-blur-xl border-t border-slate-200 dark:border-[#FFD700]/30 grid grid-cols-7 h-15"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex flex-col items-center justify-center min-h-[44px] px-0.5 cursor-pointer transition-colors ${
                isActive
                  ? 'text-sky-800 dark:text-[#FFD700] font-bold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon
                className={`w-4 h-4 ${
                  isActive ? 'text-amber-700 dark:text-[#00E5FF]' : ''
                }`}
              />
              <span className="text-[10px] leading-tight mt-0.5 truncate max-w-full">
                {lang === 'id' ? tab.shortId : tab.shortEn}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
