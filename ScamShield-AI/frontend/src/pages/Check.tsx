import { Camera, FileImage } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { checkerReachable, ScanError, scanMessage } from "../api.ts";
import { LoadingStatus } from "../components/ui.tsx";
import { usePageCopy } from "../content.ts";
import { useI18n } from "../i18n.ts";
import type { Channel } from "../types.ts";

async function resizeImage(file: File): Promise<string> {
  if (!["image/png", "image/jpeg"].includes(file.type) || file.size > 10_000_000) throw new Error("image");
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
  const copy = usePageCopy();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const messageId = useId();
  const fileId = useId();
  const cameraId = useId();
  const passwordId = useId();
  const errorId = useId();
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const generation = useRef(0);
  const draft = (location.state as { draft?: string } | null)?.draft ?? "";
  const [mode, setMode] = useState<"text" | "image">(params.get("mode") === "image" ? "image" : "text");
  const [channel, setChannel] = useState<Channel>("sms");
  const [message, setMessage] = useState(draft);
  const [imageData, setImageData] = useState("");
  const [preview, setPreview] = useState("");
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [accessOpen, setAccessOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    setMode(params.get("mode") === "image" ? "image" : "text");
  }, [params]);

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
      setMode("image");
    } catch {
      if (current === generation.current) setError(t.imageError);
    }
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
      const result = await scanMessage({ text, image, channel, demoPassword: password });
      setOffline(false);
      navigate("/result", { state: { result, sourceText: text } });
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
    <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
      <section className="min-w-0 rounded-3xl border border-line bg-white p-4 sm:p-5">
        <h1 className="text-3xl font-extrabold leading-tight text-navy break-words">{t.scan}</h1>
        <p className="mt-2 break-words">{t.choose}</p>
        {offline && (
          <p role="status" className="mt-3 rounded-xl bg-amber-50 px-3 py-2 font-bold break-words text-amber-950">
            {t.offline}
          </p>
        )}
        {busy && <LoadingStatus label={copy.checking} />}
        <form className="mt-4 grid gap-4" onSubmit={onSubmit} aria-busy={busy}>
          <fieldset>
            <legend className="font-bold">{t.channel}</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {channels.map(([item, label]) => (
                <label key={item} className={`flex min-h-12 min-w-0 items-center gap-3 rounded-xl border px-3 font-bold ${channel === item ? "border-teal bg-mist" : "border-line bg-white"}`}>
                  <input type="radio" name="channel" value={item} checked={channel === item} onChange={() => setChannel(item)} className="size-12 shrink-0" />
                  <span className="break-words">{label}</span>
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
            <div className="min-w-0">
              <label htmlFor={messageId} className="font-bold">
                {t.msg}
              </label>
              <textarea
                id={messageId}
                ref={messageRef}
                className="mt-2 min-h-44 w-full max-w-full rounded-xl border border-slate-400 p-3"
                maxLength={2500}
                value={message}
                placeholder={t.placeholder}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
                onChange={(event) => setMessage(event.target.value)}
              />
              <div className="mt-3">
                <h2 className="text-lg font-bold">{copy.examplesTitle}</h2>
                <p className="mt-1 text-base break-words text-slate-700">{copy.examplesNote}</p>
                <div className="mt-2 grid gap-2">
                  {copy.examples.map((example) => (
                    <button
                      key={example.label}
                      type="button"
                      className="min-h-12 rounded-xl border border-line bg-paper px-3 text-left font-bold break-words"
                      onClick={() => {
                        setMode("text");
                        setMessage(example.text);
                        setError("");
                      }}
                    >
                      {example.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="min-w-0">
              <label htmlFor={fileId} className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl border border-navy bg-white px-4 font-bold">
                <FileImage aria-hidden="true" />
                {t.pick}
              </label>
              <input id={fileId} className="sr-only" type="file" accept="image/png,image/jpeg" onChange={(event) => void onFile(event.target.files?.[0])} />
              <label htmlFor={cameraId} className="mt-2 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl border border-line bg-paper px-4 font-bold">
                <Camera aria-hidden="true" />
                {copy.camera}
              </label>
              <input id={cameraId} className="sr-only" type="file" accept="image/png,image/jpeg" capture="environment" onChange={(event) => void onFile(event.target.files?.[0])} />
              <p className="mt-2 break-words text-slate-700">{t.crop}</p>
              {preview && <img src={preview} alt="" className="mt-3 h-auto max-h-72 max-w-full rounded-xl" />}
            </div>
          )}
          <details open={accessOpen} onToggle={(event) => setAccessOpen(event.currentTarget.open)}>
            <summary className="flex min-h-12 cursor-pointer items-center font-bold">{t.access}</summary>
            <label htmlFor={passwordId} className="mt-3 block font-bold">
              {t.code}
            </label>
            <input id={passwordId} type="password" autoComplete="off" className="mt-2 min-h-12 w-full max-w-full rounded-xl border border-slate-400 p-3" value={password} onChange={(event) => setPassword(event.target.value)} />
          </details>
          <label className="flex min-h-12 items-center gap-3">
            <input type="checkbox" className="size-12 shrink-0" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
            <span className="break-words">{t.privacy}</span>
          </label>
          <button type="submit" disabled={busy} aria-busy={busy} className="min-h-14 rounded-2xl bg-teal px-4 text-lg font-bold text-white disabled:opacity-70">
            {busy ? t.busy : t.check}
          </button>
          {error && (
            <p id={errorId} role="alert" className="font-bold break-words text-red-800">
              {error}
            </p>
          )}
        </form>
      </section>
      <aside className="min-w-0 rounded-3xl border border-line bg-white p-4 sm:p-5">
        <h2 className="text-2xl font-bold text-navy">{t.three}</h2>
        <ol className="mt-3 list-decimal space-y-3 pl-6">
          <li className="break-words">{t.r1}</li>
          <li className="break-words">{t.r2}</li>
          <li className="break-words">{t.r3}</li>
        </ol>
      </aside>
    </div>
  );
}
