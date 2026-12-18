import { Link } from "react-router-dom";
import { topicIcons } from "../components/topicIcons.ts";
import { PageTitle, Panel } from "../components/ui.tsx";
import { usePageCopy } from "../content.ts";

export default function Learn() {
  const copy = usePageCopy();

  return (
    <div className="grid min-w-0 gap-4">
      <PageTitle title={copy.awarenessTitle} text={copy.awarenessIntro} />
      <nav className="grid gap-2 sm:grid-cols-2" aria-label={copy.categoriesTitle}>
        {copy.topics.map((topic) => (
          <a key={topic.id} href={`#${topic.id}`} className="inline-flex min-h-12 items-center rounded-2xl border border-line bg-white px-4 font-bold text-navy no-underline break-words">
            {topic.title}
          </a>
        ))}
      </nav>
      {copy.topics.map((topic) => {
        const Icon = topicIcons[topic.id];
        return (
          <article key={topic.id} id={topic.id} className="scroll-mt-40 min-w-0 rounded-3xl border border-line bg-white p-4 sm:p-5">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-mist text-teal" aria-hidden="true">
              <Icon />
            </span>
            <h2 className="mt-3 text-2xl font-bold break-words text-navy">{topic.title}</h2>
            <p className="mt-2 break-words">{topic.text}</p>
            <h3 className="mt-4 text-lg font-bold">{copy.lookFor}</h3>
            <p className="mt-1 break-words">{topic.look}</p>
            <h3 className="mt-4 text-lg font-bold">{copy.whatToDo}</h3>
            <p className="mt-1 break-words">{topic.do}</p>
          </article>
        );
      })}
      <Panel>
        <Link to="/check" className="inline-flex min-h-14 items-center justify-center rounded-2xl bg-teal px-5 font-bold text-white no-underline">
          {copy.checkMessage}
        </Link>
      </Panel>
    </div>
  );
}
