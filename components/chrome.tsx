"use client";
import { useState, useEffect } from "react";
import { Menu, X, Grid2X2, ChevronDown } from "lucide-react";
import { Mark } from "./mark";
import { ToolIcon } from "./icons";
export function Header() {
  const [open, setOpen] = useState(false),
    [menu, setMenu] = useState(false);
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setMenu(false);
      }
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  return (
    <header className="site-head">
      <div className="wrap nav-inner">
        <a aria-label="Home" href="/">
          <Mark />
        </a>
        <button
          className="mobile-toggle"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav
          className={open ? "nav opened" : "nav"}
          aria-label="Main navigation"
        >
          <a href="/" className="home-link">
            Home
          </a>
          <div
            className="nav-drop"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false);
            }}
          >
            <button aria-expanded={menu} onClick={() => setMenu(!menu)}>
              Calculators <ChevronDown size={14} />
            </button>
            {menu && (
              <div className="drop-panel">
                <a href="/construction-calculators/">
                  <ToolIcon name="construction-calculators" /> Construction
                  calculators
                </a>
                <a href="/business-calculators/">
                  <ToolIcon name="business-calculators" /> Business calculators
                </a>
              </div>
            )}
          </div>
          <a href="/document-generators/">Document generators</a>
          <a href="/templates/">Templates</a>
          <a href="/resources/">Resources</a>
          <a href="/industries/">Industries</a>
        </nav>
        <a className="nav-all" href="/tools/">
          <Grid2X2 size={16} /> All tools
        </a>
      </div>
    </header>
  );
}
