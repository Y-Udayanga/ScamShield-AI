import { Link } from "react-router-dom";
import AwarenessQuiz from "../components/AwarenessQuiz.tsx";
import { topicIcons } from "../components/topicIcons.ts";
import { PageTitle, Panel } from "../components/ui.tsx";
import { usePageCopy } from "../content.ts";
import { useI18n } from "../i18n.ts";

const guide = {
  en: {
    techniquesTitle: "How these tricks work",
    techniquesIntro: "Scam messages try to rush you. The words change, but the pressure is familiar.",
    techniques: [
      { title: "Urgency", text: "They say the account, parcel or offer ends in minutes so you act before you think." },
      { title: "Authority", text: "They pretend to be a bank, the post office, the police or a government office." },
      { title: "Fear", text: "They threaten a closed account, a fine, or a held parcel." },
      { title: "Reward", text: "They offer a prize, a loan, a job or help that you did not ask for." },
      { title: "Someone you know", text: "A new chat claims a relative lost a phone and needs money or a code." },
      { title: "Secrecy", text: "They tell you not to tell your family. That is a reason to tell your family." },
    ],
    examplesTitle: "Made-up examples from Sri Lanka",
    examplesNote: "These are practice examples. They are not real messages, and none of them should be opened or answered.",
    examples: [
      { title: "Customs fee", text: "“Your parcel is held. Pay the unpaid customs fee today.” The fee and the short link are the trap. Check the post office with a contact you already know." },
      { title: "Bank code", text: "“Your card is blocked. Send the OTP to keep it active.” A real bank does not ask for an OTP in a message." },
      { title: "Family chat", text: "“Ammi, this is my new number. I need a transfer now.” Call the number you already have. Do not send money from the new chat." },
      { title: "Prize", text: "“You won a gift. Pay a small release fee.” A real prize does not ask you to pay in order to collect it." },
      { title: "Job fee", text: "“Work from home is confirmed after a registration payment.” Do not pay to receive a job." },
    ],
  },
  si: {
    techniquesTitle: "මෙම උපක්‍රම ක්‍රියා කරන ආකාරය",
    techniquesIntro: "වංචා පණිවිඩ ඔබව ඉක්මන් කරයි. වචන වෙනස් වේ. බලපෑම හුරුයි.",
    techniques: [
      { title: "ඉක්මන", text: "ගිණුම, පාර්සලය හෝ යෝජනාව මිනිත්තු කිහිපයකින් ඉවර වන බව කියා සිතීමට පෙර ක්‍රියා කරවයි." },
      { title: "බලය", text: "බැංකුවක්, තැපැල් කාර්යාලයක්, පොලිසියක් හෝ රජයේ කාර්යාලයක් ලෙස පෙනී සිටිති." },
      { title: "බය", text: "ගිණුම වැසීම, දඩයක් හෝ රඳවා ඇති පාර්සලයක් ගැන තර්ජනය කරයි." },
      { title: "ත්‍යාගය", text: "ඔබ නොඉල්ලූ ත්‍යාගයක්, ණයක්, රැකියාවක් හෝ උදව්වක් පොරොන්දු වේ." },
      { title: "ඔබ දන්නා අයෙක්", text: "ඥාතියෙකු දුරකථනය නැති කරගත් බවත් මුදල් හෝ කේතයක් අවශ්‍ය බවත් අලුත් කතාබහක් කියයි." },
      { title: "රහස්‍යභාවය", text: "පවුලට නොකියන ලෙස කියයි. එය පවුලට කියන හේතුවකි." },
    ],
    examplesTitle: "ශ්‍රී ලංකාවෙන් සාදන ලද උදාහරණ",
    examplesNote: "මේවා පුහුණු උදාහරණයි. සැබෑ පණිවිඩ නොවේ. ඒවා විවෘත කරන්න හෝ පිළිතුරු දෙන්න එපා.",
    examples: [
      { title: "රේගු ගාස්තුව", text: "“ඔබේ පාර්සලය රඳවා ඇත. නොගෙවූ රේගු ගාස්තුව අද ගෙවන්න.” ගාස්තුව සහ කෙටි සබැඳිය උගුලයි. ඔබ දන්නා සම්බන්ධතාවකින් තැපැල් කාර්යාලයෙන් විමසන්න." },
      { title: "බැංකු කේතය", text: "“ඔබේ කාඩ්පත අවහිරයි. එය සක්‍රියව තබා ගැනීමට OTP එක යවන්න.” සැබෑ බැංකුවක් පණිවිඩයකින් OTP ඉල්ලන්නේ නැත." },
      { title: "පවුලේ කතාබහ", text: "“අම්මේ, මේ මගේ අලුත් අංකය. දැන් මුදල් යවන්න.” ඔබ දැනටමත් ඇති අංකයට අමතන්න. අලුත් කතාබහෙන් මුදල් යවන්න එපා." },
      { title: "ත්‍යාගය", text: "“ඔබට තෑග්ගක් දිනුණා. කුඩා නිදහස් කිරීමේ ගාස්තුවක් ගෙවන්න.” සැබෑ ත්‍යාගයක් ලබා ගැනීමට මුදල් ඉල්ලන්නේ නැත." },
      { title: "රැකියා ගාස්තුව", text: "“ලියාපදිංචි ගෙවීමකින් පසු ගෙදරින් වැඩ තහවුරුයි.” රැකියාවක් ලබා ගැනීමට මුදල් ගෙවන්න එපා." },
    ],
  },
} as const;

export default function Learn() {
  const { lang } = useI18n();
  const copy = usePageCopy();
  const extra = lang === "si" ? guide.si : guide.en;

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
      <section className="min-w-0 rounded-3xl border border-line bg-white p-4 sm:p-5">
        <h2 className="text-2xl font-bold text-navy">{extra.techniquesTitle}</h2>
        <p className="mt-2 break-words">{extra.techniquesIntro}</p>
        <ul className="mt-4 grid gap-3">
          {extra.techniques.map((item) => (
            <li key={item.title} className="rounded-2xl bg-paper p-3">
              <h3 className="text-xl font-bold break-words">{item.title}</h3>
              <p className="mt-1 break-words">{item.text}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="min-w-0 rounded-3xl border border-line bg-white p-4 sm:p-5">
        <h2 className="text-2xl font-bold text-navy">{extra.examplesTitle}</h2>
        <p className="mt-2 break-words">{extra.examplesNote}</p>
        <ul className="mt-4 grid gap-3">
          {extra.examples.map((item) => (
            <li key={item.title} className="rounded-2xl border border-line p-3">
              <h3 className="text-xl font-bold break-words">{item.title}</h3>
              <p className="mt-1 break-words">{item.text}</p>
            </li>
          ))}
        </ul>
      </section>
      <AwarenessQuiz />
      <Panel>
        <Link to="/check" className="inline-flex min-h-14 items-center justify-center rounded-2xl bg-teal px-5 font-bold text-white no-underline">
          {copy.checkMessage}
        </Link>
      </Panel>
    </div>
  );
}
