import { Router } from "express";
import bcrypt from "bcryptjs";
import { logger } from "../lib/logger";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { z } from "zod/v4";

const router = Router();

declare module "express-session" {
  interface SessionData {
    adminAuthenticated?: boolean;
    adminEmail?: string;
    userId?: number;
    userEmail?: string;
    userName?: string;
    userRole?: "admin" | "visitor";
  }
}

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "";
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH ?? "";

const RegisterBody = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.email("Please enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  rememberMe: z.boolean().optional(),
});

const LoginBody = z.object({
  email: z.email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().optional(),
});

router.post("/auth/register", async (req, res) => {
  const parsed = RegisterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid request" });
    return;
  }

  const { name, email, password, rememberMe } = parsed.data;

  if (ADMIN_EMAIL && email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
    res.status(400).json({ error: "This email address is reserved. Please use a different email." });
    return;
  }

  try {
    const existing = await db.select({ id: usersTable.id }).from(usersTable)
      .where(eq(usersTable.email, email.toLowerCase())).limit(1);
    if (existing.length > 0) {
      res.status(409).json({ error: "An account with this email already exists. Please log in." });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const [user] = await db.insert(usersTable).values({
      name,
      email: email.toLowerCase(),
      passwordHash,
    }).returning();

    if (rememberMe) {
      req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 1000;
    } else {
      req.session.cookie.maxAge = 24 * 60 * 60 * 1000;
    }

    req.session.userId = user.id;
    req.session.userEmail = user.email;
    req.session.userName = user.name;
    req.session.userRole = "visitor";

    req.log.info({ userId: user.id }, "Visitor registered");
    res.status(201).json({ success: true, role: "visitor", name: user.name });
  } catch (err) {
    req.log.error({ err }, "Registration failed");
    res.status(500).json({ error: "Registration failed. Please try again." });
  }
});

router.post("/auth/login", async (req, res) => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid request" });
    return;
  }

  const { email, password, rememberMe } = parsed.data;

  const setSessionDuration = () => {
    req.session.cookie.maxAge = rememberMe
      ? 30 * 24 * 60 * 60 * 1000
      : 24 * 60 * 60 * 1000;
  };

  // Check admin credentials first
  if (ADMIN_EMAIL && email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
    let passwordValid = false;
    if (ADMIN_PASSWORD_HASH) {
      passwordValid = await bcrypt.compare(password, ADMIN_PASSWORD_HASH);
    } else {
      passwordValid = password === (process.env.ADMIN_PASSWORD ?? "Admin2006");
    }

    if (!passwordValid) {
      req.log.warn("Admin login failed — wrong password");
      res.status(401).json({ error: "Invalid credentials. Please check your password." });
      return;
    }

    setSessionDuration();
    req.session.adminAuthenticated = true;
    req.session.adminEmail = ADMIN_EMAIL;
    req.session.userRole = "admin";
    req.session.userName = "Administrator";
    req.log.info("Admin logged in");
    res.json({ success: true, role: "admin", name: "Administrator" });
    return;
  }

  // Check visitor accounts
  try {
    const [user] = await db.select().from(usersTable)
      .where(eq(usersTable.email, email.toLowerCase())).limit(1);

    if (!user) {
      res.status(401).json({ error: "No account found with this email. Please register first." });
      return;
    }

    const passwordValid = await bcrypt.compare(password, user.passwordHash);
    if (!passwordValid) {
      res.status(401).json({ error: "Invalid password. Please try again." });
      return;
    }

    setSessionDuration();
    req.session.userId = user.id;
    req.session.userEmail = user.email;
    req.session.userName = user.name;
    req.session.userRole = "visitor";

    req.log.info({ userId: user.id }, "Visitor logged in");
    res.json({ success: true, role: "visitor", name: user.name });
  } catch (err) {
    req.log.error({ err }, "Login failed");
    res.status(500).json({ error: "Login failed. Please try again." });
  }
});

router.patch("/auth/profile", async (req, res) => {
  if (!req.session.userId) {
    res.status(401).json({ error: "Not authenticated as a visitor" });
    return;
  }
  const { name } = req.body as { name?: string };
  if (!name || name.trim().length < 2) {
    res.status(400).json({ error: "Name must be at least 2 characters" });
    return;
  }
  try {
    const [user] = await db.update(usersTable)
      .set({ name: name.trim() })
      .where(eq(usersTable.id, req.session.userId))
      .returning();
    req.session.userName = user.name;
    res.json({ success: true, name: user.name });
  } catch (err) {
    req.log.error({ err }, "Profile update failed");
    res.status(500).json({ error: "Failed to update profile" });
  }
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
  if (req.session.adminAuthenticated === true) {
    res.json({ authenticated: true, role: "admin", name: "Administrator", email: req.session.adminEmail ?? null });
    return;
  }
  if (req.session.userId) {
    res.json({
      authenticated: true,
      role: "visitor",
      name: req.session.userName ?? null,
      email: req.session.userEmail ?? null,
    });
    return;
  }
  res.json({ authenticated: false, role: null, name: null, email: null });
});

export default router;
