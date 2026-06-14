import { Router } from "express";
import bcrypt from "bcryptjs";
import { AdminLoginBody } from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router = Router();

declare module "express-session" {
  interface SessionData {
    adminAuthenticated?: boolean;
    adminEmail?: string;
  }
}

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "";
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH ?? "";

router.post("/auth/login", async (req, res) => {
  const parsed = AdminLoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  const { password } = parsed.data;
  const { email } = req.body as { email?: string };

  // Email check (case-insensitive)
  if (email && email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
    req.log.warn({ email }, "Admin login failed — wrong email");
    res.status(401).json({ error: "Access denied. You are not the administrator." });
    return;
  }

  // Password check
  let passwordValid = false;
  if (ADMIN_PASSWORD_HASH) {
    passwordValid = await bcrypt.compare(password, ADMIN_PASSWORD_HASH);
  } else {
    // Fallback: plaintext comparison if hash not set
    passwordValid = password === (process.env.ADMIN_PASSWORD ?? "Admin2006");
  }

  if (!passwordValid) {
    req.log.warn("Admin login failed — wrong password");
    res.status(401).json({ error: "Invalid credentials. Please check your email and password." });
    return;
  }

  const rememberMe = (req.body as { rememberMe?: boolean }).rememberMe ?? false;

  // Extend session for "Remember Me"
  if (rememberMe) {
    req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 1000; // 30 days
  } else {
    req.session.cookie.maxAge = 24 * 60 * 60 * 1000; // 1 day
  }

  req.session.adminAuthenticated = true;
  req.session.adminEmail = ADMIN_EMAIL;
  req.log.info("Admin logged in successfully");
  res.json({ success: true });
});

router.post("/auth/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      logger.error({ err }, "Session destroy error");
    }
  });
  res.json({ success: true });
});

router.get("/auth/me", (req, res) => {
  const authenticated = req.session.adminAuthenticated === true;
  res.json({ authenticated });
});

export default router;
