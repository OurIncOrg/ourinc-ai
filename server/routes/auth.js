import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import db from "../db.js";
import { sendVerificationEmail } from "../email.js";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-in-production";

function makeCode() {
  return crypto.randomInt(100000, 999999).toString();
}

function signJWT(user) {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { email, name, password } = req.body || {};
    if (!email || !name || !password)
      return res.status(400).json({ error: "email, name and password are required" });
    if (password.length < 6)
      return res.status(400).json({ error: "Password must be at least 6 characters" });

    const normalEmail = email.trim().toLowerCase();
    const existing = db.prepare("SELECT id, is_verified FROM users WHERE email = ?").get(normalEmail);

    if (existing?.is_verified)
      return res.status(409).json({ error: "Email is already registered" });

    const hash = await bcrypt.hash(password, 10);
    const code = makeCode();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();

    if (existing) {
      db.prepare("UPDATE users SET password_hash = ?, name = ? WHERE id = ?")
        .run(hash, name.trim(), existing.id);
      db.prepare("UPDATE email_tokens SET used = 1 WHERE user_id = ? AND type = 'verify'")
        .run(existing.id);
      db.prepare("INSERT INTO email_tokens (user_id, token, type, expires_at) VALUES (?, ?, 'verify', ?)")
        .run(existing.id, code, expiresAt);
    } else {
      const row = db.prepare("INSERT INTO users (email, name, password_hash) VALUES (?, ?, ?)")
        .run(normalEmail, name.trim(), hash);
      db.prepare("INSERT INTO email_tokens (user_id, token, type, expires_at) VALUES (?, ?, 'verify', ?)")
        .run(row.lastInsertRowid, code, expiresAt);
    }

    await sendVerificationEmail(normalEmail, name.trim(), code);

    const devCode = process.env.NODE_ENV !== "production" ? code : undefined;
    res.status(201).json({ message: "Verification code sent", email: normalEmail, devCode });
  } catch (err) {
    console.error("register error", err);
    res.status(500).json({ error: "Registration failed" });
  }
});

// POST /api/auth/verify
router.post("/verify", (req, res) => {
  const { email, code } = req.body || {};
  if (!email || !code)
    return res.status(400).json({ error: "email and code are required" });

  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email.trim().toLowerCase());
  if (!user) return res.status(404).json({ error: "User not found" });

  if (user.is_verified) {
    return res.json({ token: signJWT(user), user: pick(user) });
  }

  const row = db.prepare(`
    SELECT * FROM email_tokens
    WHERE user_id = ? AND token = ? AND type = 'verify' AND used = 0
      AND expires_at > datetime('now')
    ORDER BY id DESC LIMIT 1
  `).get(user.id, code.trim());

  if (!row) return res.status(400).json({ error: "Invalid or expired code" });

  db.prepare("UPDATE email_tokens SET used = 1 WHERE id = ?").run(row.id);
  db.prepare("UPDATE users SET is_verified = 1 WHERE id = ?").run(user.id);

  res.json({ token: signJWT(user), user: pick(user) });
});

// POST /api/auth/resend
router.post("/resend", async (req, res) => {
  try {
    const { email } = req.body || {};
    if (!email) return res.status(400).json({ error: "email required" });

    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email.trim().toLowerCase());
    if (!user) return res.status(404).json({ error: "User not found" });
    if (user.is_verified) return res.status(400).json({ error: "Already verified" });

    const code = makeCode();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    db.prepare("UPDATE email_tokens SET used = 1 WHERE user_id = ? AND type = 'verify'").run(user.id);
    db.prepare("INSERT INTO email_tokens (user_id, token, type, expires_at) VALUES (?, ?, 'verify', ?)")
      .run(user.id, code, expiresAt);

    await sendVerificationEmail(user.email, user.name, code);
    const devCode = process.env.NODE_ENV !== "production" ? code : undefined;
    res.json({ message: "Code resent", devCode });
  } catch (err) {
    console.error("resend error", err);
    res.status(500).json({ error: "Failed to resend" });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password)
      return res.status(400).json({ error: "email and password are required" });

    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email.trim().toLowerCase());
    if (!user) return res.status(401).json({ error: "Invalid email or password" });

    if (!user.is_verified)
      return res.status(403).json({ error: "Email not verified", needsVerification: true, email: user.email });

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: "Invalid email or password" });

    res.json({ token: signJWT(user), user: pick(user) });
  } catch (err) {
    console.error("login error", err);
    res.status(500).json({ error: "Login failed" });
  }
});

// GET /api/auth/me
router.get("/me", (req, res) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) return res.status(401).json({ error: "No token" });
  try {
    const payload = jwt.verify(auth.slice(7), JWT_SECRET);
    const user = db.prepare("SELECT id, email, name, is_verified FROM users WHERE id = ?").get(payload.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ user: pick(user) });
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
});

function pick(u) {
  return { id: u.id, email: u.email, name: u.name };
}

export default router;
