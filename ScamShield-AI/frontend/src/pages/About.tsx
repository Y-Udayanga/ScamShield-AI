import { Eye, LockKeyhole, Scale, ShieldAlert } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { PageTitle } from "../components/ui.tsx";
import { usePageCopy } from "../content.ts";

export default function About() {
  const copy = usePageCopy();
  const blocks: { id: string; title: string; icon: LucideIcon; paragraphs: string[]; points: string[] }[] = [
    { id: "purpose", title: copy.purposeTitle, icon: ShieldAlert, paragraphs: [copy.purpose], points: [] },
    { id: "analysis", title: copy.aiTitle, icon: Eye, paragraphs: [], points: copy.ai },
    { id: "privacy", title: copy.privacyTitle, icon: LockKeyhole, paragraphs: [], points: copy.privacy },
    { id: "limits", title: copy.limitsTitle, icon: Scale, paragraphs: [], points: copy.limits },
  ];

  return (
    <div className="grid min-w-0 gap-4">
      <PageTitle eyebrow="ScamShield AI · Sri Lanka" title={copy.aboutTitle} text={copy.tagline} />
      {blocks.map((block) => {
        const Icon = block.icon;
        return (
          <section key={block.id} id={block.id} className="scroll-mt-40 min-w-0 rounded-3xl border border-line bg-white p-4 sm:p-5">
            <h2 className="flex items-start gap-3 text-2xl font-bold break-words text-navy">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-mist text-teal" aria-hidden="true">
                <Icon />
              </span>
              <span className="min-w-0 pt-1">{block.title}</span>
            </h2>
            {block.paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-3 text-lg break-words">
                {paragraph}
              </p>
            ))}
            {block.points.length > 0 && (
              <ul className="mt-3 list-disc space-y-2 pl-6 text-lg">
                {block.points.map((point) => (
                  <li key={point} className="break-words">
                    {point}
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
