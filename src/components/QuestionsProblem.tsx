import { UI_TEXT, type Locale } from "@/lib/i18n";
import { CartoonButton } from "@/components/CartoonButton";

type QuestionsProblemProps = {
  kind: "error" | "empty";
  locale: Locale;
  onTryAgain: () => void;
  onPlayOffline: () => void;
};

const CONTENT = {
  error: { emoji: "😵", title: UI_TEXT.errorTitle, message: UI_TEXT.errorMessage },
  empty: { emoji: "📭", title: UI_TEXT.emptyTitle, message: UI_TEXT.emptyMessage },
};

// Shown instead of the game when questions can't be loaded (error) or none came back (empty).
export function QuestionsProblem({ kind, locale, onTryAgain, onPlayOffline }: QuestionsProblemProps) {
  const { emoji, title, message } = CONTENT[kind];

  return (
    <section role="alert" className="rounded-3xl border-[3px] border-ink bg-white p-8 text-center shadow-cartoon-lg">
      <p aria-hidden="true" className="text-6xl">
        {emoji}
      </p>
      <h2 className="mt-4 text-2xl font-bold text-ink">{title[locale]}</h2>
      <p className="mt-2 text-lg leading-relaxed text-ink/80">{message[locale]}</p>
      <div className="mt-8 flex flex-col items-center gap-4">
        <CartoonButton onClick={onTryAgain}>🔄 {UI_TEXT.tryAgainButton[locale]}</CartoonButton>
        <button
          type="button"
          onClick={onPlayOffline}
          className="min-h-11 rounded-full px-4 font-semibold text-sky-800 underline underline-offset-4 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-400"
        >
          {UI_TEXT.playOffline[locale]}
        </button>
      </div>
    </section>
  );
}
