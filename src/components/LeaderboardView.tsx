import React, { useState } from 'react';
import { Award, Coins, Crown, Sparkles, Sprout, Trophy, Users } from 'lucide-react';
import { useAbhyudaya } from '../context/AbhyudayaContext';
import { KsatriaAvatar } from './KsatriaAvatar';

type LeaderboardCategory = 'ubi' | 'petani' | 'referral';

export const LeaderboardView: React.FC = () => {
  const { lang, leaderboard, openSuperAppTab, profile } = useAbhyudaya();
  const [category, setCategory] = useState<LeaderboardCategory>('ubi');

  const sorted = [...leaderboard].sort((a, b) => {
    if (category === 'ubi') {
      return (
        b.balanceAbh - a.balanceAbh ||
        (a.isFounder ? -1 : b.isFounder ? 1 : 0) ||
        b.ubiDays - a.ubiDays
      );
    }
    if (category === 'petani') return b.farmerHelpCount - a.farmerHelpCount;
    return b.referralsCount - a.referralsCount;
  });

  const topThree = sorted.slice(0, 3);
  // Classic 2nd - 1st - 3rd podium on desktop
  const podiumOrder = [topThree[1], topThree[0], topThree[2]].filter(Boolean);

  const categories: {
    id: LeaderboardCategory;
    labelId: string;
    labelEn: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'ubi', labelId: 'Paling Banyak UBI & Saldo', labelEn: 'Most UBI & Balance', icon: Coins },
    { id: 'petani', labelId: 'Paling Banyak Bantu Petani', labelEn: 'Most Farmer Support', icon: Sprout },
    { id: 'referral', labelId: 'Paling Banyak Undang KSATRIA', labelEn: 'Most KSATRIA Invited', icon: Users },
  ];

  const getMetricValue = (entry: (typeof sorted)[number]) => {
    if (category === 'ubi') {
      return `${entry.balanceAbh} ABH · ${entry.ubiDays} ${lang === 'id' ? 'Hari' : 'Days'}`;
    }
    if (category === 'petani') {
      return `${entry.farmerHelpCount}x ${lang === 'id' ? 'Bantu Petani' : 'Farmer Orders'}`;
    }
    return `${entry.referralsCount} KSATRIA`;
  };

  return (
    <div className="py-10 sm:py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-[#FFD700]/20 pb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-800 dark:text-[#00E5FF]">
              {lang === 'id' ? 'PERINGKAT KOMUNITAS GLOBAL' : 'GLOBAL COMMUNITY RANKING'}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
              {lang === 'id' ? 'Top 10 KSATRIA Teraktif' : 'Top 10 Most Active KSATRIA'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-[#94A3B8] mt-1">
              {lang === 'id'
                ? 'Bukan Pioneer. Kami KSATRIA - Pembangun Peradaban Baru.'
                : 'Not Pioneers. We Are KSATRIA - Builders of a New Civilization.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => openSuperAppTab('wallet')}
            className="btn-gold-holo px-5 py-3 text-sm rounded-xl cursor-pointer whitespace-nowrap shrink-0"
          >
            {lang === 'id' ? 'Tingkatkan Peringkat di Wallet' : 'Boost Rank in Wallet'}
          </button>
        </div>

        {/* 3 Category Switchers */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl border text-xs sm:text-sm font-bold transition-all cursor-pointer min-h-[48px] ${
                  active
                    ? 'bg-sky-700 dark:bg-[#00E5FF]/20 border-sky-700 dark:border-[#00E5FF] text-white dark:text-[#00E5FF] dark:shadow-[0_0_20px_rgba(0,229,255,0.28)]'
                    : 'bg-white dark:bg-white/[0.04] border-slate-200 dark:border-white/15 text-slate-800 dark:text-slate-300 hover:border-amber-400 dark:hover:border-[#FFD700]/55'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{lang === 'id' ? cat.labelId : cat.labelEn}</span>
              </button>
            );
          })}
        </div>

        {/* Podium Juara 1, 2, 3 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-end">
          {podiumOrder.map((entry) => {
            const actualPosition =
              sorted.findIndex((x) => x.digitalSoulId === entry.digitalSoulId) + 1;
            const isFirst = actualPosition === 1;
            const isSecond = actualPosition === 2;
            const avatarSrc = entry.isCurrentUser ? profile.avatarDataUrl : undefined;

            return (
              <div
                key={entry.digitalSoulId}
                className={`relative overflow-hidden rounded-[20px] p-6 text-center space-y-2.5 transition-transform hover:-translate-y-1 ${
                  isFirst
                    ? 'order-first md:order-none md:pb-10 bg-gradient-to-b from-amber-50 via-white to-amber-50/40 dark:from-[#1A1305] dark:via-[#0A1428] dark:to-[#050A12] border-2 border-amber-400 dark:border-[#FFD700] shadow-md dark:shadow-[0_0_40px_rgba(255,215,0,0.3)]'
                    : isSecond
                    ? 'md:pb-7 bg-white dark:bg-white/[0.05] dark:backdrop-blur-md border border-slate-300 dark:border-slate-300/60 shadow-sm dark:shadow-[0_0_24px_rgba(226,232,240,0.16)]'
                    : 'bg-white dark:bg-white/[0.05] dark:backdrop-blur-md border border-amber-300 dark:border-amber-600/60 shadow-sm dark:shadow-[0_0_24px_rgba(217,119,6,0.18)]'
                }`}
              >
                {/* Gold confetti sparkles for Rank #1 */}
                {isFirst && (
                  <div aria-hidden="true" className="pointer-events-none">
                    <Sparkles className="gold-confetti-particle w-4 h-4 text-[#FFD700] absolute top-4 left-4" />
                    <Sparkles
                      className="gold-confetti-particle w-3.5 h-3.5 text-[#FFF3B0] absolute top-6 right-5"
                      style={{ animationDelay: '0.6s' }}
                    />
                    <span
                      className="gold-confetti-particle absolute bottom-5 left-6 w-2 h-2 rounded-full bg-[#FFD700]"
                      style={{ animationDelay: '1.1s' }}
                    />
                    <span
                      className="gold-confetti-particle absolute bottom-8 right-6 w-1.5 h-1.5 rounded-full bg-[#00E5FF]"
                      style={{ animationDelay: '0.4s' }}
                    />
                  </div>
                )}

                <div className="flex justify-center">
                  {isFirst ? (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 dark:bg-[#FFD700]/20 border border-amber-300 dark:border-[#FFD700]/60 text-amber-800 dark:text-[#FFD700] text-xs font-extrabold">
                      <Crown className="w-4 h-4" />
                      <span>JUARA #1</span>
                    </div>
                  ) : (
                    <div
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border text-xs font-extrabold ${
                        isSecond
                          ? 'bg-slate-100 dark:bg-slate-300/15 border-slate-300 dark:border-slate-300/50 text-slate-700 dark:text-slate-200'
                          : 'bg-amber-50 dark:bg-amber-600/20 border-amber-300 dark:border-amber-500/60 text-amber-900 dark:text-amber-300'
                      }`}
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span>JUARA #{actualPosition}</span>
                    </div>
                  )}
                </div>

                <div className="flex justify-center pt-1">
                  {avatarSrc ? (
                    <KsatriaAvatar
                      src={avatarSrc}
                      name={entry.name}
                      sizeClass={isFirst ? 'w-16 h-16' : 'w-14 h-14'}
                      textClass="text-lg"
                      roundedClass="rounded-full"
                      borderClass={
                        isFirst
                          ? 'border-2 border-[#FFD700] shadow-[0_0_20px_rgba(255,215,0,0.65)]'
                          : isSecond
                          ? 'border-2 border-slate-300'
                          : 'border-2 border-amber-600'
                      }
                    />
                  ) : (
                    <div
                      className={`inline-flex items-center justify-center rounded-full border-2 ${
                        isFirst
                          ? 'w-16 h-16 bg-amber-100 dark:bg-[#FFD700]/15 border-amber-400 dark:border-[#FFD700] text-amber-800 dark:text-[#FFD700]'
                          : isSecond
                          ? 'w-14 h-14 bg-slate-100 dark:bg-slate-300/15 border-slate-300 text-slate-700 dark:text-slate-200'
                          : 'w-14 h-14 bg-amber-50 dark:bg-amber-600/15 border-amber-500 text-amber-800 dark:text-amber-300'
                      }`}
                    >
                      {isFirst ? <Trophy className="w-7 h-7" /> : <Award className="w-6 h-6" />}
                    </div>
                  )}
                </div>

                <h2
                  className={`font-display font-extrabold ${
                    isFirst
                      ? 'text-2xl text-slate-900 dark:text-white'
                      : 'text-xl text-slate-900 dark:text-white'
                  }`}
                >
                  {entry.name}
                </h2>

                {entry.isFounder && (
                  <div>
                    <span className="founder-gold-pulse inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-[11px] font-extrabold text-slate-950 bg-gradient-to-r from-[#FFD700] via-[#FFF3B0] to-[#FFD700] border border-amber-500">
                      👑 FOUNDER
                    </span>
                  </div>
                )}

                <p className="font-mono-tabular text-[11px] text-slate-500 dark:text-[#00E5FF]">
                  {entry.digitalSoulId}
                </p>
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">{entry.region}</p>
                <p
                  className={`font-mono-tabular font-extrabold pt-1 ${
                    isFirst
                      ? 'text-xl text-gold-gradient'
                      : 'text-lg text-sky-800 dark:text-[#00E5FF]'
                  }`}
                >
                  {getMetricValue(entry)}
                </p>
              </div>
            );
          })}
        </div>

        {/* Full Top 10 List as Glass Cards */}
        <div className="space-y-3">
          {sorted.map((entry, idx) => {
            const highlight = entry.isFounder || entry.isCurrentUser;
            return (
              <div
                key={entry.digitalSoulId}
                className={`holo-card p-4 sm:px-5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 ${
                  highlight
                    ? 'border-amber-400 dark:border-[#FFD700]/65 bg-amber-50/70 dark:bg-[#FFD700]/[0.07]'
                    : ''
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    className={`font-mono-tabular text-base sm:text-lg font-extrabold w-8 shrink-0 ${
                      idx === 0
                        ? 'text-amber-700 dark:text-[#FFD700]'
                        : idx === 1
                        ? 'text-slate-600 dark:text-slate-300'
                        : idx === 2
                        ? 'text-amber-800 dark:text-amber-400'
                        : 'text-slate-500 dark:text-[#00E5FF]'
                    }`}
                  >
                    #{idx + 1}
                  </span>

                  <KsatriaAvatar
                    src={entry.isCurrentUser ? profile.avatarDataUrl : undefined}
                    name={entry.name}
                    sizeClass="w-10 h-10"
                    textClass="text-xs"
                    roundedClass="rounded-xl"
                    borderClass={
                      highlight
                        ? 'border-2 border-amber-400 dark:border-[#FFD700]'
                        : 'border border-slate-300 dark:border-[#00E5FF]/40'
                    }
                  />

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 font-bold text-slate-900 dark:text-white">
                      <span className="truncate">{entry.name}</span>
                      {entry.isFounder && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold text-slate-950 bg-gradient-to-r from-[#FFD700] to-[#FFF3B0] border border-amber-500">
                          👑 FOUNDER
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-xs text-slate-500 dark:text-[#94A3B8]">
                      <span>{entry.digitalSoulId}</span>
                      <span className="hidden sm:inline">· {entry.region}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right font-mono-tabular font-extrabold text-sm sm:text-base text-sky-900 dark:text-[#00E5FF] shrink-0 ml-auto">
                  {getMetricValue(entry)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
