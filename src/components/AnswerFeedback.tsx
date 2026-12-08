import { UI_TEXT, type Locale } from "@/lib/i18n";

type AnswerFeedbackProps = {
  isVisible: boolean;
  isCorrect: boolean;
  correctAnswer: string;
  locale: Locale;
};

// The live region is always rendered so screen readers announce the text
// as soon as it appears after a click.
export function AnswerFeedback({ isVisible, isCorrect, correctAnswer, locale }: AnswerFeedbackProps) {
  return (
    <div aria-live="polite" className="mt-6 min-h-14">
      {isVisible && (
        <p
          className={`rounded-2xl border-[3px] border-ink px-4 py-3 text-lg font-bold ${
            isCorrect ? "bg-green-200 text-green-900" : "bg-red-200 text-red-900"
          }`}
        >
          {isCorrect ? UI_TEXT.correct[locale] : `${UI_TEXT.wrong[locale]} ${correctAnswer}`}
        </p>
      )}
    </div>
  );
}
