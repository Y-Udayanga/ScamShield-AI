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
  { to: "/about", labelKey: "about", end: false, icon: Info },
] as const;

function navClass({ isActive }: { isActive: boolean }) {
  return `inline-flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-xl border px-2 text-center text-base font-bold leading-tight ${
    isActive ? "border-teal bg-teal text-white" : "border-white/20 bg-white/10 text-white"
  }`;
}

function tabClass({ isActive }: { isActive: boolean }) {
  return `grid h-14 min-w-0 grid-rows-[1.25rem_auto] place-items-center content-center gap-0.5 px-0.5 text-center text-[0.7rem] font-bold leading-none ${
    isActive ? "text-white" : "text-white/70"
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
    about: copy.aboutNav,
  };

  return (
    <div className="min-h-screen bg-paper text-ink">
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-20 focus:rounded-xl focus:bg-white focus:px-3 focus:py-2 focus:text-navy">
        {t.skip}
      </a>
      <header className="sticky top-0 z-10 bg-navy pt-[env(safe-area-inset-top)] text-white">
        <div className="mx-auto flex w-full max-w-5xl flex-nowrap items-center gap-1.5 px-2.5 py-2 sm:gap-3 sm:px-4 sm:py-3">
          <NavLink to="/" className="flex min-w-0 flex-1 items-center gap-1.5 font-extrabold text-white no-underline sm:gap-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-teal text-white sm:h-12 sm:w-12 sm:rounded-2xl" aria-hidden="true">
              <ShieldCheck size={18} className="sm:hidden" />
              <ShieldCheck size={22} className="hidden sm:block" />
            </span>
            <span className="min-w-0 truncate text-[0.8125rem] leading-none sm:text-lg sm:leading-tight">
              ScamShield AI
              <small className="hidden text-base font-bold text-mint sm:block">Sri Lanka</small>
            </span>
          </NavLink>
          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <LanguageSwitch />
            <TextSizeButton />
          </div>
        </div>
        <nav className="mx-auto hidden w-full max-w-5xl grid-cols-5 gap-2 px-4 pb-3 sm:grid" aria-label="Main">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink key={link.to} to={link.to} end={link.end} className={navClass}>
                <Icon aria-hidden="true" size={18} className="shrink-0" />
                <span className="min-w-0">{labels[link.labelKey]}</span>
              </NavLink>
            );
          })}
        </nav>
      </header>
      <main id="content" className="mx-auto w-full max-w-5xl px-3 py-4 pb-24 sm:px-4 sm:py-8">
        <CheckerNotice />
        <Outlet />
      </main>
      <footer className="mx-auto w-full max-w-5xl px-3 pb-24 text-center text-base break-words text-slate-700 sm:px-4 sm:pb-10">
        <p className="font-bold text-navy">{copy.tagline}</p>
        <p className="mt-2">{t.foot}</p>
      </footer>
      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-white/15 bg-navy pb-[env(safe-area-inset-bottom)] text-white sm:hidden" aria-label="Main">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink key={link.to} to={link.to} end={link.end} className={tabClass}>
              <Icon aria-hidden="true" size={18} className="shrink-0" />
              <span className="w-full truncate text-center">{labels[link.labelKey]}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
