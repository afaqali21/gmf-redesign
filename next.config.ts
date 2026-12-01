import type { NextConfig } from "next";

/*
 * The blog is a separate WordPress install on the cPanel server, reached through this hidden origin.
 * Every request to www.globalmarketingfirm.co.uk/blogs/... is proxied there, so visitors and search
 * engines only ever see /blogs/ on the main domain. WordPress must have Site Address (home) set to
 * https://www.globalmarketingfirm.co.uk/blogs (see README, "Blog (WordPress at /blogs/)").
 */
const BLOG_ORIGIN = process.env.BLOG_ORIGIN ?? "https://wp.globalmarketingfirm.co.uk";

const nextConfig: NextConfig = {
  // Every WordPress URL ends in "/" (e.g. /web-design/). Keep them identical.
  trailingSlash: true,
  images: {
    // Serve modern formats; next/image picks the smallest the browser supports.
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [
      // Redirect old blog URLs to the new WordPress blog subdomain.
{
  source: "/blog/:path*/",
  destination: "https://blog.globalmarketingfirm.co.uk/:path*/",
  permanent: false,
},
      // Leftover WordPress pages that duplicated other content (see README, "Open items").
      { source: "/page-home/", destination: "/", permanent: true },
      { source: "/form-maker/preview/", destination: "/booking/", permanent: true },
      // Yoast sitemap URLs that search engines already know -> the single Next.js sitemap.
      { source: "/sitemap_index.xml", destination: "/sitemap.xml", permanent: true },
      { source: "/:type(page|post|category|post_tag|author|form-maker)-sitemap.xml", destination: "/sitemap.xml", permanent: true },
    ];
  },
  async rewrites() {
    return [
      // trailingSlash: true adds "/" to page URLs before these run, but not to files
      // (wp-login.php, style.css, images), so both forms are proxied.
      { source: "/blogs/", destination: `${BLOG_ORIGIN}/blogs/` },
      { source: "/blogs/:path*/", destination: `${BLOG_ORIGIN}/blogs/:path*/` },
      { source: "/blogs/:path*", destination: `${BLOG_ORIGIN}/blogs/:path*` },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
