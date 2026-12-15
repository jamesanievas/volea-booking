import type { MetadataRoute } from "next";

const BASE_URL = "https://voleaph.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["", "/pickleball", "/wellness", "/cafe", "/contact", "/admin"];
  return routes.map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: new Date(),
  }));
}
