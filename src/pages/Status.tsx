import { useCallback, useEffect, useRef, useState } from "react";
import Atropos from "atropos/react";
import Glass from "../components/Glass";
import PageHead from "../components/PageHead";
import PageReveal from "../components/PageReveal";
import { showToast } from "../lib/toast";
import { copyText } from "../lib/clipboard";
import { site } from "../data/content";
import { IconCopy, IconRefresh, IconUsers, IconServer, IconClock, IconWarning } from "../components/Icons";

const SERVER = site.address;
const REFRESH_SECONDS = 59;
const TIMEOUT_MS = 7000;

const SOURCES = [
  "https://mcapi.tr/api/v1/status/" + SERVER,
  "https://api.mc-status.com/v1/status/java/" + SERVER,
  "https://api.mcstatus.io/v2/status/java/" + SERVER,
  "https://api.mcsrvstat.us/3/" + SERVER,
];

interface StatusData {
  online: boolean;
  players: { online: number; max: number };
  version: string;
  motd: string;
  latency: number;
  source: string;
}

function parseStatus(j: any, url: string, rtt: number): StatusData {
  const players = {
    online: Math.max(0, Number(j && j.players && j.players.online) || 0),
    max: Math.max(0, Number(j && j.players && j.players.max) || 0),
  };
  const version =
    (j && j.version && (j.version.name_clean || j.version.name)) ||
    (typeof (j && j.version) === "string" ? j.version : "") ||
    "未知版本";
  let motd = "";
  if (j && j.motd) {
    if (typeof j.motd.clean === "string") motd = j.motd.clean;
    else if (Array.isArray(j.motd.clean)) motd = j.motd.clean.join("\n");
  }
  return {
    online: !!(j && j.online),
    players,
    version,
    motd,
    latency: rtt,
    source: new URL(url).hostname,
  };
}

async function fetchStatus(url: string): Promise<StatusData> {
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  const t0 = performance.now();
  try {
    const res = await fetch(url, {
      cache: "no-store",
      referrerPolicy: "no-referrer",
      signal: ctrl.signal,
    });
    const rtt = Math.round(performance.now() - t0);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const j = await res.json();
    return parseStatus(j, url, rtt);
  } finally {
    window.clearTimeout(timer);
  }
}

function firstSuccess(urls: string[]): Promise<StatusData> {
  return new Promise((resolve, reject) => {
    let failed = 0;
    let done = false;
    urls.forEach(url => {
      fetchStatus(url).then(d => {
        if (done) return;
        done = true;
        resolve(d);
      }).catch(() => {
        failed++;
        if (failed === urls.length && !done) reject(new Error("all status sources failed"));
      });
    });
  });
}

