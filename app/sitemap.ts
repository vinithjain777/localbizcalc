import type { MetadataRoute } from "next";
import { paths } from "@/lib/routes";
import { brand } from "@/lib/config";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({ url: brand.origin + path }));
}
