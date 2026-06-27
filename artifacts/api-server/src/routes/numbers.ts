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
} from "../lib/store";
import { requireAuth } from "../middlewares/requireAuth";
import {
  SERVICE_CODES,
  getCountryId,
  getNumber,
  getStatus,
  setActivationStatus,
  formatPhoneNumber,
} from "../lib/smsActivate";
import { logger } from "../lib/logger";

const router = Router();
router.use(requireAuth);

function expireIfNeeded(num: ReturnType<typeof numbers.get>) {
  if (!num) return;
  if (num.status === "active" && new Date() > new Date(num.expiresAt)) {
    num.status = "expired";
    numbers.set(num.id, num);
  }
}

router.get("/", (req, res) => {
  const userId = (req.session as any).userId;
  const userNumbers = getNumbersByUser(userId)
    .map((n) => { expireIfNeeded(n); return numbers.get(n.id)!; })
    .sort((a, b) => b.purchasedAt.getTime() - a.purchasedAt.getTime());
  return res.json(userNumbers);
});

router.post("/buy", async (req, res) => {
  const userId = (req.session as any).userId;
  const { platform, country } = req.body;

  if (!platform || !country) {
    return res.status(400).json({ error: "platform and country are required" });
  }

  const serviceCode = SERVICE_CODES[platform];
  if (!serviceCode) {
    return res.status(400).json({ error: `Invalid platform: ${platform}` });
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
    return res.status(402).json({
      error: `Insufficient balance. You need ₦${price} but have ₦${wallet.balance}. Please top up your wallet.`,
    });
  }

  try {
    const countryId = await getCountryId(country);
    if (countryId === null) {
      return res.status(400).json({
        error: `Country "${country}" is not supported by our number provider. Try a different country.`,
      });
    }

    const { activationId, phoneNumber } = await getNumber(serviceCode, countryId);

    // Deduct balance only after successful number acquisition
    wallet.balance -= price;
    wallets.set(userId, wallet);

    const expiresAt = new Date(Date.now() + 20 * 60 * 1000); // 20 minutes
    const num = {
      id: randomUUID(),
      userId,
      number: formatPhoneNumber(phoneNumber),
      rawNumber: phoneNumber,
      activationId,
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
  } catch (err: any) {
    logger.error({ err }, "Failed to get number from SMS-Activate");
    return res.status(502).json({
      error: err.message || "Could not get a number right now. Please try again.",
    });
  }
});

router.get("/:id/messages", async (req, res) => {
  const userId = (req.session as any).userId;
  const num = numbers.get(req.params.id) as any;
  if (!num || num.userId !== userId) {
    return res.status(404).json({ error: "Number not found" });
  }
  expireIfNeeded(num);

  // Check SMS-Activate for new OTPs if number is active
  if (num.status === "active" && num.activationId) {
    try {
      const statusResult = await getStatus(num.activationId);

      if (statusResult.status === "received" || statusResult.status === "finished") {
        const code = statusResult.code;
        // Check if we already have this OTP stored
        const existing = getMessagesByNumber(num.id);
        const alreadyStored = existing.some((m) => m.otp === code);

        if (!alreadyStored) {
          const msg = {
            id: randomUUID(),
            numberId: num.id,
            userId,
            from: `${num.platform} <no-reply@${num.platform.toLowerCase()}.com>`,
            body: `Your ${num.platform} verification code is: ${code}. Do not share this code with anyone.`,
            otp: code,
            receivedAt: new Date(),
          };
          messages.set(msg.id, msg);

          // Confirm receipt to SMS-Activate
          await setActivationStatus(num.activationId, 6);
        }
      } else if (statusResult.status === "cancelled") {
        num.status = "completed";
        numbers.set(num.id, num);
      }
    } catch (err: any) {
      logger.error({ err }, "Failed to poll SMS-Activate status");
    }
  }

  return res.json(getMessagesByNumber(num.id));
});

router.delete("/:id", async (req, res) => {
  const userId = (req.session as any).userId;
  const num = numbers.get(req.params.id) as any;
  if (!num || num.userId !== userId) {
    return res.status(404).json({ error: "Number not found" });
  }

  // Cancel on SMS-Activate if active
  if (num.status === "active" && num.activationId) {
    try {
      await setActivationStatus(num.activationId, 8);
    } catch (err: any) {
      logger.warn({ err }, "Failed to cancel SMS-Activate activation");
    }
  }

  num.status = "completed";
  numbers.set(num.id, num);
  return res.json({ ok: true });
});

export default router;
