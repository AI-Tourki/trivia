import { UI_TEXT, type Locale } from "@/lib/i18n";

type ScoreBoardProps = {
  score: number;
  totalQuestions: number;
  answeredCount: number;
  locale: Locale;
};

export function ScoreBoard({ score, totalQuestions, answeredCount, locale }: ScoreBoardProps) {
  const progressPercent = (answeredCount / totalQuestions) * 100;

  return (
    <div className="rounded-2xl border-[3px] border-ink bg-white px-4 py-3 shadow-cartoon">
      <div className="flex items-center justify-between gap-4">
        <span className="text-lg font-bold text-ink">⭐ {UI_TEXT.score[locale]}</span>
        <span dir="ltr" className="text-2xl font-extrabold text-ink" aria-live="polite">
          {score} / {totalQuestions}
        </span>
      </div>
      <div
        className="mt-2 h-3 overflow-hidden rounded-full border-2 border-ink bg-sky-100"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={totalQuestions}
        aria-valuenow={answeredCount}
      >
        <div
          className="h-full bg-sky-400 transition-all duration-300 ease-in-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  );
}
