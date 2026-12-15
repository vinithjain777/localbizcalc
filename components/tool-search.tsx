"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import { searchTools, type SearchItem } from "@/lib/tool-search";
import { track } from "@/lib/events";
import { ToolIcon } from "./icons";

export function ToolSearch({
  items,
  modal = false,
}: {
  items: SearchItem[];
  modal?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(modal);
  const [active, setActive] = useState(-1);
  const id = useId();
  const matches = searchTools(items, query);
  const suggestions = query.trim()
    ? matches.slice(0, 6)
    : items.filter((item) =>
        [
          "/feet-and-inches-calculator",
          "/concrete-calculator",
          "/estimate-generator",
          "/invoice-generator",
        ].includes(item.path),
      );
  const expanded = open && (modal || !!query.trim());
  return (
    <form
      role="search"
      action="/tools/"
      className="tool-finder"
      onBlur={(event) => {
        if (!modal && !event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
          setActive(-1);
        }
      }}
      onSubmit={() => track("tool_search_used", "directory")}
    >
      <div className="home-search">
        <Search size={20} aria-hidden="true" />
        <input
          name="q"
          role="combobox"
          aria-autocomplete="list"
          autoComplete="off"
          aria-label={modal ? "Find a tool" : "Search all tools"}
          placeholder={modal ? "Search tool names" : "Search by tool or task"}
          aria-expanded={expanded}
          aria-controls={expanded ? id : undefined}
          aria-activedescendant={
            expanded && active >= 0 ? id + active : undefined
          }
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(-1);
            setOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && expanded && suggestions[active]) {
              event.preventDefault();
              track("tool_search_used", "directory");
              location.assign(suggestions[active].path + "/");
              return;
            }
            if (event.key === "Escape" && !modal) {
              setOpen(false);
              setActive(-1);
            }
            if (
              (!modal && !query.trim()) ||
              !suggestions.length ||
              !["ArrowUp", "ArrowDown"].includes(event.key)
            )
              return;
            event.preventDefault();
            setOpen(true);
            const last = suggestions.length - 1;
            const next =
              event.key === "ArrowDown"
                ? (active + 1) % suggestions.length
                : active <= 0
                  ? last
                  : active - 1;
            setActive(next);
            document
              .getElementById(id + next)
              ?.scrollIntoView({ block: "nearest" });
          }}
        />
        <button aria-label="Search tools" type="submit">
          Search
        </button>
      </div>
      {expanded && (
        <div className="finder-results">
          {!query.trim() && <p>Quick access</p>}
          <div id={id} role="listbox" aria-label="Matching tools">
            {suggestions.map((item, i) => (
              <a
                key={item.path}
                href={item.path + "/"}
                role="option"
                id={id + i}
                aria-selected={active === i}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => track("tool_search_used", "directory")}
              >
                <ToolIcon name={item.category} size={17} />
                {item.name}
                <ArrowRight size={16} />
              </a>
            ))}
          </div>
          {!matches.length && (
            <p>No quick matches. Try a shorter name or browse all tools.</p>
          )}
          <a
            className="finder-all"
            href={
              query.trim() && matches.length
                ? "/tools/?q=" + encodeURIComponent(query)
                : "/tools/"
            }
          >
            {query.trim() && matches.length
              ? "See all results"
              : "Browse all tools"}{" "}
            <ArrowRight size={16} />
          </a>
        </div>
      )}
    </form>
  );
}

export function SearchDialog({
  items,
  onOpen,
}: {
  items: SearchItem[];
  onOpen: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        trigger.current?.click();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  useEffect(() => {
    if (visible) {
      dialog.current?.showModal();
      dialog.current?.querySelector("input")?.focus();
    }
  }, [visible]);
  return (
    <>
      <button
        className="search-trigger"
        ref={trigger}
        aria-label="Find a tool"
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+K Meta+K"
        title="Find a tool (Ctrl or ⌘ + K)"
        onClick={() => {
          onOpen();
          setVisible(true);
        }}
      >
        <Search size={19} />
        <span>Search</span>
      </button>
      <dialog
        ref={dialog}
        className="search-dialog"
        aria-label="Find a tool"
        onClose={() => setVisible(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div>
          <div className="finder-heading">
            <h2>Find a tool</h2>
            <button
              aria-label="Close search"
              onClick={() => dialog.current?.close()}
            >
              <X size={21} />
            </button>
          </div>
          {visible && <ToolSearch items={items} modal />}
        </div>
      </dialog>
    </>
  );
}
