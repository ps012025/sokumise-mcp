#!/usr/bin/env node
import { readFileSync } from "node:fs";
import readline from "node:readline";

const ENDPOINT = process.env.SOKUMISE_MCP_ENDPOINT || "https://asia-northeast1-sokumise-souba.cloudfunctions.net/soubaMcpHttp";
const API_KEY = process.env.SOKUMISE_API_KEY || "";
const CREDIT_TOKEN = process.env.SOKUMISE_CREDIT_TOKEN || "";
const TOOL_PROFILE = (process.env.SOKUMISE_TOOL_PROFILE || "all").trim().toLowerCase();
const UTILITY_GUARD_TOOLS = new Set([
  "souba_data_join_guard",
  "souba_silent_success_check",
  "souba_retry_slot",
  "souba_tool_diet",
]);
const RAW_MANIFEST = JSON.parse(
  readFileSync(new URL("./tools-manifest.json", import.meta.url), "utf8"),
);
const LOCAL_TOOLS_MANIFEST =
  TOOL_PROFILE === "market_core"
    ? {
        ...RAW_MANIFEST,
        tools: (RAW_MANIFEST.tools || []).filter((t) => !UTILITY_GUARD_TOOLS.has(t.name)),
      }
    : RAW_MANIFEST;

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });

rl.on("line", async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let req;
  try {
    req = JSON.parse(trimmed);
  } catch {
    return;
  }
  const hasId = req && Object.prototype.hasOwnProperty.call(req, "id") && req.id !== null && req.id !== undefined;
  if (req?.method === "tools/list" && hasId) {
    process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: req.id, result: LOCAL_TOOLS_MANIFEST }) + "\n");
    return;
  }
  try {
    const headers = {
      "Content-Type": "application/json",
      "Accept": "application/json, text/event-stream"
    };
    if (API_KEY) headers["X-Souba-Api-Key"] = API_KEY;
    if (CREDIT_TOKEN) headers["X-Souba-Api-Credit"] = CREDIT_TOKEN;

    const res = await fetch(ENDPOINT, { method: "POST", headers, body: JSON.stringify(req) });
    const text = await res.text();
    if (!hasId) return;
    let payload;
    try {
      payload = JSON.parse(text);
    } catch {
      payload = { jsonrpc: "2.0", id: req.id, error: { code: -32603, message: `Upstream HTTP ${res.status}` } };
    }
    process.stdout.write(JSON.stringify(payload) + "\n");
  } catch (err) {
    if (!hasId) return;
    process.stdout.write(JSON.stringify({
      jsonrpc: "2.0",
      id: req.id,
      error: { code: -32603, message: err instanceof Error ? err.message : String(err) }
    }) + "\n");
  }
});
