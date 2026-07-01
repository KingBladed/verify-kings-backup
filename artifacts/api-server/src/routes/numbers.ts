import { Router } from "express";
import {
  getWallet, debitWallet, creditWallet, createVirtualNumber,
  getNumbersByUser, getNumberById, updateNumberStatus,
  getMessagesByNumber, addMessage, addOrder,
  getNumberPrice, COUNTRIES, PLATFORM_BASE_PRICES,
} from "../lib/store";
import { requireAuth } from "../middlewares/requireAuth";
import {
  SERVICE_CODES, getCountryId, getNumber, getStatus,
  setActivationStatus, formatPhoneNumber,
} from "../lib/smsActivate";
import { logger } from "../lib/logger";

const router = Router();
router.use(requireAuth);

const uid = (req: any): string => (req.session as any).userId;

router.get("/", async (req, res) => {
  try {
    const nums = await getNumbersByUser(uid(req));
    const now = new Date();
    const updated = nums.map((n) => {
      if (n.status === "active" && new Date(n.expiresAt) < now) {
        updateNumberStatus(n.id, "expired").catch(() => {});
        return { ...n, status: "expired" as const };
      }
      return n;
    });
    return res.json(updated);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/numbers/price?platform=WhatsApp&country=Nigeria
router.get("/price", (req, res) => {
  const { platform, country } = req.query as Record<string, string>;
  if (!platform || !country) {
    return res.status(400).json({ error: "platform and country required" });
  }
  return res.json({ price: getNumberPrice(platform, country), platform, country });
});

router.post("/buy", async (req, res) => {
  const { platform, country } = req.body;
  if (!platform || !country) {
    return res.status(400).json({ error: "platform and country are required" });
  }
  const serviceCode = SERVICE_CODES[platform];
  if (!serviceCode) return res.status(400).json({ error: `Invalid platform: ${platform}` });

  const countryData = COUNTRIES.find((c) => c.name === country);
  if (!countryData) return res.status(400).json({ error: "Invalid country" });

  const price = getNumberPrice(platform, country);
  const userId = uid(req);

  const { ok: debited } = await debitWallet(userId, price);
  if (!debited) {
    const wallet = await getWallet(userId);
    return res.status(402).json({
      error: `Insufficient balance. This number costs ₦${price} but your balance is ₦${Math.floor(wallet.balance)}. Please top up.`,
    });
  }

  try {
    const countryId = await getCountryId(country);
    if (countryId === null) {
      await creditWallet(userId, price); // refund
      return res.status(400).json({
        error: `"${country}" isn't supported by the number provider. Try a different country.`,
      });
    }

    const { activationId, phoneNumber } = await getNumber(serviceCode, countryId);
    const num = await createVirtualNumber({
      userId, number: formatPhoneNumber(phoneNumber), rawNumber: phoneNumber,
      activationId, platform, country: countryData.name, countryCode: countryData.code,
      expiresAt: new Date(Date.now() + 20 * 60 * 1000), price,
    });

    await addOrder({
      userId, type: "number_purchase", amount: price,
      description: `${platform} number (${countryData.flag} ${countryData.name})`,
      status: "completed",
      meta: { numberId: num.id, platform, country },
    });

    return res.status(201).json(num);
  } catch (err: any) {
    await creditWallet(userId, price); // refund on SMS-Activate failure
    logger.error({ err }, "Failed to get number from SMS-Activate");
    return res.status(502).json({
      error: err.message || "Could not get a number right now. Please try again.",
    });
  }
});

router.get("/:id/messages", async (req, res) => {
  try {
    const userId = uid(req);
    const num = await getNumberById(req.params.id);
    if (!num || num.userId !== userId) return res.status(404).json({ error: "Number not found" });

    if (num.status === "active" && new Date(num.expiresAt) < new Date()) {
      await updateNumberStatus(num.id, "expired");
      return res.json(await getMessagesByNumber(num.id));
    }

    if (num.status === "active" && num.activationId) {
      try {
        const statusResult = await getStatus(num.activationId);
        if (statusResult.status === "received" || statusResult.status === "finished") {
          const code = (statusResult as any).code as string;
          const existing = await getMessagesByNumber(num.id);
          if (!existing.some((m) => m.otp === code)) {
            await addMessage({
              numberId: num.id, userId,
              fromAddr: `${num.platform} <no-reply@${num.platform.toLowerCase()}.com>`,
              body: `Your ${num.platform} verification code is: ${code}. Do not share this code.`,
              otp: code,
            });
            setActivationStatus(num.activationId, 6).catch(() => {});
          }
        } else if (statusResult.status === "cancelled") {
          await updateNumberStatus(num.id, "completed");
        }
      } catch (err) {
        logger.error({ err }, "SMS-Activate poll failed");
      }
    }

    return res.json(await getMessagesByNumber(num.id));
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const userId = uid(req);
    const num = await getNumberById(req.params.id);
    if (!num || num.userId !== userId) return res.status(404).json({ error: "Number not found" });

    if (num.status === "active" && num.activationId) {
      setActivationStatus(num.activationId, 8).catch((err) =>
        logger.warn({ err }, "Failed to cancel SMS-Activate activation")
      );
    }
    await updateNumberStatus(num.id, "completed");
    return res.json({ ok: true });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
