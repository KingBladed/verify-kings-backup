import { Router } from "express";
import { getWallet, wallets, addOrder } from "../lib/store";
import { requireAuth } from "../middlewares/requireAuth";

const router = Router();

router.use(requireAuth);

router.get("/", (req, res) => {
  const userId = (req.session as any).userId;
  const wallet = getWallet(userId);
  return res.json(wallet);
});

router.post("/topup", (req, res) => {
  const userId = (req.session as any).userId;
  const { amount } = req.body;
  const parsed = Number(amount);
  if (!parsed || parsed < 100) {
    return res.status(400).json({ error: "Minimum top-up is ₦100" });
  }
  const wallet = getWallet(userId);
  wallet.balance += parsed;
  wallets.set(userId, wallet);
  addOrder({
    userId,
    type: "topup",
    amount: parsed,
    description: `Wallet top-up of ₦${parsed.toLocaleString()}`,
    status: "completed",
  });
  return res.json({ balance: wallet.balance, added: parsed });
});

export default router;
