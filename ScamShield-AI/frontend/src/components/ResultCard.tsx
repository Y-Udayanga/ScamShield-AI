import { useEffect, useRef, useState } from "react";
import { categoryLabel, riskLabel, signalLabel, useI18n } from "../i18n.ts";
import type { ScanResult } from "../types.ts";

const tone: Record<ScanResult["risk"], string> = {
  critical: "border-red-700 bg-red-50",
  high: "border-red-700 bg-red-50",
  medium: "border-amber-700 bg-amber-50",
  low: "border-teal bg-mist",
  inconclusive: "border-slate-500 bg-white",
};

export default function ResultCard({
  result,
  onAgain,
  onReview,
}: {
  result: ScanResult;
  onAgain: () => void;
  onReview: (text: string) => void;
}) {
  const { lang, t } = useI18n();
  const sectionRef = useRef<HTMLElement>(null);
  const [shareStatus, setShareStatus] = useState("");
  const [ocrText, setOcrText] = useState(result.extracted_text);

  useEffect(() => {
    sectionRef.current?.focus();
    sectionRef.current?.scrollIntoView({ block: "start" });
  }, []);
  const signals = result.signals.length
    ? result.signals.map((key) => signalLabel[key]?.[lang] ?? key)
    : [t.noSignals];
  const status =
    (result.status === "ai" ? `${t.ai} · ${result.model}` : result.status === "rules_only" ? t.rules : t.noImage) +
    (result.ocr_uncertain ? ` · ${t.uncertain}` : "");

  async function share() {
    const summary = [ "ScamShield AI", riskLabel[result.risk][lang], categoryLabel[result.category][lang], ...signals, t.r1, t.r2, t.r3, t.foot ].join("\n");
    try {
      if (navigator.share) {
        await navigator.share({ text: summary });
        setShareStatus("");
      } else {
        await navigator.clipboard.writeText(summary);
        setShareStatus(t.copied);
      }
    } catch {
      setShareStatus(t.shareFailed);
    }
  }

  return (
    <section
      ref={sectionRef}
      tabIndex={-1}
      aria-live="polite"
      className={`mt-6 rounded-3xl border-t-8 border p-5 outline-none ${tone[result.risk]}`}
    >
      <p className="text-sm font-extrabold tracking-widest text-teal">{t.assessment}</p>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
        <h2 className="text-3xl font-extrabold leading-tight">{riskLabel[result.risk][lang]}</h2>
        <span className="rounded-lg bg-white px-3 py-2 font-bold">{categoryLabel[result.category][lang]}</span>
      </div>
      <p className="mt-3">{status}</p>
      {result.status !== "image_unavailable" && (
        <p className="text-slate-700">{`${t.score}${result.score}/100`}</p>
      )}
      <h3 className="mt-4 text-xl font-bold">{t.signs}</h3>
      <ul className="mt-2 list-disc space-y-2 pl-6">
        {signals.map((item, index) => (
          <li key={`${index}-${item}`} className="break-words">
            {item}
          </li>
        ))}
      </ul>
      {result.phrases.length > 0 && (
        <>
          <h3 className="mt-4 text-xl font-bold">{t.phrases}</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {result.phrases.map((phrase, index) => (
              <li key={`${index}-${phrase}`} className="max-w-full break-words rounded-lg bg-amber-100 px-3 py-2 text-amber-950">
                {phrase}
              </li>
            ))}
          </ul>
        </>
      )}
      {result.urls.length > 0 && (
        <>
          <h3 className="mt-4 text-xl font-bold">{t.urls}</h3>
          <ul className="mt-2 space-y-2">
            {result.urls.map((url) => (
              <li key={url} className="break-all rounded-lg bg-white px-3 py-2">
                {url}
              </li>
            ))}
          </ul>
        </>
      )}
      {result.extracted_text && (
        <div className="mt-4">
          <h3 className="text-xl font-bold">{t.ocr}</h3>
          <p>{t.review}</p>
          <textarea
            className="mt-2 min-h-32 w-full rounded-xl border border-slate-400 bg-white p-3"
            value={ocrText}
            maxLength={2500}
            aria-label={t.ocr}
            onChange={(event) => setOcrText(event.target.value)}
          />
          <button type="button" className="mt-2 min-h-12 rounded-xl border border-line bg-white px-4 font-bold" onClick={() => onReview(ocrText)}>
            {t.edit}
          </button>
        </div>
      )}
      <div className="mt-4 rounded-2xl bg-white p-4">
        <h3 className="text-xl font-bold">{t.next}</h3>
        <ul className="mt-2 list-disc space-y-2 pl-6">
          <li>{t.r1}</li>
          <li>{t.r2}</li>
          <li>{t.r3}</li>
        </ul>
      </div>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <button type="button" className="min-h-12 flex-1 rounded-xl border border-line bg-white px-4 font-bold" onClick={share}>
          {t.share}
        </button>
        <button type="button" className="min-h-12 flex-1 rounded-xl bg-teal px-4 font-bold text-white" onClick={onAgain}>
          {t.again}
        </button>
      </div>
      <p role="status" className="mt-3 font-bold">
        {shareStatus}
      </p>
    </section>
  );
}
