#!/usr/bin/env node
// 生成用于界面预览的演示数据（demo: true）。正式部署后由 collect.mjs 自动替换。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DATA_DIR = path.join(ROOT, "public", "data");
fs.mkdirSync(DATA_DIR, { recursive: true });

const TZ = "Asia/Shanghai";
const keyFmt = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });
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
function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hashName(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const now = Date.now();
const today = dateKey(now);
const days = lastNDays(30, now);
const rng = mulberry32(20270101);

const dayData = {};
for (const key of days) {
  const samples = [];
  for (let slot = 0; slot < 48; slot++) {
    const hh = String(Math.floor(slot / 2)).padStart(2, "0");
    const mm = slot % 2 ? "30" : "00";
    const ts = Date.parse(key + "T" + hh + ":" + mm + ":00+08:00");
    if (isNaN(ts) || ts > now) continue;
    const hour = Number(hh);
    let base;
    if (hour < 6) base = 1 + rng() * 2;
    else if (hour < 9) base = 4 + rng() * 5;
    else if (hour < 12) base = 6 + rng() * 6;
    else if (hour < 14) base = 4 + rng() * 4;
    else if (hour < 18) base = 8 + rng() * 7;
    else if (hour < 22) base = 15 + rng() * 11;
    else base = 9 + rng() * 7;
    const dow = new Date(key + "T12:00:00+08:00").getDay();
    if (dow === 0 || dow === 6) base *= 1.25;
    const count = Math.max(0, Math.round(base + (rng() - 0.5) * 4));
    samples.push([ts, count, 1]);
  }
  dayData[key] = samples;
}

const histLines = [];
histLines.push("{");
histLines.push('  "updatedAt": ' + now + ",");
histLines.push('  "demo": true,');
histLines.push('  "timezone": "Asia/Shanghai",');
histLines.push('  "days": {');
days.forEach((key, i) => {
  const samples = dayData[key];
  histLines.push('    "' + key + '": {"samples": [' + samples.map(s => "[" + s[0] + "," + s[1] + "," + s[2] + "]").join(",") + "]}" + (i < days.length - 1 ? "," : ""));
});
histLines.push("  }");
histLines.push("}");
fs.writeFileSync(path.join(DATA_DIR, "history.json"), histLines.join("\n") + "\n");

const names = ["Notch", "jeb_", "Dinnerbone", "Grumm", "XiaoYun", "Yucha", "ChenNan", "MineFan_01", "QingHuan", "XianYun", "Moyu", "CreeperKing", "DiamondCat", "RedstoneX", "Enderman7"];
const players = {};
const todayActive = [];

names.forEach((name, idx) => {
  const r = mulberry32(hashName(name) + 99);
  const pd = {};
  let total30 = 0;
  const activity = 0.28 + r() * 0.62;
  for (const key of days) {
    let active = r() < activity;
    if (key === today) active = r() < 0.55;
    if (idx < 7 && key === today) active = true;
    if (active) {
      const minutes = Math.round(12 + r() * 155);
      const ms = minutes * 60000;
      pd[key] = ms;
      total30 += ms;
    }
  }
  const older = Math.round(r() * 3600) * 60000;
  const totalMs = total30 + older;
  const keys = Object.keys(pd).sort();
  const lastKey = keys[keys.length - 1];
  let lastSeen;
  if (pd[today]) lastSeen = now - Math.round(r() * 5 * 3600000);
  else if (lastKey) lastSeen = Date.parse(lastKey + "T20:00:00+08:00");
  else lastSeen = now - 18 * 86400000;
  const firstSeen = now - (30 + Math.round(r() * 110)) * 86400000;
  players[name] = { totalMs, days: pd, firstSeen, lastSeen };
  if (pd[today]) todayActive.push({ name, ms: pd[today] });
});

todayActive.sort((a, b) => b.ms - a.ms);
const todaySamples = dayData[today] || [];
const lastCount = todaySamples.length ? todaySamples[todaySamples.length - 1][1] : 0;
const sampleNames = todayActive.slice(0, Math.max(0, Math.min(lastCount, todayActive.length))).map(x => x.name);

const playersData = {
  updatedAt: now,
  demo: true,
  players,
  lastSample: {
    t: now,
    online: lastCount,
    max: 69,
    names: sampleNames,
    source: "demo",
  },
};
fs.writeFileSync(path.join(DATA_DIR, "players.json"), JSON.stringify(playersData, null, 2) + "\n");

console.log("demo data written:", days.length, "days;", names.length, "players; today last count", lastCount, "; sample names", sampleNames.length);