export default function Status() {
  const [data, setData] = useState<StatusData | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [updatedTime, setUpdatedTime] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(REFRESH_SECONDS);

  const loadingRef = useRef(false);
  const aliveRef = useRef(true);
  const nextAtRef = useRef(Date.now() + REFRESH_SECONDS * 1000);
  const cooldownTimerRef = useRef<number | undefined>(undefined);

  const refresh = useCallback(async () => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setError(false);

    let result: StatusData | null = null;
    let lastError: unknown = null;
    try {
      result = await firstSuccess(SOURCES);
    } catch (e) {
      lastError = e;
    }

    if (!aliveRef.current) {
      loadingRef.current = false;
      return;
    }

    if (result) {
      setData(result);
      setUpdatedTime(new Date().toLocaleTimeString("zh-CN", { hour12: false }));
      setError(false);
    } else {
      setError(true);
      showToast("状态获取失败，请稍后重试");
      console.warn("[status] all sources failed", lastError);
    }

    loadingRef.current = false;
    setLoading(false);
    nextAtRef.current = Date.now() + REFRESH_SECONDS * 1000;
    setSecondsLeft(REFRESH_SECONDS);
  }, []);

  useEffect(() => {
    aliveRef.current = true;
    loadingRef.current = false;
    refresh();

    const timer = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((nextAtRef.current - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left <= 0 && !loadingRef.current) refresh();
    }, 1000);

    return () => {
      aliveRef.current = false;
      window.clearInterval(timer);
      if (cooldownTimerRef.current) window.clearInterval(cooldownTimerRef.current);
    };
  }, [refresh]);

  const manualRefresh = useCallback(() => {
    if (cooldown > 0 || loading) return;
    setCooldown(3);
    refresh();
    if (cooldownTimerRef.current) window.clearInterval(cooldownTimerRef.current);
    cooldownTimerRef.current = window.setInterval(() => {
      setCooldown(c => {
        if (c <= 1) {
          if (cooldownTimerRef.current) window.clearInterval(cooldownTimerRef.current);
          return 0;
        }
        return c - 1;
      });
    }, 1000);
  }, [cooldown, loading, refresh]);

  const copyIp = async () => {
    const ok = await copyText(site.address);
    showToast(ok ? "已复制：" + site.address : "复制失败，请手动复制地址");
  };

  const known = !!data;
  const dotClass = known ? (data!.online ? "on" : "off") : "";
  const pillClass = known ? (data!.online ? "on" : "off") : "";
  const onlineValue = known ? (data!.online ? "在线" : "离线") : (loading ? "检测中…" : "检测失败");

  const metrics = [
    {
      label: "在线状态",
      icon: <span className={"dot " + dotClass} />,
      value: onlineValue,
      cls: pillClass,
    },
    {
      label: "在线玩家",
      icon: <IconUsers />,
      value: known ? String(data!.players.online) : "--",
      sub: known ? "/" + data!.players.max : "",
    },
    {
      label: "服务器版本",
      icon: <IconServer />,
      value: known ? data!.version : (loading ? "获取中…" : "检测失败"),
    },
    {
      label: "节点延迟(参考)",
      icon: <IconClock />,
      value: known ? data!.latency + " ms" : "-- ms",
      tip: "该数值为第三方状态接口的探测响应耗时（海外节点），仅供参考，不是真实玩家进服延迟。",
    },
  ];

  return (
    <div className="wrap">
      <PageHead kicker="Server Status" title="闲云阁 MC 服务器" sub={"进服版本 " + site.version + " · 推荐 " + site.recommendedVersion} />

      <PageReveal>
          <Glass
            innerClassName="status-main"
            displacementScale={40}
            blurAmount={0.07}
            saturation={140}
            aberrationIntensity={1.6}
            elasticity={0.18}
            cornerRadius={24}
          >
            <div className="addr-block">
              <p className="addr-label">服务器地址</p>
              <p className="addr-value">{site.address}</p>
            </div>
            <div className="status-actions">
              <button
                type="button"
                className="btn btn-sm"
                onClick={manualRefresh}
                disabled={cooldown > 0 || loading}
              >
                <IconRefresh /> {loading ? "刷新中…" : cooldown > 0 ? cooldown + "s 后刷新" : "刷新状态"}
              </button>
              <button type="button" className="btn btn-sm btn-accent btn-conic" onClick={copyIp}>
                <IconCopy /> 复制服务器 IP
              </button>
            </div>
            <div className="refresh-meta">
              <span>最近更新：{updatedTime || "--:--:--"}</span>
              <span>数据源：{data ? data.source : "--"}</span>
              <span>下次刷新：{secondsLeft} 秒后</span>
            </div>
          </Glass>
      </PageReveal>

      {error && (
        <div className="status-error" role="alert">
          <IconWarning />
          <span>状态接口暂时无法访问。{known ? "下面显示的是上次成功获取的数据，可点击「刷新状态」重试。" : "请检查网络后点击「刷新状态」重试。"}</span>
        </div>
      )}

      <div className="stats-grid">
        {metrics.map((m, i) => (
          <PageReveal key={m.label} delay={i * 0.08} className="stat-cell">
            <Atropos rotate rotateXMax={8} rotateYMax={8} shadow highlight duration={500}>
              <Glass
                innerClassName="stat-card"
                displacementScale={36}
                blurAmount={0.06}
                saturation={130}
                aberrationIntensity={1.4}
                elasticity={0.16}
                cornerRadius={22}
              >
                <p className="stat-label">
                  {m.icon} {m.label}
                  {m.tip && (
                    <span className="tip-wrap">
                      <span className="tip-icon">i</span>
                      <span className="tip-text">{m.tip}</span>
                    </span>
                  )}
                </p>
                <p className={"stat-value " + (m.cls || "")}>
                  {m.value}
                  {m.sub && <small>{m.sub}</small>}
                </p>
              </Glass>
            </Atropos>
          </PageReveal>
        ))}
      </div>

      <PageReveal delay={0.1}>
        <div className="motd-line">
          <b>MOTD</b>
          <span style={{ whiteSpace: "pre-wrap" }}>{data?.motd || "—"}</span>
        </div>
      </PageReveal>
    </div>
  );
}