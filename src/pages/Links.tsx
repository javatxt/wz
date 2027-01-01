import { Link } from "react-router-dom";
import Glass from "../components/Glass";
import PageHead from "../components/PageHead";
import PageReveal from "../components/PageReveal";
import { links } from "../data/content";
import { IconArrow, IconTrophy, IconHistory, IconServer } from "../components/Icons";

const features = [
  { to: "/rankings", title: "排行榜", desc: "今日榜 · 本周榜 · 总榜 · 活跃榜", icon: <IconTrophy />, tone: "blue" },
  { to: "/history", title: "历史记录", desc: "在线人数监测 · 今天 / 7 天 / 30 天", icon: <IconHistory />, tone: "gold" },
  { to: "/status", title: "服务器状态", desc: "实时在线状态与服务器地址", icon: <IconServer />, tone: "aqua" },
];

export default function Links() {
  return (
    <div className="wrap">
      <PageHead kicker="More" title="更多功能" sub="排行榜、历史记录与友情链接" />

      <PageReveal>
        <div className="feature-grid">
          {features.map(f => (
            <Glass
              key={f.to}
              className="feature-host"
              innerClassName="feature-card"
              cornerRadius={22}
              displacementScale={32}
              blurAmount={0.06}
              saturation={140}
              aberrationIntensity={1.4}
              elasticity={0.16}
            >
              <Link to={f.to} className="feature-link">
                <span className={"feature-icon " + f.tone}>{f.icon}</span>
                <span className="feature-info">
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </span>
                <IconArrow className="link-arrow" />
              </Link>
            </Glass>
          ))}
        </div>
      </PageReveal>

      <PageReveal delay={0.08}>
        <h2 className="section-title" style={{ marginTop: "clamp(34px, 5vw, 54px)" }}>友情链接</h2>
        <div className="links-grid">
          {links.map((l, i) => (
            <PageReveal key={l.title} delay={i * 0.08}>
              <Glass
                className="link-host"
                innerClassName="link-card"
                displacementScale={36}
                blurAmount={0.06}
                saturation={140}
                aberrationIntensity={1.6}
                elasticity={0.16}
                cornerRadius={22}
              >
                <a className="link-anchor" href={l.href} target="_blank" rel="noopener noreferrer">
                  <img className="link-icon" src={l.icon} alt="" loading="lazy" />
                  <div className="link-info">
                    <h3>{l.title}</h3>
                    <p>{l.desc}</p>
                  </div>
                  <IconArrow className="link-arrow" />
                </a>
              </Glass>
            </PageReveal>
          ))}
        </div>
      </PageReveal>

      <PageReveal delay={0.1}>
        <aside className="notice-bar">
          <IconServer />
          <span>友情链接为第三方网站，内容与闲云阁无关。</span>
        </aside>
      </PageReveal>
    </div>
  );
}
