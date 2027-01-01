export const TZ = "Asia/Shanghai";

const keyFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function dateKey(ts: number): string {
  const parts = keyFmt.formatToParts(new Date(ts));
  const get = (type: string) => parts.find(p => p.type === type)?.value ?? "";
  return get("year") + "-" + get("month") + "-" + get("day");
}

export function shiftKey(key: string, delta: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return yy + "-" + mm + "-" + dd;
}

export function lastNDays(n: number, now = Date.now()): string[] {
  const today = dateKey(now);
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) out.push(shiftKey(today, -i));
  return out;
}

export function weekKeys(now = Date.now()): string[] {
  const today = dateKey(now);
  const [y, m, d] = today.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const offset = (dow + 6) % 7;
  const start = shiftKey(today, -offset);
  return Array.from({ length: 7 }, (_, i) => shiftKey(start, i));
}

const dtFmt = new Intl.DateTimeFormat("zh-CN", {
  timeZone: TZ,
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const clockFmt = new Intl.DateTimeFormat("zh-CN", {
  timeZone: TZ,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function formatDateTime(ts: number): string {
  return dtFmt.format(new Date(ts)).split("/").join("-");
}

export function formatClock(ts: number): string {
  return clockFmt.format(new Date(ts));
}

export function formatDuration(ms: number): string {
  const mins = Math.round(ms / 60000);
  if (mins < 1) return "不足 1 分钟";
  if (mins < 60) return mins + " 分钟";
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h < 24) return m ? h + " 小时 " + m + " 分钟" : h + " 小时";
  const d = Math.floor(h / 24);
  const rh = h % 24;
  return rh ? d + " 天 " + rh + " 小时" : d + " 天";
}

export function formatNumber(n: number): string {
  return n.toLocaleString("zh-CN");
}
