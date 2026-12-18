const LINK_RE = /(?:hxxps?|https?):\/\/\S+|\bwww\.\S+|\b[\w-]+(?:\s*\[\.\]\s*[\w-]+)+(?:\/\S*)?/gi;
const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const PHONE_RE = /(?<!\d)(?:\+\d{1,3}[\s().-]*)?(?:\d[\s().-]*){7,}\d\b/g;
const CODE_RE = /\b\d{4,8}\b/g;

/** Removes links, emails, phone numbers and short codes from text that may be shared. */
export function redactPrivate(value: string): string {
  return value
    .replace(LINK_RE, "[removed]")
    .replace(EMAIL_RE, "[removed]")
    .replace(PHONE_RE, "[removed]")
    .replace(CODE_RE, "[removed]")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\s+([.,;:])/g, "$1")
    .trim();
}

export function familySummary(input: {
  heading: string;
  note: string;
  riskLabel: string;
  risk: string;
  categoryLabel: string;
  category: string;
  actionsLabel: string;
  actions: string[];
}): string {
  const actions = input.actions.map(redactPrivate).filter((step) => step.length > 0);
  return [
    input.heading,
    input.note,
    `${input.riskLabel}: ${redactPrivate(input.risk)}`,
    `${input.categoryLabel}: ${redactPrivate(input.category)}`,
    input.actionsLabel,
    ...actions.map((step, index) => `${index + 1}. ${step}`),
  ].join("\n");
}
