import type { Channel, ScanResult } from "./types.ts";

export class ScanError extends Error {
  status: number;

  constructor(status: number) {
    super("Scan failed");
    this.name = "ScanError";
    this.status = status;
  }
}

export async function scanMessage(input: {
  text: string;
  image: string;
  channel: Channel;
  demoPassword: string;
}): Promise<ScanResult> {
  const response = await fetch("/api/scan", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Demo-Password": input.demoPassword,
    },
    body: JSON.stringify({
      text: input.text,
      image: input.image,
      channel: input.channel,
      consent: true,
    }),
    signal: AbortSignal.timeout(65_000),
  });
  if (!response.ok) throw new ScanError(response.status);
  return response.json() as Promise<ScanResult>;
}

export async function checkerReachable(): Promise<boolean> {
  try {
    const response = await fetch("/api/health", { signal: AbortSignal.timeout(4_000) });
    return response.ok;
  } catch {
    return false;
  }
}
