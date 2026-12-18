import { useEffect, useRef, useState } from "react";
import { CircleHelp, ShieldAlert, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { usePageCopy } from "../content.ts";
import FamilyShare from "./FamilyShare.tsx";
import HighlightedText from "./HighlightedText.tsx";
import VoiceAssistant from "./VoiceAssistant.tsx";
import { categoryLabel, riskLabel, signalLabel, useI18n } from "../i18n.ts";
import { riskKey, type AnalysisReport, type Risk } from "../types.ts";

const tone: Record<Risk, string> = {
  critical: "border-red-700 bg-red-50 text-red-950",
  high: "border-red-700 bg-red-50 text-red-950",
  medium: "border-amber-700 bg-amber-50 text-amber-950",
  low: "border-teal bg-mist text-ink",
  inconclusive: "border-navy bg-white text-ink",
};

function providerText(result: AnalysisReport, labels: { rules: string; limited: string; claude: string; nova: string; noImage: string; uncertain: string }) {
  if (result.ai_limited) {
    return result.analysis_status === "image_unavailable" ? `${labels.limited} ${labels.noImage}` : labels.limited;
  }
  const base =
    result.analysis_status === "image_unavailable"
      ? labels.noImage
      : result.analysis_provider === "anthropic"
        ? `${labels.claude} · ${result.model_used}`
        : result.analysis_provider === "bedrock"
          ? `${labels.nova} · ${result.model_used}`
          : labels.rules;
  return result.extraction_uncertain ? `${base} · ${labels.uncertain}` : base;
}

export default function ResultCard({
  result,
  sourceText,
  onAgain,
  onReview,
}: {
  result: AnalysisReport;
  sourceText: string;
  onAgain: () => void;
  onReview: (text: string) => void;
}) {
  const { lang, t } = useI18n();
  const copy = usePageCopy();
  const sectionRef = useRef<HTMLElement>(null);
  const [ocrText, setOcrText] = useState(result.extracted_text);
  const risk = riskKey(result.risk_level);
  const category = categoryLabel[result.scam_category]?.[lang] ?? result.scam_category;
  const reasons = result.warning_signs.length ? result.warning_signs.map((key) => signalLabel[key]?.[lang] ?? key) : [t.noSignals];
  const summary = lang === "si" ? result.summary_si : result.summary_en;
  const actions = lang === "si" ? result.recommended_actions_si : result.recommended_actions_en;
  const markedText = sourceText || result.extracted_text;
  const showTyping = Boolean(result.extracted_text) || result.extraction_uncertain || result.analysis_status === "image_unavailable";

  useEffect(() => {
    sectionRef.current?.focus();
  }, []);

  return (
    <article ref={sectionRef} tabIndex={-1} aria-live="polite" className="grid min-w-0 gap-4 outline-none">
      <section className={`rounded-3xl border-t-8 border p-4 sm:p-5 ${tone[risk]}`}>
        <p className="text-base font-extrabold tracking-wide">{t.assessment}</p>
        <div className="mt-3 flex items-start gap-3">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white" aria-hidden="true">
            {risk === "low" ? <ShieldCheck className="text-teal" /> : risk === "medium" ? <ShieldAlert className="text-amber-700" /> : risk === "inconclusive" ? <CircleHelp className="text-navy" /> : <ShieldAlert className="text-red-800" />}
          </span>
          <h1 className="min-w-0 text-3xl font-extrabold leading-tight break-words sm:text-4xl">{riskLabel[risk][lang]}</h1>
        </div>
        <p className="mt-4 inline-flex max-w-full rounded-xl bg-white px-3 py-2 font-bold break-words">{category}</p>
        <p className="mt-3 break-words">{summary}</p>
        <p className="mt-2 break-words">{providerText(result, { rules: t.providerRules, limited: t.providerLimited, claude: t.providerClaude, nova: t.providerNova, noImage: t.noImage, uncertain: t.uncertain })}</p>
        {result.analysis_status !== "image_unavailable" && (
          <div className={`mt-4 ${risk === "critical" || risk === "high" ? "risk-hot" : risk === "medium" ? "risk-warm" : "risk-calm"}`}>
            <p className="font-bold">{`${copy.scoreHint}: ${result.risk_score}/100`}</p>
            <meter className="mt-2" min={0} max={100} value={result.risk_score} aria-label={copy.scoreHint} />
          </div>
        )}
      </section>

      {(result.claimed_organization || result.requested_action || result.detected_amounts.length > 0) && (
        <section className="min-w-0 rounded-3xl border border-line bg-white p-4 sm:p-5">
          {result.claimed_organization && (
            <p className="break-words">
              <span className="font-bold">{t.claimedOrg}: </span>
              {result.claimed_organization}
            </p>
          )}
          {result.requested_action && (
            <p className="mt-2 break-words">
              <span className="font-bold">{t.requestedAction}: </span>
              {result.requested_action}
            </p>
          )}
          {result.detected_amounts.length > 0 && (
            <p className="mt-2 break-words">
              <span className="font-bold">{t.amounts}: </span>
              {result.detected_amounts.join(", ")}
            </p>
          )}
        </section>
      )}

      {markedText.trim() && (
        <section className="min-w-0 rounded-3xl border border-line bg-white p-4 sm:p-5">
          <h2 className="text-2xl font-bold">{copy.yourMessage}</h2>
          <p className="mt-3 break-words whitespace-pre-wrap">
            <HighlightedText text={markedText} phrases={result.suspicious_phrases} />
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
        {result.suspicious_phrases.length > 0 && (
          <>
            <h3 className="mt-5 text-xl font-bold">{t.phrases}</h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {result.suspicious_phrases.map((phrase, index) => (
                <li key={`${index}-${phrase}`} className="max-w-full break-words rounded-lg bg-amber-100 px-3 py-2 font-bold text-amber-950">
                  {phrase}
                </li>
              ))}
            </ul>
          </>
        )}
        {result.detected_urls.length > 0 && (
          <>
            <h3 className="mt-5 text-xl font-bold">{t.urls}</h3>
            <ul className="mt-2 space-y-2">
              {result.detected_urls.map((url) => (
                <li key={url} className="break-all rounded-lg bg-paper px-3 py-2">
                  {url}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {showTyping && (
        <section className="min-w-0 rounded-3xl border border-line bg-white p-4 sm:p-5">
          <h2 className="text-2xl font-bold">{result.analysis_status === "image_unavailable" ? t.noImage : t.ocr}</h2>
          <p className="mt-2">{result.extraction_uncertain ? t.uncertain : t.review}</p>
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
          {actions.map((step) => (
            <li key={step} className="break-words">
              {step}
            </li>
          ))}
        </ol>
      </section>

      <VoiceAssistant steps={actions} />
      <FamilyShare risk={riskLabel[risk][lang]} category={category} actions={actions} />
      <Link to="/recover" className="inline-flex min-h-14 items-center justify-center rounded-2xl border border-red-800 bg-red-50 px-4 text-center text-lg font-bold text-red-950 no-underline">
        {lang === "si" ? "දැනටමත් යමක් සිදු වුණාද? ආපසු ලබා ගැනීමේ පියවර" : "Something already happened? Recovery steps"}
      </Link>
      <button type="button" className="min-h-14 rounded-2xl bg-teal px-4 font-bold text-white" onClick={onAgain}>
        {copy.scanAnother}
      </button>
    </article>
  );
}
