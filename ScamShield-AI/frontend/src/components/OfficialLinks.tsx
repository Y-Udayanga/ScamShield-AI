const LINKS = [
  { href: "https://www.cert.gov.lk/", en: "Sri Lanka CERT official website", si: "Sri Lanka CERT නිල වෙබ් අඩවිය" },
  { href: "https://www.police.lk/", en: "Sri Lanka Police official website", si: "ශ්‍රී ලංකා පොලිසියේ නිල වෙබ් අඩවිය" },
] as const;

export default function OfficialLinks({ lang }: { lang: "en" | "si" | "ta" }) {
  const si = lang === "si";
  return (
    <ul className="mt-3 grid gap-3">
      {LINKS.map((link) => (
        <li key={link.href}>
          <a className="inline-flex min-h-14 w-full items-center rounded-2xl border border-line bg-white px-4 font-bold break-words text-teal-dark" href={link.href} target="_blank" rel="noopener noreferrer">
            {si ? link.si : link.en}
          </a>
        </li>
      ))}
    </ul>
  );
}
