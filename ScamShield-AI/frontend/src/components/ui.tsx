import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { FONT_SIZES, useI18n, type FontSize, type Lang } from "../i18n.ts";

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`min-w-0 rounded-3xl border border-line bg-white p-4 sm:p-5 ${className}`}>{children}</section>;
}

export function PageTitle({ eyebrow, title, text }: { eyebrow?: string; title: string; text?: string }) {
  return (
    <header className="min-w-0">
      {eyebrow && <p className="text-base font-extrabold tracking-wide text-teal-dark">{eyebrow}</p>}
      <h1 className="mt-2 text-4xl font-extrabold leading-tight break-words text-navy">{title}</h1>
      {text && <p className="mt-3 text-xl leading-snug break-words">{text}</p>}
    </header>
  );
}

export function PrimaryLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-teal px-4 text-center text-lg font-bold text-white no-underline">
      {children}
    </Link>
  );
}

export function LanguageSwitch() {
  const { lang, setLang, t } = useI18n();
  const current: Lang = lang === "si" ? "si" : "en";
  const options: { id: Lang; label: string }[] = [
    { id: "en", label: "English" },
    { id: "si", label: "සිංහල" },
  ];

  return (
    <div className="flex shrink-0 rounded-xl bg-white p-0.5 sm:rounded-2xl sm:p-1" role="group" aria-label={t.switchLanguage}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={current === option.id}
          aria-label={option.label}
          className={`h-9 min-w-8 whitespace-nowrap rounded-lg px-1.5 text-sm font-bold sm:h-12 sm:min-w-0 sm:rounded-xl sm:px-3 sm:text-base ${current === option.id ? "bg-navy text-white" : "bg-white text-navy"}`}
          onClick={() => setLang(option.id)}
        >
          <span className="sm:hidden">{option.id === "en" ? "EN" : "සිං"}</span>
          <span className="hidden sm:inline">{option.label}</span>
        </button>
      ))}
    </div>
  );
}

export function TextSizeButton() {
  const { fontSize, setFontSize, t } = useI18n();
  const index = FONT_SIZES.indexOf(fontSize);

  function step(direction: -1 | 1) {
    const next = FONT_SIZES[index + direction];
    if (next) setFontSize(next as FontSize);
  }

  return (
    <div className="flex shrink-0 items-center rounded-xl bg-white p-0.5 sm:rounded-2xl sm:p-1" role="group" aria-label={t.largerText}>
      <button
        type="button"
        className="grid h-9 w-9 place-items-center rounded-lg text-base font-bold text-navy disabled:opacity-40 sm:h-12 sm:w-12 sm:rounded-xl sm:text-xl"
        aria-label={t.smallerText}
        disabled={index <= 0}
        onClick={() => step(-1)}
      >
        A−
      </button>
      <span className="sr-only" aria-live="polite">
        {t.textSizeValue} {fontSize}
      </span>
      <span className="hidden min-w-12 text-center text-base font-bold text-navy sm:inline" aria-hidden="true">
        {fontSize}
      </span>
      <button
        type="button"
        className="grid h-9 w-9 place-items-center rounded-lg text-base font-bold text-navy disabled:opacity-40 sm:h-12 sm:w-12 sm:rounded-xl sm:text-xl"
        aria-label={t.largerText}
        aria-pressed={fontSize > 18}
        disabled={index >= FONT_SIZES.length - 1}
        onClick={() => step(1)}
      >
        A+
      </button>
    </div>
  );
}

export function LoadingStatus({ label }: { label: string }) {
  return (
    <div role="status" aria-live="polite" className="mt-3 flex min-h-12 items-center gap-3 rounded-xl border border-navy bg-mist px-3 py-3 font-bold text-navy">
      <span className="loader shrink-0" aria-hidden="true" />
      <span className="min-w-0 break-words">{label}</span>
    </div>
  );
}
