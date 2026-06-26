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
  number: string;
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

function randomDigits(len: number) {
  return Array.from({ length: len }, () => Math.floor(Math.random() * 10)).join("");
}

export function generatePhoneNumber(countryCode: string): string {
  const local = randomDigits(10);
  return `${countryCode} ${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
}

export function generateOTP(): string {
  return randomDigits(6);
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
