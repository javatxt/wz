import Glass from "../components/Glass";
import PageHead from "../components/PageHead";
import PageReveal from "../components/PageReveal";
import { people } from "../data/content";

export default function About() {
  return (
    <div className="wrap">
      <PageHead kicker="About Us" title="关于我们" sub="找到我们 · 加入我们" />
      <div className="people-grid">
        {people.map((p, i) => (
          <PageReveal key={p.name} delay={i * 0.08}>
            <Glass
              className="person-host"
              innerClassName={`person-card ${"href" in p && p.href ? "is-link" : ""}`}
              displacementScale={36}
              blurAmount={0.06}
              saturation={130}
              aberrationIntensity={1.4}
              elasticity={0.16}
              cornerRadius={22}
            >
              {"href" in p && p.href ? (
                <a className="person-anchor" href={p.href as string} target="_blank" rel="noopener noreferrer">
                  <img className="person-avatar" src={p.avatar} alt={`${p.name} 的头像`} loading="lazy" />
                  <h3>{p.name}</h3>
                  <p className="person-contact">{p.contact}</p>
                  <p className="person-desc">{p.desc}</p>
                </a>
              ) : (
                <>
                  <img className="person-avatar" src={p.avatar} alt={`${p.name} 的头像`} loading="lazy" />
                  <h3>{p.name}</h3>
                  <p className="person-contact">
                    {"mail" in p && p.mail ? <a href={`mailto:${p.contact}`}>{p.contact}</a> : p.contact}
                  </p>
                  <p className="person-desc">{p.desc}</p>
                </>
              )}
            </Glass>
          </PageReveal>
        ))}
      </div>
    </div>
  );
}
