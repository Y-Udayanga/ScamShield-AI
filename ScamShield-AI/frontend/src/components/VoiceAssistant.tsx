import { useEffect, useState } from "react";
import { Square, Volume2 } from "lucide-react";
import { useI18n } from "../i18n.ts";

const copy = {
  en: {
    title: "Listen to the safety steps",
    play: "Play",
    stop: "Stop",
    speaking: "Reading the safety steps.",
    noSinhala: "A Sinhala voice is not installed on this device. The steps stay written on the screen. Switch to English if you want them read aloud.",
    noVoice: "This browser cannot read the steps aloud. They stay written on the screen.",
  },
  si: {
    title: "ආරක්ෂක පියවරවලට සවන් දෙන්න",
    play: "කියවන්න",
    stop: "නවත්වන්න",
    speaking: "ආරක්ෂක පියවර කියවමින්.",
    noSinhala: "මෙම උපකරණයේ සිංහල හඬක් ස්ථාපනය කර නැත. පියවර තිරයේ ලියා ඇත. හඬින් අසන්නට English තෝරන්න.",
    noVoice: "මෙම බ්‍රව්සරයට පියවර හඬින් කියවිය නොහැක. ඒවා තිරයේ ලියා ඇත.",
  },
} as const;

function matchingVoice(lang: "en" | "si"): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis?.getVoices() ?? [];
  if (lang === "si") return voices.find((voice) => /^(si|sinhala)/i.test(voice.lang) || /sinhala|සිංහල/i.test(voice.name));
  return voices.find((voice) => /^en([-_]|$)/i.test(voice.lang));
}

export default function VoiceAssistant({ steps }: { steps: string[] }) {
  const { lang } = useI18n();
  const spokenLang = lang === "si" ? "si" : "en";
  const text = spokenLang === "si" ? copy.si : copy.en;
  const [playing, setPlaying] = useState(false);
  const [notice, setNotice] = useState("");
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    if (!supported) return;
    const refresh = () => {
      const voices = window.speechSynthesis.getVoices();
      if (spokenLang === "si" && voices.length > 0 && !matchingVoice("si")) setNotice(copy.si.noSinhala);
      else if (spokenLang === "en") setNotice("");
    };
    refresh();
    window.speechSynthesis.addEventListener("voiceschanged", refresh);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", refresh);
      window.speechSynthesis.cancel();
    };
  }, [spokenLang, supported]);

  function stop() {
    window.speechSynthesis?.cancel();
    setPlaying(false);
  }

  function play() {
    if (!supported) {
      setNotice(text.noVoice);
      return;
    }
    window.speechSynthesis.cancel();
    const voice = matchingVoice(spokenLang);
    if (!voice) {
      setPlaying(false);
      setNotice(spokenLang === "si" ? text.noSinhala : text.noVoice);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(steps.filter(Boolean).join(". "));
    utterance.lang = spokenLang === "si" ? "si-LK" : "en-US";
    utterance.voice = voice;
    utterance.onend = () => setPlaying(false);
    utterance.onerror = () => setPlaying(false);
    setNotice("");
    setPlaying(true);
    window.speechSynthesis.speak(utterance);
  }

  return (
    <section className="min-w-0 rounded-3xl border border-line bg-white p-4 sm:p-5">
      <h2 className="text-2xl font-bold text-navy">{text.title}</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <button type="button" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-navy px-4 font-bold text-white" aria-pressed={playing} onClick={play}>
          <Volume2 aria-hidden="true" />
          {text.play}
        </button>
        <button type="button" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-navy bg-white px-4 font-bold text-navy" onClick={stop}>
          <Square aria-hidden="true" />
          {text.stop}
        </button>
      </div>
      <p role="status" className="mt-3 font-bold break-words">
        {playing ? text.speaking : notice}
      </p>
    </section>
  );
}
