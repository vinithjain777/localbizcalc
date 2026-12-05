"use client";
import { useState, useEffect, useRef } from "react";
import { Search, X, Command } from "lucide-react";
import { tools, categories, activeCategories, type Tool } from "@/lib/registry";
import { ToolIcon } from "./icons";
import { track } from "@/lib/events";
export function ToolCard({ tool }: { tool: Tool }) {
  return (
    <a className="tool-card" href={tool.path + "/"}>
      <span className={"square-icon " + tool.category}>
        <ToolIcon name={tool.icon} />
      </span>
      <div>
        <h3>{tool.name}</h3>
        <p>{tool.description}</p>
      </div>
    </a>
  );
}
export function HomeSearch() {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function handle(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        ref.current?.focus();
      }
    }
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, []);
  return (
    <form
      action="/tools/"
      role="search"
      className="home-search"
      onSubmit={() => track("tool_search_used", "directory")}
    >
      <Search size={19} />
      <input
        ref={ref}
        aria-keyshortcuts="Control+K Meta+K"
        aria-label="Search all tools"
        name="q"
        placeholder="Search calculators, generators, templates…"
      />
      <button aria-label="Search tools">
        <Command size={15} />
        <span>K</span>
      </button>
    </form>
  );
}
export function Directory({ category }: { category?: string }) {
  const [q, setQ] = useState(""),
    [filter, setFilter] = useState(category || "all"),
    [group, setGroup] = useState("all");
  useEffect(() => {
    setQ(new URLSearchParams(location.search).get("q") || "");
  }, []);
  const groups = [
    ...new Set(
      tools
        .filter((t) => filter === "all" || filter === t.category)
        .flatMap((t) => (t.group ? [t.group] : [])),
    ),
  ].sort();
  const matches = tools.filter(
    (t) =>
      (filter === "all" || filter === t.category) &&
      (group === "all" || group === t.group) &&
      (t.name + " " + t.description + " " + t.category)
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  return (
    <div>
      <div className="directory-search">
        <Search size={19} />
        <input
          aria-label="Filter tools by name or task"
          type="search"
          value={q}
          onChange={(e) => {
            if (!q) track("tool_search_used", "directory");
            setQ(e.target.value);
          }}
          placeholder="Find a tool by name or task"
        />
      </div>
      {!category && (
        <div className="filters">
          {[
            ["all", "All tools"],
            ...Object.entries(activeCategories).map(([k, c]) => [k, c.short]),
          ].map(([k, n]) => (
            <button
              key={k}
              aria-pressed={filter === k}
              onClick={() => {
                setFilter(k);
                setGroup("all");
              }}
            >
              {n}
            </button>
          ))}
        </div>
      )}
      {groups.length > 1 && (
        <div className="filters" role="group" aria-label="Filter by topic">
          {["all", ...groups].map((k) => (
            <button
              key={k}
              aria-pressed={group === k}
              onClick={() => setGroup(k)}
            >
              {k === "all" ? "All topics" : k}
            </button>
          ))}
        </div>
      )}
      <p role="status" className="muted">
        {matches.length} {matches.length === 1 ? "tool" : "tools"}
      </p>
      <div className="tool-grid">
        {matches.map((t) => (
          <ToolCard key={t.slug} tool={t} />
        ))}
      </div>
      {!matches.length && (
        <button
          className="btn"
          onClick={() => {
            setQ("");
            setFilter(category || "all");
            setGroup("all");
          }}
        >
          <X size={16} />
          Clear filters
        </button>
      )}
    </div>
  );
}
