"use client";
import { useState, useEffect } from "react";
import { Search, X, List, LayoutGrid } from "lucide-react";
import { tools, activeCategories, type Tool } from "@/lib/registry";
import { searchTools } from "@/lib/tool-search";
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
const defaults = {
  q: "",
  type: "all",
  topic: "all",
  sort: "relevance",
  view: "grid",
};
type Filters = typeof defaults;

export function Directory({ category }: { category?: string }) {
  const [filters, setFilters] = useState(defaults);
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const type = params.get("type") || "all";
    const topic = params.get("topic") || "all";
    const validType =
      category || (Object.hasOwn(activeCategories, type) ? type : "all");
    setFilters({
      q: params.get("q") || "",
      type: category ? "all" : validType,
      topic: tools.some(
        (t) =>
          t.group === topic &&
          (validType === "all" || t.category === validType),
      )
        ? topic
        : "all",
      sort: params.get("sort") === "name" ? "name" : "relevance",
      view: params.get("view") === "list" ? "list" : "grid",
    });
  }, [category]);

  function update(changes: Partial<Filters>) {
    const next = { ...filters, ...changes };
    setFilters(next);
    const url = new URL(location.href);
    for (const key of Object.keys(defaults) as (keyof Filters)[]) {
      if (next[key] === defaults[key]) url.searchParams.delete(key);
      else url.searchParams.set(key, next[key]);
    }
    window.history.replaceState(window.history.state, "", url);
  }

  const { q, type, topic, sort, view } = filters;
  const activeCategory = category || type;
  const scoped = tools.filter(
    (t) => activeCategory === "all" || t.category === activeCategory,
  );
  const groups = [
    ...new Set(scoped.flatMap((t) => (t.group ? [t.group] : []))),
  ].sort();
  const matches = searchTools(
    scoped.filter((t) => topic === "all" || t.group === topic),
    q,
  );
  if (sort === "name")
    matches.sort((a, b) => a.name.localeCompare(b.name, "en"));
  const filtered = !!q || type !== "all" || topic !== "all";
  return (
    <section className="tool-directory" aria-label="Tool directory">
      <div className="directory-controls">
        <div className="directory-search">
          <Search size={20} />
          <input
            aria-label="Filter tools by name or task"
            type="search"
            value={q}
            onChange={(e) => {
              if (!q) track("tool_search_used", "directory");
              update({ q: e.target.value });
            }}
            placeholder="Search by tool or task"
          />
        </div>
        {groups.length > 1 && (
          <select
            aria-label="Filter by topic"
            value={topic}
            onChange={(e) => update({ topic: e.target.value })}
          >
            <option value="all">All topics</option>
            {groups.map((group) => (
              <option key={group}>{group}</option>
            ))}
          </select>
        )}
      </div>
      {!category && (
        <div className="filters" role="group" aria-label="Filter by category">
          {[
            ["all", "All tools"],
            ...Object.entries(activeCategories).map(([key, c]) => [
              key,
              c.short,
            ]),
          ].map(([key, name]) => (
            <button
              key={key}
              aria-pressed={key === type}
              onClick={() => update({ type: key, topic: "all" })}
            >
              {name}
            </button>
          ))}
        </div>
      )}
      <div className="directory-meta">
        <p role="status">
          {matches.length} {matches.length === 1 ? "tool" : "tools"}
        </p>
        {filtered && (
          <button
            className="clear-tools"
            onClick={() => update({ q: "", type: "all", topic: "all" })}
          >
            <X size={15} /> Clear filters
          </button>
        )}
        <select
          aria-label="Sort tools"
          value={sort}
          onChange={(e) => update({ sort: e.target.value })}
        >
          <option value="relevance">
            {q.trim() ? "Best match" : "Default order"}
          </option>
          <option value="name">A to Z</option>
        </select>
        <div className="directory-view" role="group" aria-label="Display tools">
          <button
            aria-pressed={view === "grid"}
            aria-label="Grid view"
            onClick={() => update({ view: "grid" })}
          >
            <LayoutGrid size={18} />
          </button>
          <button
            aria-pressed={view === "list"}
            aria-label="List view"
            onClick={() => update({ view: "list" })}
          >
            <List size={19} />
          </button>
        </div>
      </div>
      {!matches.length && (
        <div className="no-tools">
          <h2>No tools match these filters</h2>
          <p>Try a shorter search or clear the filters.</p>
          {category && (
            <a
              className="view-link"
              href={"/tools/?q=" + encodeURIComponent(q)}
            >
              Search all categories
            </a>
          )}
        </div>
      )}
      <div className={"tool-grid" + (view === "list" ? " compact-tools" : "")}>
        {matches.map((tool) => (
          <ToolCard key={tool.slug} tool={tool} />
        ))}
      </div>
    </section>
  );
}
