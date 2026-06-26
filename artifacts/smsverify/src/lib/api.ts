const BASE = "/api";

async function request<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as any)?.error || `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

// Auth
export const api = {
  auth: {
    register: (data: { email: string; password: string; name: string }) =>
      request<{ id: string; email: string; name: string }>("/auth/register", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    login: (data: { email: string; password: string }) =>
      request<{ id: string; email: string; name: string }>("/auth/login", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    logout: () => request<{ ok: boolean }>("/auth/logout", { method: "POST" }),
    me: () =>
      request<{ id: string; email: string; name: string; createdAt: string }>("/auth/me"),
  },
  wallet: {
    get: () => request<{ userId: string; balance: number }>("/wallet"),
    topup: (amount: number) =>
      request<{ balance: number; added: number }>("/wallet/topup", {
        method: "POST",
        body: JSON.stringify({ amount }),
      }),
  },
  numbers: {
    list: () =>
      request<VirtualNumber[]>("/numbers"),
    buy: (platform: string, country: string) =>
      request<VirtualNumber>("/numbers/buy", {
        method: "POST",
        body: JSON.stringify({ platform, country }),
      }),
    messages: (id: string) =>
      request<Message[]>(`/numbers/${id}/messages`),
    simulate: (id: string) =>
      request<Message>(`/numbers/${id}/simulate`, { method: "POST" }),
    release: (id: string) =>
      request<{ ok: boolean }>(`/numbers/${id}`, { method: "DELETE" }),
  },
  orders: {
    list: () => request<Order[]>("/orders"),
  },
};

export interface VirtualNumber {
  id: string;
  number: string;
  platform: string;
  country: string;
  countryCode: string;
  status: "active" | "completed" | "expired";
  expiresAt: string;
  price: number;
  purchasedAt: string;
}

export interface Message {
  id: string;
  numberId: string;
  from: string;
  body: string;
  otp: string;
  receivedAt: string;
}

export interface Order {
  id: string;
  type: "topup" | "number_purchase";
  amount: number;
  description: string;
  status: "completed" | "pending" | "failed";
  createdAt: string;
}
