import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Glass from "./Glass";
import { useTheme } from "../hooks/useTheme";
import { useMusic } from "../hooks/useMusic";
import { navLinks, moreLinks, site } from "../data/content";
import { IconSun, IconMoon, IconMusic, IconPause, IconMenu, IconClose, IconChevron } from "./Icons";
import groupLogo from "../assets/group-logo.jpg";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { isPlaying, toggle } = useMusic();
  const { pathname } = useLocation();
  const isMoreActive = moreLinks.some(l => l.to === pathname);

  useEffect(() => {
    setOpen(false);
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (!t.closest(".navbar")) setOpen(false);
      if (!t.closest(".nav-more")) setMoreOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setMoreOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <header className="navbar">
      <Glass
        className="navbar-glass"
        displacementScale={18}
        blurAmount={0.05}
        saturation={130}
        aberrationIntensity={1.2}
        elasticity={0.12}
        cornerRadius={999}
        overLight={theme === "light"}
      >
        <div className="navbar-inner">
          <Link to="/" className="brand" onClick={() => setOpen(false)}>
            <img className="brand-logo" src={groupLogo} alt="闲云阁群头像" />
            {site.name}
          </Link>
          <nav className={"nav " + (open ? "open" : "")} aria-label="站内导航">
            {navLinks.map(l => (
              <Link
                key={l.to}
                to={l.to}
                className={pathname === l.to ? "active" : ""}
                onClick={() => setOpen(false)}
              >
                {l.label}
              </Link>
            ))}
            <div className={"nav-more" + (moreOpen ? " open" : "")}>
              <button
                type="button"
                className={"nav-more-btn" + (isMoreActive ? " active" : "")}
                onClick={() => setMoreOpen(v => !v)}
                aria-haspopup="true"
                aria-expanded={moreOpen}
              >
                更多
                <IconChevron className="nav-more-caret" />
              </button>
              {moreOpen && (
                <Glass
                  className="more-menu"
                  innerClassName="more-panel"
                  cornerRadius={18}
                  displacementScale={20}
                  blurAmount={0.05}
                  saturation={130}
                  aberrationIntensity={1.1}
                  elasticity={0.1}
                >
                  {moreLinks.map(l => (
                    <Link
                      key={l.to}
                      to={l.to}
                      className={"more-link" + (pathname === l.to ? " active" : "")}
                      onClick={() => {
                        setMoreOpen(false);
                        setOpen(false);
                      }}
                    >
                      {l.label}
                    </Link>
                  ))}
                </Glass>
              )}
            </div>
          </nav>
          <div className="navbar-actions">
            <button className="icon-btn" onClick={toggleTheme} aria-label="切换深浅模式">
              {theme === "light" ? <IconMoon /> : <IconSun />}
            </button>
            <button className={"icon-btn " + (isPlaying ? "music-on" : "")} onClick={toggle} aria-label="音乐开关">
              {isPlaying ? <IconPause /> : <IconMusic />}
            </button>
            <button
              className="icon-btn menu-btn"
              onClick={() => setOpen(!open)}
              aria-label="打开菜单"
              aria-expanded={open}
            >
              {open ? <IconClose /> : <IconMenu />}
            </button>
          </div>
        </div>
      </Glass>
    </header>
  );
}