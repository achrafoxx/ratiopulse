import { useMemo, useState, type ReactNode } from 'react';
import { Check, Copy, Globe, Monitor, RotateCcw, Smartphone } from 'lucide-react';
import { siteConfig } from '@/lib/config';
import {
  calculateSerpPreview,
  formatSerpSummary,
  type SerpMetrics,
  type SerpStatus,
} from '@/lib/calculators/serpPreview';
import { copyToClipboard } from '@/lib/format';
import type { ToolDefinition } from '@/types/tool';

interface SerpPreviewToolProps {
  tool: ToolDefinition;
}

interface FormState {
  title: string;
  description: string;
  url: string;
  siteName: string;
  boldKeywords: string;
  showDate: boolean;
  dateText: string;
}

function buildInitialState(defaults: Record<string, number | string | boolean>): FormState {
  return {
    title: String(defaults.title ?? ''),
    description: String(defaults.description ?? ''),
    url: String(defaults.url ?? ''),
    siteName: String(defaults.siteName ?? ''),
    boldKeywords: String(defaults.boldKeywords ?? ''),
    showDate: Boolean(defaults.showDate ?? false),
    dateText: String(defaults.dateText ?? 'Nov 24, 2026'),
  };
}

const STATUS_BADGE: Record<SerpStatus, { label: string; className: string; barClass: string }> = {
  'too-short': {
    label: 'Too Short',
    className: 'bg-amber-100 text-amber-800',
    barClass: 'bg-amber-400',
  },
  optimal: {
    label: 'Optimal',
    className: 'bg-emerald-100 text-emerald-800',
    barClass: 'bg-emerald-500',
  },
  'near-limit': {
    label: 'Near Cutoff',
    className: 'bg-sky-100 text-sky-800',
    barClass: 'bg-sky-500',
  },
  truncated: {
    label: 'Truncated (...)',
    className: 'bg-rose-100 text-rose-800',
    barClass: 'bg-rose-500',
  },
};

function renderHighlightedText(text: string, keywords: string[]): ReactNode {
  if (!text || keywords.length === 0) {
    return text;
  }
  const escaped = keywords.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);
  return parts.map((part, i) => {
    const isMatch = keywords.some((k) => k.toLowerCase() === part.toLowerCase());
    return isMatch ? (
      <strong key={i} className="font-semibold text-slate-800">
        {part}
      </strong>
    ) : (
      <span key={i}>{part}</span>
    );
  });
}

