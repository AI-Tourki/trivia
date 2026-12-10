import { UI_TEXT, type Locale, type LocalizedText } from "@/lib/i18n";
import { CartoonButton } from "@/components/CartoonButton";

type AiQuizErrorProps = {
  locale: Locale;
  code: number;
  error: string;
  onTryAgain: () => void;
  onChangeTopic: () => void;
  onPlayLive: () => void;
};

// The friendly sentence depends on what went wrong; the raw code stays visible in small text for debugging.
function messageFor(code: number, error: string): LocalizedText {
  if (error === "daily_limit") return UI_TEXT.aiDailyLimit;
  if (code === 429) return UI_TEXT.aiBusy;
  if (code === 422) return UI_TEXT.aiMessy;
  if (code === 504) return UI_TEXT.aiTimeout;
  return UI_TEXT.aiFailed;
}

export function AiQuizError({ locale, code, error, onTryAgain, onChangeTopic, onPlayLive }: AiQuizErrorProps) {
  // Retrying can't work until the daily reset, so offer live questions instead.
  const dailyLimit = error === "daily_limit";
  return (
    <section role="alert" className="rounded-3xl border-[3px] border-ink bg-white p-8 text-center shadow-cartoon-lg">
      <p aria-hidden="true" className="text-6xl">
        🤖
      </p>
      <h2 className="mt-4 text-2xl font-bold text-ink">{UI_TEXT.aiErrorTitle[locale]}</h2>
      <p className="mt-2 text-lg leading-relaxed text-ink/80">{messageFor(code, error)[locale]}</p>
      <div className="mt-8 flex flex-col items-center gap-4">
        {dailyLimit ? (
          <CartoonButton onClick={onPlayLive}>{UI_TEXT.aiPlayLive[locale]}</CartoonButton>
        ) : (
          <CartoonButton onClick={onTryAgain}>🔄 {UI_TEXT.tryAgainButton[locale]}</CartoonButton>
        )}
        <button
          type="button"
          onClick={onChangeTopic}
          className="min-h-11 rounded-full px-4 font-semibold text-sky-800 underline underline-offset-4 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-400"
        >
          {UI_TEXT.aiChangeTopic[locale]}
        </button>
      </div>
      <p dir="ltr" className="mt-6 font-mono text-xs text-ink/50">
        {UI_TEXT.aiStatusCode[locale]}: {code} ({error})
      </p>
    </section>
  );
}
