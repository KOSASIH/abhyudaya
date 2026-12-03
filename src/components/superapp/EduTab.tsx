import React, { useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import {
  AlertCircle,
  Award,
  BookOpen,
  CheckCircle2,
  Coins,
  Download,
  GraduationCap,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { useAbhyudaya } from '../../context/AbhyudayaContext';
import { askEduTutorWithAoi } from '../../services/aoiClient';

export const EduTab: React.FC = () => {
  const {
    lang,
    citizenName,
    ksatriaCode,
    digitalSoulId,
    eduCourses,
    earnedCertificates,
    completeEduQuiz,
  } = useAbhyudaya();
  const [activeCourseId, setActiveCourseId] = useState<string>(eduCourses[0].id);
  const [answersByCourse, setAnswersByCourse] = useState<Record<string, Record<number, number>>>({});
  const [lastSubmittedResult, setLastSubmittedResult] = useState<Record<string, number>>({});
  const [downloadingCert, setDownloadingCert] = useState(false);
  const certRef = useRef<HTMLDivElement | null>(null);

  // AI Tutor state
  const [tutorQuestion, setTutorQuestion] = useState('');
  const [tutorAnswer, setTutorAnswer] = useState<string | null>(null);
  const [tutorLoading, setTutorLoading] = useState(false);
  const [tutorError, setTutorError] = useState<string | null>(null);

  const activeCourse = eduCourses.find((c) => c.id === activeCourseId) ?? eduCourses[0];
  const isEarned = earnedCertificates.includes(activeCourse.id);
  const courseAnswers = answersByCourse[activeCourse.id] ?? {};
  const allAnswered = activeCourse.quiz.every((_, idx) => typeof courseAnswers[idx] === 'number');
  const lastScore = lastSubmittedResult[activeCourse.id];

  const handleSelectOption = (qIdx: number, optIdx: number) => {
    setAnswersByCourse((prev) => ({
      ...prev,
      [activeCourse.id]: {
        ...(prev[activeCourse.id] ?? {}),
        [qIdx]: optIdx,
      },
    }));
  };

  const handleSubmitQuiz = () => {
    if (!allAnswered) return;
    const score = activeCourse.quiz.reduce(
      (sum, q, idx) => (courseAnswers[idx] === q.correctIndex ? sum + 1 : sum),
      0
    );
    setLastSubmittedResult((prev) => ({ ...prev, [activeCourse.id]: score }));
    completeEduQuiz(activeCourse, score);
  };

  const handleDownloadCertificate = async () => {
    if (!certRef.current || downloadingCert) return;
    setDownloadingCert(true);
    try {
      const canvas = await html2canvas(certRef.current, {
        scale: 2.5,
        backgroundColor: '#050A12',
        logging: false,
      });
      const pngUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = `sertifikat-${ksatriaCode.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${activeCourse.id}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      setDownloadingCert(false);
    }
  };

  const handleAskTutor = async (qOverride?: string) => {
    const q = (qOverride ?? tutorQuestion).trim();
    if (!q || tutorLoading) return;
    if (qOverride) setTutorQuestion(qOverride);
    setTutorLoading(true);
    setTutorError(null);
    try {
      const { explanation } = await askEduTutorWithAoi({
        courseTitle: lang === 'id' ? activeCourse.titleId : activeCourse.titleEn,
        lessonSummary: lang === 'id' ? activeCourse.summaryId : activeCourse.summaryEn,
        question: q,
        lang,
      });
      setTutorAnswer(explanation);
    } catch (err) {
      setTutorError(err instanceof Error ? err.message : 'Gagal menghubungi Tutor AI.');
    } finally {
      setTutorLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="holo-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
            {lang === 'id'
              ? 'ABHYUDAYA EDU — Sekolah Dunia Gratis'
              : 'ABHYUDAYA EDU — Free Global School'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-[#94A3B8] mt-1">
            {lang === 'id'
              ? 'Baca materi gratis, tanya Tutor AI kapan saja, selesaikan kuis 3 soal, lalu raih +2 ABH dan Sertifikat Resmi KSATRIA.'
              : 'Read free lessons, ask the AI Tutor anytime, pass the 3-question quiz, and earn +2 ABH plus an Official KSATRIA Certificate.'}
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-[#FFD700]/15 border border-amber-300 dark:border-[#FFD700]/45 text-xs font-bold text-amber-950 dark:text-[#FFD700] shrink-0">
          <Coins className="w-4 h-4 text-amber-700 dark:text-[#FFD700]" />
          <span>{lang === 'id' ? 'Hadiah Lulus: +2 ABH / Kelas' : 'Pass Reward: +2 ABH / Class'}</span>
        </div>
      </div>

      {/* 3 Free Classes Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {eduCourses.map((course) => {
          const active = course.id === activeCourse.id;
          const certified = earnedCertificates.includes(course.id);
          return (
            <article
              key={course.id}
              className={`holo-card p-5 flex flex-col justify-between space-y-4 ${
                active
                  ? 'border-sky-600 dark:border-[#00E5FF] bg-sky-50/30 dark:bg-[#00E5FF]/[0.07]'
                  : ''
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#94A3B8]">
                  <span className="font-semibold text-amber-800 dark:text-[#FFD700]">{course.level}</span>
                  <span className={certified ? 'font-bold text-emerald-700 dark:text-emerald-400' : ''}>
                    {certified
                      ? lang === 'id'
                        ? 'Sertifikat Terbit ✅'
                        : 'Certified ✅'
                      : lang === 'id'
                      ? course.durationId
                      : course.durationEn}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {lang === 'id' ? course.titleId : course.titleEn}
                </h3>
                <p className="text-xs text-slate-600 dark:text-[#94A3B8] leading-relaxed line-clamp-3">
                  {lang === 'id' ? course.summaryId : course.summaryEn}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setActiveCourseId(course.id);
                  setTutorAnswer(null);
                  setTutorError(null);
                }}
                className={`w-full py-3 px-4 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer min-h-[44px] ${
                  active ? 'btn-gold-holo' : 'btn-cyan-holo'
                }`}
              >
                {active
                  ? lang === 'id'
                    ? 'Sedang Dibuka'
                    : 'Currently Open'
                  : lang === 'id'
                  ? 'Buka Materi & Kuis'
                  : 'Open Lesson & Quiz'}
              </button>
            </article>
          );
        })}
      </div>

      {/* Active Class Workspace + AI Tutor + 3-Question Quiz */}
      <div className="holo-card p-5 sm:p-6 space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 dark:border-white/10 pb-4">
          <div>
            <p className="text-xs font-semibold text-sky-800 dark:text-[#00E5FF]">
              {activeCourse.instructorLayer} · {activeCourse.languageLabel}
            </p>
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-1">
              {lang === 'id' ? activeCourse.titleId : activeCourse.titleEn}
            </h3>
          </div>
          <BookOpen className="w-6 h-6 text-amber-700 dark:text-[#FFD700] shrink-0" />
        </div>

        <div className="bg-[#FDFCF9] dark:bg-white/[0.04] border border-slate-200 dark:border-white/15 rounded-xl p-4 sm:p-5 space-y-2">
          <p className="text-xs font-bold text-slate-500 dark:text-[#FFF3B0]">
            {lang === 'id' ? 'Ringkasan Materi Inti' : 'Core Lesson Material'}
          </p>
          <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
            {lang === 'id' ? activeCourse.summaryId : activeCourse.summaryEn}
          </p>
        </div>

        {/* Interactive AI Tutor */}
        <div className="bg-sky-50/60 dark:bg-[#00E5FF]/[0.06] border border-sky-200 dark:border-[#00E5FF]/35 rounded-xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-extrabold text-sky-900 dark:text-[#00E5FF]">
              <GraduationCap className="w-4 h-4 text-sky-700 dark:text-[#00E5FF]" />
              <span>{lang === 'id' ? 'Tutor AI Sekolah Dunia (Gratis 24 Jam)' : 'AI Personal Tutor (24/7 Free)'}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              lang === 'id' ? 'Jelaskan materi ini dengan contoh kehidupan petani' : 'Explain this with a farmer real-life example',
              lang === 'id' ? 'Apa inti paling penting agar saya lulus kuis?' : 'What is the key takeaway for the quiz?',
            ].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleAskTutor(q)}
                className="px-3 py-1.5 text-xs font-semibold text-sky-900 dark:text-[#00E5FF] bg-white dark:bg-[#050A12]/80 hover:bg-sky-100 dark:hover:bg-[#00E5FF]/15 border border-sky-200 dark:border-[#00E5FF]/35 rounded-lg cursor-pointer text-left"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAskTutor();
            }}
            className="flex flex-col sm:flex-row gap-2"
          >
            <input
              type="text"
              value={tutorQuestion}
              onChange={(e) => setTutorQuestion(e.target.value)}
              placeholder={
                lang === 'id'
                  ? 'Tanya bagian materi yang ingin dijelaskan lebih detail...'
                  : 'Ask anything about this lesson...'
              }
              className="holo-input flex-1 px-3.5 py-2.5 text-xs sm:text-sm rounded-xl"
            />
            <button
              type="submit"
              disabled={tutorLoading}
              className="btn-gold-holo inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm rounded-xl cursor-pointer shrink-0 disabled:opacity-45"
            >
              {tutorLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{lang === 'id' ? 'Tanya Tutor AI' : 'Ask Tutor AI'}</span>
            </button>
          </form>

          {tutorError && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 dark:bg-rose-500/15 border border-red-200 dark:border-rose-400/40 text-red-900 dark:text-rose-200 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{tutorError}</span>
            </div>
          )}

          {tutorAnswer && (
            <div className="bg-white dark:bg-[#050A12]/80 border border-sky-200 dark:border-[#00E5FF]/30 rounded-xl p-3.5 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
              {tutorAnswer}
            </div>
          )}
        </div>

        {/* 3-Question Quiz */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {lang === 'id'
                ? 'Kuis 3 Soal — Raih +2 ABH & Sertifikat KSATRIA'
                : '3-Question Quiz — Earn +2 ABH & KSATRIA Certificate'}
            </h4>
            {typeof lastScore === 'number' && (
              <span
                className={`font-mono-tabular text-xs font-bold px-2.5 py-1 rounded-lg border ${
                  lastScore >= 2
                    ? 'bg-emerald-50 dark:bg-emerald-500/20 border-emerald-300 dark:border-emerald-400/50 text-emerald-800 dark:text-emerald-300'
                    : 'bg-amber-50 dark:bg-[#FFD700]/15 border-amber-300 dark:border-[#FFD700]/45 text-amber-900 dark:text-[#FFD700]'
                }`}
              >
                {lang === 'id' ? `Skor Terakhir: ${lastScore}/3` : `Last Score: ${lastScore}/3`}
              </span>
            )}
          </div>

          <div className="space-y-4">
            {activeCourse.quiz.map((q, qIdx) => {
              const picked = courseAnswers[qIdx];
              const options = lang === 'id' ? q.optionsId : q.optionsEn;
              const showReview = typeof lastScore === 'number' || isEarned;
              return (
                <div
                  key={q.questionId}
                  className="bg-[#FDFCF9] dark:bg-white/[0.04] border border-slate-200 dark:border-white/15 rounded-xl p-4 space-y-2.5"
                >
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {qIdx + 1}. {lang === 'id' ? q.questionId : q.questionEn}
                  </p>
                  <div className="space-y-2">
                    {options.map((opt, optIdx) => {
                      const isSelected = picked === optIdx;
                      const isCorrectOpt = optIdx === q.correctIndex;
                      const highlightCorrect = showReview && isSelected && isCorrectOpt;
                      const highlightWrong = showReview && isSelected && !isCorrectOpt;

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handleSelectOption(qIdx, optIdx)}
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors cursor-pointer min-h-[44px] ${
                            highlightCorrect
                              ? 'bg-emerald-50 dark:bg-emerald-500/20 border-emerald-500 text-emerald-950 dark:text-emerald-300 font-semibold'
                              : highlightWrong
                              ? 'bg-rose-50 dark:bg-rose-500/20 border-rose-400 text-rose-900 dark:text-rose-200 font-semibold'
                              : isSelected
                              ? 'bg-sky-50 dark:bg-[#00E5FF]/15 border-sky-600 dark:border-[#00E5FF] text-sky-950 dark:text-[#00E5FF] font-semibold'
                              : 'bg-white dark:bg-[#050A12]/65 border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-300 hover:border-amber-400 dark:hover:border-[#FFD700]/60'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {isEarned ? (
          <div className="space-y-3">
            {/* Printable / Exportable Inline-Hex Hologram Certificate */}
            <div
              ref={certRef}
              className="rounded-2xl p-5 sm:p-6 space-y-4"
              style={{
                background: 'linear-gradient(145deg, #050A12 0%, #0A1428 55%, #050A12 100%)',
                border: '2px solid #FFD700',
                boxShadow: '0 0 28px rgba(255, 215, 0, 0.2)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3" style={{ borderBottom: '1px solid rgba(255, 215, 0, 0.35)' }}>
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: '#FFD700', color: '#050A12' }}
                  >
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold tracking-widest" style={{ color: '#00E5FF' }}>
                      ABHYUDAYA EDU · SERTIFIKAT RESMI KSATRIA
                    </p>
                    <p className="font-mono-tabular text-[11px]" style={{ color: '#FDE68A' }}>
                      {ksatriaCode} · {digitalSoulId}
                    </p>
                  </div>
                </div>
                <span
                  className="px-2.5 py-1 rounded-lg font-mono-tabular text-[11px] font-bold"
                  style={{
                    backgroundColor: 'rgba(16, 185, 129, 0.2)',
                    border: '1px solid rgba(52, 211, 153, 0.5)',
                    color: '#6EE7B7',
                  }}
                >
                  TERVERIFIKASI SCAN (+2 ABH)
                </span>
              </div>

              <div className="space-y-1">
                <p className="text-xs" style={{ color: '#94A3B8' }}>
                  {lang === 'id' ? 'Diberikan dengan bangga kepada:' : 'Proudly awarded to:'}
                </p>
                <h4 className="font-display text-2xl font-black" style={{ color: '#FFD700' }}>
                  {citizenName}
                </h4>
                <p className="text-sm font-bold pt-1" style={{ color: '#FFFFFF' }}>
                  {lang === 'id' ? activeCourse.titleId : activeCourse.titleEn}
                </p>
                <p className="text-xs leading-relaxed" style={{ color: '#A5F3FC' }}>
                  {activeCourse.instructorLayer} · {activeCourse.level} ·{' '}
                  {lang === 'id' ? 'Fee 0 ABH · Tanpa Biaya Sekolah' : '0 Fee · Free Global School'}
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={downloadingCert}
              onClick={handleDownloadCertificate}
              className="btn-gold-holo w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm rounded-xl cursor-pointer min-h-[46px]"
            >
              {downloadingCert ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              <span>
                {downloadingCert
                  ? lang === 'id'
                    ? 'Membuat File Sertifikat...'
                    : 'Generating Certificate...'
                  : lang === 'id'
                  ? 'Unduh Sertifikat Resmi KSATRIA (PNG)'
                  : 'Download Official KSATRIA Certificate (PNG)'}
              </span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={!allAnswered}
            onClick={handleSubmitQuiz}
            className="btn-gold-holo w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 text-sm rounded-xl cursor-pointer min-h-[48px] disabled:opacity-45"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {allAnswered
                ? lang === 'id'
                  ? 'Periksa Jawaban & Klaim +2 ABH + Sertifikat KSATRIA'
                  : 'Submit Quiz & Claim +2 ABH + KSATRIA Certificate'
                : lang === 'id'
                ? `Jawab Semua 3 Soal Kuis (${Object.keys(courseAnswers).length}/3)`
                : `Answer All 3 Questions (${Object.keys(courseAnswers).length}/3)`}
            </span>
          </button>
        )}
      </div>
    </div>
  );
};
