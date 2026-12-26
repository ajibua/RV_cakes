import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
import helmet from "helmet";
import { ZodError } from "zod";
import { env } from "./config/env";
import adminRouter from "./routes/admin";
import publicRouter from "./routes/public";

const app = express();

const allowedOrigins = env.frontendOrigin
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

app.use(helmet());
app.use(
  cors({
    origin: allowedOrigins.length ? allowedOrigins : true,
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use("/api", (_req, res, next) => {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  next();
});

app.use("/api", publicRouter);
app.use("/api/admin", adminRouter);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: err.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "),
    });
    return;
  }
  const message = err instanceof Error ? err.message : "Internal server error";
  console.error("[API error]", err);
  res.status(500).json({ error: message });
});

app.listen(env.port, () => {
  console.log(`RV Cakes & Pastries API running on http://localhost:${env.port}/api`);
});
