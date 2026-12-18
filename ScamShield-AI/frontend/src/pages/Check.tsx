import { Camera, FileImage } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent, type PointerEvent } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { analyzeImage, analyzeText, serviceStatus, ScanError } from "../api.ts";
import { LoadingStatus } from "../components/ui.tsx";
import { usePageCopy } from "../content.ts";
import { dataUrlBytes, prepareScreenshot } from "../imageFile.ts";
import { useI18n } from "../i18n.ts";
import type { Channel } from "../types.ts";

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
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const lastPoint = useRef({ x: 0, y: 0 });
  const generation = useRef(0);
  const requestId = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const lastSubmit = useRef(0);
  const draft = (location.state as { draft?: string } | null)?.draft ?? "";
  const [mode, setMode] = useState<"text" | "image">(params.get("mode") === "image" ? "image" : "text");
  const [channel, setChannel] = useState<Channel>("sms");
  const [message, setMessage] = useState(draft);
  const [imageData, setImageData] = useState("");
  const [preview, setPreview] = useState("");
  const [imageStatus, setImageStatus] = useState("");
  const [covering, setCovering] = useState(false);
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [accessOpen, setAccessOpen] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    setMode(params.get("mode") === "image" ? "image" : "text");
  }, [params]);

  useEffect(() => {
    const next = (location.state as { draft?: string } | null)?.draft;
    if (!next) return;
    setMode("text");
    setMessage(next);
    setImageData("");
    setPreview("");
    setImageStatus("");
    setCovering(false);
  }, [location.state]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !preview) return;
    const image = new Image();
    image.onload = () => {
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext("2d");
      context?.drawImage(image, 0, 0);
    };
    image.src = preview;
  }, [preview]);

  useEffect(() => {
    const controller = new AbortController();
    serviceStatus(controller.signal).then((status) => {
      if (!controller.signal.aborted) {
        setOffline(!status.ok);
        setDemoMode(status.demoMode);
      }
    });
    return () => {
      controller.abort();
      abortRef.current?.abort();
    };
  }, []);

  function resetForm() {
    abortRef.current?.abort();
    requestId.current += 1;
    setBusy(false);
    setMessage("");
    setImageData("");
    setPreview("");
    setImageStatus("");
    setCovering(false);
    setPassword("");
    setConsent(false);
    setError("");
    setMode("text");
  }

  function clearImage() {
    generation.current += 1;
    setImageData("");
    setPreview("");
    setImageStatus("");
    setCovering(false);
    setError("");
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    const current = ++generation.current;
    setImageData("");
    setPreview("");
    setCovering(false);
    setError("");
    setImageStatus(t.imagePreparing);
    try {
      const output = await prepareScreenshot(file);
      if (current !== generation.current) return;
      setImageData(output);
      setPreview(output);
      setMode("image");
      setImageStatus(t.imageReady);
    } catch {
      if (current === generation.current) {
        setImageStatus("");
        setError(t.imageError);
      }
    }
  }

  function paint(event: PointerEvent<HTMLCanvasElement>) {
    if (!covering || !drawing.current) return;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    context.strokeStyle = "#111111";
    context.lineWidth = Math.max(28, canvas.width / 28);
    context.lineCap = "round";
    context.lineJoin = "round";
    context.beginPath();
    context.moveTo(lastPoint.current.x, lastPoint.current.y);
    context.lineTo(x, y);
    context.stroke();
    lastPoint.current = { x, y };
  }

  function finishCover(event: PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    drawing.current = false;
    event.currentTarget.releasePointerCapture(event.pointerId);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const output = canvas.toDataURL("image/jpeg", 0.85);
    if (dataUrlBytes(output) > 2_000_000) {
      setError(t.imageError);
      return;
    }
    setImageData(output);
    setImageStatus(t.imageReady);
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
    if (Date.now() - lastSubmit.current < 4000) {
      setError(t.cooldown);
      return;
    }
    lastSubmit.current = Date.now();
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const id = ++requestId.current;
    const timer = window.setTimeout(() => controller.abort(), 50_000);
    setBusy(true);
    setError("");
    try {
      const shared = { channel, demoPassword: password, consent: true as const, signal: controller.signal };
      const result = text ? await analyzeText({ ...shared, text }) : await analyzeImage({ ...shared, image });
      if (id !== requestId.current) return;
      setOffline(false);
      navigate("/result", { state: { result, sourceText: text } });
    } catch (caught) {
      if (id !== requestId.current || controller.signal.aborted) return;
      if (caught instanceof ScanError && (caught.status === 401 || caught.status === 503)) setAccessOpen(true);
      if (caught instanceof ScanError && caught.status === 401) setError(t.errorAccess);
      else if (caught instanceof ScanError && caught.status === 503) setError(t.errorUnavailable);
      else if (caught instanceof ScanError && caught.status === 429) setError(t.cooldown);
      else if (caught instanceof ScanError && (caught.status === 400 || caught.status === 413 || caught.status === 415)) setError(t.errorRejected);
      else if (offline || (caught instanceof ScanError && caught.status === 404)) setError(t.offline);
      else setError(t.network);
    } finally {
      window.clearTimeout(timer);
      if (id === requestId.current) setBusy(false);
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
                maxLength={4000}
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
              <input
                id={fileId}
                className="sr-only"
                type="file"
                accept="image/png,image/jpeg,.png,.jpg,.jpeg"
                aria-describedby={error ? errorId : undefined}
                onChange={(event) => {
                  const selected = event.target.files?.[0];
                  event.target.value = "";
                  void onFile(selected);
                }}
              />
              <label htmlFor={cameraId} className="mt-2 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl border border-line bg-paper px-4 font-bold">
                <Camera aria-hidden="true" />
                {copy.camera}
              </label>
              <input
                id={cameraId}
                className="sr-only"
                type="file"
                accept="image/png,image/jpeg,.png,.jpg,.jpeg"
                capture="environment"
                onChange={(event) => {
                  const selected = event.target.files?.[0];
                  event.target.value = "";
                  void onFile(selected);
                }}
              />
              <p className="mt-2 break-words text-slate-700">{t.crop}</p>
              <p role="status" className="mt-2 font-bold break-words">
                {imageStatus}
              </p>
              {preview && (
                <div className="mt-3 min-w-0">
                  <canvas
                    ref={canvasRef}
                    aria-label={t.imagePreview}
                    className="h-auto max-h-72 w-full max-w-full touch-none rounded-xl border border-line"
                    onPointerDown={(event) => {
                      if (!covering) return;
                      const canvas = canvasRef.current;
                      const rect = canvas?.getBoundingClientRect();
                      if (!canvas || !rect || rect.width === 0) return;
                      drawing.current = true;
                      lastPoint.current = {
                        x: ((event.clientX - rect.left) / rect.width) * canvas.width,
                        y: ((event.clientY - rect.top) / rect.height) * canvas.height,
                      };
                      event.currentTarget.setPointerCapture(event.pointerId);
                      paint(event);
                    }}
                    onPointerMove={paint}
                    onPointerUp={finishCover}
                    onPointerCancel={finishCover}
                  />
                  <p className="mt-2 break-words">{covering ? t.coverHelp : ""}</p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    <button type="button" aria-pressed={covering} className="min-h-12 rounded-xl border border-navy bg-white px-3 font-bold" onClick={() => setCovering((value) => !value)}>
                      {t.coverDetails}
                    </button>
                    <button type="button" className="min-h-12 rounded-xl border border-line bg-paper px-3 font-bold" onClick={clearImage}>
                      {t.removeShot}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
          {demoMode && (
          <details open={accessOpen} onToggle={(event) => setAccessOpen(event.currentTarget.open)}>
            <summary className="flex min-h-12 cursor-pointer items-center font-bold">{t.access}</summary>
            <label htmlFor={passwordId} className="mt-3 block font-bold">
              {t.code}
            </label>
            <input id={passwordId} type="password" autoComplete="off" className="mt-2 min-h-12 w-full max-w-full rounded-xl border border-slate-400 p-3" value={password} onChange={(event) => setPassword(event.target.value)} />
          </details>
          )}
          <label className="flex min-h-12 items-center gap-3">
            <input type="checkbox" className="size-12 shrink-0" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
            <span className="break-words">{t.privacy}</span>
          </label>
          <button type="submit" disabled={busy} aria-busy={busy} className="min-h-14 rounded-2xl bg-teal px-4 text-lg font-bold text-white disabled:opacity-70">
            {busy ? t.busy : t.check}
          </button>
          <button type="button" className="min-h-12 rounded-2xl border border-line bg-white px-4 font-bold" onClick={resetForm}>
            {t.resetForm}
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
