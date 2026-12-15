import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  // Keep fictional portfolio concept out of search engine business listings
  return {
    rules: {
      userAgent: "*",
      disallow: "/",
    },
  };
}
