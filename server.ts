import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import dotenv from "dotenv";
import { pathToFileURL } from "node:url";

import { analyzeMarket } from "./src/lib/analysis/analyzeMarket.ts";
import type { AnalyzeRequest } from "./src/lib/analysis/types.ts";

dotenv.config();

function hasUsablePayload(body: AnalyzeRequest): boolean {
  return Boolean(
    (typeof body.industry === "string" && body.industry.trim()) ||
      (typeof body.description === "string" && body.description.trim()) ||
      (Array.isArray(body.products) && body.products.length > 0) ||
      (Array.isArray(body.crawlSignals) && body.crawlSignals.length > 0),
  );
}

async function startServer() {
  const app = await createApp();
  const PORT = 3000;

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

export async function createApp() {
  return createConfiguredApp();
}

export async function createConfiguredApp(options?: { includeFrontend?: boolean }) {
  const app = express();
  const includeFrontend = options?.includeFrontend ?? true;

  app.use(express.json({ limit: "2mb" }));

  app.post("/api/analyze", async (req, res) => {
    const body = (req.body ?? {}) as AnalyzeRequest;

    if (!hasUsablePayload(body)) {
      return res.status(400).json({
        error: "请至少提供行业描述、产品数据或爬虫信号中的一种输入。",
      });
    }

    try {
      const analysis = await analyzeMarket(body);
      return res.json(analysis);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown analysis error";
      console.error("[Backend] analyze failed:", error);
      return res.status(500).json({ error: `分析失败: ${message}` });
    }
  });

  if (!includeFrontend) {
    return app;
  }

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  return app;
}

const isDirectRun = import.meta.url === pathToFileURL(process.argv[1] ?? "").href;

if (isDirectRun) {
  startServer();
}
