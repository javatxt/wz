import { useEffect, useId, useMemo, useRef, useState } from "react";
import { formatClock, formatDateTime } from "../lib/time";

export interface ChartPoint {
  t: number;
  v: number;
  online: boolean;
}

interface Pt {
  x: number;
  y: number;
  t: number;
  v: number;
  online: boolean;
}

export default function HistoryChart({
  points,
  spanHours,
}: {
  points: ChartPoint[];
  spanHours: number;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(800);
  const [hover, setHover] = useState<number | null>(null);
  const rawId = useId();
  const gradId = "chartGrad" + rawId.replace(/[^a-zA-Z0-9]/g, "");

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const update = () => setWidth(Math.max(260, Math.round(el.clientWidth)));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const height = width < 560 ? 220 : 280;
  const margin = width < 560
    ? { top: 14, right: 10, bottom: 26, left: 30 }
    : { top: 18, right: 18, bottom: 30, left: 40 };

  const data = useMemo(() => {
    if (points.length <= 420) return points.slice();
    const bucket = Math.ceil(points.length / 420);
    const out: ChartPoint[] = [];
    for (let i = 0; i < points.length; i += bucket) {
      const slice = points.slice(i, i + bucket);
      let sum = 0;
      let allOffline = true;
      for (const p of slice) {
        sum += p.v;
        if (p.online) allOffline = false;
      }
      const mid = slice[Math.floor(slice.length / 2)];
      out.push({ t: mid.t, v: Math.round(sum / slice.length), online: !allOffline });
    }
    return out;
  }, [points]);

  const innerW = Math.max(10, width - margin.left - margin.right);
  const innerH = Math.max(10, height - margin.top - margin.bottom);

  const maxV = data.reduce((m, p) => Math.max(m, p.v), 0);
  const yMax = Math.max(4, Math.ceil(maxV / 4) * 4);

  const tMin = data.length ? data[0].t : 0;
  const tMaxRaw = data.length ? data[data.length - 1].t : 1;
  const tMax = tMaxRaw > tMin ? tMaxRaw : tMin + 3600000;

  const mapped: Pt[] = data.map(p => ({
    x: margin.left + ((p.t - tMin) / (tMax - tMin)) * innerW,
    y: margin.top + innerH - (p.v / yMax) * innerH,
    t: p.t,
    v: p.v,
    online: p.online,
  }));

  let linePath = "";
  for (let i = 0; i < mapped.length; i++) {
    linePath += (i === 0 ? "M" : " L") + mapped[i].x.toFixed(1) + " " + mapped[i].y.toFixed(1);
  }
  const areaPath = mapped.length
    ? linePath + " L" + mapped[mapped.length - 1].x.toFixed(1) + " " + (margin.top + innerH).toFixed(1) + " L" + mapped[0].x.toFixed(1) + " " + (margin.top + innerH).toFixed(1) + " Z"
    : "";

  const ySteps = [0, 1, 2, 3, 4];
  const xTickCount = width < 560 ? 4 : 5;
  const xTicks = Array.from({ length: xTickCount }, (_, i) => {
    const ratio = i / (xTickCount - 1);
    const t = tMin + (tMax - tMin) * ratio;
    return { x: margin.left + innerW * ratio, t };
  });

  function shortTime(t: number) {
    if (spanHours <= 30) return formatClock(t);
    return formatDateTime(t).slice(0, 5);
  }

  function onMove(e: React.PointerEvent<SVGSVGElement>) {
    if (!mapped.length) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < mapped.length; i++) {
      const d = Math.abs(mapped[i].x - x);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    setHover(best);
  }

  const hoverPt = hover != null && mapped[hover] ? mapped[hover] : null;
  const tipLeft = hoverPt ? Math.min(Math.max(hoverPt.x, 78), width - 78) : 0;
  const tipTop = hoverPt ? Math.max(hoverPt.y - 14, 10) : 0;

  return (
    <div className="chart-box" ref={boxRef}>
      <svg
        width={width}
        height={height}
        viewBox={"0 0 " + width + " " + height}
        role="img"
        aria-label="服务器在线人数变化曲线"
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.48" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {ySteps.map(s => {
          const y = margin.top + innerH - (s / 4) * innerH;
          return (
            <g key={s}>
              <line
                x1={margin.left}
                x2={margin.left + innerW}
                y1={y}
                y2={y}
                stroke="var(--chart-grid)"
                strokeWidth="1"
                strokeDasharray={s === 0 ? undefined : "4 6"}
              />
              <text
                x={margin.left - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="var(--ink-3)"
              >
                {Math.round((yMax * s) / 4)}
              </text>
            </g>
          );
        })}

        {xTicks.map((tick, i) => (
          <text
            key={i}
            x={tick.x}
            y={height - 8}
            textAnchor={i === 0 ? "start" : i === xTicks.length - 1 ? "end" : "middle"}
            fontSize="11"
            fill="var(--ink-3)"
          >
            {shortTime(tick.t)}
          </text>
        ))}

        {areaPath && <path d={areaPath} fill={"url(#" + gradId + ")"} />}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2.4"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}

        {mapped.length === 1 && (
          <circle cx={mapped[0].x} cy={mapped[0].y} r="4.5" fill="var(--accent)" />
        )}

        {hoverPt && (
          <g>
            <line
              x1={hoverPt.x}
              x2={hoverPt.x}
              y1={margin.top}
              y2={margin.top + innerH}
              stroke="var(--gold)"
              strokeWidth="1"
              strokeDasharray="3 4"
            />
            <circle
              cx={hoverPt.x}
              cy={hoverPt.y}
              r="5"
              fill="var(--accent)"
              stroke="var(--bg-soft, #fff)"
              strokeWidth="2"
            />
          </g>
        )}
      </svg>

      {hoverPt && (
        <div className="chart-tip" style={{ left: tipLeft, top: tipTop }}>
          <span className="chart-tip-time">{formatDateTime(hoverPt.t)}</span>
          <strong>{hoverPt.online ? "在线 " + hoverPt.v + " 人" : "服务器离线"}</strong>
        </div>
      )}
    </div>
  );
}
