import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useI18n, type Lang } from "../i18n.ts";

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`min-w-0 rounded-3xl border border-line bg-white p-4 sm:p-5 ${className}`}>{children}</section>;
}

export function PageTitle({ eyebrow, title, text }: { eyebrow?: string; title: string; text?: string }) {
  return (
    <header className="min-w-0">
      {eyebrow && <p className="text-sm font-extrabold tracking-wide text-teal">{eyebrow}</p>}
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
    <div className="flex rounded-2xl bg-white p-1" role="group" aria-label={t.switchLanguage}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={current === option.id}
          className={`min-h-12 rounded-xl px-3 font-bold ${current === option.id ? "bg-navy text-white" : "bg-white text-navy"}`}
          onClick={() => setLang(option.id)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function TextSizeButton() {
  const { large, setLarge, t } = useI18n();
  return (
    <button
      type="button"
      className="min-h-12 min-w-12 rounded-2xl border border-white/30 bg-white px-3 font-bold text-navy"
      aria-pressed={large}
      aria-label={t.largerText}
      onClick={() => setLarge(!large)}
    >
      {large ? "A++" : "A+"}
    </button>
  );
}
