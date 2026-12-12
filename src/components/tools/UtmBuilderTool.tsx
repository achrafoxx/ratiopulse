import { useMemo, useState } from 'react';
import { AlertCircle, Check, CheckCircle2, Copy, ExternalLink, RotateCcw } from 'lucide-react';
import {
  buildUtmUrl,
  formatUtmSummary,
  UTM_PRESETS,
  type UtmInput,
  type UtmPresetId,
} from '@/lib/calculators/utmBuilder';
import { siteConfig } from '@/lib/config';
import { copyToClipboard } from '@/lib/format';
import type { ToolDefinition } from '@/types/tool';

interface UtmBuilderToolProps {
  tool: ToolDefinition;
}

function buildInitialState(defaults: Record<string, number | string | boolean>): UtmInput {
  return {
    presetId: (defaults.presetId as UtmPresetId) || 'meta',
    baseUrl: String(defaults.baseUrl ?? `${siteConfig.url}/`),
    utmSource: String(defaults.utmSource ?? 'facebook'),
    utmMedium: String(defaults.utmMedium ?? 'paid_social'),
    utmCampaign: String(defaults.utmCampaign ?? 'q4_retargeting_offer'),
    utmTerm: String(defaults.utmTerm ?? ''),
    utmContent: String(defaults.utmContent ?? 'ugc_video_hook_1'),
    utmId: String(defaults.utmId ?? ''),
    enforceCleanFormat: Boolean(defaults.enforceCleanFormat ?? true),
  };
}

