import React from 'react';
import {
  Activity,
  GraduationCap,
  HeartPulse,
  Home,
  SearchCheck,
  ShoppingBag,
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
    activeTab,
    setActiveTab,
    digitalSoulId,
    citizenName,
    balanceAbh,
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
    { id: 'home', labelId: 'HOME', labelEn: 'HOME', shortId: 'Home', shortEn: 'Home', icon: Home },
    { id: 'wallet', labelId: 'WALLET', labelEn: 'WALLET', shortId: 'Wallet', shortEn: 'Wallet', icon: Wallet },
    { id: 'market', labelId: 'MARKET', labelEn: 'MARKET', shortId: 'Market', shortEn: 'Market', icon: ShoppingBag },
    { id: 'health', labelId: 'HEALTH', labelEn: 'HEALTH', shortId: 'Health', shortEn: 'Health', icon: HeartPulse },
    { id: 'edu', labelId: 'EDU', labelEn: 'EDU', shortId: 'Edu', shortEn: 'Edu', icon: GraduationCap },
    { id: 'governance', labelId: 'GOVERNANCE', labelEn: 'GOVERNANCE', shortId: 'Vote', shortEn: 'Vote', icon: Vote },
    { id: 'scan', labelId: 'SCAN', labelEn: 'SCAN', shortId: 'Scan', shortEn: 'Scan', icon: SearchCheck },
  ];

  return (
    <div className="min-h-screen bg-[#F7F8FA] pb-20 lg:pb-12">
      {/* Public Release Version Strip */}
      <div className="border-b border-amber-200/80 bg-gradient-to-r from-amber-50/70 via-white to-sky-50/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-mono-tabular font-semibold text-sky-900">
            ABHYUDAYA - v1.0 Genesis - PUBLIC - Web4 Eternal System
          </span>
          <span className="text-slate-600">
            {citizenName} · {digitalSoulId}
          </span>
        </div>
      </div>

      {/* Compact Workspace Bar */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
            <span className="font-semibold text-slate-900">
              {lang === 'id' ? 'Saldo Pioneer' : 'Pioneer Balance'}
            </span>
            <span className="font-mono-tabular font-bold text-amber-800">
              {balanceAbh} ABH
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="text-xs text-slate-500">
              {lang === 'id' ? 'Versi Public Aman (Tanpa Kunci Pribadi)' : 'Safe Public Demo (No Private Keys)'}
            </span>
          </div>

          <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => setLang('id')}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                lang === 'id' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                lang === 'en' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              EN
            </button>
          </div>
        </div>

        {/* 7-Tab Single-Navigation Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-x-auto">
          <nav aria-label="ABHYUDAYA Super-App Demo Tabs" className="flex items-center gap-1 border-t border-slate-100 pt-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px] ${
                    isActive
                      ? 'border-sky-700 text-sky-900 bg-sky-50/50'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-amber-700' : 'text-slate-500'}`} />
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
          <div className="flex items-center justify-between gap-3 bg-emerald-50 border border-emerald-300 text-emerald-950 rounded-xl px-4 py-3 text-xs sm:text-sm">
            <div className="flex items-center gap-2.5 min-w-0">
              <Activity className="w-4 h-4 text-emerald-700 shrink-0" />
              <span className="font-medium truncate">{lastToast.message}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {activeTab !== 'scan' && (
                <button
                  type="button"
                  onClick={() => setActiveTab('scan')}
                  className="px-2.5 py-1 text-xs font-semibold text-sky-900 bg-white border border-sky-200 rounded-md hover:bg-sky-50 cursor-pointer whitespace-nowrap"
                >
                  {lang === 'id' ? 'Lihat di SCAN' : 'View in SCAN'}
                </button>
              )}
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Dismiss"
                className="p-1 text-emerald-800 hover:text-emerald-950 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Active Tab Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activeTab === 'home' && <HomeTab />}
        {activeTab === 'wallet' && <WalletTab />}
        {activeTab === 'market' && <MarketTab />}
        {activeTab === 'health' && <HealthTab />}
        {activeTab === 'edu' && <EduTab />}
        {activeTab === 'governance' && <GovernanceTab />}
        {activeTab === 'scan' && <ScanTab />}
      </main>

      {/* Mobile Bottom Thumb-Zone Bar */}
      <nav
        aria-label="Mobile Quick Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-7 h-14"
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
              className={`flex flex-col items-center justify-center min-h-[44px] px-0.5 cursor-pointer ${
                isActive ? 'text-sky-800 font-semibold' : 'text-slate-500'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-amber-700' : ''}`} />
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
