import { useI18n } from "../i18n.ts";

export default function Help() {
  const { t } = useI18n();

  return (
    <div className="grid gap-4">
      <section>
        <h1 className="text-4xl font-extrabold leading-tight">{t.helpTitle}</h1>
        <p className="mt-3 text-xl">{t.helpIntro}</p>
      </section>
      <section className="rounded-3xl border border-line bg-white p-5">
        <h2 className="text-2xl font-bold">{t.already}</h2>
        <p className="mt-2">{t.recovery}</p>
      </section>
      <section className="rounded-3xl border border-red-200 bg-red-50 p-5">
        <h2 className="text-2xl font-bold">{t.emergency}</h2>
        <p className="mt-2">{t.emergencyBody}</p>
      </section>
      <section className="rounded-3xl border border-line bg-white p-5">
        <h2 className="text-2xl font-bold">{t.report}</h2>
        <p className="mt-2">{t.certNote}</p>
        <a
          className="mt-3 inline-flex min-h-12 items-center font-bold text-teal"
          href="https://www.cert.gov.lk/report_incident"
          target="_blank"
          rel="noopener noreferrer"
        >
          {t.report}
        </a>
      </section>
    </div>
  );
}
