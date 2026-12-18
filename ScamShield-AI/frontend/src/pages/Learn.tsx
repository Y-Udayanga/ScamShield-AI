import { lessons, useI18n } from "../i18n.ts";

export default function Learn() {
  const { lang, t } = useI18n();

  return (
    <div className="grid gap-4">
      <section>
        <h1 className="text-4xl font-extrabold leading-tight">{t.learnTitle}</h1>
        <p className="mt-3 text-xl">{t.learnIntro}</p>
      </section>
      {lessons[lang].map((lesson) => (
        <article key={lesson.title} className="rounded-3xl border border-line bg-white p-5">
          <h2 className="text-2xl font-bold">{lesson.title}</h2>
          <p className="mt-2">{lesson.text}</p>
        </article>
      ))}
      <section className="rounded-3xl bg-mist p-5">
        <h2 className="text-2xl font-bold">{t.three}</h2>
        <ol className="mt-3 list-decimal space-y-3 pl-6">
          <li>{t.r1}</li>
          <li>{t.r2}</li>
          <li>{t.r3}</li>
        </ol>
      </section>
    </div>
  );
}
