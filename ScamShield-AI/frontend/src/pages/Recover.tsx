import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import OfficialLinks from "../components/OfficialLinks.tsx";
import { PageTitle } from "../components/ui.tsx";
import { useI18n } from "../i18n.ts";

type Answer = "" | "yes" | "no" | "unsure";
type QuestionId = "clicked" | "password" | "otp" | "banking" | "money";

const questions: { id: QuestionId; en: string; si: string }[] = [
  { id: "clicked", en: "Did you click the suspicious link?", si: "සැක සහිත සබැඳිය ඔබුවාද?" },
  { id: "password", en: "Did you enter your password?", si: "මුරපදය ඇතුළත් කළාද?" },
  { id: "otp", en: "Did you share an OTP?", si: "OTP කේතයක් ලබා දුන්නාද?" },
  { id: "banking", en: "Did you enter banking information?", si: "බැංකු තොරතුරු ඇතුළත් කළාද?" },
  { id: "money", en: "Did you transfer money?", si: "මුදල් යැව්වාද?" },
];

const labels = {
  en: {
    title: "Already scammed? Start here",
    intro: "Answer yes or no. This page does not ask for your OTP, password, account number or card number. Do not type those anywhere here.",
    yes: "Yes",
    no: "No",
    unsure: "Not sure",
    stepsTitle: "What to do now",
    waiting: "Choose an answer for each question. The steps below update as you answer.",
    bank: "Call your bank now. Use the phone number printed on your card or on a statement you already have. Ask them to watch or stop the payment. Do not call a number from the message.",
    otp: "Treat that OTP as already used. Do not send another code. If it was for a bank or a payment, call your bank with the number on your card.",
    password: "Change the password through the official app, or through the organisation's website that you open yourself. Do not use a link, button or phone number from the message.",
    clicked: "Do not type anything else on that page. If it asked you to install an app, disconnect from the internet and ask someone you trust for help.",
    evidence: "Keep the message, the time and any receipt. Do not delete them yet, and do not click the message again.",
    report: "Report what happened through the official Sri Lanka CERT website and the official Sri Lanka Police website linked below.",
    family: "Tell a family member you trust, so they can sit with you for the next call.",
    calm: "If none of this happened, do not click the message. If you are unsure, call your bank using the number on your card before you do anything else.",
    official: "Official reporting websites",
    back: "Check a message",
  },
  si: {
    title: "දැනටමත් වංචාවකට හසු වුණාද? මෙතැනින් පටන් ගන්න",
    intro: "ඔව් හෝ නැත කියන්න. මෙම පිටුව OTP, මුරපද, ගිණුම් අංක හෝ කාඩ්පත් අංක ඉල්ලන්නේ නැත. ඒවා මෙහි ටයිප් කරන්න එපා.",
    yes: "ඔව්",
    no: "නැත",
    unsure: "විශ්වාස නැත",
    stepsTitle: "දැන් කළ යුත්තේ",
    waiting: "සෑම ප්‍රශ්නයකටම පිළිතුරක් තෝරන්න. ඔබ පිළිතුරු දෙන විට පියවර වෙනස් වේ.",
    bank: "දැන්ම බැංකුව අමතන්න. කාඩ්පතේ හෝ ඔබ දැනටමත් තබා ඇති ලිපියක ඇති අංකය භාවිත කරන්න. ගෙවීම බලන්න හෝ නවත්වන්න යැයි කියන්න. පණිවිඩයේ අංකයක් අමතන්න එපා.",
    otp: "එම OTP එක දැනටමත් භාවිත වී ඇතැයි සිතන්න. තවත් කේතයක් යවන්න එපා. බැංකුවක් හෝ ගෙවීමක් සඳහා නම් කාඩ්පතේ අංකයෙන් බැංකුව අමතන්න.",
    password: "නිල යෙදුමෙන් හෝ ඔබම විවෘත කරන ආයතනයේ වෙබ් අඩවියෙන් මුරපදය වෙනස් කරන්න. පණිවිඩයේ සබැඳියක්, බොත්තමක් හෝ දුරකථන අංකයක් භාවිත කරන්න එපා.",
    clicked: "එම පිටුවේ තවත් කිසිවක් ටයිප් කරන්න එපා. යෙදුමක් ස්ථාපනය කරන ලෙස ඉල්ලුවේ නම් අන්තර්ජාලයෙන් විසන්ධි වී විශ්වාස කරන අයෙකුගෙන් උදව් ඉල්ලන්න.",
    evidence: "පණිවිඩය, වේලාව සහ රිසිට්පත තබා ගන්න. තවම මකන්න එපා. පණිවිඩය නැවත ඔබන්න එපා.",
    report: "පහත ඇති Sri Lanka CERT නිල වෙබ් අඩවියෙන් සහ ශ්‍රී ලංකා පොලිසියේ නිල වෙබ් අඩවියෙන් සිදුවූ දේ වාර්තා කරන්න.",
    family: "ඊළඟ ඇමතුමේදී ඔබ අසල සිටීමට විශ්වාස කරන පවුලේ අයෙකුට කියන්න.",
    calm: "මේ කිසිවක් සිදු නොවූයේ නම් පණිවිඩය ඔබන්න එපා. විශ්වාස නැත්නම් වෙනත් දෙයක් කිරීමට පෙර කාඩ්පතේ අංකයෙන් බැංකුව අමතන්න.",
    official: "නිල වාර්තා වෙබ් අඩවි",
    back: "පණිවිඩයක් පරීක්ෂා කරන්න",
  },
} as const;

