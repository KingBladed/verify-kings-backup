/**
 * Data access layer — backed by PostgreSQL via Drizzle ORM.
 * All functions are async. Routes must await them.
 */

import { randomUUID } from "crypto";
import { eq, desc, and, lt, sql } from "drizzle-orm";
import { db } from "@workspace/db";
import {
  usersTable,
  walletsTable,
  ordersTable,
  virtualNumbersTable,
  messagesTable,
  type User,
  type Wallet,
  type VirtualNumber,
  type Message,
  type Order,
} from "@workspace/db/schema";

export type { User, Wallet, VirtualNumber, Message, Order };

// ─── Pricing ──────────────────────────────────────────────────────────────────

/** Base prices in NGN per platform (applied with country multiplier). */
export const PLATFORM_BASE_PRICES: Record<string, number> = {
  WhatsApp:  150, Telegram:  120, Google:   180,
  TikTok:    180, Facebook:  220, Instagram: 220,
  Twitter:   270, Discord:   180, Snapchat:  220,
  Microsoft: 180, Netflix:   350, Uber:      220,
};

export const COUNTRY_MULTIPLIERS: Record<string, number> = {
  Nigeria: 1.0, Ghana: 1.2, Kenya: 1.2, "South Africa": 1.5,
  India: 1.3, France: 2.0, Germany: 2.0,
  "United States": 2.5, "United Kingdom": 2.3, Canada: 2.3,
};

/** Returns price in NGN, rounded up to the nearest ₦10. */
export function getNumberPrice(platform: string, country: string): number {
  const base = PLATFORM_BASE_PRICES[platform] ?? 200;
  const mult = COUNTRY_MULTIPLIERS[country] ?? 1.5;
  return Math.ceil((base * mult) / 10) * 10;
}

export const COUNTRIES = [
  { name: "Nigeria",        code: "+234", flag: "🇳🇬" },
  { name: "United States",  code: "+1",   flag: "🇺🇸" },
  { name: "United Kingdom", code: "+44",  flag: "🇬🇧" },
  { name: "Canada",         code: "+1",   flag: "🇨🇦" },
  { name: "Ghana",          code: "+233", flag: "🇬🇭" },
  { name: "Kenya",          code: "+254", flag: "🇰🇪" },
  { name: "South Africa",   code: "+27",  flag: "🇿🇦" },
  { name: "India",          code: "+91",  flag: "🇮🇳" },
  { name: "France",         code: "+33",  flag: "🇫🇷" },
  { name: "Germany",        code: "+49",  flag: "🇩🇪" },
];

// ─── Users ────────────────────────────────────────────────────────────────────

export async function createUser(email: string, password: string, name: string): Promise<User> {
  const id = randomUUID();
  const [user] = await db
    .insert(usersTable)
    .values({ id, email: email.toLowerCase().trim(), password, name })
    .returning();
  await db.insert(walletsTable).values({ userId: id, balance: 0 });
  return user;
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const [user] = await db
    .select().from(usersTable)
    .where(eq(usersTable.email, email.toLowerCase().trim()));
  return user ?? null;
}

export async function getUserById(id: string): Promise<User | null> {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id));
  return user ?? null;
}

// ─── Wallets ──────────────────────────────────────────────────────────────────

export async function getWallet(userId: string): Promise<Wallet> {
  const [wallet] = await db
    .select().from(walletsTable).where(eq(walletsTable.userId, userId));
  if (!wallet) {
    const [created] = await db
      .insert(walletsTable).values({ userId, balance: 0 })
      .onConflictDoNothing().returning();
    return created ?? { userId, balance: 0 };
  }
  return wallet;
}

/** Atomically add amount to wallet. Returns new balance. */
export async function creditWallet(userId: string, amount: number): Promise<number> {
  const [updated] = await db
    .update(walletsTable)
    .set({ balance: sql<number>`${walletsTable.balance} + ${amount}` })
    .where(eq(walletsTable.userId, userId))
    .returning({ balance: walletsTable.balance });
  return updated?.balance ?? 0;
}

/** Atomically deduct amount only if balance is sufficient. */
export async function debitWallet(
  userId: string,
  amount: number
): Promise<{ ok: boolean; balance: number }> {
  const [updated] = await db
    .update(walletsTable)
    .set({ balance: sql<number>`${walletsTable.balance} - ${amount}` })
    .where(
      and(
        eq(walletsTable.userId, userId),
        sql`${walletsTable.balance} >= ${amount}`
      )
    )
    .returning({ balance: walletsTable.balance });
  if (!updated) {
    const wallet = await getWallet(userId);
    return { ok: false, balance: wallet.balance };
  }
  return { ok: true, balance: updated.balance };
}

// ─── Orders ───────────────────────────────────────────────────────────────────

export interface NewOrder {
  userId: string;
  type: string;
  amount: number;
  description: string;
  status?: string;
  meta?: object;
}

export async function addOrder(order: NewOrder): Promise<Order> {
  const [created] = await db
    .insert(ordersTable)
    .values({
      id: randomUUID(),
      ...order,
      status: order.status ?? "completed",
      meta: order.meta ? JSON.stringify(order.meta) : null,
    })
    .returning();
  return created;
}

export async function getOrdersByUser(userId: string): Promise<Order[]> {
  return db.select().from(ordersTable)
    .where(eq(ordersTable.userId, userId))
    .orderBy(desc(ordersTable.createdAt));
}

// ─── Virtual Numbers ──────────────────────────────────────────────────────────

export interface NewVirtualNumber {
  userId: string; number: string; rawNumber: string; activationId: string;
  platform: string; country: string; countryCode: string; expiresAt: Date; price: number;
}

export async function createVirtualNumber(data: NewVirtualNumber): Promise<VirtualNumber> {
  const [num] = await db
    .insert(virtualNumbersTable).values({ id: randomUUID(), ...data, status: "active" })
    .returning();
  return num;
}

export async function getNumbersByUser(userId: string): Promise<VirtualNumber[]> {
  return db.select().from(virtualNumbersTable)
    .where(eq(virtualNumbersTable.userId, userId))
    .orderBy(desc(virtualNumbersTable.purchasedAt));
}

export async function getNumberById(id: string): Promise<VirtualNumber | null> {
  const [num] = await db.select().from(virtualNumbersTable)
    .where(eq(virtualNumbersTable.id, id));
  return num ?? null;
}

export async function updateNumberStatus(
  id: string, status: "active" | "completed" | "expired"
): Promise<void> {
  await db.update(virtualNumbersTable).set({ status }).where(eq(virtualNumbersTable.id, id));
}

export async function expireOldNumbers(): Promise<void> {
  await db
    .update(virtualNumbersTable).set({ status: "expired" })
    .where(and(
      eq(virtualNumbersTable.status, "active"),
      lt(virtualNumbersTable.expiresAt, new Date())
    ));
}

// ─── Messages ─────────────────────────────────────────────────────────────────

export interface NewMessage {
  numberId: string; userId: string; fromAddr: string; body: string; otp: string;
}

export async function addMessage(data: NewMessage): Promise<Message> {
  const [msg] = await db
    .insert(messagesTable).values({ id: randomUUID(), ...data }).returning();
  return msg;
}

export async function getMessagesByNumber(numberId: string): Promise<Message[]> {
  return db.select().from(messagesTable)
    .where(eq(messagesTable.numberId, numberId))
    .orderBy(desc(messagesTable.receivedAt));
}
