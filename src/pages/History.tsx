import { useEffect, useMemo, useState } from "react";
import Glass from "../components/Glass";
import PageHead from "../components/PageHead";
import PageReveal from "../components/PageReveal";
import Tabs from "../components/Tabs";
import HistoryChart, { type ChartPoint } from "../components/HistoryChart";
import DemoBanner from "../components/DemoBanner";
import { fetchData, type HistoryData } from "../lib/data";
import { dateKey, formatDateTime, formatNumber, lastNDays } from "../lib/time";
import { IconHistory, IconUsers, IconSpark, IconClock } from "../components/Icons";

type Period = "today" | "7d" | "30d";

const PERIOD_TABS = [
  { id: "today", label: "今天" },
  { id: "7d", label: "近 7 天" },
  { id: "30d", label: "近 30 天" },
];

const PERIOD_LABEL: Record<Period, string> = {
  today: "今天",
  "7d": "近 7 天",
  "30d": "近 30 天",
};

export default function History() {
  const [data, setData] = useState<HistoryData | null>(null);
  const [status, setStatus] = useState<"loading" | "ok" | "empty" | "error">("loading");
  const [period, setPeriod] = useState<Period>("today");

  useEffect(() => {
    let alive = true;
    fetchData<HistoryData>("history.json")
      .then(d => {
        if (!alive) return;
        setData(d);
        const hasSamples = !!d.days && Object.values(d.days).some(day => day.samples && day.samples.length > 0);
        setStatus(hasSamples ? "ok" : "empty");
      })
      .catch(() => {
        if (alive) setStatus("error");
      });
    return () => {
      alive = false;
    };
  }, []);

  const view = useMemo(() => {
    const now = Date.now();
    const today = dateKey(now);
    const keys = period === "today" ? [today] : lastNDays(period === "7d" ? 7 : 30, now);
    const allPoints: ChartPoint[] = [];
    for (const key of keys) {
      const day = data?.days?.[key];
      if (!day) continue;
      for (const s of day.samples) {
        allPoints.push({ t: s[0], v: Math.max(0, Math.round(s[1])), online: s[2] !== 0 });
      }
    }
    allPoints.sort((a, b) => a.t - b.t);

    let latest: ChartPoint | null = null;
    for (const day of Object.values(data?.days || {})) {
      for (const s of day.samples) {
        if (!latest || s[0] > latest.t) latest = { t: s[0], v: s[1], online: s[2] !== 0 };
      }
    }

    const peak = allPoints.reduce((m, p) => Math.max(m, p.v), 0);
    const avg = allPoints.length ? allPoints.reduce((sum, p) => sum + p.v, 0) / allPoints.length : 0;
    const daysCovered = keys.filter(k => (data?.days?.[k]?.samples?.length || 0) > 0).length;
    const spanHours = allPoints.length > 1 ? (allPoints[allPoints.length - 1].t - allPoints[0].t) / 3600000 : 24;

    return { allPoints, latest, peak, avg, daysCovered, spanHours, totalDays: keys.length };
  }, [data, period]);

  return (
    <div className="wrap">
      <PageHead kicker="History" title="历史记录" sub="服务器在线人数监测 · 今天 / 7 天 / 30 天" />

      {data?.demo && (
        <PageReveal>
          <DemoBanner />
        </PageReveal>
      )}

      <div className="summary-grid">
        <PageReveal>
          <Glass innerClassName="summary-card" cornerRadius={20} displacementScale={26} blurAmount={0.05} saturation={130} aberrationIntensity={1.2} elasticity={0.14}>
            <p className="summary-label"><IconUsers /> 当前在线</p>
            <p className="summary-value">
              {view.latest ? (view.latest.online ? formatNumber(view.latest.v) : "离线") : "--"}
              {view.latest && view.latest.online && <small>人</small>}
            </p>
            <p className="summary-sub">{view.latest ? "最近采样 " + formatDateTime(view.latest.t) : "暂无采样"}</p>
          </Glass>
        </PageReveal>
        <PageReveal delay={0.06}>
          <Glass innerClassName="summary-card" cornerRadius={20} displacementScale={26} blurAmount={0.05} saturation={130} aberrationIntensity={1.2} elasticity={0.14}>
            <p className="summary-label"><IconSpark /> {PERIOD_LABEL[period]}峰值</p>
            <p className="summary-value">{formatNumber(view.peak)}<small>人</small></p>
            <p className="summary-sub">{view.daysCovered} 天有记录</p>
          </Glass>
        </PageReveal>
        <PageReveal delay={0.12}>
          <Glass innerClassName="summary-card" cornerRadius={20} displacementScale={26} blurAmount={0.05} saturation={130} aberrationIntensity={1.2} elasticity={0.14}>
            <p className="summary-label"><IconHistory /> {PERIOD_LABEL[period]}平均</p>
            <p className="summary-value">{view.allPoints.length ? view.avg.toFixed(1) : "--"}<small>人/次</small></p>
            <p className="summary-sub">包含离线为 0 的时段</p>
          </Glass>
        </PageReveal>
        <PageReveal delay={0.18}>
          <Glass innerClassName="summary-card" cornerRadius={20} displacementScale={26} blurAmount={0.05} saturation={130} aberrationIntensity={1.2} elasticity={0.14}>
            <p className="summary-label"><IconClock /> 采集点</p>
            <p className="summary-value">{formatNumber(view.allPoints.length)}<small>个</small></p>
            <p className="summary-sub">覆盖 {view.daysCovered} / {view.totalDays} 天</p>
          </Glass>
        </PageReveal>
      </div>

      <PageReveal delay={0.1}>
        <Glass innerClassName="chart-panel" cornerRadius={24} displacementScale={30} blurAmount={0.06} saturation={140} aberrationIntensity={1.4} elasticity={0.16}>
          <div className="chart-head">
            <div>
              <h2 className="section-title" style={{ marginBottom: 4 }}>在线人数变化</h2>
              <p className="chart-sub">时间均为北京时间 · 曲线越高表示同时在线玩家越多</p>
            </div>
            <Tabs
              tabs={PERIOD_TABS}
              value={period}
              onChange={id => setPeriod(id as Period)}
              ariaLabel="历史时间范围"
            />
          </div>

          {status === "loading" && <div className="empty-state">正在加载历史数据…</div>}
          {status === "error" && <div className="empty-state">历史数据加载失败，请稍后刷新重试。</div>}
          {status === "empty" && (
            <div className="empty-state">
              还没有历史采集数据。
              <br />
              部署到 GitHub 并启用 Actions 后，每 5 分钟会自动记录一次在线人数。
            </div>
          )}
          {status === "ok" && view.allPoints.length === 0 && (
            <div className="empty-state">这个时间段暂无采样记录，换个时间段看看。</div>
          )}
          {status === "ok" && view.allPoints.length > 0 && (
            <HistoryChart points={view.allPoints} spanHours={view.spanHours} />
          )}

          <p className="chart-note">
            每 5 分钟自动采集一次在线人数（GitHub Actions 调度可能有几分钟延迟）。离线时段记为 0，平均在线人数包含离线时段。
          </p>
        </Glass>
      </PageReveal>
    </div>
  );
}
