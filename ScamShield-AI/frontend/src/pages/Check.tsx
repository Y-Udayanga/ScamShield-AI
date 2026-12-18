import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { checkerReachable, ScanError, scanMessage } from "../api.ts";
import ResultCard from "../components/ResultCard.tsx";
import { useI18n } from "../i18n.ts";
import type { Channel, ScanResult } from "../types.ts";

const SAMPLE = "Urgent: Verify your credit card now to avoid suspension. https://example.invalid/verify";

async function resizeImage(file: File): Promise<string> {
  if (!["image/png", "image/jpeg"].includes(file.type) || file.size > 10_000_000) {
    throw new Error("image");
  }
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("image");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const output = canvas.toDataURL("image/jpeg", 0.85);
  if (output.length > 2_666_000) throw new Error("image");
  return output;
}

export default function Check() {
  const { t } = useI18n();
  const messageId = useId();
  const fileId = useId();
  const passwordId = useId();
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const generation = useRef(0);
  const [mode, setMode] = useState<"text" | "image">("text");
  const [channel, setChannel] = useState<Channel>("sms");
  const [message, setMessage] = useState("");
  const [imageData, setImageData] = useState("");
  const [preview, setPreview] = useState("");
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [accessOpen, setAccessOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [offline, setOffline] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [scanId, setScanId] = useState(0);

  useEffect(() => {
    let active = true;
    checkerReachable().then((ok) => {
      if (active) setOffline(!ok);
    });
    return () => {
      active = false;
    };
  }, []);

  async function onFile(file: File | undefined) {
    const current = ++generation.current;
    setImageData("");
    setPreview("");
    setError("");
    if (!file) return;
    try {
      const output = await resizeImage(file);
      if (current !== generation.current) return;
      setImageData(output);
      setPreview(output);
    } catch {
      if (current === generation.current) setError(t.imageError);
    }
  }

  function reset() {
    generation.current += 1;
    setResult(null);
    setMessage("");
    setImageData("");
    setPreview("");
    setConsent(false);
    setError("");
    setMode("text");
    messageRef.current?.focus();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const text = mode === "text" ? message.trim() : "";
    const image = mode === "image" ? imageData : "";
    if ((!text && !image) || !consent) {
      setError(t.invalid);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const next = await scanMessage({ text, image, channel, demoPassword: password });
      setResult(next);
      setScanId((value) => value + 1);
      setOffline(false);
    } catch (caught) {
      if (caught instanceof ScanError && (caught.status === 401 || caught.status === 503)) setAccessOpen(true);
      setError(t.network);
    } finally {
      setBusy(false);
    }
  }

  const channels = [
    ["sms", t.sms],
    ["whatsapp", t.whatsapp],
    ["email", t.email],
  ] as const;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <section className="rounded-3xl border border-line bg-white p-5">
        <h1 className="text-3xl font-extrabold">{t.scan}</h1>
        <p className="mt-2">{t.choose}</p>
        {offline && (
          <p role="status" className="mt-3 rounded-xl bg-amber-50 px-3 py-2 font-bold text-amber-950">
            {t.offline}
          </p>
        )}
        <form className="mt-4 grid gap-4" onSubmit={onSubmit}>
          <fieldset>
            <legend className="font-bold">{t.channel}</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {channels.map(([item, label]) => (
                <label key={item} className={`flex min-h-12 items-center gap-3 rounded-xl border px-3 font-bold ${channel === item ? "border-teal bg-mist" : "border-line bg-white"}`}>
                  <input type="radio" name="channel" value={item} checked={channel === item} onChange={() => setChannel(item)} className="h-6 w-6" />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label={t.choose}>
            <button type="button" aria-pressed={mode === "text"} className={`min-h-12 rounded-xl border px-4 font-bold ${mode === "text" ? "border-teal bg-mist" : "border-line bg-white"}`} onClick={() => setMode("text")}>
              {t.texttab}
            </button>
            <button type="button" aria-pressed={mode === "image"} className={`min-h-12 rounded-xl border px-4 font-bold ${mode === "image" ? "border-teal bg-mist" : "border-line bg-white"}`} onClick={() => setMode("image")}>
              {t.imagetab}
            </button>
          </div>
          {mode === "text" ? (
            <div>
              <label htmlFor={messageId} className="font-bold">
                {t.msg}
              </label>
              <textarea
                id={messageId}
                ref={messageRef}
                className="mt-2 min-h-40 w-full rounded-xl border border-slate-400 p-3"
                maxLength={2500}
                value={message}
                placeholder={t.placeholder}
                onChange={(event) => setMessage(event.target.value)}
              />
              <button
                type="button"
                className="min-h-12 rounded-xl border border-line bg-paper px-4 font-bold"
                onClick={() => {
                  setMessage(SAMPLE);
                  setMode("text");
                }}
              >
                {t.example}
              </button>
            </div>
          ) : (
            <div>
              <label htmlFor={fileId} className="font-bold">
                {t.pick}
              </label>
              <input
                id={fileId}
                className="mt-2 block w-full"
                type="file"
                accept="image/png,image/jpeg"
                onChange={(event) => void onFile(event.target.files?.[0])}
              />
              <p className="mt-2 text-slate-700">{t.crop}</p>
              {preview && <img src={preview} alt="" className="mt-3 max-h-72 max-w-full rounded-xl" />}
            </div>
          )}
          <details open={accessOpen} onToggle={(event) => setAccessOpen(event.currentTarget.open)}>
            <summary className="cursor-pointer font-bold">{t.access}</summary>
            <label htmlFor={passwordId} className="mt-3 block font-bold">
              {t.code}
            </label>
            <input
              id={passwordId}
              type="password"
              autoComplete="off"
              className="mt-2 w-full rounded-xl border border-slate-400 p-3"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </details>
          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-1 h-6 w-6" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
            <span>{t.privacy}</span>
          </label>
          <button type="submit" disabled={busy} className="min-h-14 rounded-2xl bg-teal px-4 text-lg font-bold text-white disabled:opacity-70">
            {busy ? t.busy : t.check}
          </button>
          {error && (
            <p role="alert" className="font-bold text-red-800">
              {error}
            </p>
          )}
        </form>
        {result && (
          <ResultCard
            key={scanId}
            result={result}
            onAgain={reset}
            onReview={(text) => {
              setMode("text");
              setMessage(text);
              setConsent(false);
              messageRef.current?.focus();
            }}
          />
        )}
      </section>
      <aside className="rounded-3xl border border-line bg-white p-5">
        <h2 className="text-2xl font-bold">{t.three}</h2>
        <ol className="mt-3 list-decimal space-y-3 pl-6">
          <li>{t.r1}</li>
          <li>{t.r2}</li>
          <li>{t.r3}</li>
        </ol>
        <hr className="my-5 border-line" />
        <h2 className="text-2xl font-bold">{t.already}</h2>
        <p className="mt-2">{t.recovery}</p>
        <a className="mt-3 inline-flex min-h-12 items-center font-bold text-teal" href="https://www.cert.gov.lk/report_incident" target="_blank" rel="noopener noreferrer">
          {t.report}
        </a>
      </aside>
    </div>
  );
}
