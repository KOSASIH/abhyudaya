import React, { useState } from 'react';
import {
  AlertCircle,
  Award,
  BookOpen,
  CheckCircle2,
  Coins,
  GraduationCap,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { useAbhyudaya } from '../../context/AbhyudayaContext';
import { askEduTutorWithAoi } from '../../services/aoiClient';

export const EduTab: React.FC = () => {
  const { lang, citizenName, eduCourses, earnedCertificates, completeEduQuiz } = useAbhyudaya();
  const [activeCourseId, setActiveCourseId] = useState<string>(eduCourses[0].id);
  const [answersByCourse, setAnswersByCourse] = useState<Record<string, Record<number, number>>>({});
  const [lastSubmittedResult, setLastSubmittedResult] = useState<Record<string, number>>({});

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
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            {lang === 'id'
              ? 'ABHYUDAYA EDU — Sekolah Dunia Gratis'
              : 'ABHYUDAYA EDU — Free Global School'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            {lang === 'id'
              ? 'Baca materi gratis, tanya Tutor AI kapan saja, selesaikan kuis 3 soal, lalu raih +2 ABH dan Sertifikat ABHYUDAYAN.'
              : 'Read free lessons, ask the AI Tutor anytime, pass the 3-question quiz, and earn +2 ABH plus an ABHYUDAYAN Certificate.'}
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-300 text-xs font-bold text-amber-950 shrink-0">
          <Coins className="w-4 h-4 text-amber-700" />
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
              className={`bg-white rounded-2xl border p-5 flex flex-col justify-between space-y-4 ${
                active ? 'border-sky-600 bg-sky-50/30' : 'border-slate-200'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-amber-800">{course.level}</span>
                  <span className={certified ? 'font-bold text-emerald-700' : ''}>
                    {certified
                      ? lang === 'id'
                        ? 'Sertifikat Terbit'
                        : 'Certified'
                      : lang === 'id'
                      ? course.durationId
                      : course.durationEn}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {lang === 'id' ? course.titleId : course.titleEn}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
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
                className={`w-full py-3 px-4 text-xs sm:text-sm font-bold rounded-xl transition-colors cursor-pointer min-h-[44px] ${
                  active
                    ? 'bg-sky-700 text-white'
                    : 'bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300'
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
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <p className="text-xs font-semibold text-sky-800">
              {activeCourse.instructorLayer} · {activeCourse.languageLabel}
            </p>
            <h3 className="font-display text-xl font-bold text-slate-900 mt-1">
              {lang === 'id' ? activeCourse.titleId : activeCourse.titleEn}
            </h3>
          </div>
          <BookOpen className="w-6 h-6 text-amber-700 shrink-0" />
        </div>

        <div className="bg-[#FDFCF9] border border-slate-200 rounded-xl p-4 sm:p-5 space-y-2">
          <p className="text-xs font-bold text-slate-500">
            {lang === 'id' ? 'Ringkasan Materi Inti' : 'Core Lesson Material'}
          </p>
          <p className="text-sm text-slate-800 leading-relaxed">
            {lang === 'id' ? activeCourse.summaryId : activeCourse.summaryEn}
          </p>
        </div>

        {/* Interactive AI Tutor */}
        <div className="bg-sky-50/60 border border-sky-200 rounded-xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-extrabold text-sky-900">
              <GraduationCap className="w-4 h-4 text-sky-700" />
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
                className="px-3 py-1.5 text-xs font-semibold text-sky-900 bg-white hover:bg-sky-100 border border-sky-200 rounded-lg cursor-pointer text-left"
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
              className="flex-1 px-3.5 py-2.5 text-xs sm:text-sm bg-white border border-sky-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
            <button
              type="submit"
              disabled={tutorLoading}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-bold text-white bg-sky-700 hover:bg-sky-800 disabled:bg-slate-400 rounded-xl cursor-pointer shrink-0"
            >
              {tutorLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{lang === 'id' ? 'Tanya Tutor AI' : 'Ask Tutor AI'}</span>
            </button>
          </form>

          {tutorError && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{tutorError}</span>
            </div>
          )}

          {tutorAnswer && (
            <div className="bg-white border border-sky-200 rounded-xl p-3.5 text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-line">
              {tutorAnswer}
            </div>
          )}
        </div>

        {/* 3-Question Quiz */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-display text-base font-bold text-slate-900">
              {lang === 'id'
                ? 'Kuis 3 Soal — Raih +2 ABH & Sertifikat ABHYUDAYAN'
                : '3-Question Quiz — Earn +2 ABH & ABHYUDAYAN Certificate'}
            </h4>
            {typeof lastScore === 'number' && (
              <span className="font-mono-tabular text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800">
                {lang === 'id' ? `Skor Terakhir: ${lastScore}/3` : `Last Score: ${lastScore}/3`}
              </span>
            )}
          </div>

          <div className="space-y-4">
            {activeCourse.quiz.map((q, qIdx) => {
              const picked = courseAnswers[qIdx];
              const options = lang === 'id' ? q.optionsId : q.optionsEn;
              return (
                <div
                  key={q.questionId}
                  className="bg-[#FDFCF9] border border-slate-200 rounded-xl p-4 space-y-2.5"
                >
                  <p className="text-sm font-bold text-slate-900">
                    {qIdx + 1}. {lang === 'id' ? q.questionId : q.questionEn}
                  </p>
                  <div className="space-y-2">
                    {options.map((opt, optIdx) => {
                      const isSelected = picked === optIdx;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handleSelectOption(qIdx, optIdx)}
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors cursor-pointer min-h-[44px] ${
                            isSelected
                              ? 'bg-sky-50 border-sky-600 text-sky-950 font-semibold'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-amber-400'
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
          <div className="bg-gradient-to-br from-amber-50 via-white to-emerald-50 border-2 border-amber-300 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-[#FFD700] text-amber-950 flex items-center justify-center shrink-0">
                <Award className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{lang === 'id' ? 'Sertifikat ABHYUDAYAN Resmi' : 'Official ABHYUDAYAN Certificate'}</span>
                </div>
                <p className="font-display text-lg font-bold text-slate-900">
                  {citizenName} — {lang === 'id' ? activeCourse.titleId : activeCourse.titleEn}
                </p>
                <p className="text-xs text-emerald-800 font-semibold">
                  {lang === 'id'
                    ? 'Lulus Kuis · Hadiah +2 ABH telah dikirim & tercatat permanen di ABHYUDAYA SCAN.'
                    : 'Quiz Passed · +2 ABH reward credited & permanently recorded on ABHYUDAYA SCAN.'}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={!allAnswered}
            onClick={handleSubmitQuiz}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 text-sm font-bold text-amber-950 bg-[#FFD700] hover:bg-amber-400 disabled:bg-slate-200 disabled:text-slate-500 rounded-xl transition-colors cursor-pointer min-h-[48px]"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {allAnswered
                ? lang === 'id'
                  ? 'Periksa Jawaban & Klaim +2 ABH + Sertifikat ABHYUDAYAN'
                  : 'Submit Quiz & Claim +2 ABH + ABHYUDAYAN Certificate'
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
