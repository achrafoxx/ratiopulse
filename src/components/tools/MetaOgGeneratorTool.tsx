import { useMemo, useState } from 'react';
import { AlertTriangle, Check, Copy, Image as ImageIcon, RotateCcw } from 'lucide-react';
import {
  buildMetaOgOutput,
  type MetaOgInput,
  type OgType,
  type TwitterCardType,
} from '@/lib/calculators/metaOgGenerator';
import { copyToClipboard } from '@/lib/format';
import type { ToolDefinition } from '@/types/tool';

interface MetaOgGeneratorToolProps {
  tool: ToolDefinition;
}

function buildInitialState(defaults: Record<string, number | string | boolean>): MetaOgInput {
  return {
    title: String(defaults.title ?? ''),
    description: String(defaults.description ?? ''),
    canonicalUrl: String(defaults.canonicalUrl ?? ''),
    siteName: String(defaults.siteName ?? ''),
    ogType: (['website', 'article', 'product'].includes(String(defaults.ogType))
      ? String(defaults.ogType)
      : 'website') as OgType,
    ogImageUrl: String(defaults.ogImageUrl ?? ''),
    ogImageAlt: String(defaults.ogImageAlt ?? ''),
    twitterCard: (defaults.twitterCard === 'summary'
      ? 'summary'
      : 'summary_large_image') as TwitterCardType,
    twitterHandle: String(defaults.twitterHandle ?? ''),
    locale: String(defaults.locale ?? 'en_US'),
  };
}

