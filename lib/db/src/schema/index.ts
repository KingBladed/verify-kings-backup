import { pgTable, text, doublePrecision, timestamp, index } from "drizzle-orm/pg-core";

export const usersTable = pgTable("vk_users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const walletsTable = pgTable("vk_wallets", {
  userId: text("user_id").primaryKey().references(() => usersTable.id, { onDelete: "cascade" }),
  balance: doublePrecision("balance").notNull().default(0),
});

export const ordersTable = pgTable("vk_orders", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // 'topup' | 'number_purchase' | 'social' | 'vtu'
  amount: doublePrecision("amount").notNull(),
  description: text("description").notNull(),
  status: text("status").notNull().default("completed"), // 'completed' | 'pending' | 'failed'
  meta: text("meta"), // JSON string for extra service-specific data
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [index("vk_orders_user_idx").on(t.userId)]);

export const virtualNumbersTable = pgTable("vk_virtual_numbers", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  number: text("number").notNull(),
  rawNumber: text("raw_number").notNull(),
  activationId: text("activation_id").notNull(),
  platform: text("platform").notNull(),
  country: text("country").notNull(),
  countryCode: text("country_code").notNull(),
  status: text("status").notNull().default("active"), // 'active' | 'completed' | 'expired'
  expiresAt: timestamp("expires_at").notNull(),
  price: doublePrecision("price").notNull(),
  purchasedAt: timestamp("purchased_at").notNull().defaultNow(),
}, (t) => [index("vk_vnumbers_user_idx").on(t.userId)]);

export const messagesTable = pgTable("vk_messages", {
  id: text("id").primaryKey(),
  numberId: text("number_id").notNull().references(() => virtualNumbersTable.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  fromAddr: text("from_addr").notNull(),
  body: text("body").notNull(),
  otp: text("otp").notNull(),
  receivedAt: timestamp("received_at").notNull().defaultNow(),
}, (t) => [index("vk_messages_number_idx").on(t.numberId)]);

export type User = typeof usersTable.$inferSelect;
export type Wallet = typeof walletsTable.$inferSelect;
export type Order = typeof ordersTable.$inferSelect;
export type VirtualNumber = typeof virtualNumbersTable.$inferSelect;
export type Message = typeof messagesTable.$inferSelect;
