import React, { useState } from 'react';
import { Award, Coins, Sprout, Trophy, Users } from 'lucide-react';
import { useAbhyudaya } from '../context/AbhyudayaContext';

type LeaderboardCategory = 'ubi' | 'petani' | 'referral';

export const LeaderboardView: React.FC = () => {
  const { lang, leaderboard, openSuperAppTab } = useAbhyudaya();
  const [category, setCategory] = useState<LeaderboardCategory>('ubi');

  const sorted = [...leaderboard].sort((a, b) => {
    if (a.isCurrentUser) return -1;
    if (b.isCurrentUser) return 1;
    if (category === 'ubi') return b.balanceAbh - a.balanceAbh || b.ubiDays - a.ubiDays;
    if (category === 'petani') return b.farmerHelpCount - a.farmerHelpCount;
    return b.referralsCount - a.referralsCount;
  });

  const topThree = sorted.slice(0, 3);
  // Display podium in classic 2nd - 1st - 3rd order on desktop
  const podiumOrder = [topThree[1], topThree[0], topThree[2]].filter(Boolean);

  const categories: {
    id: LeaderboardCategory;
    labelId: string;
    labelEn: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'ubi', labelId: 'Paling Banyak UBI & Saldo', labelEn: 'Most UBI & Balance', icon: Coins },
    { id: 'petani', labelId: 'Paling Banyak Bantu Petani', labelEn: 'Most Farmer Support', icon: Sprout },
    { id: 'referral', labelId: 'Paling Banyak Undang Teman', labelEn: 'Most Friends Invited', icon: Users },
  ];

  const getMetricValue = (entry: (typeof sorted)[number]) => {
    if (category === 'ubi') return `${entry.balanceAbh} ABH · ${entry.ubiDays} ${lang === 'id' ? 'Hari' : 'Days'}`;
    if (category === 'petani') return `${entry.farmerHelpCount}x ${lang === 'id' ? 'Bantu Petani' : 'Farmer Orders'}`;
    return `${entry.referralsCount} ${lang === 'id' ? 'Teman' : 'Friends'}`;
  };

  return (
    <div className="bg-[#FDFCF9] py-10 sm:py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <p className="text-xs font-bold text-amber-800">
              {lang === 'id' ? 'PERINGKAT KOMUNITAS GLOBAL' : 'GLOBAL COMMUNITY RANKING'}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1">
              {lang === 'id' ? 'Top 10 ABHYUDAYAN Teraktif' : 'Top 10 Most Active ABHYUDAYAN'}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {lang === 'id'
                ? 'Bukan Pioneer. Kami ABHYUDAYAN - Pembangun Peradaban Baru.'
                : 'Not Pioneers. We Are ABHYUDAYAN - Builders of a New Civilization.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => openSuperAppTab('wallet')}
            className="px-5 py-3 text-sm font-bold text-white bg-sky-700 hover:bg-sky-800 rounded-xl cursor-pointer whitespace-nowrap shrink-0"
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
                className={`flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl border text-sm font-bold transition-colors cursor-pointer min-h-[48px] ${
                  active
                    ? 'bg-sky-700 border-sky-700 text-white'
                    : 'bg-white border-slate-200 text-slate-800 hover:border-amber-400'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{lang === 'id' ? cat.labelId : cat.labelEn}</span>
              </button>
            );
          })}
        </div>

        {/* Podium Juara 1, 2, 3 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          {podiumOrder.map((entry) => {
            const actualPosition = sorted.findIndex((x) => x.digitalSoulId === entry.digitalSoulId) + 1;
            const isFirst = actualPosition === 1;
            const isSecond = actualPosition === 2;
            return (
              <div
                key={entry.digitalSoulId}
                className={`rounded-2xl border p-6 text-center space-y-2 ${
                  isFirst
                    ? 'bg-gradient-to-b from-amber-50 via-white to-amber-50/40 border-amber-400 md:pb-10 order-first md:order-none'
                    : isSecond
                    ? 'bg-white border-sky-300 md:pb-6'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-amber-100 text-amber-800 mx-auto">
                  {isFirst ? <Trophy className="w-6 h-6" /> : <Award className="w-6 h-6" />}
                </div>
                <p className="font-mono-tabular text-xs font-extrabold text-amber-800">
                  JUARA #{actualPosition}
                </p>
                <h2 className="font-display text-xl font-extrabold text-slate-900">{entry.name}</h2>
                <p className="text-xs text-slate-500">{entry.region}</p>
                <p className="font-mono-tabular text-lg font-extrabold text-sky-800 pt-1">
                  {getMetricValue(entry)}
                </p>
              </div>
            );
          })}
        </div>

        {/* Full Top 10 List */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="py-3.5 px-4 font-bold">#</th>
                <th className="py-3.5 px-4 font-bold">ABHYUDAYAN</th>
                <th className="py-3.5 px-4 font-bold hidden sm:table-cell">
                  {lang === 'id' ? 'Wilayah' : 'Region'}
                </th>
                <th className="py-3.5 px-4 font-bold text-right">
                  {lang === 'id' ? 'Capaian' : 'Score'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sorted.map((entry, idx) => (
                <tr
                  key={entry.digitalSoulId}
                  className={entry.isCurrentUser ? 'bg-amber-50/70' : 'hover:bg-slate-50/70'}
                >
                  <td className="py-3.5 px-4 font-mono-tabular font-extrabold text-amber-800">
                    #{idx + 1}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900">{entry.name}</div>
                    <div className="font-mono-tabular text-xs text-slate-500">
                      {entry.digitalSoulId}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-600 hidden sm:table-cell">
                    {entry.region}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono-tabular font-bold text-sky-900">
                    {getMetricValue(entry)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
