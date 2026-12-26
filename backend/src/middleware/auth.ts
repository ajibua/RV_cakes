import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";

export interface AdminTokenPayload {
  email: string;
  role: "admin";
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  if (!env.adminPassword) return false;
  const emailMatch = safeEqual(email.trim().toLowerCase(), env.adminEmail.trim().toLowerCase());
  const passMatch = safeEqual(password, env.adminPassword);
  return emailMatch && passMatch;
}

export function signAdminToken(email: string): string {
  const payload: AdminTokenPayload = { email, role: "admin" };
  return jwt.sign(payload, env.jwtSecret, { expiresIn: "7d" });
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }
  try {
    const decoded = jwt.verify(token, env.jwtSecret) as AdminTokenPayload;
    if (decoded.role !== "admin") {
      res.status(403).json({ error: "Forbidden." });
      return;
    }
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired session token." });
  }
}
