import Atropos from "atropos/react";
import Glass from "../components/Glass";
import PageHead from "../components/PageHead";
import PageReveal from "../components/PageReveal";
import { announcements } from "../data/content";

const AVATAR = "https://q1.qlogo.cn/g?b=qq&nk=3669190549&s=640";

export default function Announcements() {
  return (
    <div className="wrap">
      <PageHead kicker="Announcements" title="公告" sub="闲云阁的开服信息与近期动态" />
      <div className="announce-list">
        {announcements.map((a, i) => (
          <PageReveal key={a.title} delay={i * 0.1}>
            <Atropos rotate rotateXMax={4} rotateYMax={4} shadow duration={600}>
              <Glass
                innerClassName="announce-card"
                displacementScale={36}
                blurAmount={0.06}
                saturation={130}
                aberrationIntensity={1.4}
                elasticity={0.16}
                cornerRadius={22}
              >
                <div className="announce-head">
                  <img className="announce-avatar" src={AVATAR} alt="javatnt" loading="lazy" />
                  <div className="announce-meta">
                    <h3>javatnt</h3>
                    <time>{a.date}</time>
                  </div>
                  <span className="announce-tag">{a.tag}</span>
                </div>
                <h4 className="announce-title">{a.title}</h4>
                <p className="announce-body">{a.body}</p>
                {a.image && (
                  <figure className="announce-image">
                    <img src={a.image} alt={a.imageCaption || a.title} loading="lazy" />
                    {a.imageCaption && <figcaption>{a.imageCaption}</figcaption>}
                  </figure>
                )}
              </Glass>
            </Atropos>
          </PageReveal>
        ))}
      </div>
    </div>
  );
}