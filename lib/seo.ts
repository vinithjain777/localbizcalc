import type { Metadata } from "next";
import { brand } from "./config";
export function metadata(
  title: string,
  description: string,
  path: string,
): Metadata {
  const url = brand.origin + path;
  return {
    title: title + " | " + brand.name,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      siteName: brand.name,
      title,
      description,
      images: [
        {
          url: brand.origin + "/social.png",
          width: 1200,
          height: 630,
          alt: brand.name + " contractor tools",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [brand.origin + "/social.png"],
    },
  };
}
