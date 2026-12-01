/**
 * Image-Aware Proxy for CC Switch
 *
 * Detects image_url content, converts images to text via Agnes API,
 * then forwards text-only requests to DeepSeek-Pro through CC Switch.
 *
 * Usage: node image-aware-proxy.js [port]
 *        Default port: 15722
 */
const http = require("http");
const https = require("https");

const CFG = {
  port: parseInt(process.argv[2], 10) || 15722,
  upstream: { host: "127.0.0.1", port: 15721 },
  visionAgent: { host: "127.0.0.1", port: 15723 },
};

function parseBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", c => chunks.push(c));
    req.on("end", () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString())); }
      catch (e) { reject(new Error("Invalid JSON body")); }
    });
    req.on("error", reject);
  });
}

function jsonRequest(url, options, body) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith("https") ? https : http;
    const p = new URL(url);
    const r = lib.request({
      hostname: p.hostname,
      port: p.port || (url.startsWith("https") ? 443 : 80),
      path: p.pathname + p.search,
      method: options.method || "POST",
      headers: options.headers || {},
      timeout: options.timeout || 15000,
    }, res => {
      const chunks = [];
      res.on("data", c => chunks.push(c));
      res.on("end", () => {
        const raw = Buffer.concat(chunks).toString();
        try { resolve({ status: res.statusCode, data: JSON.parse(raw), raw }); }
        catch { resolve({ status: res.statusCode, data: null, raw }); }
      });
      res.on("error", reject);
    });
    r.on("error", reject);
    r.on("timeout", () => { r.destroy(); reject(new Error("Request timeout")); });
    if (body) r.write(typeof body === "string" ? body : JSON.stringify(body));
    r.end();
  });
}

function forward(req, res, host, port, path, headers, body) {
  return new Promise((resolve, reject) => {
    const opts = {
      hostname: host, port, path,
      method: req.method,
      headers: { ...headers },
      timeout: 120000,
    };
    delete opts.headers.host;
    delete opts.headers["content-length"];
    const proxy = http.request(opts, upstream => {
      res.writeHead(upstream.statusCode, upstream.headers);
      upstream.pipe(res);
      upstream.on("end", resolve);
    });
    proxy.on("error", err => {
      if (!res.headersSent) {
        res.writeHead(502, { "content-type": "application/json" });
        res.end(JSON.stringify({ error: { message: "Upstream: " + err.message, type: "proxy_error" } }));
      }
      reject(err);
    });
    proxy.on("timeout", () => {
      proxy.destroy();
      if (!res.headersSent) {
        res.writeHead(504, { "content-type": "application/json" });
        res.end(JSON.stringify({ error: { message: "Upstream timeout", type: "proxy_timeout" } }));
      }
      reject(new Error("Timeout"));
    });
    if (body) proxy.write(body);
    proxy.end();
  });
}

function findImages(messages) {
  const found = [];
  for (let mi = 0; mi < messages.length; mi++) {
    const c = messages[mi].content;
    if (!Array.isArray(c)) continue;
    for (let ci = 0; ci < c.length; ci++) {
      if (c[ci].type === "image_url" && c[ci].image_url?.url)
        found.push({ mi, ci, url: c[ci].image_url.url });
    }
  }
  return found;
}

async function describeImage(url) {
  const result = await jsonRequest(
    "http://" + CFG.visionAgent.host + ":" + CFG.visionAgent.port + "/describe",
    { method: "POST", headers: { "Content-Type": "application/json" }, timeout: 35000 },
    { url }
  );
  if (result.status !== 200)
    throw new Error(result.data?.message || result.raw || "VA error");
  if (result.data?.status !== "ok")
    throw new Error(result.data?.message || "VA error");
  return result.data.description;
}

async function processMsgs(messages) {
  const images = findImages(messages);
  if (!images.length) return { messages, handled: false, descriptions: [] };
  const seen = new Map();
  images.forEach(i => { if (!seen.has(i.url)) seen.set(i.url, null); });
  await Promise.all(
    Array.from(seen.keys()).map(url =>
      describeImage(url).then(t => seen.set(url, t)).catch(e =>
        seen.set(url, "[图片识别失败: " + e.message + "]")
      )
    )
  );
  const newMsgs = messages.map((msg, mi) => {
    const c = msg.content;
    if (!Array.isArray(c)) return msg;
    const nc = [];
    for (let ci = 0; ci < c.length; ci++) {
      if (c[ci].type === "image_url" && c[ci].image_url?.url) {
        nc.push({ type: "text", text: "[图片描述: " + (seen.get(c[ci].image_url.url) || "获取失败") + "]" });
      } else {
        nc.push(c[ci]);
      }
    }
    return { ...msg, content: nc };
  });
  return {
    messages: newMsgs,
    handled: true,
    descriptions: Array.from(seen.entries()).map(([url, text]) => ({ url, description: text })),
  };
}

const server = http.createServer(async (req, res) => {
  res.setHeader("access-control-allow-origin", "*");
  res.setHeader("access-control-allow-methods", "GET, POST, OPTIONS");
  res.setHeader("access-control-allow-headers", "*");
  if (req.method === "OPTIONS") { res.writeHead(204); res.end(); return; }
  if (req.method !== "POST" || req.url !== "/v1/chat/completions") {
    const body = await new Promise(resolve => {
      const chunks = [];
      req.on("data", c => chunks.push(c));
      req.on("end", () => resolve(Buffer.concat(chunks)));
    });
    return forward(req, res, CFG.upstream.host, CFG.upstream.port, req.url, req.headers, body);
  }
  try {
    const body = await parseBody(req);
    const { messages: cleanMsgs, handled, descriptions } = await processMsgs(body.messages || []);
    if (handled) {
      console.log("[proxy] Detected " + descriptions.length + " image(s), described via Vision Agent");
      descriptions.forEach(d => console.log("[proxy]   -> " + d.description.slice(0, 80)));
    }
    const forwardBody = { ...body, messages: cleanMsgs };
    await forward(req, res, CFG.upstream.host, CFG.upstream.port, "/v1/chat/completions", req.headers,
      JSON.stringify(forwardBody));
  } catch (err) {
    console.error("[proxy] Error:", err.message);
    if (!res.headersSent) {
      res.writeHead(500, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: { message: "Proxy: " + err.message, type: "proxy_error" } }));
    }
  }
});

server.listen(CFG.port, () => {
  console.log("[proxy] Image-Aware Proxy listening on port " + CFG.port);
  console.log("[proxy] Upstream: CC Switch at " + CFG.upstream.host + ":" + CFG.upstream.port);
  console.log("[proxy] Image->Text: Vision Agent at " + CFG.visionAgent.host + ":" + CFG.visionAgent.port);
});
process.on("SIGINT", () => { console.log(""); server.close(() => process.exit(0)); });
process.on("SIGTERM", () => server.close(() => process.exit(0)));
