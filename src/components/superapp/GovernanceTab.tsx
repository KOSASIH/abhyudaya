import React, { useState } from 'react';
import {
  AlertCircle,
  BrainCircuit,
  CheckCircle2,
  Loader2,
  PlusCircle,
  Vote,
} from 'lucide-react';
import { useAbhyudaya } from '../../context/AbhyudayaContext';
import {
  analyzePolicyImpactWithAoi,
  PolicyImpactResponse,
} from '../../services/aoiClient';
import { GovernanceProposal } from '../../types/abhyudaya';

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

  const [impactByProp, setImpactByProp] = useState<Record<string, PolicyImpactResponse>>({});
  const [loadingPropId, setLoadingPropId] = useState<string | null>(null);
  const [errorByProp, setErrorByProp] = useState<Record<string, string>>({});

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

  const handleAnalyzePolicy = async (prop: GovernanceProposal) => {
    if (loadingPropId === prop.id) return;
    setLoadingPropId(prop.id);
    setErrorByProp((prev) => {
      const copy = { ...prev };
      delete copy[prop.id];
      return copy;
    });
    try {
      const res = await analyzePolicyImpactWithAoi({
        title: lang === 'id' ? prop.titleId : prop.titleEn,
        description: lang === 'id' ? prop.descriptionId : prop.descriptionEn,
        region: prop.region,
        budgetAbh: prop.budgetAbh,
        options: prop.options?.map((o) => (lang === 'id' ? o.labelId : o.labelEn)),
        lang,
      });
      setImpactByProp((prev) => ({ ...prev, [prop.id]: res }));
    } catch (err) {
      setErrorByProp((prev) => ({
        ...prev,
        [prop.id]: err instanceof Error ? err.message : 'Gagal menjalankan simulasi dampak AI.',
      }));
    } finally {
      setLoadingPropId(null);
    }
  };

  const renderImpactSection = (prop: GovernanceProposal) => {
    const impact = impactByProp[prop.id];
    const isLoading = loadingPropId === prop.id;
    const err = errorByProp[prop.id];

    return (
      <div className="pt-2 space-y-2.5">
        <button
          type="button"
          disabled={isLoading}
          onClick={() => handleAnalyzePolicy(prop)}
          className="btn-cyan-holo inline-flex items-center gap-2 px-3.5 py-2 text-xs rounded-xl cursor-pointer"
        >
          {isLoading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <BrainCircuit className="w-3.5 h-3.5" />
          )}
          <span>
            {isLoading
              ? lang === 'id'
                ? 'Menjalankan Simulasi Lapis 6 SI...'
                : 'Simulating Layer 6 SI...'
              : lang === 'id'
              ? 'Analisis Dampak AI (Lapis 6 SI)'
              : 'AI Impact Analysis (Layer 6 SI)'}
          </span>
        </button>

        {err && (
          <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 dark:bg-rose-500/15 border border-red-200 dark:border-rose-400/40 text-red-900 dark:text-rose-200 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{err}</span>
          </div>
        )}

        {impact && (
          <div className="bg-amber-50/70 dark:bg-[#FFD700]/10 border border-amber-300 dark:border-[#FFD700]/40 rounded-xl p-4 space-y-1.5 text-xs sm:text-sm">
            <div className="flex items-center justify-between font-extrabold text-amber-950 dark:text-[#FFD700]">
              <span>Lapis 6 Autonomous SI · Proyeksi Dampak</span>
              <span className="font-mono-tabular text-emerald-800 dark:text-emerald-400">
                {impact.prosperityScore}
              </span>
            </div>
            <p className="text-slate-800 dark:text-slate-200 leading-relaxed">{impact.summary}</p>
            <p className="text-emerald-900 dark:text-emerald-300 leading-relaxed">
              <strong>{lang === 'id' ? 'Dampak Warga/Petani:' : 'Farmer/Citizen Impact:'}</strong>{' '}
              {impact.farmerImpact}
            </p>
            <p className="text-sky-900 dark:text-[#00E5FF] font-semibold">{impact.recommendation}</p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="holo-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
            {lang === 'id'
              ? 'ABHYUDAYA VOTE — Demokrasi KSATRIA (1 KSATRIA = 1 Suara)'
              : 'ABHYUDAYA VOTE — KSATRIA Democracy (1 KSATRIA = 1 Vote)'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-[#94A3B8]">
            {lang === 'id'
              ? 'Semua suara KSATRIA tercatat di SCAN dan dilengkapi Analisis Dampak Lapis 6 SI sebelum memilih.'
              : 'Every KSATRIA vote is recorded on SCAN with Layer 6 SI Policy Impact analysis before voting.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="btn-gold-holo inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm rounded-xl cursor-pointer shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{lang === 'id' ? 'Ajukan Voting Baru' : 'New Proposal'}</span>
        </button>
      </div>

      {showCreate && (
        <form onSubmit={handleSubmit} className="holo-card p-6 space-y-4 border-amber-400 dark:border-[#FFD700]/60">
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {lang === 'id' ? 'Buat Voting Publik Baru' : 'Create New Public Ballot'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={lang === 'id' ? 'Pertanyaan atau judul voting' : 'Proposal title'}
              className="holo-input sm:col-span-2 px-3.5 py-2.5 text-sm rounded-xl"
            />
            <input
              type="text"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              placeholder={lang === 'id' ? 'Wilayah' : 'Region'}
              className="holo-input px-3.5 py-2.5 text-sm rounded-xl"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="number"
              min="1000"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="holo-input px-3.5 py-2.5 text-sm font-mono-tabular rounded-xl"
            />
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={lang === 'id' ? 'Manfaat bagi warga' : 'Citizen benefit'}
              className="holo-input sm:col-span-2 px-3.5 py-2.5 text-sm rounded-xl"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="btn-cyan-holo px-4 py-2 text-xs rounded-lg cursor-pointer"
            >
              {lang === 'id' ? 'Batal' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="btn-gold-holo px-5 py-2 text-xs rounded-lg cursor-pointer"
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
              <article key={prop.id} className="holo-card p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-[#94A3B8]">
                  <span className="font-semibold text-sky-800 dark:text-[#00E5FF]">{prop.region}</span>
                  <span className="text-amber-800 dark:text-[#FFD700] font-semibold">
                    {lang === 'id' ? prop.executedStatusId : prop.executedStatusEn}
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    {lang === 'id' ? prop.titleId : prop.titleEn}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-[#94A3B8] mt-1 leading-relaxed">
                    {lang === 'id' ? prop.descriptionId : prop.descriptionEn}
                  </p>
                </div>

                {renderImpactSection(prop)}

                <div className="space-y-3">
                  {prop.options.map((opt) => {
                    const pct = totalVotes > 0 ? ((opt.votes / totalVotes) * 100).toFixed(1) : '0.0';
                    const isPicked = userChoice === opt.id;
                    return (
                      <div
                        key={opt.id}
                        className={`p-4 rounded-xl border transition-colors ${
                          isPicked
                            ? 'bg-sky-50 dark:bg-[#00E5FF]/15 border-sky-600 dark:border-[#00E5FF]'
                            : 'bg-[#FDFCF9] dark:bg-white/[0.04] border-slate-200 dark:border-white/15'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                          <div>
                            <span className="font-display text-base font-bold text-slate-900 dark:text-white">
                              {lang === 'id' ? opt.labelId : opt.labelEn}
                            </span>
                            <span className="ml-2.5 font-mono-tabular text-xs text-slate-600 dark:text-[#94A3B8]">
                              {opt.votes.toLocaleString('id-ID')} {lang === 'id' ? 'suara' : 'votes'} ({pct}%)
                            </span>
                          </div>

                          <button
                            type="button"
                            disabled={Boolean(userChoice)}
                            onClick={() => castGovernanceVote(prop.id, opt.id)}
                            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              isPicked
                                ? 'bg-emerald-700 text-white'
                                : userChoice
                                ? 'bg-slate-200 dark:bg-white/10 text-slate-500 cursor-not-allowed'
                                : 'btn-gold-holo'
                            }`}
                          >
                            <Vote className="w-3.5 h-3.5" />
                            <span>{isPicked ? (lang === 'id' ? 'Dipilih' : 'Voted') : 'Vote'}</span>
                          </button>
                        </div>

                        <div className="w-full h-2 bg-slate-200 dark:bg-[#050A12] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-sky-700 dark:bg-gradient-to-r dark:from-[#FFD700] dark:to-[#00E5FF] rounded-full"
                            style={{ width: `${pct}%` }}
                          />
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
            <article key={prop.id} className="holo-card-cyan p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-[#94A3B8]">
                <span className="font-semibold text-sky-800 dark:text-[#00E5FF]">{prop.region}</span>
                <span className="font-mono-tabular text-amber-800 dark:text-[#FFD700]">
                  {lang === 'id' ? 'Anggaran:' : 'Budget:'} {prop.budgetAbh.toLocaleString('id-ID')} ABH
                </span>
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {lang === 'id' ? prop.titleId : prop.titleEn}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-[#94A3B8] leading-relaxed">
                {lang === 'id' ? prop.descriptionId : prop.descriptionEn}
              </p>

              {renderImpactSection(prop)}

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono-tabular">
                  <span className="font-semibold text-emerald-800 dark:text-emerald-400">
                    Setuju: {prop.votesYes.toLocaleString('id-ID')} ({yesPct}%)
                  </span>
                  <span className="text-slate-500 dark:text-[#94A3B8]">
                    Tidak: {prop.votesNo.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 dark:bg-[#050A12] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-sky-700 dark:bg-gradient-to-r dark:from-[#00E5FF] dark:to-[#FFD700] rounded-full"
                    style={{ width: `${yesPct}%` }}
                  />
                </div>
              </div>
              {userChoice ? (
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/40 rounded-xl px-4 py-2.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    {lang === 'id'
                      ? 'Suara Anda terkunci di ABHYUDAYA SCAN (1 KSATRIA = 1 Suara).'
                      : 'Your vote is locked on ABHYUDAYA SCAN (1 KSATRIA = 1 Vote).'}
                  </span>
                </div>
              ) : (
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => castGovernanceVote(prop.id, 'yes')}
                    className="btn-gold-holo px-5 py-2.5 text-xs sm:text-sm rounded-xl cursor-pointer"
                  >
                    {lang === 'id' ? 'Vote Setuju' : 'Vote Yes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => castGovernanceVote(prop.id, 'no')}
                    className="btn-cyan-holo px-4 py-2.5 text-xs sm:text-sm rounded-xl cursor-pointer"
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
