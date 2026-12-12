import fs from 'node:fs';
import path from 'node:path';
import { interpolateBrand } from '@/lib/config';
import type { Category, ToolDefinition } from '@/types/tool';

const DATA_DIR = path.join(process.cwd(), 'data');
const TOOLS_DIR = path.join(DATA_DIR, 'tools');

function interpolateDeep<T>(value: T): T {
  if (typeof value === 'string') {
    return interpolateBrand(value) as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => interpolateDeep(item)) as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = interpolateDeep(v);
    }
    return out as T;
  }
  return value;
}

export function getAllCategories(): Category[] {
  const filePath = path.join(DATA_DIR, 'categories.json');
  const raw = fs.readFileSync(filePath, 'utf-8');
  return interpolateDeep(JSON.parse(raw) as Category[]);
}

export function getAllTools(): ToolDefinition[] {
  if (!fs.existsSync(TOOLS_DIR)) {
    return [];
  }
  const files = fs
    .readdirSync(TOOLS_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort();

  return files.map((file) => {
    const raw = fs.readFileSync(path.join(TOOLS_DIR, file), 'utf-8');
    return interpolateDeep(JSON.parse(raw) as ToolDefinition);
  });
}

export function toToolCardData(tool: ToolDefinition): ToolDefinition {
  return {
    ...tool,
    presets: {},
    defaults: {},
    guide: [],
    faqs: [],
  };
}

export function getAllToolSummaries(): ToolDefinition[] {
  return getAllTools().map(toToolCardData);
}

export function getToolBySlug(slug: string): ToolDefinition | null {
  const tools = getAllTools();
  return tools.find((tool) => tool.slug === slug) ?? null;
}

export function getRelatedTools(slug: string): ToolDefinition[] {
  const all = getAllTools();
  const current = all.find((t) => t.slug === slug);
  if (!current) {
    return all.slice(0, 4).map(toToolCardData);
  }
  const preferred = current.relatedSlugs
    .map((relSlug) => all.find((t) => t.slug === relSlug))
    .filter((t): t is ToolDefinition => Boolean(t));

  if (preferred.length >= 2) {
    return preferred.slice(0, 4).map(toToolCardData);
  }
  const sameCategory = all.filter(
    (t) =>
      t.slug !== slug &&
      !preferred.some((p) => p.slug === t.slug) &&
      (t.primaryCategory === current.primaryCategory ||
        t.categories.some((c) => current.categories.includes(c)))
  );
  const otherFallback = all.filter(
    (t) =>
      t.slug !== slug &&
      !preferred.some((p) => p.slug === t.slug) &&
      !sameCategory.some((s) => s.slug === t.slug)
  );
  return [...preferred, ...sameCategory, ...otherFallback].slice(0, 4).map(toToolCardData);
}
