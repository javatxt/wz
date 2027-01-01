#!/usr/bin/env node
// 闲云阁 · 服务器在线人数与玩家时长采集脚本
// 由 GitHub Actions 每 5 分钟运行一次，把结果写入 public/data/*.json
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DATA_DIR = process.env.XYG_DATA_DIR ? path.resolve(process.env.XYG_DATA_DIR) : path.join(ROOT, "public", "data");
const HISTORY_FILE = path.join(DATA_DIR, "history.json");
const PLAYERS_FILE = path.join(DATA_DIR, "players.json");

const SERVER = process.env.MC_SERVER || "nyj.cc.cd";
const TZ = "Asia/Shanghai";
const KEEP_DAYS = 30;
const MAX_ELAPSED_MS = 10 * 60 * 1000;

const keyFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function dateKey(ts) {
  const parts = keyFmt.formatToParts(new Date(ts));
  const get = t => (parts.find(p => p.type === t) || {}).value || "";
  return get("year") + "-" + get("month") + "-" + get("day");
}

function shiftKey(key, delta) {
  const [y, m, d] = key.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return dt.getUTCFullYear() + "-" + String(dt.getUTCMonth() + 1).padStart(2, "0") + "-" + String(dt.getUTCDate()).padStart(2, "0");
}

function lastNDays(n, now) {
  const today = dateKey(now);
  const out = [];
  for (let i = n - 1; i >= 0; i--) out.push(shiftKey(today, -i));
  return out;
}

