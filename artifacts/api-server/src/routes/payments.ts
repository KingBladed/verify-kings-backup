import { randomBytes } from "crypto";
import { Router } from "express";
import { requireAuth } from "../middlewares/requireAuth";
import { getWallet, wallets, addOrder, getUserById } from "../lib/store";
import { logger } from "../lib/logger";

const router = Router();

const PAYSTACK_BASE = "https://api.paystack.co";

function getPaystackSecret(): string {
  const key = process.env["PAYSTACK_SECRET_KEY"];
  if (!key) throw new Error("PAYSTACK_SECRET_KEY is not configured");
  return key;
}

interface PendingPayment {
  userId: string;
  amount: number; // naira
  createdAt: Date;
}

// Server-owned reference → pending payment (clears after verified)
const pendingPayments = new Map<string, PendingPayment>();
// Completed references — never credit twice (survives in-memory for process lifetime)
const completedPayments = new Set<string>();

// Clean up stale pending payments older than 2 hours
setInterval(() => {
  const cutoff = Date.now() - 2 * 60 * 60 * 1000;
  for (const [ref, p] of pendingPayments.entries()) {
    if (p.createdAt.getTime() < cutoff) pendingPayments.delete(ref);
  }
}, 15 * 60 * 1000);

async function paystackGet<T>(path: string): Promise<T> {
  const res = await fetch(`${PAYSTACK_BASE}${path}`, {
    headers: {
      Authorization: `Bearer ${getPaystackSecret()}`,
      "Content-Type": "application/json",
    },
  });
  const data = (await res.json()) as { status: boolean; message?: string; data: T };
  if (!data.status) throw new Error(data.message || "Paystack error");
  return data.data;
}

// POST /api/payments/initialize
// Backend generates the reference and stores ownership before the popup opens.
router.post("/initialize", requireAuth, async (req, res) => {
  const amountNaira = Number(req.body.amount);
  if (!amountNaira || amountNaira < 100) {
    return res.status(400).json({ error: "Minimum top-up is ₦100" });
  }

  const userId = (req.session as any).userId as string;
  const user = getUserById(userId);
  if (!user) return res.status(401).json({ error: "Not authenticated" });

  const reference = `vk_${Date.now()}_${randomBytes(8).toString("hex")}`;
  pendingPayments.set(reference, { userId, amount: amountNaira, createdAt: new Date() });

  return res.json({
    reference,
    publicKey: process.env["PAYSTACK_PUBLIC_KEY"] ?? "",
    amount: amountNaira,
    email: user.email,
  });
});

// POST /api/payments/verify
// Verifies a reference that was issued by /initialize for the calling user.
router.post("/verify", requireAuth, async (req, res) => {
  const { reference } = req.body as { reference?: string };
  if (!reference) return res.status(400).json({ error: "reference is required" });

  const userId = (req.session as any).userId as string;

  // Ownership check — reference must have been issued by this server for this user
  const pending = pendingPayments.get(reference);
  if (!pending || pending.userId !== userId) {
    return res.status(403).json({ error: "Invalid or expired payment reference" });
  }

  // Idempotency — already credited?
  if (completedPayments.has(reference)) {
    const wallet = getWallet(userId);
    return res.json({ balance: wallet.balance, added: 0, alreadyProcessed: true });
  }

  try {
    const tx = await paystackGet<{
      status: string;
      amount: number;
      currency: string;
      reference: string;
    }>(`/transaction/verify/${encodeURIComponent(reference)}`);

    if (tx.status !== "success") {
      return res.status(402).json({ error: `Payment not successful: ${tx.status}` });
    }
    if (tx.currency !== "NGN") {
      return res.status(400).json({ error: "Only NGN payments are accepted" });
    }

    const paidNaira = Math.floor(tx.amount / 100);
    if (paidNaira < pending.amount) {
      return res.status(402).json({
        error: `Paid amount (₦${paidNaira}) is less than requested (₦${pending.amount})`,
      });
    }

    // Mark complete BEFORE writing wallet to prevent a double-call race winning
    completedPayments.add(reference);
    pendingPayments.delete(reference);

    const wallet = getWallet(userId);
    wallet.balance += paidNaira;
    wallets.set(userId, wallet);

    addOrder({
      userId,
      type: "topup",
      amount: paidNaira,
      description: `Wallet top-up of ₦${paidNaira.toLocaleString()} via Paystack`,
      status: "completed",
    });

    logger.info({ userId, reference, paidNaira }, "Payment verified and wallet credited");
    return res.json({ balance: wallet.balance, added: paidNaira });
  } catch (err: any) {
    logger.error({ err, reference }, "Payment verification failed");
    return res.status(500).json({ error: err.message || "Payment verification failed" });
  }
});

// GET /api/payments/config — public Paystack key for the frontend
router.get("/config", (_req, res) => {
  return res.json({ paystackPublicKey: process.env["PAYSTACK_PUBLIC_KEY"] ?? "" });
});

export default router;
