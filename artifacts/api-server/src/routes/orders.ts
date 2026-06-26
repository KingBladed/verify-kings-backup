import { Router } from "express";
import { getOrdersByUser } from "../lib/store";
import { requireAuth } from "../middlewares/requireAuth";

const router = Router();
router.use(requireAuth);

router.get("/", (req, res) => {
  const userId = (req.session as any).userId;
  return res.json(getOrdersByUser(userId));
});

export default router;
