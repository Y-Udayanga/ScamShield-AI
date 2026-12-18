import { useEffect, useState } from "react";
import { BookOpen, House, Info, LifeBuoy, ShieldCheck, ShieldPlus } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { checkerReachable } from "../api.ts";
import { usePageCopy } from "../content.ts";
import { useI18n } from "../i18n.ts";
import { LanguageSwitch, TextSizeButton } from "./ui.tsx";

const links = [
  { to: "/", labelKey: "home", end: true, icon: House },
  { to: "/check", labelKey: "checkNav", end: false, icon: ShieldPlus },
  { to: "/learn", labelKey: "learnNav", end: false, icon: BookOpen },
  { to: "/help", labelKey: "helpNav", end: false, icon: LifeBuoy },
] as const;

function navClass({ isActive }: { isActive: boolean }) {
  return `inline-flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-xl border px-2 text-center text-base font-bold leading-tight break-words ${
    isActive ? "border-teal bg-teal text-white" : "border-white/20 bg-white/10 text-white"
  }`;
}

function CheckerNotice() {
  const { t } = useI18n();
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    checkerReachable(controller.signal).then((ok) => {
      if (!controller.signal.aborted) setOffline(!ok);
    });
    return () => controller.abort();
  }, []);

  if (!offline) return null;
  return (
    <p role="status" className="mb-4 rounded-2xl border border-amber-700 bg-amber-50 px-4 py-3 font-bold break-words text-amber-950">
      {t.offline}
    </p>
  );
}

export default function Layout() {
  const { t } = useI18n();
  const copy = usePageCopy();
  const labels = {
    home: t.home,
    checkNav: t.checkNav,
    learnNav: t.learnNav,
    helpNav: t.helpNav,
  };

  return (
    <div className="min-h-screen bg-paper text-ink">
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-20 focus:rounded-xl focus:bg-white focus:px-3 focus:py-2 focus:text-navy">
        {t.skip}
      </a>
      <header className="sticky top-0 z-10 bg-navy pt-[env(safe-area-inset-top)] text-white">
        <div className="mx-auto grid w-full max-w-5xl gap-2 px-3 py-3 sm:flex sm:items-center sm:justify-between sm:px-4">
          <NavLink to="/" className="flex min-w-0 items-center gap-3 font-extrabold text-white no-underline">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-teal text-white" aria-hidden="true">
              <ShieldCheck />
            </span>
            <span className="min-w-0 leading-tight">
              ScamShield AI
              <small className="block text-base font-bold text-mint">Sri Lanka</small>
            </span>
          </NavLink>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <LanguageSwitch />
            <div className="flex justify-center sm:justify-start">
              <TextSizeButton />
            </div>
          </div>
        </div>
        <nav className="mx-auto grid w-full max-w-5xl grid-cols-2 gap-2 px-3 pb-3 sm:grid-cols-5 sm:px-4" aria-label="Main">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink key={link.to} to={link.to} end={link.end} className={navClass}>
                <Icon aria-hidden="true" size={18} className="shrink-0" />
                <span className="min-w-0">{labels[link.labelKey]}</span>
              </NavLink>
            );
          })}
          <NavLink to="/about" className={(state) => `${navClass(state)} col-span-2 sm:col-span-1`}>
            <Info aria-hidden="true" size={18} className="shrink-0" />
            <span className="min-w-0">{copy.aboutNav}</span>
          </NavLink>
        </nav>
      </header>
      <main id="content" className="mx-auto w-full max-w-5xl px-3 pb-8 pt-0 sm:px-4 sm:py-8">
        <CheckerNotice />
        <Outlet />
      </main>
      <footer className="mx-auto w-full max-w-5xl px-3 pb-10 text-center text-base break-words text-slate-700 sm:px-4">
        <p className="font-bold text-navy">{copy.tagline}</p>
        <p className="mt-2">{t.foot}</p>
      </footer>
    </div>
  );
}
