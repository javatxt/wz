import { useEffect } from "react";
import { Link } from "react-router-dom";
import Atropos from "atropos/react";
import Glass from "../components/Glass";
import { gsap } from "../lib/gsap";
import { site, specs, nameEvolution } from "../data/content";
import PageReveal from "../components/PageReveal";
import { IconCpu, IconRam, IconDisk, IconCalendar, IconDownload, IconServer, IconUsers } from "../components/Icons";

const specIcons: Record<string, React.ReactNode> = {
  cpu: <IconCpu />,
  ram: <IconRam />,
  disk: <IconDisk />,
  calendar: <IconCalendar />,
};

export default function Home() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const ctx = gsap.context(() => {
      gsap.from(".hero-kicker", { y: 30, opacity: 0, duration: 0.8, ease: "power3.out" });
      gsap.from(".hero-title", { y: 60, opacity: 0, duration: 1, delay: 0.15, ease: "power3.out" });
      gsap.from(".hero-sub", { y: 40, opacity: 0, duration: 0.8, delay: 0.4, ease: "power3.out" });
      gsap.from(".hero-actions", { y: 30, opacity: 0, duration: 0.8, delay: 0.6, ease: "power3.out" });
      gsap.from(".hero-scroll", { opacity: 0, duration: 1, delay: 1.2 });
    });
    return () => ctx.revert();
  }, []);

  return (
    <>
      <section className="hero">
        <p className="hero-kicker">{site.kicker}</p>
        <h1 className="hero-title">{site.tagline}</h1>
        <p className="hero-sub">{site.sub}</p>
        <div className="hero-actions">
          <a className="btn btn-gold" href={site.downloadUrl} download>
            <IconDownload /> 下载文件
          </a>
          <Link className="btn btn-accent" to="/status">
            <IconServer /> 游玩 MC
          </Link>
          <Link className="btn" to="/about">
            <IconUsers /> 关于我们
          </Link>
        </div>
        <p className="hero-scroll">向下看看 ▾</p>
      </section>

      <section className="section">
        <div className="wrap">
          <PageReveal>
            <Atropos rotate rotateXMax={7} rotateYMax={7} shadow highlight duration={500}>
              <Glass
                innerClassName="card"
                displacementScale={40}
                blurAmount={0.07}
                saturation={140}
                aberrationIntensity={1.6}
                elasticity={0.18}
                cornerRadius={24}
              >
                <h2 className="section-title">服务器介绍</h2>
                <div className="specs-grid">
                  {specs.map(s => (
                    <div className="spec-item" key={s.label}>
                      <div className="spec-icon">{specIcons[s.icon]}</div>
                      <div>
                        <div className="spec-label">{s.label}</div>
                        <div className="spec-value">{s.value}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <p>
                  闲云阁服务器搭建于 <strong>2025 年 8 月 7 号</strong>，搭载 i5-3570 CPU、16G 运行内存、2TB 存储盘——小型项目还是能稳定运行的。
                </p>
                <p style={{ marginTop: 14 }}>
                  初代名字「无争之境」「清欢渡」，后正式改名为<strong>闲云阁</strong>，清闲自在 ^_^
                </p>
              </Glass>
            </Atropos>
          </PageReveal>

          <PageReveal delay={0.1}>
            <div className="section-gap">
              <h2 className="section-title">名称演变</h2>
              <div className="timeline">
                {nameEvolution.map((name, i) => (
                  <div key={name} style={{ display: "contents" }}>
                    <div className={`name-item ${i === nameEvolution.length - 1 ? "now" : ""}`}>{name}</div>
                    {i < nameEvolution.length - 1 && <span className="timeline-arrow">→</span>}
                  </div>
                ))}
              </div>
            </div>
          </PageReveal>
        </div>
      </section>
    </>
  );
}