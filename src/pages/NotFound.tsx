import { Link } from "react-router-dom";
import Glass from "../components/Glass";
import PageReveal from "../components/PageReveal";

export default function NotFound() {
  return (
    <div className="wrap" style={{ paddingTop: "22vh", textAlign: "center" }}>
      <PageReveal>
        <Glass innerClassName="notfound-panel" displacementScale={40} blurAmount={0.07} saturation={140} aberrationIntensity={1.6} elasticity={0.18} cornerRadius={24}>
          <p style={{ fontSize: "5rem", fontWeight: 900, letterSpacing: "0.1em", lineHeight: 1 }}>404</p>
          <p style={{ marginTop: 18, color: "var(--ink-2)" }}>页面走丢了，像迷路的史蒂夫一样</p>
          <Link to="/" className="btn btn-accent" style={{ marginTop: 34 }}>返回首页</Link>
        </Glass>
      </PageReveal>
    </div>
  );
}