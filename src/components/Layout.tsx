import { useEffect, useLayoutEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import ParticleBackground from "./ParticleBackground";
import ScrollProgress from "./ScrollProgress";
import { gsap, ScrollTrigger } from "../lib/gsap";

const TITLES: Record<string, string> = {
  "/": "首页",
  "/status": "状态",
  "/announcements": "公告",
  "/faq": "问题解答",
  "/history": "历史记录",
  "/rankings": "排行榜",
  "/more": "更多功能",
  "/links": "更多功能",
  "/about": "关于我们",
};

const RIPPLE_SELECTOR =
  ".btn, .icon-btn, .tab, .nav a, .nav-more-btn, .more-link, .faq-header, .feature-link, .link-anchor, .person-anchor, .rank-row";

export default function Layout() {
  const { pathname } = useLocation();

  // 切换路由时立刻回到顶部（临时关闭平滑滚动，避免“卡一下”）
  useLayoutEffect(() => {
    const html = document.documentElement;
    const prev = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    html.style.scrollBehavior = prev;
    document.title = "闲云阁 · " + (TITLES[pathname] || "页面未找到");
  }, [pathname]);

  useEffect(() => {
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 420);
    return () => window.clearTimeout(t);
  }, [pathname]);

  // 点击水波纹 / 按压反馈
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0) return;
      const target = event.target as Element | null;
      const el = target && target.closest ? (target.closest(RIPPLE_SELECTOR) as HTMLElement | null) : null;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const size = Math.max(rect.width, rect.height) * 2.2;
      // 用固定定位的独立图层承载水波纹，避免 React 重渲染把波纹节点移除
      const layer = document.createElement("span");
      layer.className = "click-fx";
      layer.style.position = "fixed";
      layer.style.left = rect.left + "px";
      layer.style.top = rect.top + "px";
      layer.style.width = rect.width + "px";
      layer.style.height = rect.height + "px";
      layer.style.borderRadius = cs.borderRadius;
      layer.style.overflow = "hidden";
      layer.style.pointerEvents = "none";
      layer.style.zIndex = "999";
      const ripple = document.createElement("span");
      ripple.className = "click-ripple";
      ripple.style.width = size + "px";
      ripple.style.height = size + "px";
      ripple.style.left = event.clientX - rect.left - size / 2 + "px";
      ripple.style.top = event.clientY - rect.top - size / 2 + "px";
      layer.appendChild(ripple);
      document.body.appendChild(layer);
      const cleanup = () => {
        if (layer.parentNode) layer.parentNode.removeChild(layer);
      };
      ripple.addEventListener("animationend", cleanup, { once: true });
      window.setTimeout(cleanup, 900);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    const bg = document.getElementById("bg-layer");
    if (!bg) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tween = gsap.to(bg, {
      yPercent: 14,
      ease: "none",
      scrollTrigger: {
        trigger: document.body,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.6,
      },
    });
    return () => { tween.scrollTrigger?.kill(); tween.kill(); };
  }, []);

  return (
    <>
      <div className="bg-layer" id="bg-layer" aria-hidden="true" />
      <div className="bg-tint" aria-hidden="true" />
      <ParticleBackground />
      <ScrollProgress />
      <Navbar />
      <main>
        <div className="page-transition" key={pathname}>
          <Outlet />
        </div>
      </main>
      <Footer />
    </>
  );
}