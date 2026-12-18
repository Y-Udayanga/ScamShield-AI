import { Link, useLocation, useNavigate } from "react-router-dom";
import ResultCard from "../components/ResultCard.tsx";
import { usePageCopy } from "../content.ts";
import type { AnalysisReport } from "../types.ts";

type ResultState = { result?: AnalysisReport; sourceText?: string };

export default function Result() {
  const copy = usePageCopy();
  const navigate = useNavigate();
  const state = (useLocation().state ?? null) as ResultState | null;
  if (!state?.result) {
    return (
      <section className="rounded-3xl border border-line bg-white p-5">
        <h1 className="text-3xl font-extrabold text-navy">{copy.noResultTitle}</h1>
        <p className="mt-3 break-words">{copy.noResult}</p>
        <Link to="/check" className="mt-5 inline-flex min-h-14 items-center justify-center rounded-2xl bg-teal px-5 font-bold text-white no-underline">
          {copy.checkMessage}
        </Link>
      </section>
    );
  }
  return (
    <ResultCard
      result={state.result}
      sourceText={state.sourceText ?? ""}
      onAgain={() => navigate("/check")}
      onReview={(text) => navigate("/check", { state: { draft: text } })}
    />
  );
}
