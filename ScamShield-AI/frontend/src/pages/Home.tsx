import { Mail, MessageCircle, Smartphone } from "lucide-react";
import { Link } from "react-router-dom";
import { useI18n } from "../i18n.ts";

export default function Home() {
  const { t } = useI18n();
  const channels = [
    { icon: Smartphone, title: t.smsTitle, body: t.smsBody },
    { icon: MessageCircle, title: t.waTitle, body: t.waBody },
    { icon: Mail, title: t.emailTitle, body: t.emailBody },
  ];

  return (
    <div className="grid gap-6">
      <section className="max-w-3xl">
        <p className="text-sm font-extrabold tracking-widest text-teal">{t.tag}</p>
        <h1 className="mt-2 text-4xl font-extrabold leading-tight sm:text-5xl">{t.hero}</h1>
        <p className="mt-3 text-xl">{t.intro}</p>
        <p className="mt-4 rounded-2xl border-l-4 border-teal bg-mist px-4 py-3">
          <strong>{t.stop}</strong> {t.stopdesc}
        </p>
        <Link to="/check" className="mt-5 inline-flex min-h-14 items-center rounded-2xl bg-teal px-6 text-lg font-bold text-white no-underline">
          {t.start}
        </Link>
      </section>
      <section className="grid gap-4 md:grid-cols-3">
        {channels.map((item) => {
          const Icon = item.icon;
          return (
            <article key={item.title} className="rounded-3xl border border-line bg-white p-5">
              <Icon aria-hidden="true" className="text-teal" />
              <h2 className="mt-3 text-2xl font-bold">{item.title}</h2>
              <p className="mt-2">{item.body}</p>
            </article>
          );
        })}
      </section>
      <section className="rounded-3xl border border-line bg-white p-5">
        <h2 className="text-2xl font-bold">{t.howTitle}</h2>
        <ol className="mt-3 list-decimal space-y-3 pl-6">
          <li>{t.how1}</li>
          <li>{t.how2}</li>
          <li>{t.how3}</li>
        </ol>
      </section>
      <section className="rounded-3xl border border-line bg-white p-5">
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
