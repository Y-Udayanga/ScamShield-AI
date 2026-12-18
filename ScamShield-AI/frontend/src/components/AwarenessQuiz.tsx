import { useState } from "react";
import { useI18n } from "../i18n.ts";

type QuizQuestion = {
  prompt: string;
  choices: string[];
  answer: number;
  why: string;
};

const quiz = {
  en: {
    title: "A short awareness quiz",
    intro: "These are made-up situations. Pick the safer action. The correct answer and a short reason appear after you choose.",
    correct: "Safer action",
    review: "Look again",
    questions: [
      {
        prompt: "A text says a parcel is held until you pay a small fee through a short link. What is safer?",
        choices: ["Pay the fee so the parcel is released.", "Do not pay. Check with the post office using a contact you already know.", "Reply with your card number."],
        answer: 1,
        why: "A surprise fee and a short link are a common delivery trick. Use a contact you already trust.",
      },
      {
        prompt: "A new WhatsApp chat says a relative lost their phone and needs money now. What is safer?",
        choices: ["Send the money quickly.", "Call the number you already have for that relative.", "Ask the new chat for a one-time code."],
        answer: 1,
        why: "Scammers pretend to be family on a new number. A voice call to the old number checks who it really is.",
      },
      {
        prompt: "A message says your bank account will close unless you send the OTP. What is safer?",
        choices: ["Send the OTP so the account stays open.", "Do not send it. Open your bank app or call the number on your card.", "Click the link and type the OTP there."],
        answer: 1,
        why: "A real bank does not ask for an OTP in a message. The code can let someone else into the account.",
      },
      {
        prompt: "You already transferred money after a message. What is the first call?",
        choices: ["The phone number written in the message.", "Your bank, using the number printed on your card.", "No one. Wait to see if the money returns."],
        answer: 1,
        why: "The bank is the place that may still be able to watch or stop a transfer. Do not call the number inside the message.",
      },
    ] satisfies QuizQuestion[],
  },
  si: {
    title: "කෙටි දැනුවත් කිරීමේ ප්‍රශ්න",
    intro: "මේවා සාදන ලද අවස්ථායි. ආරක්ෂිත ක්‍රියාව තෝරන්න. තේරීමෙන් පසු නිවැරදි පිළිතුර සහ කෙටි හේතුව පෙනේ.",
    correct: "ආරක්ෂිත ක්‍රියාව",
    review: "නැවත බලන්න",
    questions: [
      {
        prompt: "පාර්සලයක් රඳවා ඇති බවත් කෙටි සබැඳියකින් කුඩා ගාස්තුවක් ගෙවන ලෙසත් කෙටි පණිවිඩයක් කියයි. ආරක්ෂිත කුමක්ද?",
        choices: ["පාර්සලය නිදහස් කිරීමට ගාස්තුව ගෙවන්න.", "ගෙවන්න එපා. ඔබ දන්නා සම්බන්ධතාවකින් තැපැල් කාර්යාලයෙන් විමසන්න.", "කාඩ්පත් අංකය පිළිතුරු කරන්න."],
        answer: 1,
        why: "හදිසි ගාස්තුවක් සහ කෙටි සබැඳියක් බෙදාහැරීම් වංචාවක සුලභ උපක්‍රමයකි. ඔබ දැනටමත් විශ්වාස කරන සම්බන්ධතාවක් භාවිත කරන්න.",
      },
      {
        prompt: "නව WhatsApp කතාබහක ඥාතියෙකු දුරකථනය නැති වූ බවත් දැන් මුදල් අවශ්‍ය බවත් කියයි. ආරක්ෂිත කුමක්ද?",
        choices: ["ඉක්මනින් මුදල් යවන්න.", "එම ඥාතියාට ඔබ දැනටමත් ඇති අංකයට අමතන්න.", "නව කතාබහෙන් එක් වරක් භාවිත කේතයක් ඉල්ලන්න."],
        answer: 1,
        why: "වංචාකරුවන් අලුත් අංකයකින් පවුලේ අය ලෙස පෙනී සිටිති. පරණ අංකයට කතා කිරීමෙන් සැබෑ කවුදැයි දැනගත හැක.",
      },
      {
        prompt: "OTP එක යවන්නේ නැත්නම් බැංකු ගිණුම වැසෙන බව පණිවිඩයක් කියයි. ආරක්ෂිත කුමක්ද?",
        choices: ["ගිණුම විවෘතව තබා ගැනීමට OTP එක යවන්න.", "යවන්න එපා. බැංකු යෙදුම විවෘත කරන්න, නැතහොත් කාඩ්පතේ අංකය අමතන්න.", "සබැඳිය ඔබා OTP එක එහි ටයිප් කරන්න."],
        answer: 1,
        why: "සැබෑ බැංකුවක් පණිවිඩයකින් OTP ඉල්ලන්නේ නැත. එම කේතයෙන් වෙනත් අයෙකුට ගිණුමට ඇතුළු විය හැක.",
      },
      {
        prompt: "පණිවිඩයකින් පසු ඔබ දැනටමත් මුදල් යැව්වා. පළමු ඇමතුම කාටද?",
        choices: ["පණිවිඩයේ ලියා ඇති දුරකථන අංකයට.", "කාඩ්පතේ මුද්‍රිත අංකය භාවිත කර ඔබේ බැංකුවට.", "කිසිවෙකුට නොවේ. මුදල් ආපසු එනතුරු බලා සිටින්න."],
        answer: 1,
        why: "මාරුවක් බැලීමට හෝ නැවැත්වීමට බැංකුවට තවම හැකි විය හැක. පණිවිඩය තුළ ඇති අංකය අමතන්න එපා.",
      },
    ] satisfies QuizQuestion[],
  },
} as const;

export default function AwarenessQuiz() {
  const { lang } = useI18n();
  const text = lang === "si" ? quiz.si : quiz.en;
  const [picked, setPicked] = useState<Record<number, number>>({});

  return (
    <section className="min-w-0 rounded-3xl border border-line bg-white p-4 sm:p-5">
      <h2 className="text-2xl font-bold text-navy">{text.title}</h2>
      <p className="mt-2 break-words">{text.intro}</p>
      <div className="mt-4 grid gap-4">
        {text.questions.map((question, index) => {
          const choice = picked[index];
          const answered = choice !== undefined;
          const right = answered && choice === question.answer;
          return (
            <fieldset key={question.prompt} className="min-w-0 rounded-2xl border border-line p-3">
              <legend className="px-1 text-lg font-bold break-words">{question.prompt}</legend>
              <div className="mt-3 grid gap-2">
                {question.choices.map((label, choiceIndex) => (
                  <label key={label} className="flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border border-line px-3 font-bold">
                    <input
                      className="size-12 shrink-0"
                      type="radio"
                      name={`quiz-${index}`}
                      checked={choice === choiceIndex}
                      onChange={() => setPicked((current) => ({ ...current, [index]: choiceIndex }))}
                    />
                    <span className="min-w-0 break-words">{label}</span>
                  </label>
                ))}
              </div>
              {answered && (
                <p role="status" className={`mt-3 rounded-2xl px-3 py-3 break-words ${right ? "bg-mist text-ink" : "bg-amber-50 text-amber-950"}`}>
                  <span className="font-bold">{right ? text.correct : text.review}: </span>
                  {question.why} {question.choices[question.answer]}
                </p>
              )}
            </fieldset>
          );
        })}
      </div>
    </section>
  );
}