async function getJson(url) {
  const res = await fetch(url, {
    headers: {
      "user-agent": "xyg-mc-monitor/1.0 (GitHub Actions)",
      "accept": "application/json",
    },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error("HTTP " + res.status);
  return res.json();
}

function extractNames(data) {
  const names = new Set();
  if (!data || typeof data !== "object") return [];
  const p = data.players;
  if (!p || typeof p !== "object") return [];
  const candidates = [];
  if (Array.isArray(p.sample)) candidates.push(...p.sample);
  if (Array.isArray(p.list)) candidates.push(...p.list);
  if (Array.isArray(p.players)) candidates.push(...p.players);
  for (const item of candidates) {
    let name = null;
    if (typeof item === "string") name = item;
    else if (item && typeof item === "object") {
      name = item.name || item.name_clean || item.name_raw || null;
    }
    if (typeof name === "string") {
      name = name.trim();
      if (/^[A-Za-z0-9_]{1,16}$/.test(name)) names.add(name);
    }
  }
  return [...names];
}

function motdText(motd) {
  if (!motd) return "";
  if (typeof motd.clean === "string") return motd.clean;
  if (Array.isArray(motd.clean)) return motd.clean.join("\n");
  if (Array.isArray(motd.clean_lines)) return motd.clean_lines.join("\n");
  return "";
}

async function collectStatus() {
  const sources = [
    { name: "mcapi.tr", url: "https://mcapi.tr/api/v1/status/" + SERVER, primary: true },
    { name: "api.mc-status.com", url: "https://api.mc-status.com/v1/status/java/" + SERVER, primary: false },
    { name: "mcstatus.io", url: "https://api.mcstatus.io/v2/status/java/" + SERVER, primary: false },
  ];
  const results = [];
  for (const s of sources) {
    try {
      const data = await getJson(s.url);
      const names = extractNames(data);
      results.push({ ...s, data, names });
      if (names.length > 0) break;
      const onlineCount = Number(data.players && data.players.online) || 0;
      if (s.primary && (!data.online || onlineCount === 0)) break;
    } catch (err) {
      console.warn("[collect] " + s.name + " failed: " + err.message);
    }
  }
  if (results.length === 0) throw new Error("all status sources failed");
  const chosen = results.find(r => r.primary) || results[0];
  const d = chosen.data;

  const online = !!d.online;
  const playersOnline = Math.max(0, Number(d.players && d.players.online) || 0);
  const playersMax = Math.max(0, Number(d.players && d.players.max) || 0);
  const version =
    (d.version && (d.version.name_clean || d.version.name)) ||
    (typeof d.version === "string" ? d.version : "未知版本");

  const namesSet = new Set();
  const nameSources = [];
  for (const r of results) {
    if (r.names.length > 0) nameSources.push(r.name);
    for (const n of r.names) namesSet.add(n);
  }

  return {
    online,
    playersOnline,
    playersMax,
    version,
    motd: motdText(d.motd),
    names: online ? [...namesSet] : [],
    nameSource: nameSources.join(", ") || chosen.name,
    source: chosen.name,
  };
}

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}

function writeHistory(history) {
  const keys = Object.keys(history.days).sort();
  const lines = [];
  lines.push("{");
  lines.push('  "updatedAt": ' + history.updatedAt + ",");
  lines.push('  "demo": false,');
  lines.push('  "timezone": "' + TZ + '",');
  lines.push('  "days": {');
  keys.forEach((key, i) => {
    const samples = history.days[key].samples;
    lines.push('    "' + key + '": {"samples": [' + samples.map(s => "[" + s[0] + "," + s[1] + "," + s[2] + "]").join(",") + "]}" + (i < keys.length - 1 ? "," : ""));
  });
  lines.push("  }");
  lines.push("}");
  fs.writeFileSync(HISTORY_FILE, lines.join("\n") + "\n");
}

async function main() {
  const status = await collectStatus();
  const now = Date.now();
  const today = dateKey(now);
  const keep = new Set(lastNDays(KEEP_DAYS, now));

  fs.mkdirSync(DATA_DIR, { recursive: true });

  // ---------- history.json ----------
  let history = readJson(HISTORY_FILE, null);
  if (!history || history.demo || !history.days || typeof history.days !== "object") {
    history = { updatedAt: 0, demo: false, timezone: TZ, days: {} };
  }
  for (const key of Object.keys(history.days)) {
    if (!keep.has(key)) delete history.days[key];
  }
  if (!history.days[today]) history.days[today] = { samples: [] };
  const samples = history.days[today].samples;
  const lastTs = samples.length ? samples[samples.length - 1][0] : 0;
  const count = status.online ? status.playersOnline : 0;
  if (now - lastTs >= 30000) {
    samples.push([now, count, status.online ? 1 : 0]);
  }
  history.updatedAt = now;
  history.timezone = TZ;
  history.demo = false;
  writeHistory(history);

  // ---------- players.json ----------
  let playersData = readJson(PLAYERS_FILE, null);
  if (!playersData || playersData.demo || !playersData.players || typeof playersData.players !== "object") {
    playersData = { updatedAt: 0, demo: false, players: {} };
  }
  const prevUpdatedAt = Number(playersData.updatedAt) || 0;
  const elapsed = prevUpdatedAt > 0 ? Math.min(Math.max(0, now - prevUpdatedAt), MAX_ELAPSED_MS) : 0;

  for (const name of Object.keys(playersData.players)) {
    const p = playersData.players[name];
    if (!p.days || typeof p.days !== "object") p.days = {};
    for (const key of Object.keys(p.days)) {
      if (!keep.has(key)) delete p.days[key];
    }
  }

  if (status.online) {
    for (const name of status.names) {
      const p = playersData.players[name] || (playersData.players[name] = { totalMs: 0, days: {}, firstSeen: now, lastSeen: now });
      if (elapsed > 0) {
        p.totalMs = (Number(p.totalMs) || 0) + elapsed;
        p.days[today] = (Number(p.days[today]) || 0) + elapsed;
      }
      p.firstSeen = p.firstSeen || now;
      p.lastSeen = Math.max(Number(p.lastSeen) || 0, now);
    }
  }

  playersData.updatedAt = now;
  playersData.demo = false;
  playersData.lastSample = {
    t: now,
    online: status.online ? status.playersOnline : 0,
    max: status.playersMax,
    names: status.names.slice(0, 50),
    source: status.nameSource,
  };

  fs.writeFileSync(PLAYERS_FILE, JSON.stringify(playersData, null, 2) + "\n");

  console.log(
    "[collect] " + new Date(now).toISOString() +
    " online=" + status.online +
    " players=" + count + "/" + status.playersMax +
    " names=" + status.names.length +
    " source=" + status.source +
    " elapsedMs=" + elapsed
  );
}

main().catch(err => {
  console.error("[collect] failed:", err);
  process.exit(1);
});