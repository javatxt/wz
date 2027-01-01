import { useEffect, useRef } from "react";
import { gsap } from "../lib/gsap";

export default function PageReveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      gsap.set(el, { clearProps: "all" });
      return;
    }
    const tween = gsap.from(el, {
      y: 22,
      opacity: 0,
      duration: 0.55,
      delay: Math.min(delay, 0.16),
      ease: "power3.out",
      scrollTrigger: {
        trigger: el,
        start: "top 92%",
        once: true,
      },
    });
    return () => { tween.scrollTrigger?.kill(); tween.kill(); };
  }, [delay]);

  return <div ref={ref} className={className}>{children}</div>;
}
