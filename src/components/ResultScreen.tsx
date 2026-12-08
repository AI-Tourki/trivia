import { UI_TEXT, type Locale } from "@/lib/i18n";
import { CartoonButton } from "@/components/CartoonButton";

type ResultScreenProps = {
  score: number;
  totalQuestions: number;
  locale: Locale;
  onPlayAgain: () => void;
};

function getResultMessage(score: number, totalQuestions: number, locale: Locale): string {
  if (score === totalQuestions) return UI_TEXT.perfect[locale];
  if (score >= Math.ceil(totalQuestions / 2)) return UI_TEXT.good[locale];
  return UI_TEXT.tryAgain[locale];
}

export function ResultScreen({ score, totalQuestions, locale, onPlayAgain }: ResultScreenProps) {
  return (
    <section className="animate-pop rounded-3xl border-[3px] border-ink bg-white p-8 text-center shadow-cartoon-lg">
      <p aria-hidden="true" className="text-6xl">
        {score === totalQuestions ? "🏆" : "🎬"}
      </p>
      <h2 className="mt-4 text-2xl font-bold text-ink">{UI_TEXT.finalScore[locale]}</h2>
      <p dir="ltr" className="mt-2 text-6xl font-extrabold text-sky-700">
        {score} / {totalQuestions}
      </p>
      <p className="mt-4 text-lg font-semibold text-ink">{getResultMessage(score, totalQuestions, locale)}</p>
      <CartoonButton className="mt-8" onClick={onPlayAgain}>
        🔄 {UI_TEXT.playAgain[locale]}
      </CartoonButton>
    </section>
  );
}
