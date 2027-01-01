import { useEffect, useRef, useState } from "react";
import Glass from "../components/Glass";
import PageHead from "../components/PageHead";
import PageReveal from "../components/PageReveal";
import { faq, type FaqSection } from "../data/content";
import { IconChevron } from "../components/Icons";
import { gsap } from "../lib/gsap";

function FaqItem({ title, open, onToggle, children }: {
  title: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  const contentRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (first.current) {
      first.current = false;
      el.style.height = open ? "auto" : "0px";
      return;
    }
    if (reduce) {
      el.style.height = open ? "auto" : "0px";
      return;
    }
    gsap.to(el, { height: open ? "auto" : 0, duration: open ? 0.45 : 0.35, ease: "power3.inOut" });
  }, [open]);

  return (
    <div className={`faq-item ${open ? "open" : ""}`}>
      <Glass innerClassName="faq-panel" displacementScale={28} blurAmount={0.05} saturation={120} aberrationIntensity={1} elasticity={0.14} cornerRadius={22}>
        <button className="faq-header" onClick={onToggle}>
          {title}
          <IconChevron className="faq-chevron" />
        </button>
        <div className="faq-content" ref={contentRef}>
          <div className="faq-inner">{children}</div>
        </div>
      </Glass>
    </div>
  );
}

function FaqContent({ section }: { section: FaqSection }) {
  if (section.kind === "commands") {
    return (
      <div className="cmd-box">
        <div className="cmd-title"><i></i><i></i><i></i>&nbsp;commands.txt</div>
        <pre>{`/register 密码 确认密码   # 首次进服注册\n/login 密码              # 每次登录服务器`}</pre>
      </div>
    );
  }
  if (section.kind === "info") {
    return (
      <>
        {section.items.map((it, i) => (
          <p key={i}>
            {it.strong && <strong>{it.strong}</strong>}
            {it.code && <code>{it.code}</code>}
            {it.text}
            {it.strong2 && <strong>{it.strong2}</strong>}
          </p>
        ))}
        {section.note && <div className={`note ${section.note.kind}`}>{section.note.text}</div>}
      </>
    );
  }
  if (section.kind === "steps") {
    return (
      <ol className="steps">
        {section.items.map((it, i) => (
          <li key={i}>{it.strong && <strong>{it.strong}</strong>}{it.text}</li>
        ))}
      </ol>
    );
  }
  return (
    <ul className="err-list">
      {section.items.map((it, i) => (
        <li key={i}>{it.strong && <strong>{it.strong}</strong>}{it.text}</li>
      ))}
    </ul>
  );
}

export default function Faq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="wrap">
      <PageHead kicker="Q & A" title="问题解答" sub="进服全流程指引 · 从下载到登录一步不落" />
      <div className="faq-list">
        {faq.map((s, i) => (
          <PageReveal key={s.title} delay={i * 0.05}>
            <FaqItem title={s.title} open={openIdx === i} onToggle={() => setOpenIdx(openIdx === i ? null : i)}>
              <FaqContent section={s} />
            </FaqItem>
          </PageReveal>
        ))}
      </div>
    </div>
  );
}