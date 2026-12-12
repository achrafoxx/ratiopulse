// Editorial & SEO content audit for data/tools/*.json
// Usage: node scripts/content-audit.mjs [slug]
// Reports word counts, rendered title/description lengths, banned AI-cliche phrases,
// exclamation marks, and em-dash density. Exits 1 if any hard rule fails.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = process.cwd();
const site = JSON.parse(fs.readFileSync(path.join(rootDir, 'config', 'site.json'), 'utf-8'));
const toolsDir = path.join(rootDir, 'data', 'tools');

export const BANNED_PHRASES = [
  "in today's",
  'fast-paced',
  'digital landscape',
  'look no further',
  'unlock',
  "whether you're",
  'whether you are',
  'seasoned pro',
  'navigating',
  'navigate the',
  'complexities',
  'crucial',
  'game-changer',
  'game changer',
  'delve',
  'dive into',
  'deep dive',
  'seamless',
  'leverage',
  'elevate',
  'empower',
  'robust',
  'cutting-edge',
  'revolutionize',
  'harness',
  'embark',
  'realm',
  'plethora',
  'myriad',
  'supercharge',
  'skyrocket',
  'effortless',
  'hassle-free',
  'stress-free',
  'battle-tested',
  'gold-standard',
  'gold standard',
  'golden',
  'dreaded',
  'secret weapon',
  'important to note',
  'in conclusion',
  'at the end of the day',
  'quietly',
  'silently',
  'razor-thin',
  'on autopilot',
  'overnight',
  'ultimate',
  'comprehensive',
];

const interpolate = (s) =>
  s
    .replace(/\{\{brandName\}\}/g, site.brandName)
    .replace(/\{\{domain\}\}/g, site.domain)
    .replace(/\{\{url\}\}/g, site.url)
    .replace(/\{\{contactEmail\}\}/g, site.contactEmail);

export function collectToolText(tool) {
  const parts = [];
  for (const section of tool.guide || []) {
    parts.push(section.heading || '');
    for (const block of section.blocks || []) {
      if (block.text) parts.push(block.text);
      if (block.title) parts.push(block.title);
      if (block.label) parts.push(block.label);
      if (block.expression) parts.push(block.expression);
      if (block.items) parts.push(...block.items);
      if (block.caption) parts.push(block.caption);
      if (block.headers) parts.push(...block.headers);
      if (block.rows) for (const r of block.rows) parts.push(...r);
    }
  }
  for (const faq of tool.faqs || []) parts.push(faq.question || '', faq.answer || '');
  return parts.join(' ').trim();
}

export function auditTool(tool) {
  const guideText = collectToolText(tool);
  const surfaceText = [tool.intro, tool.cardSummary, tool.metaDescription, tool.h1, guideText].join(' ');
  const lower = surfaceText.toLowerCase();
  const words = guideText ? guideText.split(/\s+/).length : 0;
  const title = interpolate(tool.seoTitle);
  const description = interpolate(tool.metaDescription);
  const bannedHits = BANNED_PHRASES.filter((p) => lower.includes(p));
  const exclamations = (surfaceText.match(/!/g) || []).length;
  const emDashes = (surfaceText.match(/—/g) || []).length;

  const errors = [];
  if (words < 800) errors.push(`word count ${words} < 800`);
  if (words > 1850) errors.push(`word count ${words} > 1850`);
  if (title.length > 65) errors.push(`title ${title.length} chars > 65`);
  if (description.length < 110 || description.length > 160) {
    errors.push(`description ${description.length} chars (want 110-160)`);
  }
  if (bannedHits.length) errors.push(`banned phrases: ${bannedHits.join(', ')}`);
  if (exclamations) errors.push(`${exclamations} exclamation mark(s)`);
  if ((tool.faqs || []).length < 4 || (tool.faqs || []).length > 6) errors.push('FAQ count must be 4-6');

  return { words, titleLen: title.length, descLen: description.length, emDashes, errors };
}

export function auditGuide(guide) {
  const sectionText = collectToolText({ guide: guide.sections, faqs: guide.faqs });
  const takeaways = (guide.keyTakeaways || []).join(' ');
  const fullArticleText = [guide.excerpt || '', takeaways, sectionText].join(' ').trim();
  const surfaceText = [guide.h1, guide.metaDescription, fullArticleText].join(' ');
  const lower = surfaceText.toLowerCase();
  const words = fullArticleText ? fullArticleText.split(/\s+/).length : 0;
  const title = interpolate(guide.seoTitle);
  const description = interpolate(guide.metaDescription);
  const bannedHits = BANNED_PHRASES.filter((p) => lower.includes(p));
  const exclamations = (surfaceText.match(/!/g) || []).length;
  const emDashes = (surfaceText.match(/—/g) || []).length;

  const errors = [];
  if (words < 1000) errors.push(`word count ${words} < 1000`);
  if (words > 2000) errors.push(`word count ${words} > 2000`);
  if (title.length > 65) errors.push(`title ${title.length} chars > 65`);
  if (description.length < 110 || description.length > 160) {
    errors.push(`description ${description.length} chars (want 110-160)`);
  }
  if (bannedHits.length) errors.push(`banned phrases: ${bannedHits.join(', ')}`);
  if (exclamations) errors.push(`${exclamations} exclamation mark(s)`);
  if ((guide.faqs || []).length < 4 || (guide.faqs || []).length > 6) {
    errors.push('FAQ count must be 4-6');
  }

  return { words, titleLen: title.length, descLen: description.length, emDashes, errors };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMain) {
  const only = process.argv[2];
  const files = fs.readdirSync(toolsDir).filter((f) => f.endsWith('.json')).sort();
  let failed = 0;
  for (const file of files) {
    const tool = JSON.parse(fs.readFileSync(path.join(toolsDir, file), 'utf-8'));
    if (only && tool.slug !== only) continue;
    const r = auditTool(tool);
    const status = r.errors.length ? 'FAIL' : 'ok  ';
    if (r.errors.length) failed += 1;
    console.log(
      `${status} [tool]  ${tool.slug.padEnd(38)} words=${String(r.words).padStart(4)} title=${String(r.titleLen).padStart(3)} desc=${String(r.descLen).padStart(3)} emdash=${String(r.emDashes).padStart(2)}${r.errors.length ? '  -> ' + r.errors.join(' | ') : ''}`
    );
  }

  const guidesDir = path.join(rootDir, 'data', 'guides');
  if (fs.existsSync(guidesDir)) {
    const guideFiles = fs.readdirSync(guidesDir).filter((f) => f.endsWith('.json')).sort();
    for (const file of guideFiles) {
      const guide = JSON.parse(fs.readFileSync(path.join(guidesDir, file), 'utf-8'));
      if (only && guide.slug !== only) continue;
      const r = auditGuide(guide);
      const status = r.errors.length ? 'FAIL' : 'ok  ';
      if (r.errors.length) failed += 1;
      console.log(
        `${status} [guide] ${guide.slug.padEnd(38)} words=${String(r.words).padStart(4)} title=${String(r.titleLen).padStart(3)} desc=${String(r.descLen).padStart(3)} emdash=${String(r.emDashes).padStart(2)}${r.errors.length ? '  -> ' + r.errors.join(' | ') : ''}`
      );
    }
  }

  if (failed) {
    console.log(`\n${failed} file(s) failed the content audit.`);
    process.exit(1);
  }
  console.log('\nAll audited tool and guide files passed.');
}
