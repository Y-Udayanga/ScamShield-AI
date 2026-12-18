import type { ReactNode } from "react";

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export default function HighlightedText({ text, phrases }: { text: string; phrases: string[] }) {
  const usable = phrases.filter((phrase) => phrase.length > 1 && !/hxxp|https?:|www\./i.test(phrase));
  if (!text.trim() || usable.length === 0) return <>{text}</>;
  const pattern = new RegExp(`(${usable.map(escapeRegExp).join("|")})`, "ig");
  const parts = text.split(pattern);
  const nodes: ReactNode[] = parts.map((part, index) => {
    const marked = usable.some((phrase) => phrase.toLowerCase() === part.toLowerCase());
    return marked ? (
      <mark key={`${index}-${part}`} className="rounded bg-amber-200 px-1 text-inherit">
        {part}
      </mark>
    ) : (
      <span key={`${index}-${part}`}>{part}</span>
    );
  });
  return <>{nodes}</>;
}
