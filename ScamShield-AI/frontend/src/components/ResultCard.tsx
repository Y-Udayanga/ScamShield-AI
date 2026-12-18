import { useEffect, useRef, useState } from "react";
import { CircleHelp, Share2, ShieldAlert, ShieldCheck } from "lucide-react";
import { usePageCopy } from "../content.ts";
import HighlightedText from "./HighlightedText.tsx";
import { categoryLabel, riskLabel, signalLabel, useI18n } from "../i18n.ts";
import type { ScanResult } from "../types.ts";

const tone: Record<ScanResult["risk"], string> = {
  critical: "border-red-700 bg-red-50 text-red-950",
  high: "border-red-700 bg-red-50 text-red-950",
  medium: "border-amber-700 bg-amber-50 text-amber-950",
  low: "border-teal bg-mist text-ink",
  inconclusive: "border-navy bg-white text-ink",
};

export default function ResultCard({
  result,
  sourceText,
  onAgain,
  onReview,
}: {
  result: ScanResult;
  sourceText: string;
  onAgain: () => void;
  onReview: (text: string) => void;
}) {
  const { lang, t } = useI18n();
  const copy = usePageCopy();
  const sectionRef = useRef<HTMLElement>(null);
  const [shareStatus, setShareStatus] = useState("");
  const [ocrText, setOcrText] = useState(result.extracted_text);
  const reasons = result.signals.length ? result.signals.map((key) => signalLabel[key]?.[lang] ?? key) : [t.noSignals];
  const status =
    (result.status === "ai" ? `${t.ai} · ${result.model}` : result.status === "rules_only" ? t.rules : t.noImage) +
    (result.ocr_uncertain ? ` · ${t.uncertain}` : "");
  const markedText = sourceText || result.extracted_text;

  useEffect(() => {
    sectionRef.current?.focus();
  }, []);

  async function share() {
    const summary = [
      "ScamShield AI",
      riskLabel[result.risk][lang],
      categoryLabel[result.category][lang],
      ...reasons,
      ...copy.instructions[result.risk],
      t.foot,
    ].join("\n");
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
    <article ref={sectionRef} tabIndex={-1} aria-live="polite" className="grid min-w-0 gap-4 outline-none">
      <section className={`rounded-3xl border-t-8 border p-4 sm:p-5 ${tone[result.risk]}`}>
        <p className="text-base font-extrabold tracking-wide">{t.assessment}</p>
        <div className="mt-3 flex items-start gap-3">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white" aria-hidden="true">
            {result.risk === "low" ? <ShieldCheck className="text-teal" /> : result.risk === "medium" ? <ShieldAlert className="text-amber-700" /> : result.risk === "inconclusive" ? <CircleHelp className="text-navy" /> : <ShieldAlert className="text-red-800" />}
          </span>
          <h1 className="min-w-0 text-3xl font-extrabold leading-tight break-words sm:text-4xl">{riskLabel[result.risk][lang]}</h1>
        </div>
        <p className="mt-4 inline-flex max-w-full rounded-xl bg-white px-3 py-2 font-bold break-words">{categoryLabel[result.category][lang]}</p>
        <p className="mt-2 break-words">{status}</p>
        {result.status !== "image_unavailable" && (
          <div className={`mt-4 ${result.risk === "critical" || result.risk === "high" ? "risk-hot" : result.risk === "medium" ? "risk-warm" : "risk-calm"}`}>
            <p className="font-bold">{`${copy.scoreHint}: ${result.score}/100`}</p>
            <meter className="mt-2" min={0} max={100} value={result.score} aria-label={copy.scoreHint} />
          </div>
        )}
      </section>

      {markedText.trim() && (
        <section className="min-w-0 rounded-3xl border border-line bg-white p-4 sm:p-5">
          <h2 className="text-2xl font-bold">{copy.yourMessage}</h2>
          <p className="mt-3 break-words whitespace-pre-wrap">
            <HighlightedText text={markedText} phrases={result.phrases} />
          </p>
        </section>
      )}

      <section className="min-w-0 rounded-3xl border border-line bg-white p-4 sm:p-5">
        <h2 className="text-2xl font-bold">{t.signs}</h2>
        <ul className="mt-3 list-disc space-y-2 pl-6">
          {reasons.map((item, index) => (
            <li key={`${index}-${item}`} className="break-words">
              {item}
            </li>
          ))}
        </ul>
        {result.phrases.length > 0 && (
          <>
            <h3 className="mt-5 text-xl font-bold">{t.phrases}</h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {result.phrases.map((phrase, index) => (
                <li key={`${index}-${phrase}`} className="max-w-full break-words rounded-lg bg-amber-100 px-3 py-2 font-bold text-amber-950">
                  {phrase}
                </li>
              ))}
            </ul>
          </>
        )}
        {result.urls.length > 0 && (
          <>
            <h3 className="mt-5 text-xl font-bold">{t.urls}</h3>
            <ul className="mt-2 space-y-2">
              {result.urls.map((url) => (
                <li key={url} className="break-all rounded-lg bg-paper px-3 py-2">
                  {url}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {(result.extracted_text || result.ocr_uncertain || result.status === "image_unavailable") && (
        <section className="min-w-0 rounded-3xl border border-line bg-white p-4 sm:p-5">
          <h2 className="text-2xl font-bold">{result.status === "image_unavailable" ? t.noImage : t.ocr}</h2>
          <p className="mt-2">{result.ocr_uncertain ? t.uncertain : t.review}</p>
          <textarea
            className="mt-3 min-h-32 w-full max-w-full rounded-xl border border-slate-400 bg-white p-3"
            value={ocrText}
            maxLength={4000}
            aria-label={t.ocr}
            onChange={(event) => setOcrText(event.target.value)}
          />
          <button type="button" className="mt-3 min-h-12 w-full rounded-xl border border-line bg-white px-4 font-bold sm:w-auto" onClick={() => onReview(ocrText)}>
            {t.edit}
          </button>
        </section>
      )}

      <section className="min-w-0 rounded-3xl bg-navy p-4 text-white sm:p-5">
        <h2 className="text-2xl font-bold">{copy.instructionsTitle}</h2>
        <ol className="mt-3 list-decimal space-y-3 pl-6">
          {copy.instructions[result.risk].map((step) => (
            <li key={step} className="break-words">
              {step}
            </li>
          ))}
        </ol>
      </section>

      <div className="grid gap-3 sm:grid-cols-2">
        <button type="button" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-navy bg-white px-4 font-bold text-navy" onClick={() => void share()}>
          <Share2 aria-hidden="true" />
          {copy.shareFamily}
        </button>
        <button type="button" className="min-h-14 rounded-2xl bg-teal px-4 font-bold text-white" onClick={onAgain}>
          {copy.scanAnother}
        </button>
      </div>
      <p role="status" className="font-bold break-words">
        {shareStatus}
      </p>
    </article>
  );
}
