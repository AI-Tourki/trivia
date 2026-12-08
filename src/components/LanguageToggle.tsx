import { UI_TEXT, type Locale } from "@/lib/i18n";

type LanguageToggleProps = {
  locale: Locale;
  onToggle: () => void;
};

export function LanguageToggle({ locale, onToggle }: LanguageToggleProps) {
  const targetLocale: Locale = locale === "ar" ? "en" : "ar";

  return (
    <button
      type="button"
      onClick={onToggle}
      lang={targetLocale}
      className="min-h-11 rounded-full border-[3px] border-ink bg-white px-4 py-1 text-base font-bold text-ink shadow-cartoon transition-all duration-200 ease-in-out hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-400"
    >
      🌐 {UI_TEXT.switchLanguage[locale]}
    </button>
  );
}
