import type { MetadataRoute } from "next";
import inventory from "@/content/url-inventory.json";
import { absoluteUrl } from "@/lib/seo";
import { staticPaths } from "@/content/routes";

// /page-home/ and /form-maker/preview/ now redirect. The blog was removed on 2026-11-30.

const lastmod = new Map(inventory.urls.map((u) => [u.path, u.lastmod]));

export default function sitemap(): MetadataRoute.Sitemap {
  return staticPaths.map((p) => ({ url: absoluteUrl(p), lastModified: lastmod.get(p) }));
}
