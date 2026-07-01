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
  try {
    if (await getUserByEmail(email)) {
      return res.status(409).json({ error: "Email already registered" });
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = await createUser(email, hashed, name);
    (req.session as any).userId = user.id;
    req.session.save((err) => {
      if (err) return res.status(500).json({ error: "Session save failed" });
      return res.status(201).json({ id: user.id, email: user.email, name: user.name });
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || "Registration failed" });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "email and password are required" });
  }
  try {
    const user = await getUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    (req.session as any).userId = user.id;
    req.session.save((err) => {
      if (err) return res.status(500).json({ error: "Session save failed" });
      return res.json({ id: user.id, email: user.email, name: user.name });
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || "Login failed" });
  }
});

router.post("/logout", (req, res) => {
  req.session.destroy((err) => {
    res.clearCookie("vk.sid");
    res.json({ ok: true });
  });
});

router.get("/me", requireAuth, async (req, res) => {
  try {
    const user = await getUserById((req.session as any).userId);
    if (!user) return res.status(401).json({ error: "Unauthorized" });
    return res.json({ id: user.id, email: user.email, name: user.name, createdAt: user.createdAt });
  } catch {
    return res.status(500).json({ error: "Failed to fetch user" });
  }
});

export default router;
