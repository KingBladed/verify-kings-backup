import { Router } from "express";
import { getOrdersByUser } from "../lib/store";
import { requireAuth } from "../middlewares/requireAuth";

const router = Router();
router.use(requireAuth);

router.get("/", async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    const orders = await getOrdersByUser(userId);
    return res.json(orders);
  } catch (err: any) {
    return res.status(500).json({ error: err.message || "Failed to fetch orders" });
  }
});

export default router;