export default function MetaOgGeneratorTool({ tool }: MetaOgGeneratorToolProps) {
  const [form, setForm] = useState<MetaOgInput>(() => buildInitialState(tool.defaults));
  const [previewPlatform, setPreviewPlatform] = useState<'facebook' | 'x'>('facebook');
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => buildMetaOgOutput(form), [form]);

  const handleReset = () => {
    setForm(buildInitialState(tool.defaults));
    setCopied(false);
  };

  const handleCopy = async () => {
    const ok = await copyToClipboard(output.htmlSnippet);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const inputClass =
    'mt-1.5 min-h-[42px] w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:ring-3 focus:ring-sky-600/15 focus:outline-none';
  const selectClass =
    'ui-select mt-1.5 min-h-[42px] w-full min-w-0 truncate rounded-lg border border-slate-300 bg-white py-2 pl-3 text-sm font-medium text-slate-900 focus:border-sky-600 focus:ring-3 focus:ring-sky-600/15 focus:outline-none';

  return (
    <section
      aria-label="Meta Tag and Open Graph Social Preview Generator"
      className="rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900">
            SEO Meta, Open Graph &amp; Social Card Builder
          </h2>
          <p className="text-xs text-slate-500">
            Preview Facebook, LinkedIn, and X share cards while generating escaped HTML head tags.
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
                Copy HTML Tags
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid gap-6 p-4 sm:p-6 xl:grid-cols-12">
        {/* Left: Form */}
        <div className="min-w-0 space-y-4 xl:col-span-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <label htmlFor="og-title" className="block text-xs font-semibold text-slate-700">
                Page Title (&lt;title&gt; &amp; og:title)
              </label>
              <span
                className={`shrink-0 whitespace-nowrap text-[11px] font-semibold tabular-nums ${
                  output.titleLength > 60 ? 'text-rose-600' : 'text-slate-500'
                }`}
              >
                {output.titleLength} / 60 chars
              </span>
            </div>
            <input
              id="og-title"
              type="text"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              className={inputClass}
            />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <label htmlFor="og-desc" className="block text-xs font-semibold text-slate-700">
                Meta Description (description &amp; og:description)
              </label>
              <span
                className={`shrink-0 whitespace-nowrap text-[11px] font-semibold tabular-nums ${
                  output.descriptionLength > 160 ? 'text-rose-600' : 'text-slate-500'
                }`}
              >
                {output.descriptionLength} / 160 chars
              </span>
            </div>
            <textarea
              id="og-desc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="og-url" className="block text-xs font-semibold text-slate-700">
                Canonical URL (og:url)
              </label>
              <input
                id="og-url"
                type="url"
                value={form.canonicalUrl}
                onChange={(e) => setForm((p) => ({ ...p, canonicalUrl: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="og-site" className="block text-xs font-semibold text-slate-700">
                Site Name (og:site_name)
              </label>
              <input
                id="og-site"
                type="text"
                value={form.siteName}
                onChange={(e) => setForm((p) => ({ ...p, siteName: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div className="min-w-0">
              <label htmlFor="og-type" className="block text-xs font-semibold text-slate-700">
                og:type
              </label>
              <select
                id="og-type"
                value={form.ogType}
                onChange={(e) => setForm((p) => ({ ...p, ogType: e.target.value as OgType }))}
                className={selectClass}
              >
                <option value="website">website</option>
                <option value="article">article</option>
                <option value="product">product</option>
              </select>
            </div>
            <div className="min-w-0">
              <label htmlFor="og-card" className="block text-xs font-semibold text-slate-700">
                X / Twitter Card Type
              </label>
              <select
                id="og-card"
                value={form.twitterCard}
                onChange={(e) =>
                  setForm((p) => ({ ...p, twitterCard: e.target.value as TwitterCardType }))
                }
                className={selectClass}
              >
                <option value="summary_large_image">summary_large_image</option>
                <option value="summary">summary (Compact)</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="og-img" className="block text-xs font-semibold text-slate-700">
                OG Image URL (1200×630px HTTPS)
              </label>
              <input
                id="og-img"
                type="url"
                value={form.ogImageUrl}
                onChange={(e) => setForm((p) => ({ ...p, ogImageUrl: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="og-alt" className="block text-xs font-semibold text-slate-700">
                OG Image Alt Text
              </label>
              <input
                id="og-alt"
                type="text"
                value={form.ogImageAlt}
                onChange={(e) => setForm((p) => ({ ...p, ogImageAlt: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="og-handle" className="block text-xs font-semibold text-slate-700">
                X / Twitter @Handle
              </label>
              <input
                id="og-handle"
                type="text"
                value={form.twitterHandle}
                onChange={(e) => setForm((p) => ({ ...p, twitterHandle: e.target.value }))}
                placeholder="@yourbrand"
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {/* Right: Live Social Preview + HTML Code */}
        <div className="min-w-0 flex flex-col space-y-4 xl:col-span-6">
          {/* Social Card Preview */}
          <div className="min-w-0 rounded-xl border border-slate-200 bg-slate-50/80 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Live Social Share Preview
              </span>
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => setPreviewPlatform('facebook')}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    previewPlatform === 'facebook'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Facebook / LinkedIn
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewPlatform('x')}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    previewPlatform === 'x'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  X / Twitter
                </button>
              </div>
            </div>

            {previewPlatform === 'facebook' ? (
              <div className="overflow-hidden rounded-lg border border-slate-300 bg-white">
                <div className="flex aspect-[1.91/1] w-full flex-col items-center justify-center bg-gradient-to-br from-slate-800 via-slate-900 to-sky-950 p-4 text-center text-white">
                  <ImageIcon className="h-8 w-8 text-sky-400" aria-hidden="true" />
                  <p className="mt-2 text-xs font-semibold text-sky-200">
                    1200 &times; 630 Open Graph Preview
                  </p>
                  <p className="mt-1 max-w-full truncate px-2 text-[11px] text-slate-400">
                    {form.ogImageUrl || 'No og:image URL set'}
                  </p>
                </div>
                <div className="border-t border-slate-200 bg-[#f0f2f5] px-3.5 py-3">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                    {output.displayDomain}
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-sm font-bold text-slate-900">
                    {form.title || 'Your Page Title Appears Here'}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">
                    {form.description || 'Your meta description preview appears here.'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-slate-300 bg-white">
                {form.twitterCard === 'summary_large_image' ? (
                  <>
                    <div className="relative flex aspect-[1.91/1] w-full flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-4 text-center text-white">
                      <ImageIcon className="h-7 w-7 text-indigo-300" aria-hidden="true" />
                      <p className="mt-1.5 text-xs font-semibold text-indigo-200">
                        X Large Image Card (1.91:1)
                      </p>
                      <span className="absolute right-3 bottom-2.5 left-3 truncate rounded bg-black/70 px-2.5 py-1 text-left text-xs font-semibold text-white">
                        {form.title || 'Page Title'}
                      </span>
                    </div>
                    <div className="px-3.5 py-2 text-xs text-slate-500">
                      From <span className="font-medium text-slate-700">{output.displayDomain}</span>
                    </div>
                  </>
                ) : (
                  <div className="flex items-stretch">
                    <div className="flex w-24 shrink-0 items-center justify-center bg-slate-900 text-sky-400">
                      <ImageIcon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1 p-3">
                      <p className="text-[11px] text-slate-500">{output.displayDomain}</p>
                      <p className="truncate text-sm font-bold text-slate-900">
                        {form.title || 'Page Title'}
                      </p>
                      <p className="line-clamp-2 text-xs text-slate-600">
                        {form.description || 'Meta description summary.'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {output.warnings.length > 0 && (
            <div className="space-y-1.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              {output.warnings.map((w) => (
                <div key={w} className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <span>{w}</span>
                </div>
              ))}
            </div>
          )}

          {/* HTML Code Output */}
          <div className="min-w-0 overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-2 text-[11px] font-semibold text-slate-400">
              <span>HTML &lt;head&gt; Tags</span>
              <span>Ready to Paste</span>
            </div>
            <pre className="max-h-[250px] overflow-auto p-4 font-mono text-xs leading-relaxed text-sky-200">
              <code>{output.htmlSnippet}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
