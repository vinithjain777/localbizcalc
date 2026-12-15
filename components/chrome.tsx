"use client";
import { useState, useEffect, useRef } from "react";
import { Menu, X, Grid2X2, ChevronDown } from "lucide-react";
import { Mark } from "./mark";
import { ToolIcon } from "./icons";
import { SearchDialog } from "./tool-search";
import type { SearchItem } from "@/lib/tool-search";
export function Header({ items }: { items: SearchItem[] }) {
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false),
    [menu, setMenu] = useState(false);
  useEffect(() => {
    if (!open && !menu) return;
    const outside = (e: Event) => {
      if (e.target instanceof Node && !header.current?.contains(e.target)) {
        setOpen(false);
        setMenu(false);
      }
    };
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (open) toggle.current?.focus();
        else
          header.current
            ?.querySelector<HTMLButtonElement>(".nav-drop button")
            ?.focus();
        setOpen(false);
        setMenu(false);
      }
    };
    window.addEventListener("keydown", close);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      window.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open, menu]);
  return (
    <header className="site-head" ref={header}>
      <div className="wrap nav-inner">
        <a aria-label="Home" href="/">
          <Mark />
        </a>
        <button
          className="mobile-toggle"
          ref={toggle}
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
          <a href="/tools/" className="mobile-all">
            All tools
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
          <a href="/document-generators/">Documents</a>
          <a href="/templates/">Templates</a>
          <a href="/reference-charts/">Charts</a>
          <a href="/formula-guides/">Formulas</a>
          <a href="/resources/">Resources</a>
          <a href="/industries/">Industries</a>
        </nav>
        <SearchDialog
          items={items}
          onOpen={() => {
            setOpen(false);
            setMenu(false);
          }}
        />
        <a className="nav-all" href="/tools/">
          <Grid2X2 size={16} /> All tools
        </a>
      </div>
    </header>
  );
}