function recoverySteps(answers: Record<QuestionId, Answer>, text: (typeof labels)["en"] | (typeof labels)["si"]): string[] {
  const anyYes = Object.values(answers).some((answer) => answer === "yes");
  const anyUnsure = Object.values(answers).some((answer) => answer === "unsure");
  if (!anyYes && !anyUnsure && Object.values(answers).every((answer) => answer === "no")) {
    return [text.calm, text.evidence];
  }
  if (!anyYes && !anyUnsure) return [];
  const moneyOrBank = answers.money === "yes" || answers.banking === "yes";
  const steps: string[] = [];
  if (moneyOrBank || answers.otp === "yes" || anyUnsure) steps.push(text.bank);
  if (answers.otp === "yes") steps.push(text.otp);
  if (answers.password === "yes") steps.push(text.password);
  if (answers.clicked === "yes") steps.push(text.clicked);
  steps.push(text.evidence, text.report, text.family);
  return steps;
}

export default function Recover() {
  const { lang } = useI18n();
  const text = lang === "si" ? labels.si : labels.en;
  const [answers, setAnswers] = useState<Record<QuestionId, Answer>>({
    clicked: "",
    password: "",
    otp: "",
    banking: "",
    money: "",
  });
  const started = Object.values(answers).some(Boolean);
  const steps = useMemo(() => (started ? recoverySteps(answers, text) : []), [answers, started, text]);

  return (
    <div className="grid min-w-0 gap-4">
      <PageTitle title={text.title} text={text.intro} />
      {questions.map((question) => (
        <fieldset key={question.id} className="min-w-0 rounded-3xl border border-line bg-white p-4 sm:p-5">
          <legend className="text-xl font-bold break-words text-navy">{lang === "si" ? question.si : question.en}</legend>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {(["yes", "no", "unsure"] as const).map((choice) => (
              <label key={choice} className="flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border border-line px-3 font-bold">
                <input
                  className="size-12 shrink-0"
                  type="radio"
                  name={question.id}
                  value={choice}
                  checked={answers[question.id] === choice}
                  onChange={() => setAnswers((current) => ({ ...current, [question.id]: choice }))}
                />
                {text[choice]}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <section className="min-w-0 rounded-3xl bg-navy p-4 text-white sm:p-5" aria-live="polite">
        <h2 className="text-2xl font-bold">{text.stepsTitle}</h2>
        {steps.length === 0 ? (
          <p className="mt-3 break-words">{text.waiting}</p>
        ) : (
          <ol className="mt-3 list-decimal space-y-3 pl-6">
            {steps.map((step) => (
              <li key={step} className="break-words">
                {step}
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="min-w-0 rounded-3xl border border-line bg-mist p-4 sm:p-5">
        <h2 className="text-2xl font-bold text-navy">{text.official}</h2>
        <OfficialLinks lang={lang} />
      </section>
      <Link to="/check" className="inline-flex min-h-14 items-center justify-center rounded-2xl bg-teal px-4 text-center text-lg font-bold text-white no-underline">
        {text.back}
      </Link>
    </div>
  );
}
