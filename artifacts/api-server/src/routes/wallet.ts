import { Router } from "express";
import { getWallet } from "../lib/store";
import { requireAuth } from "../middlewares/requireAuth";

const router = Router();
router.use(requireAuth);

router.get("/", async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    const wallet = await getWallet(userId);
    return res.json(wallet);
  } catch (err: any) {
    return res.status(500).json({ error: err.message || "Failed to fetch wallet" });
  }
});

export default router;
