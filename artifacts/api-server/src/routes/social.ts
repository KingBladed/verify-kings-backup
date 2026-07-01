/**
 * Social media follower/engagement boosting orders.
 * Wallet is debited; order is logged for manual/API fulfillment.
 */
import { Router } from "express";
import { debitWallet, addOrder, getWallet } from "../lib/store";
import { requireAuth } from "../middlewares/requireAuth";

const router = Router();
router.use(requireAuth);

export interface SocialService {
  id: string;
  platform: string;
  type: string;       // 'followers' | 'likes' | 'views' | 'subscribers'
  label: string;
  pricePerK: number;  // price per 1000 units in NGN
  minQty: number;
  maxQty: number;
}

export const SOCIAL_SERVICES: SocialService[] = [
  { id: "ig-followers",  platform: "Instagram",  type: "followers",    label: "Instagram Followers",   pricePerK: 400,  minQty: 100,  maxQty: 50000 },
  { id: "ig-likes",      platform: "Instagram",  type: "likes",        label: "Instagram Likes",       pricePerK: 200,  minQty: 100,  maxQty: 50000 },
  { id: "tt-followers",  platform: "TikTok",     type: "followers",    label: "TikTok Followers",      pricePerK: 500,  minQty: 100,  maxQty: 50000 },
  { id: "tt-likes",      platform: "TikTok",     type: "likes",        label: "TikTok Likes",          pricePerK: 300,  minQty: 100,  maxQty: 50000 },
  { id: "tt-views",      platform: "TikTok",     type: "views",        label: "TikTok Views",          pricePerK: 150,  minQty: 1000, maxQty: 500000 },
  { id: "yt-subs",       platform: "YouTube",    type: "subscribers",  label: "YouTube Subscribers",   pricePerK: 800,  minQty: 100,  maxQty: 10000 },
  { id: "yt-views",      platform: "YouTube",    type: "views",        label: "YouTube Views",         pricePerK: 120,  minQty: 1000, maxQty: 500000 },
  { id: "yt-likes",      platform: "YouTube",    type: "likes",        label: "YouTube Likes",         pricePerK: 250,  minQty: 100,  maxQty: 50000 },
  { id: "tw-followers",  platform: "X (Twitter)","type": "followers",  label: "X (Twitter) Followers", pricePerK: 600,  minQty: 100,  maxQty: 20000 },
  { id: "tw-likes",      platform: "X (Twitter)","type": "likes",      label: "X (Twitter) Likes",     pricePerK: 200,  minQty: 100,  maxQty: 50000 },
  { id: "fb-followers",  platform: "Facebook",   type: "followers",    label: "Facebook Followers",    pricePerK: 450,  minQty: 100,  maxQty: 20000 },
  { id: "fb-likes",      platform: "Facebook",   type: "likes",        label: "Facebook Page Likes",   pricePerK: 500,  minQty: 100,  maxQty: 20000 },
];

function calcPrice(service: SocialService, qty: number): number {
  return Math.ceil((service.pricePerK / 1000) * qty);
}

// GET /api/social/services
router.get("/services", (_req, res) => {
  return res.json(SOCIAL_SERVICES);
});

// POST /api/social/order
router.post("/order", async (req, res) => {
  const { serviceId, profileUrl, quantity } = req.body as {
    serviceId?: string;
    profileUrl?: string;
    quantity?: number;
  };

  if (!serviceId || !profileUrl || !quantity) {
    return res.status(400).json({ error: "serviceId, profileUrl, and quantity are required" });
  }

  const service = SOCIAL_SERVICES.find((s) => s.id === serviceId);
  if (!service) return res.status(400).json({ error: "Invalid service" });

  const qty = Math.floor(Number(quantity));
  if (isNaN(qty) || qty < service.minQty || qty > service.maxQty) {
    return res.status(400).json({
      error: `Quantity must be between ${service.minQty.toLocaleString()} and ${service.maxQty.toLocaleString()}`,
    });
  }

  // Basic URL validation
  try { new URL(profileUrl); } catch {
    return res.status(400).json({ error: "profileUrl must be a valid URL" });
  }

  const price = calcPrice(service, qty);
  const userId = (req.session as any).userId as string;

  const { ok, balance } = await debitWallet(userId, price);
  if (!ok) {
    const wallet = await getWallet(userId);
    return res.status(402).json({
      error: `Insufficient balance. This order costs ₦${price} but you have ₦${wallet.balance.toFixed(0)}.`,
    });
  }

  const order = await addOrder({
    userId, type: "social", amount: price,
    description: `${qty.toLocaleString()} ${service.label} → ${profileUrl}`,
    status: "pending",
    meta: { serviceId, platform: service.platform, type: service.type, qty, profileUrl, price },
  });

  return res.status(201).json({
    orderId: order.id,
    service: service.label,
    qty,
    profileUrl,
    price,
    balance,
    estimatedDelivery: "24-72 hours",
  });
});

export default router;
