import {
  readFile,
  writeFile,
  mkdir,
} from "node:fs/promises";

import path from "node:path";

const root = process.cwd();

async function readEnvFile(filename) {
  try {
    const content = await readFile(
      path.join(root, filename),
      "utf8"
    );

    return Object.fromEntries(
      content
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(
          (line) =>
            line &&
            !line.startsWith("#") &&
            line.includes("=")
        )
        .map((line) => {
          const index =
            line.indexOf("=");

          const key =
            line
              .slice(0, index)
              .trim();

          const value =
            line
              .slice(index + 1)
              .trim()
              .replace(
                /^[\"']|[\"']$/g,
                ""
              );

          return [key, value];
        })
    );
  } catch {
    return {};
  }
}

const productionEnv =
  await readEnvFile(
    ".env.production"
  );

const developmentEnv =
  await readEnvFile(
    ".env"
  );

const rawSiteUrl =
  process.env.VITE_SITE_URL ||
  productionEnv.VITE_SITE_URL ||
  developmentEnv.VITE_SITE_URL ||
  "http://localhost:5173";

const siteUrl =
  rawSiteUrl.replace(
    /\/+$/,
    ""
  );

const publicDir =
  path.join(
    root,
    "public"
  );

await mkdir(
  publicDir,
  {
    recursive: true,
  }
);

const roomSlugs = [
  "standart-oda",
  "deluxe-oda",
  "aile-odasi",
  "twin-oda",
  "economic-oda",
];

const routes = [
  {
    path: "/",
    priority: "1.0",
    changefreq: "weekly",
  },
  {
    path: "/odalar",
    priority: "0.9",
    changefreq: "weekly",
  },

  ...roomSlugs.map(
    (slug) => ({
      path:
        `/odalar/${slug}`,
      priority: "0.8",
      changefreq:
        "weekly",
    })
  ),

  {
    path: "/rezervasyon",
    priority: "0.8",
    changefreq: "weekly",
  },
  {
    path: "/kutahya",
    priority: "0.7",
    changefreq: "monthly",
  },
  {
    path: "/iletisim",
    priority: "0.6",
    changefreq: "monthly",
  },
];

const lastmod =
  new Date()
    .toISOString()
    .slice(0, 10);

const sitemap =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  routes
    .map(
      (route) =>
        `  <url>\n` +
        `    <loc>${siteUrl}${route.path}</loc>\n` +
        `    <lastmod>${lastmod}</lastmod>\n` +
        `    <changefreq>${route.changefreq}</changefreq>\n` +
        `    <priority>${route.priority}</priority>\n` +
        `  </url>`
    )
    .join("\n") +
  `\n</urlset>\n`;

const robots =
  `User-agent: *\n` +
  `Allow: /\n` +
  `Disallow: /admin\n` +
  `Disallow: /admin/\n\n` +
  `Sitemap: ${siteUrl}/sitemap.xml\n`;

await Promise.all([
  writeFile(
    path.join(
      publicDir,
      "sitemap.xml"
    ),
    sitemap,
    "utf8"
  ),

  writeFile(
    path.join(
      publicDir,
      "robots.txt"
    ),
    robots,
    "utf8"
  ),
]);

console.log(
  `SEO dosyaları oluşturuldu: ${siteUrl}`
);
