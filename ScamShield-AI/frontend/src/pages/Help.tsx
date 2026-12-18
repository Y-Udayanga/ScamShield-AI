import { KeyRound, Landmark, Link2, Phone, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import OfficialLinks from "../components/OfficialLinks.tsx";
import { usePageCopy } from "../content.ts";
import { PageTitle } from "../components/ui.tsx";
import { useI18n } from "../i18n.ts";

const situationIcons: LucideIcon[] = [Link2, Landmark, KeyRound, Wallet];

export default function Help() {
  const { lang } = useI18n();
  const copy = usePageCopy();

  return (
    <div className="grid min-w-0 gap-4">
      <PageTitle title={copy.emergencyTitle} text={copy.emergencyIntro} />
      <Link to="/recover" className="inline-flex min-h-14 items-center justify-center rounded-2xl bg-red-800 px-4 text-center text-lg font-bold text-white no-underline">
        {lang === "si" ? "මට සිදු වූ දේ තෝරන්න" : "Choose what already happened"}
      </Link>
      {copy.situations.map((situation, index) => {
        const Icon = situationIcons[index] ?? Phone;
        return (
          <article key={situation.title} className="min-w-0 rounded-3xl border border-red-200 bg-red-50 p-4 sm:p-5">
            <h2 className="flex items-start gap-3 text-2xl font-bold break-words text-red-950">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white text-red-800" aria-hidden="true">
                <Icon />
              </span>
              <span className="min-w-0 pt-1">{situation.title}</span>
            </h2>
            <ol className="mt-4 list-decimal space-y-3 pl-6 text-lg">
              {situation.steps.map((step) => (
                <li key={step} className="break-words">
                  {step}
                </li>
              ))}
            </ol>
          </article>
        );
      })}
      <section className="min-w-0 rounded-3xl border border-line bg-white p-4 sm:p-5">
        <h2 className="flex items-center gap-2 text-2xl font-bold text-navy">
          <Phone aria-hidden="true" className="text-teal" />
          {copy.officialTitle}
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-6 text-lg">
          {copy.official.map((item) => (
            <li key={item} className="break-words">
              {item}
            </li>
          ))}
        </ul>
        <OfficialLinks lang={lang} />
      </section>
    </div>
  );
}