export default function UtmBuilderTool({ tool }: UtmBuilderToolProps) {
  const [form, setForm] = useState<UtmInput>(() => buildInitialState(tool.defaults));
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const result = useMemo(() => buildUtmUrl(form), [form]);
  const activePreset = UTM_PRESETS[form.presetId];

  const handlePresetChange = (presetId: UtmPresetId) => {
    const preset = UTM_PRESETS[presetId];
    if (!preset) return;
    setForm((prev) => ({
      ...prev,
      presetId,
      ...(presetId !== 'custom'
        ? {
            utmSource: preset.source,
            utmMedium: preset.medium,
            utmCampaign: preset.campaign,
            utmContent: preset.content,
          }
        : {}),
    }));
  };

  const handleReset = () => {
    setForm(buildInitialState(tool.defaults));
    setCopiedUrl(false);
    setCopiedSummary(false);
  };

  const handleCopyUrl = async () => {
    if (!result.finalUrl) return;
    const ok = await copyToClipboard(result.finalUrl);
    if (ok) {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    }
  };

  const handleCopySummary = async () => {
    const text = formatUtmSummary(result, siteConfig.brandName);
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    }
  };

  const inputClass =
    'mt-1.5 min-h-[42px] w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:ring-3 focus:ring-sky-600/15 focus:outline-none';

  return (
    <section
      aria-label="UTM Campaign URL Builder"
      className="rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900">
            GA4 Campaign Parameters &amp; Presets
          </h2>
          <p className="text-xs text-slate-500">
            Builds properly URL-encoded links aligned with Google Analytics 4 channels.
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
            onClick={handleCopySummary}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
          >
            {copiedSummary ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy Summary
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleCopyUrl}
            disabled={!result.isValid}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {copiedUrl ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                URL Copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy URL
              </>
            )}
          </button>
        </div>
      </div>

      <div className="space-y-6 p-4 sm:p-6">
        {/* Preset Pills */}
        <div className="min-w-0">
          <span className="block text-xs font-semibold text-slate-700">Quick Channel Presets</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {(Object.keys(UTM_PRESETS) as UtmPresetId[]).map((key) => {
              const active = form.presetId === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handlePresetChange(key)}
                  className={`min-h-[34px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {UTM_PRESETS[key].label}
                </button>
              );
            })}
          </div>
          {activePreset?.note && (
            <p className="mt-1.5 text-[11px] text-slate-500">{activePreset.note}</p>
          )}
        </div>

        {/* Inputs */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="min-w-0 sm:col-span-2">
            <label htmlFor="utm-base" className="block text-xs font-semibold text-slate-700">
              Destination Landing Page URL *
            </label>
            <input
              id="utm-base"
              type="url"
              value={form.baseUrl}
              onChange={(e) => setForm((p) => ({ ...p, baseUrl: e.target.value }))}
              placeholder={`${siteConfig.url}/landing-page`}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="utm-source" className="block text-xs font-semibold text-slate-700">
              Campaign Source (utm_source) *
            </label>
            <input
              id="utm-source"
              type="text"
              value={form.utmSource}
              onChange={(e) =>
                setForm((p) => ({ ...p, presetId: 'custom', utmSource: e.target.value }))
              }
              placeholder="facebook, google, tiktok, klaviyo"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="utm-medium" className="block text-xs font-semibold text-slate-700">
              Campaign Medium (utm_medium) *
            </label>
            <input
              id="utm-medium"
              type="text"
              value={form.utmMedium}
              onChange={(e) =>
                setForm((p) => ({ ...p, presetId: 'custom', utmMedium: e.target.value }))
              }
              placeholder="paid_social, cpc, email, influencer"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="utm-campaign" className="block text-xs font-semibold text-slate-700">
              Campaign Name (utm_campaign) *
            </label>
            <input
              id="utm-campaign"
              type="text"
              value={form.utmCampaign}
              onChange={(e) => setForm((p) => ({ ...p, utmCampaign: e.target.value }))}
              placeholder="black_friday_2026"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="utm-content" className="block text-xs font-semibold text-slate-700">
              Campaign Content (utm_content, optional)
            </label>
            <input
              id="utm-content"
              type="text"
              value={form.utmContent}
              onChange={(e) => setForm((p) => ({ ...p, utmContent: e.target.value }))}
              placeholder="video_hook_a, header_cta"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="utm-term" className="block text-xs font-semibold text-slate-700">
              Campaign Term (utm_term, optional)
            </label>
            <input
              id="utm-term"
              type="text"
              value={form.utmTerm}
              onChange={(e) => setForm((p) => ({ ...p, utmTerm: e.target.value }))}
              placeholder="keyword or audience name"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="utm-id" className="block text-xs font-semibold text-slate-700">
              Campaign ID (utm_id, optional GA4)
            </label>
            <input
              id="utm-id"
              type="text"
              value={form.utmId}
              onChange={(e) => setForm((p) => ({ ...p, utmId: e.target.value }))}
              placeholder="cmp_1042"
              className={inputClass}
            />
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={form.enforceCleanFormat}
            onChange={(e) => setForm((p) => ({ ...p, enforceCleanFormat: e.target.checked }))}
            className="h-4 w-4 rounded border-slate-300 text-slate-900"
          />
          Enforce Clean Lowercase &amp; Underscores (prevents GA4 case-split reporting)
        </label>

        {/* Validation & Final Generated URL */}
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {result.isValid ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Valid GA4 Tracking URL
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-800">
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Missing Required Fields
              </span>
            )}

            <span className="rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-800">
              GA4 Channel: {result.ga4ChannelGroup}
            </span>
          </div>

          {(result.errors.length > 0 || result.warnings.length > 0) && (
            <div className="space-y-1 text-xs">
              {result.errors.map((e) => (
                <p key={e} className="font-medium text-rose-700">
                  &bull; {e}
                </p>
              ))}
              {result.warnings.map((w) => (
                <p key={w} className="font-medium text-amber-700">
                  &bull; Tip: {w}
                </p>
              ))}
            </div>
          )}

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs break-all leading-relaxed text-emerald-300">
            {result.finalUrl || 'Enter a valid destination URL and required UTM parameters above.'}
          </div>

          {result.isValid && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="min-w-0 flex flex-wrap gap-1.5">
                {result.appliedParams.map((p) => (
                  <span
                    key={p.key}
                    className="max-w-full break-all rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-[11px] text-slate-700"
                  >
                    {p.key}=<strong>{p.value}</strong>
                  </span>
                ))}
              </div>
              <a
                href={result.finalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-sky-700 hover:underline"
              >
                Test Link
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
