import type { AnalysisProvider, AnalysisReport, AnalysisStatus, Channel, RiskLevel, ScamCategory } from "./types.ts";

const RISKS = new Set<RiskLevel>(["INCONCLUSIVE", "LOW", "MEDIUM", "HIGH", "CRITICAL"]);
const PROVIDERS = new Set<AnalysisProvider>(["rules", "anthropic", "bedrock"]);
const STATUSES = new Set<AnalysisStatus>(["rules_only", "hybrid", "image_unavailable"]);

export class ScanError extends Error {
  status: number;

  constructor(status: number) {
    super("Scan failed");
    this.name = "ScanError";
    this.status = status;
  }
}

type AnalyzeInput = {
  channel: Channel;
  demoPassword: string;
  consent: boolean;
  signal?: AbortSignal;
};

function strings(value: unknown): string[] | null {
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) return null;
  return value;
}

function asReport(value: unknown): AnalysisReport {
  if (!value || typeof value !== "object") throw new ScanError(502);
  const data = value as Record<string, unknown>;
  const urls = strings(data.detected_urls);
  const phrases = strings(data.suspicious_phrases);
  const signs = strings(data.warning_signs);
  const amounts = strings(data.detected_amounts);
  const actionsEn = strings(data.recommended_actions_en);
  const actionsSi = strings(data.recommended_actions_si);
  const risk = data.risk_level;
  const provider = data.analysis_provider;
  const status = data.analysis_status;
  const score = data.risk_score;
  if (
    typeof risk !== "string" ||
    !RISKS.has(risk as RiskLevel) ||
    typeof score !== "number" ||
    !Number.isInteger(score) ||
    score < 0 ||
    score > 100 ||
    typeof data.scam_category !== "string" ||
    typeof provider !== "string" ||
    !PROVIDERS.has(provider as AnalysisProvider) ||
    typeof status !== "string" ||
    !STATUSES.has(status as AnalysisStatus) ||
    typeof data.extraction_uncertain !== "boolean" ||
    typeof data.summary_en !== "string" ||
    typeof data.summary_si !== "string" ||
    typeof data.model_used !== "string" ||
    typeof data.claimed_organization !== "string" ||
    typeof data.requested_action !== "string" ||
    typeof data.extracted_text !== "string" ||
    typeof data.ai_limited !== "boolean" ||
    !urls ||
    !phrases ||
    !signs ||
    !amounts ||
    !actionsEn ||
    !actionsSi
  ) {
    throw new ScanError(502);
  }
  return {
    risk_level: risk as RiskLevel,
    risk_score: score,
    scam_category: data.scam_category as ScamCategory,
    claimed_organization: data.claimed_organization,
    requested_action: data.requested_action,
    detected_amounts: amounts,
    detected_urls: urls,
    suspicious_phrases: phrases,
    warning_signs: signs,
    summary_en: data.summary_en,
    summary_si: data.summary_si,
    recommended_actions_en: actionsEn,
    recommended_actions_si: actionsSi,
    analysis_provider: provider as AnalysisProvider,
    model_used: data.model_used,
    analysis_status: status as AnalysisStatus,
    extraction_uncertain: data.extraction_uncertain,
    extracted_text: data.extracted_text,
    ai_limited: data.ai_limited,
  };
}

const COOLDOWN_MS = 4000;
let lastPost = 0;

function apiBase(): string {
  const configured = import.meta.env.VITE_API_BASE_URL;
  if (typeof configured !== "string") return "";
  const trimmed = configured.trim().replace(/\/+$/, "");
  if (!/^https?:\/\//i.test(trimmed)) return "";
  return trimmed;
}

function apiUrl(path: "/api/health" | "/api/analyze/text" | "/api/analyze/image"): string {
  if (!path.startsWith("/api/")) throw new ScanError(400);
  return `${apiBase()}${path}`;
}

async function postAnalyze(path: "/api/analyze/text" | "/api/analyze/image", body: object, input: AnalyzeInput): Promise<AnalysisReport> {
  if (input.consent !== true) throw new ScanError(400);
  const now = Date.now();
  if (now - lastPost < COOLDOWN_MS) throw new ScanError(429);
  lastPost = now;
  const base = apiBase();
  const response = await fetch(apiUrl(path), {
    method: "POST",
    credentials: base ? "omit" : "same-origin",
    headers: {
      "Content-Type": "application/json",
      ...(input.demoPassword ? { "X-Demo-Password": input.demoPassword } : {}),
    },
    body: JSON.stringify({ ...body, channel: input.channel, consent: true }),
    signal: input.signal,
  });
  if (!response.ok) throw new ScanError(response.status);
  return asReport(await response.json());
}

export function analyzeText(input: AnalyzeInput & { text: string }) {
  return postAnalyze("/api/analyze/text", { text: input.text }, input);
}

export function analyzeImage(input: AnalyzeInput & { image: string }) {
  return postAnalyze("/api/analyze/image", { image: input.image }, input);
}

export async function serviceStatus(signal?: AbortSignal): Promise<{ ok: boolean; demoMode: boolean }> {
  try {
    const base = apiBase();
    const response = await fetch(apiUrl("/api/health"), { credentials: base ? "omit" : "same-origin", signal });
    if (!response.ok) return { ok: false, demoMode: false };
    const data = (await response.json()) as { demo_mode?: unknown };
    return { ok: true, demoMode: data.demo_mode !== false };
  } catch {
    return { ok: false, demoMode: false };
  }
}

export async function checkerReachable(signal?: AbortSignal): Promise<boolean> {
  const status = await serviceStatus(signal);
  return status.ok;
}
