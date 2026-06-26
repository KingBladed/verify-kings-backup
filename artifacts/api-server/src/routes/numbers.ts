import { Router } from "express";
import { randomUUID } from "crypto";
import {
  getWallet,
  wallets,
  numbers,
  getNumbersByUser,
  getMessagesByNumber,
  messages,
  addOrder,
  PLATFORM_PRICES,
  COUNTRIES,
  generatePhoneNumber,
  generateOTP,
} from "../lib/store";
import { requireAuth } from "../middlewares/requireAuth";

const router = Router();
router.use(requireAuth);

router.get("/", (req, res) => {
  const userId = (req.session as any).userId;
  const userNumbers = getNumbersByUser(userId).sort(
    (a, b) => b.purchasedAt.getTime() - a.purchasedAt.getTime()
  );
  return res.json(userNumbers);
});

router.post("/buy", (req, res) => {
  const userId = (req.session as any).userId;
  const { platform, country } = req.body;
  if (!platform || !country) {
    return res.status(400).json({ error: "platform and country are required" });
  }
  const price = PLATFORM_PRICES[platform];
  if (!price) {
    return res.status(400).json({ error: "Invalid platform" });
  }
  const countryData = COUNTRIES.find((c) => c.name === country);
  if (!countryData) {
    return res.status(400).json({ error: "Invalid country" });
  }
  const wallet = getWallet(userId);
  if (wallet.balance < price) {
    return res.status(402).json({ error: "Insufficient balance. Please top up your wallet." });
  }
  wallet.balance -= price;
  wallets.set(userId, wallet);

  const expiresAt = new Date(Date.now() + 20 * 60 * 1000); // 20 mins
  const num = {
    id: randomUUID(),
    userId,
    number: generatePhoneNumber(countryData.code),
    platform,
    country: countryData.name,
    countryCode: countryData.code,
    status: "active" as const,
    expiresAt,
    price,
    purchasedAt: new Date(),
  };
  numbers.set(num.id, num);

  addOrder({
    userId,
    type: "number_purchase",
    amount: price,
    description: `${platform} number (${countryData.flag} ${countryData.name})`,
    status: "completed",
  });

  return res.status(201).json(num);
});

function expireIfNeeded(num: ReturnType<typeof numbers.get>) {
  if (!num) return;
  if (num.status === "active" && new Date() > new Date(num.expiresAt)) {
    num.status = "expired";
    numbers.set(num.id, num);
  }
}

router.get("/:id/messages", (req, res) => {
  const userId = (req.session as any).userId;
  const num = numbers.get(req.params.id);
  if (!num || num.userId !== userId) {
    return res.status(404).json({ error: "Number not found" });
  }
  expireIfNeeded(num);
  return res.json(getMessagesByNumber(num.id));
});

router.post("/:id/simulate", (req, res) => {
  const userId = (req.session as any).userId;
  const num = numbers.get(req.params.id);
  if (!num || num.userId !== userId) {
    return res.status(404).json({ error: "Number not found" });
  }
  expireIfNeeded(num);
  if (num.status !== "active") {
    return res.status(400).json({ error: "Number is no longer active or has expired" });
  }
  const otp = generateOTP();
  const msg = {
    id: randomUUID(),
    numberId: num.id,
    userId,
    from: `${num.platform} <no-reply@${num.platform.toLowerCase()}.com>`,
    body: `Your ${num.platform} verification code is: ${otp}. Do not share this code.`,
    otp,
    receivedAt: new Date(),
  };
  messages.set(msg.id, msg);
  return res.status(201).json(msg);
});

router.delete("/:id", (req, res) => {
  const userId = (req.session as any).userId;
  const num = numbers.get(req.params.id);
  if (!num || num.userId !== userId) {
    return res.status(404).json({ error: "Number not found" });
  }
  num.status = "completed";
  numbers.set(num.id, num);
  return res.json({ ok: true });
});

export default router;
