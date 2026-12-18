import { FileText, Upload } from "lucide-react";
import { Link } from "react-router-dom";
import { topicIcons } from "../components/topicIcons.ts";
import { usePageCopy } from "../content.ts";
import { useI18n } from "../i18n.ts";

export default function Home() {
  const { t, lang } = useI18n();
  const copy = usePageCopy();

  return (
    <div className="grid min-w-0 gap-6">
      <section className="-mx-3 rounded-b-3xl bg-navy px-4 pb-6 pt-2 text-white sm:mx-0 sm:rounded-3xl sm:px-8 sm:py-10">
        <p className="text-base font-extrabold tracking-wide text-mint">{t.tag}</p>
        <h1 className="mt-2 max-w-3xl text-4xl font-extrabold leading-tight break-words sm:text-5xl">{t.hero}</h1>
        <p className="mt-3 max-w-2xl text-xl font-bold leading-snug break-words">{copy.tagline}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Link to="/check?mode=text" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-teal px-4 text-center text-lg font-bold text-white no-underline">
            <FileText aria-hidden="true" />
            {copy.checkMessage}
          </Link>
          <Link to="/check?mode=image" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-white px-4 text-center text-lg font-bold text-navy no-underline">
            <Upload aria-hidden="true" />
            {copy.uploadShot}
          </Link>
        </div>
        <p className="mt-4 max-w-2xl rounded-2xl border-l-4 border-teal bg-white/10 px-4 py-3 text-lg break-words">
          <strong>{t.stop}</strong> {t.stopdesc}
        </p>
        <p className="mt-4 max-w-2xl text-lg break-words text-white">{t.intro}</p>
        <Link to="/recover" className="mt-3 inline-flex min-h-12 items-center font-bold text-white underline">
          {lang === "si" ? "දැනටමත් යමක් සිදු වුණාද? ආපසු ලබා ගැනීමේ පියවර" : "Something already happened? Recovery steps"}
        </Link>
        <p className="mt-3 max-w-2xl text-base break-words text-white">
          {copy.privacyShort}{" "}
          <Link to="/about#privacy" className="inline-flex min-h-12 items-center font-bold text-white underline">
            {copy.privacyMore}
          </Link>
        </p>
      </section>

      <section className="grid gap-3">
        <h2 className="text-2xl font-extrabold text-navy">{copy.categoriesTitle}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {copy.topics.map((topic) => {
            const Icon = topicIcons[topic.id];
            return (
              <Link key={topic.id} to={`/learn#${topic.id}`} className="min-w-0 rounded-3xl border border-line bg-white p-4 text-ink no-underline">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-mist text-teal" aria-hidden="true">
                  <Icon />
                </span>
                <h3 className="mt-3 text-xl font-bold break-words">{topic.title}</h3>
                <p className="mt-2 break-words">{topic.text}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="rounded-3xl border border-line bg-white p-4 sm:p-5">
        <h2 className="text-2xl font-extrabold text-navy">{copy.stepsTitle}</h2>
        <ol className="mt-4 grid gap-4">
          {copy.steps.map((step, index) => (
            <li key={step.title} className="grid grid-cols-[3rem_minmax(0,1fr)] items-start gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-teal text-xl font-extrabold text-white" aria-hidden="true">
                {index + 1}
              </span>
              <span className="min-w-0">
                <span className="block text-xl font-bold break-words">{step.title}</span>
                <span className="mt-1 block break-words">{step.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
