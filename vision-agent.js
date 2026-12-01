/**
 * Vision Agent v1 - 图片描述服务
 *
 * 接收图片 URL，返回文本描述。
 *
 * Usage: node vision-agent.js [port]
 *        Default port: 15723
 */

const http = require("http");
const https = require("https");

const C = {
  port: parseInt(process.argv[2], 10) || 15723,
  agnes: {
    endpoint: "https://apihub.agnes-ai.com",
    key: process.env.AGNES_API_KEY || "",
    imageModel: "agnes-image-2.1-flash",
  },
  prompt: "用中文精确描述这张图片上的所有内容",
  timeout: 30000,
  cacheTTL: 300000,
};

class Cache {
  constructor() { this.m = new Map(); }
  get(k) { const e = this.m.get(k); if (!e) return null; if (Date.now() - e.t > C.cacheTTL) { this.m.delete(k); return null; } return e.v; }
  set(k, v) { this.m.set(k, { v, t: Date.now() }); return v; }
  get size() { return this.m.size; }
}
const cache = new Cache();
const start = Date.now();

function readBody(req) {
  return new Promise((resolve, reject) => {
    const b = [];
    req.on("data", c => b.push(c));
    req.on("end", () => { try { resolve(JSON.parse(Buffer.concat(b).toString())); } catch (e) { reject(new Error("Bad JSON")); } });
    req.on("error", reject);
  });
}

function apiPost(url, headers, body, timeout) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith("https") ? https : http;
    const p = new URL(url);
    const r = lib.request({
      hostname: p.hostname,
      port: p.port || (url.startsWith("https") ? 443 : 80),
      path: p.pathname + p.search,
      method: "POST",
      headers, timeout,
    }, res => {
      const b = [];
      res.on("data", c => b.push(c));
      res.on("end", () => { const raw = Buffer.concat(b).toString(); try { resolve({ status: res.statusCode, data: JSON.parse(raw), raw }); } catch { resolve({ status: res.statusCode, data: null, raw }); } });
      res.on("error", reject);
    });
    r.on("error", reject);
    r.on("timeout", () => { r.destroy(); reject(new Error("Timeout")); });
    r.write(JSON.stringify(body));
    r.end();
  });
}

function json(res, status, data) {
  res.writeHead(status, { "content-type": "application/json", "access-control-allow-origin": "*" });
  res.end(JSON.stringify(data));
}

async function describe(url) {
  const cached = cache.get(url);
  if (cached) { console.log("[va] cache hit"); return { status: "ok", description: cached, cached: true }; }
  console.log("[va] Agnes ->", url.slice(0, 50));
  const r = await apiPost(
    C.agnes.endpoint + "/v1/chat/completions",
    { Authorization: "Bearer " + C.agnes.key, "Content-Type": "application/json" },
    { model: C.agnes.imageModel, messages: [{ role: "user", content: [{ type: "text", text: C.prompt }, { type: "image_url", image_url: { url } }] }], max_tokens: 500 },
    C.timeout
  );
  if (r.status !== 200) {
    const msg = (r.data?.error?.message || r.raw || "?").slice(0, 150);
    return { status: "error", message: "Agnes " + r.status + ": " + msg };
  }
  const text = r.data?.choices?.[0]?.message?.content;
  if (!text) return { status: "error", message: "Empty response" };
  cache.set(url, text);
  return { status: "ok", description: text };
}

const server = http.createServer(async (req, res) => {
  res.setHeader("access-control-allow-origin", "*");
  res.setHeader("access-control-allow-methods", "GET, POST, OPTIONS");
  res.setHeader("access-control-allow-headers", "*");
  if (req.method === "OPTIONS") { res.writeHead(204); res.end(); return; }
  if (req.method === "GET" && req.url === "/health") {
    json(res, 200, { status: "ok", uptime: Math.floor((Date.now() - start) / 1000), cacheSize: cache.size, model: C.agnes.imageModel, agent: "vision-agent" });
    return;
  }
  if (req.method === "POST" && req.url === "/describe") {
    try {
      const body = await readBody(req);
      if (!body?.url) { json(res, 400, { status: "error", message: "Missing url" }); return; }
      const result = await describe(body.url);
      json(res, result.status === "ok" ? 200 : 502, result);
    } catch (e) { json(res, 500, { status: "error", message: e.message }); }
    return;
  }
  json(res, 404, { status: "error", message: "Use POST /describe or GET /health" });
});
server.listen(C.port, () => {
  console.log("[vision-agent] Port " + C.port + " | Model: " + C.agnes.imageModel);
});
