import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { existsSync } from "fs";
import { createChatResponse } from "./lib/chat-proxy.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const port = Number(process.env.PORT) || 3000;
const distDir = path.join(__dirname, "dist");
const indexFile = path.join(distDir, "index.html");

app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.status(200).json({ ok: true });
});

app.all("/api/chat", async (req, res) => {
  const result = await createChatResponse({
    method: req.method,
    system: req.body?.system,
    user: req.body?.user,
  });

  if (result.headers) {
    Object.entries(result.headers).forEach(([key, value]) => {
      res.setHeader(key, value);
    });
  }

  res.status(result.status).json(result.body);
});

if (existsSync(distDir)) {
  app.use(express.static(distDir));

  app.get("*", (_req, res) => {
    res.sendFile(indexFile);
  });
} else {
  app.get("*", (_req, res) => {
    res.status(503).send("Build output not found. Run `npm run build` first.");
  });
}

app.listen(port, () => {
  console.log(`ittravel server running on http://0.0.0.0:${port}`);
});
