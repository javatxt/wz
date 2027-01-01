import { useEffect, useMemo, useState } from "react";
import Glass from "../components/Glass";
import PageHead from "../components/PageHead";
import PageReveal from "../components/PageReveal";
import Tabs from "../components/Tabs";
import DemoBanner from "../components/DemoBanner";
import PlayerAvatar from "../components/PlayerAvatar";
import { fetchData, type PlayersData } from "../lib/data";
import { dateKey, formatDateTime, formatDuration, lastNDays, weekKeys } from "../lib/time";
import { IconClock, IconTrophy, IconUsers } from "../components/Icons";

type TabId = "today" | "week" | "total" | "active";

const TABS = [
  { id: "today", label: "今日榜" },
  { id: "week", label: "本周榜" },
  { id: "total", label: "总榜" },
  { id: "active", label: "活跃榜" },
];

const TAB_DESC: Record<TabId, string> = {
  today: "按北京时间今日 0 点起估算的在线时长排行",
  week: "按本周一 0 点起估算的在线时长排行",
  total: "累计采样在线时长排行",
  active: "活跃分 = 近 7 天在线分钟数 + 活跃天数 × 10 + 最近 24 小时上线 + 20",
};

interface Row {
  name: string;
  value: number;
  totalMs: number;
  weekMs: number;
  activeDays: number;
  lastSeen: number;
}

function buildRows(data: PlayersData | null, tab: TabId, now: number): Row[] {
  if (!data || !data.players) return [];
  const today = dateKey(now);
  const week = weekKeys(now);
  const last7 = lastNDays(7, now);
  const rows: Row[] = [];

  for (const name of Object.keys(data.players)) {
    const p = data.players[name];
    const days = p.days || {};
    const todayMs = days[today] || 0;
    const weekMs = week.reduce((sum, k) => sum + (days[k] || 0), 0);
    const activeDays = last7.filter(k => (days[k] || 0) > 0).length;
    const recent = now - (p.lastSeen || 0) <= 24 * 3600 * 1000;
    const activeScore = Math.round(weekMs / 60000) + activeDays * 10 + (recent ? 20 : 0);
    const value =
      tab === "today" ? todayMs :
      tab === "week" ? weekMs :
      tab === "total" ? (p.totalMs || 0) :
      activeScore;

    if (value > 0) {
      rows.push({
        name,
        value,
        totalMs: p.totalMs || 0,
        weekMs,
        activeDays,
        lastSeen: p.lastSeen || 0,
      });
    }
  }

  rows.sort((a, b) => b.value - a.value || b.totalMs - a.totalMs || a.name.localeCompare(b.name));
  return rows;
}

function rowSub(r: Row, tab: TabId): string {
  if (tab === "active") return "近 7 天 " + formatDuration(r.weekMs) + " · 活跃 " + r.activeDays + " 天";
  if (tab === "total") return r.lastSeen ? "最近上线 " + formatDateTime(r.lastSeen) : "累计 " + formatDuration(r.totalMs);
  return "累计 " + formatDuration(r.totalMs);
}

export default function Rankings() {
  const [data, setData] = useState<PlayersData | null>(null);
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [tab, setTab] = useState<TabId>("today");

  useEffect(() => {
    let alive = true;
    fetchData<PlayersData>("players.json")
      .then(d => {
        if (!alive) return;
        setData(d);
        setStatus("ok");
      })
      .catch(() => {
        if (alive) setStatus("error");
      });
    return () => {
      alive = false;
    };
  }, []);

  const rows = useMemo(() => buildRows(data, tab, Date.now()), [data, tab]);
  const last = data?.lastSample;
  const label = TABS.find(t => t.id === tab)?.label || "";

  return (
    <div className="wrap">
      <PageHead kicker="Rankings" title="排行榜" sub="玩家在线时长排行 · 每 5 分钟自动更新" />

      {data?.demo && (
        <PageReveal>
          <DemoBanner text="当前为演示数据。部署到 GitHub 并启用 Actions 采集后，会自动替换为服务器真实玩家记录。" />
        </PageReveal>
      )}

      <PageReveal>
        <Glass innerClassName="sample-strip" cornerRadius={22} displacementScale={28} blurAmount={0.05} saturation={130} aberrationIntensity={1.2} elasticity={0.14}>
          <div className="sample-head">
            <p className="sample-title"><IconClock /> 最近采样</p>
            <p className="sample-meta">
              {last
                ? formatDateTime(last.t) + " · 服务器" + (last.online ? "在线" : "离线") + " · " + last.online + " / " + last.max + " 人"
                : "暂无采样记录"}
            </p>
          </div>
          {last && last.names && last.names.length > 0 ? (
            <div className="sample-avatars">
              {last.names.slice(0, 10).map(n => (
                <div className="sample-player" key={n}>
                  <PlayerAvatar name={n} size={34} />
                  <span>{n}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="sample-empty">
              {last && last.online > 0 ? "本次采样接口未返回玩家名单，暂时无法显示在线玩家头像。" : "当前没有采样到在线玩家。"}
            </p>
          )}
        </Glass>
      </PageReveal>

      <PageReveal delay={0.06}>
        <div className="rank-head">
          <Tabs tabs={TABS} value={tab} onChange={id => setTab(id as TabId)} ariaLabel="排行榜类型" />
          <p className="rank-desc">{TAB_DESC[tab]}</p>
        </div>

        <Glass innerClassName="rank-panel" cornerRadius={24} displacementScale={30} blurAmount={0.06} saturation={140} aberrationIntensity={1.4} elasticity={0.16}>
          <div className="rank-panel-head">
            <h2 className="section-title" style={{ marginBottom: 0 }}><IconTrophy style={{ width: 22, height: 22, color: "var(--gold)" }} /> {label}</h2>
            <span className="rank-count"><IconUsers style={{ width: 15, height: 15 }} /> {rows.length} 位玩家</span>
          </div>

          {status === "loading" && <div className="empty-state">正在加载玩家数据…</div>}
          {status === "error" && <div className="empty-state">排行数据加载失败，请稍后刷新重试。</div>}
          {status === "ok" && rows.length === 0 && (
            <div className="empty-state">
              暂无{label}数据。
              <br />
              在线时长按每 5 分钟采样估算；如果服务器有人在线却仍没有玩家上榜，可能是状态接口未公开玩家名单（players.sample / players.list）。
            </div>
          )}
          {status === "ok" && rows.length > 0 && (
            <ol className="rank-list">
              {rows.map((r, i) => (
                <li key={r.name} className={"rank-row" + (i < 3 ? " top top-" + (i + 1) : "")}>
                  <span className="rank-no">{i + 1}</span>
                  <PlayerAvatar name={r.name} size={46} />
                  <div className="rank-info">
                    <span className="rank-name">{r.name}</span>
                    <span className="rank-sub">{rowSub(r, tab)}</span>
                  </div>
                  <span className="rank-value">{tab === "active" ? r.value + " 分" : formatDuration(r.value)}</span>
                </li>
              ))}
            </ol>
          )}

          <p className="chart-note">
            数据来源：服务器状态接口的玩家名单。每 5 分钟采样一次，在线时长按采样间隔估算，仅供参考。头像按玩家名从 mc-heads / minotar 皮肤库获取。
            {data?.updatedAt ? " 最近更新：" + formatDateTime(data.updatedAt) : ""}
          </p>
        </Glass>
      </PageReveal>
    </div>
  );
}
