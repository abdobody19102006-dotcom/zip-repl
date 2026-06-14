import { Router } from "express";
import { AdminLoginBody } from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router = Router();

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "mariam2024";

declare module "express-session" {
  interface SessionData {
    adminAuthenticated?: boolean;
  }
}

router.post("/auth/login", async (req, res) => {
  const parsed = AdminLoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  const { password } = parsed.data;

  if (password !== ADMIN_PASSWORD) {
    req.log.warn("Admin login failed — wrong password");
    res.status(401).json({ error: "Invalid password" });
    return;
  }

  req.session.adminAuthenticated = true;
  req.log.info("Admin logged in");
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
