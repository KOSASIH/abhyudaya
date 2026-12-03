import React, { useState } from 'react';
import { CheckCircle2, PlusCircle, Vote } from 'lucide-react';
import { useAbhyudaya } from '../../context/AbhyudayaContext';

export const GovernanceTab: React.FC = () => {
  const {
    lang,
    proposals,
    votedChoices,
    castGovernanceVote,
    createGovernanceProposal,
  } = useAbhyudaya();

  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [region, setRegion] = useState('');
  const [budget, setBudget] = useState('5000000');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    createGovernanceProposal(title, region, Number(budget) || 1000000, description);
    setTitle('');
    setRegion('');
    setBudget('5000000');
    setDescription('');
    setShowCreate(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-bold text-slate-900">
            {lang === 'id'
              ? 'ABHYUDAYA VOTE — Demokrasi ABHYUDAYAN (1 ABHYUDAYAN = 1 Suara)'
              : 'ABHYUDAYA VOTE — ABHYUDAYAN Democracy (1 ABHYUDAYAN = 1 Vote)'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            {lang === 'id'
              ? 'Semua suara ABHYUDAYAN tercatat di SCAN dan langsung dieksekusi secara transparan tanpa manipulasi.'
              : 'Every ABHYUDAYAN vote is recorded on SCAN and executed transparently without manipulation.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-xl transition-colors cursor-pointer shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{lang === 'id' ? 'Ajukan Voting Baru' : 'New Proposal'}</span>
        </button>
      </div>

      {showCreate && (
        <form onSubmit={handleSubmit} className="bg-white border border-amber-300 rounded-2xl p-6 space-y-4">
          <h3 className="font-display text-lg font-bold text-slate-900">
            {lang === 'id' ? 'Buat Voting Publik Baru' : 'Create New Public Ballot'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={lang === 'id' ? 'Pertanyaan atau judul voting' : 'Proposal title'}
              className="sm:col-span-2 px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
            <input
              type="text"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              placeholder={lang === 'id' ? 'Wilayah' : 'Region'}
              className="px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="number"
              min="1000"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="px-3.5 py-2.5 text-sm font-mono-tabular bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={lang === 'id' ? 'Manfaat bagi warga' : 'Citizen benefit'}
              className="sm:col-span-2 px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
            >
              {lang === 'id' ? 'Batal' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-lg cursor-pointer"
            >
              {lang === 'id' ? 'Terbitkan' : 'Publish'}
            </button>
          </div>
        </form>
      )}

      {/* Proposals */}
      <div className="space-y-5">
        {proposals.map((prop) => {
          const userChoice = votedChoices[prop.id];

          if (prop.mode === 'multi' && prop.options) {
            const totalVotes = prop.options.reduce((sum, o) => sum + o.votes, 0);
            return (
              <article key={prop.id} className="bg-white border border-amber-300/90 rounded-2xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-sky-800">{prop.region}</span>
                  <span className="text-amber-800 font-semibold">
                    {lang === 'id' ? prop.executedStatusId : prop.executedStatusEn}
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    {lang === 'id' ? prop.titleId : prop.titleEn}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                    {lang === 'id' ? prop.descriptionId : prop.descriptionEn}
                  </p>
                </div>

                <div className="space-y-3">
                  {prop.options.map((opt) => {
                    const pct = totalVotes > 0 ? ((opt.votes / totalVotes) * 100).toFixed(1) : '0.0';
                    const isPicked = userChoice === opt.id;
                    return (
                      <div
                        key={opt.id}
                        className={`p-4 rounded-xl border transition-colors ${
                          isPicked ? 'bg-sky-50 border-sky-600' : 'bg-[#FDFCF9] border-slate-200'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                          <div>
                            <span className="font-display text-base font-bold text-slate-900">
                              {lang === 'id' ? opt.labelId : opt.labelEn}
                            </span>
                            <span className="ml-2.5 font-mono-tabular text-xs text-slate-600">
                              {opt.votes.toLocaleString('id-ID')} {lang === 'id' ? 'suara' : 'votes'} ({pct}%)
                            </span>
                          </div>

                          <button
                            type="button"
                            disabled={Boolean(userChoice)}
                            onClick={() => castGovernanceVote(prop.id, opt.id)}
                            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                              isPicked
                                ? 'bg-emerald-700 text-white'
                                : userChoice
                                ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                                : 'bg-sky-700 hover:bg-sky-800 text-white'
                            }`}
                          >
                            <Vote className="w-3.5 h-3.5" />
                            <span>{isPicked ? (lang === 'id' ? 'Dipilih' : 'Voted') : 'Vote'}</span>
                          </button>
                        </div>

                        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                          <div className="h-full bg-sky-700 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          }

          const total = prop.votesYes + prop.votesNo;
          const yesPct = total > 0 ? ((prop.votesYes / total) * 100).toFixed(1) : '0.0';
          return (
            <article key={prop.id} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span className="font-semibold text-sky-800">{prop.region}</span>
                <span className="font-mono-tabular">
                  {lang === 'id' ? 'Anggaran:' : 'Budget:'} {prop.budgetAbh.toLocaleString('id-ID')} ABH
                </span>
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                {lang === 'id' ? prop.titleId : prop.titleEn}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {lang === 'id' ? prop.descriptionId : prop.descriptionEn}
              </p>
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono-tabular">
                  <span className="font-semibold text-emerald-800">
                    Setuju: {prop.votesYes.toLocaleString('id-ID')} ({yesPct}%)
                  </span>
                  <span className="text-slate-500">
                    Tidak: {prop.votesNo.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-sky-700 rounded-full" style={{ width: `${yesPct}%` }} />
                </div>
              </div>
              {userChoice ? (
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    {lang === 'id'
                      ? 'Suara Anda terkunci di ABHYUDAYA SCAN (1 Manusia = 1 Suara).'
                      : 'Your vote is locked on ABHYUDAYA SCAN (1 Human = 1 Vote).'}
                  </span>
                </div>
              ) : (
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => castGovernanceVote(prop.id, 'yes')}
                    className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-xl cursor-pointer"
                  >
                    {lang === 'id' ? 'Vote Setuju' : 'Vote Yes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => castGovernanceVote(prop.id, 'no')}
                    className="px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
                  >
                    {lang === 'id' ? 'Tidak Setuju' : 'Vote No'}
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
