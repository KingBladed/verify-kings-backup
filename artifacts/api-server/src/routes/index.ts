import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import walletRouter from "./wallet";
import numbersRouter from "./numbers";
import ordersRouter from "./orders";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/wallet", walletRouter);
router.use("/numbers", numbersRouter);
router.use("/orders", ordersRouter);

export default router;
