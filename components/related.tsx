"use client";
import { track } from "@/lib/events";
export function RelatedLink({
  path,
  name,
  slug,
}: {
  path: string;
  name: string;
  slug: string;
}) {
  return (
    <a
      className="btn small"
      href={path}
      onClick={() => track("related_tool_clicked", slug)}
    >
      {name}
    </a>
  );
}
