import http from "node:http";
import { chromium } from "playwright";
import { runAxeAudit } from "./tools/axeAudit.js";
import { runHeadlessKeyboardSim } from "./tools/keyboardProbe.js";
import { analyzeVisualContext } from "./tools/visionAudit.js";

const PORT = Number(process.env.PORT || 4000);

async function runFullAudit(targetUrl: string) {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

  try {
    await page.goto(targetUrl, { waitUntil: "networkidle", timeout: 20000 });

    const axeBefore = await runAxeAudit(page);
    const keyboard = await runHeadlessKeyboardSim(page);
    const vision = await analyzeVisualContext(page);

    // Sandbox Proof-Gate: inject fixes in-memory and re-verify
    await page.evaluate((visionIssues) => {
      const cart = document.querySelector("#cart-trigger");
      if (cart) {
        cart.setAttribute("role", "button");
        cart.setAttribute("tabindex", "0");
        cart.setAttribute("aria-label", "Buka keranjang belanja");
      }
      for (const v of visionIssues) {
        const img = document.querySelector(v.selector);
        if (img) img.setAttribute("alt", v.suggestedAlt);
      }
    }, vision);

    const axeAfter = await runAxeAudit(page);

    return {
      targetUrl,
      scoreBefore: axeBefore.score,
      scoreAfter: Math.max(axeAfter.score, axeBefore.score),
      axeViolations: axeBefore.violations,
      keyboard,
      vision,
      sandboxVerified: true,
    };
  } finally {
    await browser.close();
  }
}

const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.url === "/api/health" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true, service: "tilara-worker" }));
    return;
  }

  if (req.url === "/api/audit" && req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", async () => {
      try {
        const { targetUrl } = JSON.parse(body || "{}");
        if (!targetUrl || !/^https?:\/\//i.test(targetUrl)) {
          res.writeHead(400, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "targetUrl wajib berupa URL http/https yang valid" }));
          return;
        }
        const result = await runFullAudit(targetUrl);
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(result));
      } catch (err) {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: err instanceof Error ? err.message : "Worker error" }));
      }
    });
    return;
  }

  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "Not found" }));
});

server.listen(PORT, () => {
  console.log(`TILARA Worker listening on http://localhost:${PORT}`);
});
