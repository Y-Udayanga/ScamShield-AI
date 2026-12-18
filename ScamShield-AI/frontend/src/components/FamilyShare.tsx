import { useState } from "react";
import { Copy, Share2 } from "lucide-react";
import { familySummary } from "../familySummary.ts";
import { useI18n } from "../i18n.ts";

const copy = {
  en: {
    title: "Family protection",
    intro: "Send your family the risk and what to do. The original message, phone numbers, codes and links are left out.",
    heading: "ScamShield AI — family summary",
    note: "This note does not include the original message, phone numbers, codes or links.",
    risk: "Risk level",
    category: "Scam category",
    actions: "Recommended actions",
    preview: "What your family will see",
    share: "Share with family",
    copy: "Copy summary",
    copied: "Summary copied. The original message was not included.",
    shared: "The summary was shared. The original message was not included.",
    cancelled: "",
    failed: "Sharing did not finish. You can still read the summary above to someone you trust.",
  },
  si: {
    title: "පවුලේ ආරක්ෂාව",
    intro: "අවදානම සහ කළ යුතු දේ පවුලට යවන්න. මුල් පණිවිඩය, දුරකථන අංක, කේත සහ සබැඳි ඇතුළත් නොවේ.",
    heading: "ScamShield AI — පවුලේ සාරාංශය",
    note: "මෙම සටහනේ මුල් පණිවිඩය, දුරකථන අංක, කේත හෝ සබැඳි නැත.",
    risk: "අවදානම",
    category: "වංචා වර්ගය",
    actions: "නිර්දේශිත පියවර",
    preview: "පවුලට පෙනෙන දේ",
    share: "පවුලේ අය සමඟ බෙදාගන්න",
    copy: "සාරාංශය පිටපත් කරන්න",
    copied: "සාරාංශය පිටපත් විය. මුල් පණිවිඩය ඇතුළත් නොවීය.",
    shared: "සාරාංශය බෙදා ගන්නා ලදී. මුල් පණිවිඩය ඇතුළත් නොවීය.",
    cancelled: "",
    failed: "බෙදා ගැනීම අවසන් නොවීය. ඉහත සාරාංශය විශ්වාස කරන අයෙකුට කියවා දිය හැක.",
  },
} as const;

export default function FamilyShare({ risk, category, actions }: { risk: string; category: string; actions: string[] }) {
  const { lang } = useI18n();
  const text = lang === "si" ? copy.si : copy.en;
  const summary = familySummary({
    heading: text.heading,
    note: text.note,
    riskLabel: text.risk,
    risk,
    categoryLabel: text.category,
    category,
    actionsLabel: text.actions,
    actions,
  });
  const [status, setStatus] = useState("");
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  async function share() {
    try {
      await navigator.share({ text: summary });
      setStatus(text.shared);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        setStatus("");
        return;
      }
      setStatus(text.failed);
    }
  }

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(summary);
      setStatus(text.copied);
    } catch {
      setStatus(text.failed);
    }
  }

  return (
    <section className="min-w-0 rounded-3xl border border-line bg-white p-4 sm:p-5">
      <h2 className="text-2xl font-bold text-navy">{text.title}</h2>
      <p className="mt-2 break-words">{text.intro}</p>
      <h3 className="mt-4 text-lg font-bold">{text.preview}</h3>
      <p className="mt-2 break-words whitespace-pre-wrap rounded-2xl bg-paper p-3">{summary}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {canShare && (
          <button type="button" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-teal px-4 font-bold text-white" onClick={() => void share()}>
            <Share2 aria-hidden="true" />
            {text.share}
          </button>
        )}
        <button type="button" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-navy bg-white px-4 font-bold text-navy" onClick={() => void copySummary()}>
          <Copy aria-hidden="true" />
          {text.copy}
        </button>
      </div>
      <p role="status" className="mt-3 font-bold break-words">
        {status}
      </p>
    </section>
  );
}
