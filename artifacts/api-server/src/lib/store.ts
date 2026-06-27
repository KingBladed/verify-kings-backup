import { randomUUID } from "crypto";

export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  createdAt: Date;
}

export interface Wallet {
  userId: string;
  balance: number;
}

export interface VirtualNumber {
  id: string;
  userId: string;
  number: string;          // formatted display number e.g. "+234 812 345 6789"
  rawNumber: string;       // raw from SMS-Activate e.g. "2348123456789"
  activationId: string;    // SMS-Activate activation ID
  platform: string;
  country: string;
  countryCode: string;
  status: "active" | "completed" | "expired";
  expiresAt: Date;
  price: number;
  purchasedAt: Date;
}

export interface Message {
  id: string;
  numberId: string;
  userId: string;
  from: string;
  body: string;
  otp: string;
  receivedAt: Date;
}

export interface Order {
  id: string;
  userId: string;
  type: "topup" | "number_purchase";
  amount: number;
  description: string;
  status: "completed" | "pending" | "failed";
  createdAt: Date;
}

export const users = new Map<string, User>();
export const wallets = new Map<string, Wallet>();
export const numbers = new Map<string, VirtualNumber>();
export const messages = new Map<string, Message>();
export const orders = new Map<string, Order>();

export const PLATFORM_PRICES: Record<string, number> = {
  WhatsApp: 100,
  Telegram: 100,
  Google: 150,
  TikTok: 150,
  Facebook: 200,
  Instagram: 200,
  Twitter: 250,
  Discord: 150,
  Snapchat: 200,
  Microsoft: 150,
  Netflix: 300,
  Uber: 200,
};

export const COUNTRIES = [
  { name: "Nigeria", code: "+234", flag: "🇳🇬" },
  { name: "United States", code: "+1", flag: "🇺🇸" },
  { name: "United Kingdom", code: "+44", flag: "🇬🇧" },
  { name: "Canada", code: "+1", flag: "🇨🇦" },
  { name: "Ghana", code: "+233", flag: "🇬🇭" },
  { name: "Kenya", code: "+254", flag: "🇰🇪" },
  { name: "South Africa", code: "+27", flag: "🇿🇦" },
  { name: "India", code: "+91", flag: "🇮🇳" },
  { name: "France", code: "+33", flag: "🇫🇷" },
  { name: "Germany", code: "+49", flag: "🇩🇪" },
];

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function digits(n: number) {
  return Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join("");
}

/**
 * Generate a realistic local mobile number per country.
 * Used as fallback when SMS-Activate is not configured.
 */
export function generatePhoneNumber(countryName: string): string {
  switch (countryName) {
    case "Nigeria": {
      // Nigerian mobile: 07X, 08X, 09X (10 digits total starting with 0)
      const prefix = ["070", "080", "081", "090", "091"][rand(0, 4)];
      return `+234 ${prefix.slice(1)} ${digits(3)} ${digits(4)}`;
    }
    case "United States":
    case "Canada": {
      // NANP: area code N[2-9]X, 7-digit local NXX-XXXX
      const area = `${rand(2, 9)}${rand(0, 9)}${rand(0, 9)}`;
      return `+1 ${area} ${digits(3)} ${digits(4)}`;
    }
    case "United Kingdom": {
      // UK mobile: 07[3-9]XX XXXXXX
      return `+44 7${rand(3, 9)}${digits(2)} ${digits(6)}`;
    }
    case "Ghana": {
      // Ghana mobile: 02X or 05X (9 digits after 0)
      const prefix = rand(0, 1) === 0 ? "2" : "5";
      return `+233 ${prefix}${rand(0, 9)} ${digits(3)} ${digits(4)}`;
    }
    case "Kenya": {
      // Kenya mobile: 07XX or 01XX (9 digits after 0)
      return `+254 7${rand(0, 9)}${digits(1)} ${digits(3)} ${digits(3)}`;
    }
    case "South Africa": {
      // SA mobile: 06X, 07X, 08X (9 digits after 0)
      const prefix = `${rand(6, 8)}${rand(0, 9)}`;
      return `+27 ${prefix} ${digits(3)} ${digits(4)}`;
    }
    case "India": {
      // India mobile: starts with 6-9, 10 digits
      return `+91 ${rand(6, 9)}${digits(4)} ${digits(5)}`;
    }
    case "France": {
      // France mobile: 06 or 07, 9 digits
      const prefix = rand(0, 1) === 0 ? "6" : "7";
      return `+33 ${prefix} ${digits(2)} ${digits(2)} ${digits(2)} ${digits(2)}`;
    }
    case "Germany": {
      // Germany mobile: 015X, 016X, 017X, 11 digits
      const prefix = `1${rand(5, 7)}${rand(0, 9)}`;
      return `+49 ${prefix} ${digits(4)} ${digits(4)}`;
    }
    default: {
      return `+${digits(11)}`;
    }
  }
}

export function createUser(email: string, password: string, name: string): User {
  const user: User = {
    id: randomUUID(),
    email,
    password,
    name,
    createdAt: new Date(),
  };
  users.set(user.id, user);
  wallets.set(user.id, { userId: user.id, balance: 0 });
  return user;
}

export function getUserByEmail(email: string): User | undefined {
  for (const user of users.values()) {
    if (user.email.toLowerCase() === email.toLowerCase()) return user;
  }
  return undefined;
}

export function getUserById(id: string): User | undefined {
  return users.get(id);
}

export function getWallet(userId: string): Wallet {
  let wallet = wallets.get(userId);
  if (!wallet) {
    wallet = { userId, balance: 0 };
    wallets.set(userId, wallet);
  }
  return wallet;
}

export function getNumbersByUser(userId: string): VirtualNumber[] {
  return [...numbers.values()].filter((n) => n.userId === userId);
}

export function getMessagesByNumber(numberId: string): Message[] {
  return [...messages.values()]
    .filter((m) => m.numberId === numberId)
    .sort((a, b) => b.receivedAt.getTime() - a.receivedAt.getTime());
}

export function getOrdersByUser(userId: string): Order[] {
  return [...orders.values()]
    .filter((o) => o.userId === userId)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export function addOrder(order: Omit<Order, "id" | "createdAt">): Order {
  const o: Order = { ...order, id: randomUUID(), createdAt: new Date() };
  orders.set(o.id, o);
  return o;
}
