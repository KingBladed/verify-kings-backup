import { Router } from "express";
import bcrypt from "bcryptjs";
import { createUser, getUserByEmail, getUserById } from "../lib/store";
import { requireAuth } from "../middlewares/requireAuth";

const router = Router();

router.post("/register", async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ error: "email, password and name are required" });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters" });
  }
  if (getUserByEmail(email)) {
    return res.status(409).json({ error: "Email already registered" });
  }
  const hashed = await bcrypt.hash(password, 10);
  const user = createUser(email, hashed, name);
  (req.session as any).userId = user.id;
  return res.status(201).json({ id: user.id, email: user.email, name: user.name });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "email and password are required" });
  }
  const user = getUserByEmail(email);
  if (!user) {
    return res.status(401).json({ error: "Invalid email or password" });
  }
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return res.status(401).json({ error: "Invalid email or password" });
  }
  (req.session as any).userId = user.id;
  return res.json({ id: user.id, email: user.email, name: user.name });
});

router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ ok: true });
  });
});

router.get("/me", requireAuth, (req, res) => {
  const user = getUserById((req.session as any).userId);
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  return res.json({ id: user.id, email: user.email, name: user.name, createdAt: user.createdAt });
});

export default router;
