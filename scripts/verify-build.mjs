import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { auditGuide, auditTool } from './content-audit.mjs';

const rootDir = process.cwd();
const outDir = path.join(rootDir, 'out');
const siteConfig = JSON.parse(fs.readFileSync(path.join(rootDir, 'config', 'site.json'), 'utf-8'));
const categories = JSON.parse(fs.readFileSync(path.join(rootDir, 'data', 'categories.json'), 'utf-8'));
const toolsDir = path.join(rootDir, 'data', 'tools');
const guidesDir = path.join(rootDir, 'data', 'guides');

const toolFiles = fs.readdirSync(toolsDir).filter((f) => f.endsWith('.json')).sort();
const tools = toolFiles.map((f) => JSON.parse(fs.readFileSync(path.join(toolsDir, f), 'utf-8')));

const guideFiles = fs.readdirSync(guidesDir).filter((f) => f.endsWith('.json')).sort();
const guides = guideFiles.map((f) => JSON.parse(fs.readFileSync(path.join(guidesDir, f), 'utf-8')));

assert.equal(tools.length, 18, `Expected 18 tools in data/tools/, found ${tools.length}`);
assert.equal(guides.length, 3, `Expected 3 guides in data/guides/, found ${guides.length}`);

// Ensure every category tab has at least 4 tools
for (const cat of categories) {
  const count = tools.filter((t) => t.categories.includes(cat.id)).length;
  assert.ok(count >= 4, `Category "${cat.name}" (${cat.id}) has only ${count} tools`);
}

// 1. Check static export directory and required HTML pages
const staticHtmlPages = [
  { file: 'index.html', canonicalPath: '' },
  { file: 'guides.html', canonicalPath: '/guides' },
  { file: 'about.html', canonicalPath: '/about' },
  { file: 'contact.html', canonicalPath: '/contact' },
  { file: 'privacy-policy.html', canonicalPath: '/privacy-policy' },
  { file: 'terms.html', canonicalPath: '/terms' },
  { file: 'disclaimer.html', canonicalPath: '/disclaimer' },
];

const requiredFiles = [
  ...staticHtmlPages.map((p) => p.file),
  'privacy.html',
  '_redirects',
  '404.html',
  'og-image.png',
  'sitemap.xml',
  'robots.txt',
  ...tools.map((t) => path.join('tools', `${t.slug}.html`)),
  ...guides.map((g) => path.join('guides', `${g.slug}.html`)),
];

for (const rel of requiredFiles) {
  const full = path.join(outDir, rel);
  assert.ok(fs.existsSync(full), `Missing exported file: out/${rel}`);
}

// 2. Verify sitemap.xml and robots.txt
const sitemap = fs.readFileSync(path.join(outDir, 'sitemap.xml'), 'utf-8');
const robots = fs.readFileSync(path.join(outDir, 'robots.txt'), 'utf-8');
const baseUrl = siteConfig.url.replace(/\/+$/, '');

assert.ok(sitemap.includes(`${baseUrl}/`), 'sitemap missing root URL');
assert.ok(sitemap.includes(`${baseUrl}/guides`), 'sitemap missing /guides URL');
assert.ok(sitemap.includes(`${baseUrl}/disclaimer`), 'sitemap missing /disclaimer URL');
for (const tool of tools) {
  assert.ok(sitemap.includes(`${baseUrl}/tools/${tool.slug}`), `sitemap missing ${tool.slug}`);
}
for (const guide of guides) {
  assert.ok(sitemap.includes(`${baseUrl}/guides/${guide.slug}`), `sitemap missing ${guide.slug}`);
}
const urlCount = (sitemap.match(/<url>/g) || []).length;
assert.equal(
  urlCount,
  28,
  `Expected 28 URLs in sitemap.xml (7 static/hub + 3 guides + 18 tools), found ${urlCount}`
);
assert.ok(robots.includes(`Sitemap: ${baseUrl}/sitemap.xml`), 'robots.txt missing sitemap line');

// 3. Verify AdSense compliance disclosures on privacy-policy, contact, and disclaimer
const privacyHtml = fs.readFileSync(path.join(outDir, 'privacy-policy.html'), 'utf-8');
assert.ok(privacyHtml.includes('Google AdSense'), 'Privacy policy must mention Google AdSense');
assert.ok(privacyHtml.includes('DART'), 'Privacy policy must mention DoubleClick DART cookie');
assert.ok(privacyHtml.includes('CCPA'), 'Privacy policy must mention CCPA rights');
assert.ok(privacyHtml.includes('GDPR'), 'Privacy policy must mention GDPR rights');

