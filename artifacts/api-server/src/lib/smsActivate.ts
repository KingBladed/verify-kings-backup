/**
 * SMS-Activate API wrapper
 * Docs: https://sms-activate.org/en/api2
 */

const API_BASE = "https://api.sms-activate.org/stubs/handler_api.php";

function getApiKey(): string {
  const key = process.env["SMSACTIVATE_API_KEY"];
  if (!key) throw new Error("SMSACTIVATE_API_KEY is not configured");
  return key;
}

// Map our platform names to SMS-Activate service codes
export const SERVICE_CODES: Record<string, string> = {
  WhatsApp: "wa",
  Telegram: "tg",
  Google: "go",
  TikTok: "tt",
  Facebook: "fb",
  Instagram: "ig",
  Twitter: "tw",
  Discord: "dc",
  Snapchat: "sc",
  Microsoft: "ms",
  Netflix: "nf",
  Uber: "ub",
};

// Country name → SMS-Activate country ID (fetched dynamically, cached here)
let countryCache: Map<string, number> | null = null;

async function call(params: Record<string, string | number>): Promise<string> {
  const qs = new URLSearchParams({
    api_key: getApiKey(),
    ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])),
  });
  const res = await fetch(`${API_BASE}?${qs.toString()}`);
  if (!res.ok) throw new Error(`SMS-Activate HTTP error: ${res.status}`);
  return res.text();
}

export async function getBalance(): Promise<number> {
  const text = await call({ action: "getBalance" });
  // Response: ACCESS_BALANCE:123.45
  if (!text.startsWith("ACCESS_BALANCE:")) {
    throw new Error(`SMS-Activate balance error: ${text}`);
  }
  return parseFloat(text.split(":")[1]);
}

export async function getCountryId(countryName: string): Promise<number | null> {
  if (!countryCache) {
    const res = await fetch(
      `${API_BASE}?api_key=${getApiKey()}&action=getCountriesList`
    );
    const data = (await res.json()) as Record<string, { id: number; eng: string }>;
    countryCache = new Map();
    for (const info of Object.values(data)) {
      countryCache.set(info.eng.toLowerCase(), info.id);
    }
  }
  // Try exact match first, then partial
  const lower = countryName.toLowerCase();
  if (countryCache.has(lower)) return countryCache.get(lower)!;
  for (const [name, id] of countryCache.entries()) {
    if (name.includes(lower) || lower.includes(name)) return id;
  }
  return null;
}

export interface ActivationResult {
  activationId: string;
  phoneNumber: string;
}

export async function getNumber(
  service: string,
  countryId: number
): Promise<ActivationResult> {
  const text = await call({
    action: "getNumber",
    service,
    country: countryId,
    operator: "any",
  });
  // Response: ACCESS_NUMBER:{id}:{phone}
  if (!text.startsWith("ACCESS_NUMBER:")) {
    if (text === "NO_NUMBERS") throw new Error("No numbers available for this country/service combination. Try a different country.");
    if (text === "NO_BALANCE") throw new Error("SMS-Activate balance is insufficient.");
    throw new Error(`Could not get number: ${text}`);
  }
  const [, activationId, phoneNumber] = text.split(":");
  return { activationId, phoneNumber };
}

export type ActivationStatus =
  | { status: "waiting" }
  | { status: "received"; code: string }
  | { status: "cancelled" }
  | { status: "finished"; code: string };

export async function getStatus(activationId: string): Promise<ActivationStatus> {
  const text = await call({ action: "getStatus", id: activationId });
  if (text === "STATUS_WAIT_CODE" || text === "STATUS_WAIT_RETRY" || text === "STATUS_WAIT_RESEND") {
    return { status: "waiting" };
  }
  if (text === "STATUS_CANCEL") return { status: "cancelled" };
  if (text.startsWith("STATUS_OK:")) {
    const code = text.split(":")[1];
    return { status: "received", code };
  }
  if (text.startsWith("STATUS_OK")) {
    return { status: "received", code: text.replace("STATUS_OK", "").trim() };
  }
  return { status: "waiting" };
}

// status 8 = cancel, 6 = confirm OTP received
export async function setActivationStatus(
  activationId: string,
  status: 6 | 8
): Promise<void> {
  await call({ action: "setStatus", id: activationId, status });
}

export function formatPhoneNumber(raw: string): string {
  // SMS-Activate returns numbers without + prefix, e.g. "2348012345678"
  const digits = raw.replace(/\D/g, "");
  // Format with + and spaces for readability
  if (digits.length >= 10) {
    // Try to insert spaces every 3-4 digits after country code
    const grouped = digits.replace(/(\d{1,3})(\d{3})(\d{3,4})(\d{0,4})/, "+$1 $2 $3 $4").trim();
    return grouped;
  }
  return `+${digits}`;
}
