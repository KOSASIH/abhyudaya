import React, { useState } from 'react';
import { Award, BookOpen, CheckCircle2 } from 'lucide-react';
import { useAbhyudaya } from '../../context/AbhyudayaContext';

export const EduTab: React.FC = () => {
  const { lang, eduCourses, earnedCertificates, completeEduCourse } = useAbhyudaya();
  const [activeCourseId, setActiveCourseId] = useState<string | null>(eduCourses[0].id);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  const activeCourse = eduCourses.find((c) => c.id === activeCourseId) ?? eduCourses[0];
  const isEarned = earnedCertificates.includes(activeCourse.id);
  const chosenOption = selectedAnswers[activeCourse.id];
  const isCorrect = chosenOption === activeCourse.correctIndex;

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <h2 className="font-display text-xl font-bold text-slate-900">
          {lang === 'id'
            ? 'ABHYUDAYA EDU — Sekolah Dunia Gratis'
            : 'ABHYUDAYA EDU — Free Global School'}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">
          {lang === 'id'
            ? 'Pilih salah satu kelas gratis di bawah ini, mulai belajar, dan dapatkan ijazah blockchain gratis.'
            : 'Select any free class below, start learning, and earn a free blockchain diploma.'}
        </p>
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
                  <span>{certified ? (lang === 'id' ? 'Lulus' : 'Completed') : (lang === 'id' ? course.durationId : course.durationEn)}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {lang === 'id' ? course.titleId : course.titleEn}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {lang === 'id' ? course.summaryId : course.summaryEn}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveCourseId(course.id)}
                className={`w-full py-2.5 px-4 text-xs sm:text-sm font-semibold rounded-xl transition-colors cursor-pointer ${
                  active
                    ? 'bg-sky-700 text-white'
                    : 'bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300'
                }`}
              >
                {lang === 'id' ? 'Mulai Belajar Gratis' : 'Start Free Class'}
              </button>
            </article>
          );
        })}
      </div>

      {/* Active Class Workspace */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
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

        <p className="text-sm text-slate-700 leading-relaxed">
          {lang === 'id' ? activeCourse.summaryId : activeCourse.summaryEn}
        </p>

        <div className="bg-[#FDFCF9] border border-slate-200 rounded-xl p-5 space-y-3">
          <p className="text-xs font-semibold text-slate-500">
            {lang === 'id' ? 'Latihan Singkat untuk Ijazah Gratis' : 'Quick Check for Free Diploma'}
          </p>
          <p className="text-sm font-semibold text-slate-900">
            {lang === 'id' ? activeCourse.questionId : activeCourse.questionEn}
          </p>
          <div className="space-y-2">
            {(lang === 'id' ? activeCourse.optionsId : activeCourse.optionsEn).map((opt, idx) => {
              const picked = chosenOption === idx;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() =>
                    setSelectedAnswers((prev) => ({ ...prev, [activeCourse.id]: idx }))
                  }
                  className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm cursor-pointer ${
                    picked
                      ? idx === activeCourse.correctIndex
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold'
                        : 'bg-amber-50 border-amber-500 text-amber-950'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-sky-400'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        {isEarned ? (
          <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex items-center gap-3 text-amber-950">
            <Award className="w-6 h-6 text-amber-700 shrink-0" />
            <div className="text-xs sm:text-sm">
              <p className="font-bold">
                {lang === 'id' ? 'Ijazah Gratis Terverifikasi di ABHYUDAYA SCAN' : 'Free Diploma Verified on ABHYUDAYA SCAN'}
              </p>
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={!isCorrect}
            onClick={() => completeEduCourse(activeCourse)}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:bg-slate-300 disabled:text-slate-500 rounded-xl transition-colors cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {isCorrect
                ? lang === 'id'
                  ? 'Selesaikan Kelas & Terbitkan Ijazah Gratis'
                  : 'Complete Class & Issue Free Diploma'
                : lang === 'id'
                ? 'Pilih Jawaban Tepat untuk Lulus'
                : 'Select Correct Answer to Complete'}
            </span>
          </button>
        )}
      </div>
    </div>
  );
};
