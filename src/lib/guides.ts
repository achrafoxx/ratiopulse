import fs from 'node:fs';
import path from 'node:path';
import { interpolateBrand } from '@/lib/config';
import type { EditorialGuide } from '@/types/guide';

const GUIDES_DIR = path.join(process.cwd(), 'data', 'guides');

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

export function getAllGuides(): EditorialGuide[] {
  if (!fs.existsSync(GUIDES_DIR)) {
    return [];
  }
  const files = fs
    .readdirSync(GUIDES_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort();

  return files.map((file) => {
    const raw = fs.readFileSync(path.join(GUIDES_DIR, file), 'utf-8');
    return interpolateDeep(JSON.parse(raw) as EditorialGuide);
  });
}

export function getAllGuideSummaries(): EditorialGuide[] {
  return getAllGuides().map((g) => ({
    ...g,
    sections: [],
    faqs: [],
  }));
}

export function getGuideBySlug(slug: string): EditorialGuide | null {
  return getAllGuides().find((g) => g.slug === slug) ?? null;
}