function PixelMeter({ label, metrics }: { label: string; metrics: SerpMetrics }) {
  const badge = STATUS_BADGE[metrics.status];
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="min-w-0 text-xs font-semibold text-slate-700">{label}</span>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${badge.className}`}>
          {badge.label}
        </span>
      </div>
      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          style={{ width: `${metrics.utilizationPercent}%` }}
          className={`h-full transition-all duration-150 ${badge.barClass}`}
        />
      </div>
      <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] font-medium tabular-nums text-slate-500">
        <span className="whitespace-nowrap">
          {metrics.pixelWidth} / {metrics.maxPixels} px
        </span>
        <span className="whitespace-nowrap">{metrics.charCount} chars</span>
      </div>
    </div>
  );
}

export default function SerpPreviewTool({ tool }: SerpPreviewToolProps) {
  const [form, setForm] = useState<FormState>(() => buildInitialState(tool.defaults));
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => calculateSerpPreview(form), [form]);

  const activeTitleMetrics = device === 'desktop' ? result.desktopTitle : result.mobileTitle;
  const activeDescMetrics =
    device === 'desktop' ? result.desktopDescription : result.mobileDescription;

  const handleReset = () => {
    setForm(buildInitialState(tool.defaults));
    setCopied(false);
  };

  const handleCopy = async () => {
    const summary = formatSerpSummary(form, result, siteConfig.brandName);
    const ok = await copyToClipboard(summary);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section
      aria-label="Google SERP Title and Meta Preview Tool"
      className="rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900">
            Live SERP Snippet &amp; Pixel Checker
          </h2>
          <p className="text-xs text-slate-500">
            Measures Arial pixel widths in real time for Google Desktop &amp; Mobile.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy Summary
              </>
            )}
          </button>
        </div>
      </div>

      <div className="space-y-6 p-4 sm:p-6">
        {/* Inputs */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="min-w-0 sm:col-span-2">
            <label htmlFor="serp-title" className="block text-xs font-semibold text-slate-700">
              SEO Title Tag
            </label>
            <input
              id="serp-title"
              type="text"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Enter your page title tag..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="serp-desc" className="block text-xs font-semibold text-slate-700">
              Meta Description
            </label>
            <textarea
              id="serp-desc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Write a clear, clickable meta description..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="serp-url" className="block text-xs font-semibold text-slate-700">
              Page URL
            </label>
            <input
              id="serp-url"
              type="url"
              value={form.url}
              onChange={(e) => setForm((p) => ({ ...p, url: e.target.value }))}
              placeholder={`${siteConfig.url}/tools/calculator`}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="serp-site" className="block text-xs font-semibold text-slate-700">
              Brand / Site Name
            </label>
            <input
              id="serp-site"
              type="text"
              value={form.siteName}
              onChange={(e) => setForm((p) => ({ ...p, siteName: e.target.value }))}
              placeholder={siteConfig.brandName}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="serp-keywords" className="block text-xs font-semibold text-slate-700">
              Bolded Keywords (comma-separated)
            </label>
            <input
              id="serp-keywords"
              type="text"
              value={form.boldKeywords}
              onChange={(e) => setForm((p) => ({ ...p, boldKeywords: e.target.value }))}
              placeholder="profit calculator, referral fees"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
            />
          </div>

          <div className="min-w-0 flex flex-wrap items-center gap-3 sm:items-end">
            <label className="flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={form.showDate}
                onChange={(e) => setForm((p) => ({ ...p, showDate: e.target.checked }))}
                className="h-4 w-4 rounded border-slate-300 text-slate-900"
              />
              Show Date Prefix
            </label>
            {form.showDate && (
              <input
                type="text"
                aria-label="Date prefix"
                value={form.dateText}
                onChange={(e) => setForm((p) => ({ ...p, dateText: e.target.value }))}
                className="min-h-[40px] w-32 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            )}
          </div>
        </div>

        {/* Pixel Meters */}
        <div className="grid gap-3 sm:grid-cols-2">
          <PixelMeter
            label={device === 'desktop' ? 'Desktop Title Width' : 'Mobile Title Width'}
            metrics={activeTitleMetrics}
          />
          <PixelMeter
            label={device === 'desktop' ? 'Desktop Description Width' : 'Mobile Description Width'}
            metrics={activeDescMetrics}
          />
        </div>

        {/* Live Google Snippet Preview */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Live Google Search Preview ({device})
            </span>
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setDevice('desktop')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                  device === 'desktop'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                Desktop
              </button>
              <button
                type="button"
                onClick={() => setDevice('mobile')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                  device === 'mobile'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                Mobile
              </button>
            </div>
          </div>

          <div
            className={`min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 ${
              device === 'mobile' ? 'mx-auto max-w-[380px]' : 'max-w-[650px]'
            }`}
          >
            {/* Site Name + Breadcrumb */}
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-slate-600">
                <Globe className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[14px] leading-tight font-normal text-[#202124]">
                  {result.siteNameDisplay}
                </p>
                <p className="truncate text-[12px] leading-tight text-[#4d5156]">
                  {result.breadcrumbUrl}
                </p>
              </div>
            </div>

            {/* Result Title */}
            <h3 className="mt-2 break-words font-[Arial,sans-serif] text-[19px] leading-[1.3] font-normal text-[#1a0dab] sm:text-[20px]">
              {activeTitleMetrics.truncatedText || 'Enter an SEO title above to preview'}
            </h3>

            {/* Result Description */}
            <p className="mt-1.5 break-words font-[Arial,sans-serif] text-[14px] leading-[1.58] text-[#4d5156]">
              {form.showDate && (
                <span className="text-[#70757a]">
                  {form.dateText.trim() || 'Nov 24, 2026'} &mdash;{' '}
                </span>
              )}
              {activeDescMetrics.truncatedText
                ? renderHighlightedText(activeDescMetrics.truncatedText, result.keywordsList)
                : 'Enter a meta description above to preview how Google displays your snippet.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
