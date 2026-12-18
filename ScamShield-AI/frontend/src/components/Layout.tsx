import { ShieldCheck } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { NEXT_LANG, NEXT_LANG_LABEL, useI18n } from "../i18n.ts";

function navClass({ isActive }: { isActive: boolean }) {
  return `inline-flex min-h-12 items-center rounded-xl border px-4 font-bold ${
    isActive ? "border-teal bg-teal text-white" : "border-line bg-white text-ink"
  }`;
}

export default function Layout() {
  const { t, lang, setLang, large, setLarge } = useI18n();

  return (
    <>
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-20 focus:bg-white focus:px-3 focus:py-2"
      >
        {t.skip}
      </a>
      <header className="sticky top-0 z-10 border-b border-line bg-white">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <NavLink to="/" className="flex items-center gap-3 font-extrabold text-ink no-underline">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-teal text-white" aria-hidden="true">
              <ShieldCheck />
            </span>
            <span>
              ScamShield AI
              <small className="block text-xs font-bold tracking-widest text-teal">SRI LANKA</small>
            </span>
          </NavLink>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="min-h-12 rounded-xl border border-line bg-white px-4 font-bold"
              aria-label={t.switchLanguage}
              onClick={() => setLang(NEXT_LANG[lang])}
            >
              {NEXT_LANG_LABEL[lang]}
            </button>
            <button
              type="button"
              className="min-h-12 rounded-xl border border-line bg-white px-4 font-bold"
              aria-pressed={large}
              onClick={() => setLarge(!large)}
            >
              {t.largerText}
            </button>
          </div>
        </div>
        <nav className="mx-auto flex w-full max-w-5xl flex-wrap gap-2 px-4 pb-4" aria-label="Main">
          <NavLink to="/" end className={navClass}>
            {t.home}
          </NavLink>
          <NavLink to="/check" className={navClass}>
            {t.checkNav}
          </NavLink>
          <NavLink to="/learn" className={navClass}>
            {t.learnNav}
          </NavLink>
          <NavLink to="/help" className={navClass}>
            {t.helpNav}
          </NavLink>
        </nav>
      </header>
      <main id="content" className="mx-auto w-full max-w-5xl px-4 py-8">
        <Outlet />
      </main>
      <footer className="mx-auto w-full max-w-5xl px-4 pb-10 text-center text-base text-slate-700">{t.foot}</footer>
    </>
  );
}