const privacyRedirectHtml = fs.readFileSync(path.join(outDir, 'privacy.html'), 'utf-8');
assert.ok(
  privacyRedirectHtml.includes('http-equiv="refresh" content="0; url=/privacy-policy"'),
  'privacy.html must include instant meta refresh to /privacy-policy'
);
assert.ok(
  privacyRedirectHtml.includes(`rel="canonical" href="${baseUrl}/privacy-policy"`),
  'privacy.html must canonicalize to /privacy-policy'
);
assert.ok(
  privacyRedirectHtml.includes('name="robots" content="noindex,follow"'),
  'privacy.html must be noindex,follow'
);

const contactHtml = fs.readFileSync(path.join(outDir, 'contact.html'), 'utf-8');
assert.ok(
  contactHtml.includes(siteConfig.contactEmail),
  'Contact page must display configured support email'
);

// 4. Verify unique <title>, unique <meta name="description">, and canonical across all 24 indexable pages
const seenTitles = new Map();
const seenDescriptions = new Map();

function extractHeadMeta(html, label) {
  const headMatch = html.match(/<head[^>]*>([\s\S]*?)<\/head>/i);
  assert.ok(headMatch, `Missing <head> in ${label}`);
  const headContent = headMatch[1];

  const titleMatch = headContent.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  assert.ok(titleMatch && titleMatch[1].trim(), `Missing <title> in ${label}`);
  const title = titleMatch[1].trim();

  const descMatch = headContent.match(/<meta[^>]*name="description"[^>]*content="([^"]+)"/i);
  assert.ok(descMatch && descMatch[1].trim(), `Missing meta description in ${label}`);
  const description = descMatch[1].trim();

  if (label === 'index.html') {
    assert.ok(
      description.length <= 155,
      `Homepage meta description is ${description.length} chars (must be <= 155 chars)`
    );
  }

  // Verify viewport includes initial-scale=1 without duplicate viewport meta tags
  const viewportMatches = [...headContent.matchAll(/<meta[^>]*name="viewport"[^>]*>/gi)];
  assert.equal(
    viewportMatches.length,
    1,
    `Expected exactly 1 viewport meta tag in ${label}, found ${viewportMatches.length}`
  );
  assert.ok(
    viewportMatches[0][0].includes('width=device-width, initial-scale=1'),
    `Viewport in ${label} must include "width=device-width, initial-scale=1"`
  );

  // Verify Open Graph image & Twitter summary_large_image card on every page
  assert.ok(
    headContent.includes(`property="og:image" content="${baseUrl}/og-image.png"`),
    `Missing og:image (${baseUrl}/og-image.png) in ${label}`
  );
  assert.ok(
    headContent.includes('name="twitter:card" content="summary_large_image"'),
    `Missing twitter:card=summary_large_image in ${label}`
  );

  assert.equal(
    seenTitles.has(title),
    false,
    `Duplicate <title> "${title}" in ${label} and ${seenTitles.get(title)}`
  );
  seenTitles.set(title, label);

  assert.equal(
    seenDescriptions.has(description),
    false,
    `Duplicate meta description in ${label} and ${seenDescriptions.get(description)}`
  );
  seenDescriptions.set(description, label);

  return headContent;
}

for (const page of staticHtmlPages) {
  const html = fs.readFileSync(path.join(outDir, page.file), 'utf-8');
  const headContent = extractHeadMeta(html, page.file);
  const expectedCanonical = `${baseUrl}${page.canonicalPath}`;
  assert.ok(
    headContent.includes(`rel="canonical" href="${expectedCanonical}"`),
    `Missing canonical ${expectedCanonical} in ${page.file}`
  );
}

