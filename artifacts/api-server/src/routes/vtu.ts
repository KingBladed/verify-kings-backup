/**
 * VTU (Virtual Top-Up) — mobile data and airtime for Nigerian networks.
 * Wallet is debited; order logged for fulfillment via provider API.
 */
import { Router } from "express";
import { debitWallet, addOrder, getWallet } from "../lib/store";
import { requireAuth } from "../middlewares/requireAuth";

const router = Router();
router.use(requireAuth);

export interface DataPlan {
  id: string;
  network: string;
  label: string;
  size: string;     // e.g. "1GB"
  validity: string; // e.g. "30 days"
  price: number;    // NGN
}

export const NETWORKS = ["MTN", "Airtel", "Glo", "9mobile"] as const;
export type Network = typeof NETWORKS[number];

export const DATA_PLANS: DataPlan[] = [
  // MTN
  { id: "mtn-500mb",  network: "MTN",     label: "MTN 500MB",   size: "500MB",  validity: "30 days", price: 149 },
  { id: "mtn-1gb",    network: "MTN",     label: "MTN 1GB",     size: "1GB",    validity: "30 days", price: 270 },
  { id: "mtn-2gb",    network: "MTN",     label: "MTN 2GB",     size: "2GB",    validity: "30 days", price: 486 },
  { id: "mtn-5gb",    network: "MTN",     label: "MTN 5GB",     size: "5GB",    validity: "30 days", price: 1215 },
  { id: "mtn-10gb",   network: "MTN",     label: "MTN 10GB",    size: "10GB",   validity: "30 days", price: 2460 },
  { id: "mtn-20gb",   network: "MTN",     label: "MTN 20GB",    size: "20GB",   validity: "30 days", price: 4920 },
  // Airtel
  { id: "airt-500mb", network: "Airtel",  label: "Airtel 500MB",size: "500MB",  validity: "30 days", price: 149 },
  { id: "airt-1gb",   network: "Airtel",  label: "Airtel 1GB",  size: "1GB",    validity: "30 days", price: 270 },
  { id: "airt-2gb",   network: "Airtel",  label: "Airtel 2GB",  size: "2GB",    validity: "30 days", price: 486 },
  { id: "airt-5gb",   network: "Airtel",  label: "Airtel 5GB",  size: "5GB",    validity: "30 days", price: 1215 },
  { id: "airt-10gb",  network: "Airtel",  label: "Airtel 10GB", size: "10GB",   validity: "30 days", price: 2460 },
  // Glo
  { id: "glo-1gb",    network: "Glo",     label: "Glo 1GB",     size: "1GB",    validity: "30 days", price: 200 },
  { id: "glo-2gb",    network: "Glo",     label: "Glo 2GB",     size: "2GB",    validity: "30 days", price: 400 },
  { id: "glo-5gb",    network: "Glo",     label: "Glo 5GB",     size: "5GB",    validity: "30 days", price: 1000 },
  { id: "glo-10gb",   network: "Glo",     label: "Glo 10GB",    size: "10GB",   validity: "30 days", price: 2000 },
  // 9mobile
  { id: "9mob-1gb",   network: "9mobile", label: "9mobile 1GB", size: "1GB",    validity: "30 days", price: 230 },
  { id: "9mob-2gb",   network: "9mobile", label: "9mobile 2GB", size: "2GB",    validity: "30 days", price: 460 },
  { id: "9mob-5gb",   network: "9mobile", label: "9mobile 5GB", size: "5GB",    validity: "30 days", price: 1150 },
  { id: "9mob-10gb",  network: "9mobile", label: "9mobile 10GB",size: "10GB",   validity: "30 days", price: 2300 },
];

const AIRTIME_MIN = 50;
const AIRTIME_MAX = 50000;

// GET /api/vtu/plans
router.get("/plans", (_req, res) => {
  return res.json(DATA_PLANS);
});

// POST /api/vtu/data
router.post("/data", async (req, res) => {
  const { planId, phoneNumber } = req.body as { planId?: string; phoneNumber?: string };
  if (!planId || !phoneNumber) {
    return res.status(400).json({ error: "planId and phoneNumber are required" });
  }
  // Basic phone validation (Nigerian numbers)
  if (!/^(0|234|\+234)[789][01]\d{8}$/.test(phoneNumber.replace(/\s/g, ""))) {
    return res.status(400).json({ error: "Enter a valid Nigerian mobile number" });
  }

  const plan = DATA_PLANS.find((p) => p.id === planId);
  if (!plan) return res.status(400).json({ error: "Invalid data plan" });

  const userId = (req.session as any).userId as string;
  const { ok, balance } = await debitWallet(userId, plan.price);
  if (!ok) {
    const wallet = await getWallet(userId);
    return res.status(402).json({
      error: `Insufficient balance. This plan costs ₦${plan.price} but you have ₦${wallet.balance.toFixed(0)}.`,
    });
  }

  const order = await addOrder({
    userId, type: "vtu", amount: plan.price,
    description: `${plan.network} ${plan.size} data → ${phoneNumber}`,
    status: "pending",
    meta: { vtuType: "data", network: plan.network, planId, size: plan.size, phoneNumber, price: plan.price },
  });

  return res.status(201).json({
    orderId: order.id,
    type: "data",
    network: plan.network,
    plan: plan.label,
    phoneNumber,
    price: plan.price,
    balance,
    message: `${plan.size} data will be delivered to ${phoneNumber} within minutes.`,
  });
});

// POST /api/vtu/airtime
router.post("/airtime", async (req, res) => {
  const { network, phoneNumber, amount } = req.body as {
    network?: string; phoneNumber?: string; amount?: number;
  };
  if (!network || !phoneNumber || !amount) {
    return res.status(400).json({ error: "network, phoneNumber, and amount are required" });
  }
  if (!NETWORKS.includes(network as Network)) {
    return res.status(400).json({ error: "Invalid network" });
  }
  if (!/^(0|234|\+234)[789][01]\d{8}$/.test(phoneNumber.replace(/\s/g, ""))) {
    return res.status(400).json({ error: "Enter a valid Nigerian mobile number" });
  }
  const val = Math.floor(Number(amount));
  if (isNaN(val) || val < AIRTIME_MIN || val > AIRTIME_MAX) {
    return res.status(400).json({ error: `Airtime amount must be between ₦${AIRTIME_MIN} and ₦${AIRTIME_MAX.toLocaleString()}` });
  }

  const userId = (req.session as any).userId as string;
  const { ok, balance } = await debitWallet(userId, val);
  if (!ok) {
    const wallet = await getWallet(userId);
    return res.status(402).json({
      error: `Insufficient balance. Airtime costs ₦${val} but you have ₦${wallet.balance.toFixed(0)}.`,
    });
  }

  const order = await addOrder({
    userId, type: "vtu", amount: val,
    description: `${network} ₦${val} airtime → ${phoneNumber}`,
    status: "pending",
    meta: { vtuType: "airtime", network, phoneNumber, amount: val },
  });

  return res.status(201).json({
    orderId: order.id,
    type: "airtime",
    network,
    phoneNumber,
    amount: val,
    balance,
    message: `₦${val} airtime will be delivered to ${phoneNumber} within minutes.`,
  });
});

export default router;
