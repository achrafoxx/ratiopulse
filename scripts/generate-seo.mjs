import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const siteConfigPath = path.join(rootDir, 'config', 'site.json');
const toolsDir = path.join(rootDir, 'data', 'tools');
const guidesDir = path.join(rootDir, 'data', 'guides');
const publicDir = path.join(rootDir, 'public');

const siteConfig = JSON.parse(fs.readFileSync(siteConfigPath, 'utf-8'));
const baseUrl = String(siteConfig.url || `https://${siteConfig.domain}`).replace(/\/+$/, '');
const lastMod = siteConfig.lastUpdated || new Date().toISOString().slice(0, 10);

const toolFiles = fs.existsSync(toolsDir)
  ? fs
      .readdirSync(toolsDir)
      .filter((f) => f.endsWith('.json'))
      .sort()
  : [];

const toolSlugs = toolFiles.map((file) => {
  const data = JSON.parse(fs.readFileSync(path.join(toolsDir, file), 'utf-8'));
  return data.slug || file.replace(/\.json$/, '');
});

const guideFiles = fs.existsSync(guidesDir)
  ? fs
      .readdirSync(guidesDir)
      .filter((f) => f.endsWith('.json'))
      .sort()
  : [];

const guideSlugs = guideFiles.map((file) => {
  const data = JSON.parse(fs.readFileSync(path.join(guidesDir, file), 'utf-8'));
  return data.slug || file.replace(/\.json$/, '');
});

const urls = [
  { loc: `${baseUrl}/`, changefreq: 'weekly', priority: '1.0' },
  ...toolSlugs.map((slug) => ({
    loc: `${baseUrl}/tools/${slug}`,
    changefreq: 'weekly',
    priority: '0.9',
  })),
  { loc: `${baseUrl}/guides`, changefreq: 'weekly', priority: '0.8' },
  ...guideSlugs.map((slug) => ({
    loc: `${baseUrl}/guides/${slug}`,
    changefreq: 'monthly',
    priority: '0.8',
  })),
  { loc: `${baseUrl}/about`, changefreq: 'monthly', priority: '0.6' },
  { loc: `${baseUrl}/contact`, changefreq: 'monthly', priority: '0.6' },
  { loc: `${baseUrl}/privacy-policy`, changefreq: 'yearly', priority: '0.4' },
  { loc: `${baseUrl}/terms`, changefreq: 'yearly', priority: '0.4' },
  { loc: `${baseUrl}/disclaimer`, changefreq: 'yearly', priority: '0.4' },
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (entry) => `  <url>
    <loc>${entry.loc}</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${baseUrl}/sitemap.xml
`;

fs.mkdirSync(publicDir, { recursive: true });
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf-8');
fs.writeFileSync(path.join(publicDir, 'robots.txt'), robotsTxt, 'utf-8');

console.log(`Generated sitemap.xml (${urls.length} URLs) and robots.txt for ${baseUrl}`);