// 5. Verify each tool page passes editorial/SEO audit + 3 JSON-LD schemas inside <head>
for (const tool of tools) {
  const audit = auditTool(tool);
  assert.equal(
    audit.errors.length,
    0,
    `Content audit failed for ${tool.slug}: ${audit.errors.join('; ')}`
  );

  const relFile = path.join('tools', `${tool.slug}.html`);
  const html = fs.readFileSync(path.join(outDir, relFile), 'utf-8');
  const headContent = extractHeadMeta(html, relFile);

  assert.ok(
    headContent.includes(`rel="canonical" href="${baseUrl}/tools/${tool.slug}"`),
    `Missing canonical in <head> for ${tool.slug}`
  );
  assert.ok(headContent.includes('property="og:title"'), `Missing og:title in ${tool.slug}`);
  assert.ok(
    headContent.includes('property="og:description"'),
    `Missing og:description in ${tool.slug}`
  );

  const ldMatches = [
    ...headContent.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi),
  ];
  assert.equal(
    ldMatches.length,
    3,
    `Expected 3 JSON-LD schemas inside <head> for ${tool.slug}, found ${ldMatches.length}`
  );

  const parsedSchemas = ldMatches.map((m) => JSON.parse(m[1]));
  const types = parsedSchemas.map((s) => s['@type']);
  assert.ok(types.includes('WebApplication'), `${tool.slug} missing WebApplication schema`);
  assert.ok(types.includes('FAQPage'), `${tool.slug} missing FAQPage schema`);
  assert.ok(types.includes('BreadcrumbList'), `${tool.slug} missing BreadcrumbList schema`);

  const webApp = parsedSchemas.find((s) => s['@type'] === 'WebApplication');
  assert.ok(webApp.name && webApp.description && webApp.url, `${tool.slug} WebApplication missing core fields`);
  assert.ok(webApp.applicationCategory && webApp.operatingSystem, `${tool.slug} WebApplication missing category/OS`);
  assert.ok(
    webApp.offers && webApp.offers['@type'] === 'Offer' && webApp.offers.price === '0' && webApp.offers.priceCurrency === 'USD',
    `${tool.slug} WebApplication missing valid free Offer`
  );

  const faqSchema = parsedSchemas.find((s) => s['@type'] === 'FAQPage');
  assert.ok(Array.isArray(faqSchema.mainEntity) && faqSchema.mainEntity.length >= 4, `${tool.slug} FAQPage missing mainEntity`);
  for (const q of faqSchema.mainEntity) {
    assert.equal(q['@type'], 'Question');
    assert.ok(q.name && q.acceptedAnswer && q.acceptedAnswer['@type'] === 'Answer' && q.acceptedAnswer.text);
  }

  const bcSchema = parsedSchemas.find((s) => s['@type'] === 'BreadcrumbList');
  assert.ok(Array.isArray(bcSchema.itemListElement) && bcSchema.itemListElement.length >= 2, `${tool.slug} BreadcrumbList invalid`);
  bcSchema.itemListElement.forEach((li, idx) => {
    assert.equal(li['@type'], 'ListItem');
    assert.equal(li.position, idx + 1);
    assert.ok(li.name && typeof li.item === 'string' && li.item.startsWith('https://'));
  });

  // Check no un-interpolated placeholders
  for (const token of ['{{brandName}}', '{{domain}}', '{{url}}', '{{contactEmail}}']) {
    assert.equal(html.includes(token), false, `Uninterpolated ${token} in ${tool.slug}`);
  }

  console.log(
    `Verified [tool]  ${tool.slug}: ${audit.words} words, title=${audit.titleLen}c, desc=${audit.descLen}c, 3 <head> schemas`
  );
}

// 6. Verify each guide page passes editorial/SEO audit + 3 JSON-LD schemas inside <head>
for (const guide of guides) {
  const audit = auditGuide(guide);
  assert.equal(
    audit.errors.length,
    0,
    `Guide audit failed for ${guide.slug}: ${audit.errors.join('; ')}`
  );

  const relFile = path.join('guides', `${guide.slug}.html`);
  const html = fs.readFileSync(path.join(outDir, relFile), 'utf-8');
  const headContent = extractHeadMeta(html, relFile);

  assert.ok(
    headContent.includes(`rel="canonical" href="${baseUrl}/guides/${guide.slug}"`),
    `Missing canonical in <head> for guide ${guide.slug}`
  );

  const ldMatches = [
    ...headContent.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi),
  ];
  assert.equal(
    ldMatches.length,
    3,
    `Expected 3 JSON-LD schemas inside <head> for guide ${guide.slug}, found ${ldMatches.length}`
  );

  const parsedSchemas = ldMatches.map((m) => JSON.parse(m[1]));
  const types = parsedSchemas.map((s) => s['@type']);
  assert.ok(types.includes('Article'), `${guide.slug} missing Article schema`);
  assert.ok(types.includes('FAQPage'), `${guide.slug} missing FAQPage schema`);
  assert.ok(types.includes('BreadcrumbList'), `${guide.slug} missing BreadcrumbList schema`);

  const article = parsedSchemas.find((s) => s['@type'] === 'Article');
  assert.ok(
    article.headline && article.author?.name === 'Achraf Fedjikh' && article.datePublished,
    `${guide.slug} Article schema missing required author/headline fields`
  );

  for (const token of ['{{brandName}}', '{{domain}}', '{{url}}', '{{contactEmail}}']) {
    assert.equal(html.includes(token), false, `Uninterpolated ${token} in ${guide.slug}`);
  }

  console.log(
    `Verified [guide] ${guide.slug}: ${audit.words} words, title=${audit.titleLen}c, desc=${audit.descLen}c, 3 <head> schemas`
  );
}

console.log(
  `All 28 indexable pages (18 tools, 3 guides, /guides hub, and 6 static pages) passed verification!`
);
