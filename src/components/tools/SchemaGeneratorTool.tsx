import { useMemo, useState } from 'react';
import { AlertCircle, Check, CheckCircle2, Copy, Plus, RotateCcw, Trash2 } from 'lucide-react';
import {
  buildSchemaOutput,
  type ArticleSchemaInput,
  type FaqRow,
  type LocalBusinessSchemaInput,
  type ProductSchemaInput,
  type SchemaType,
} from '@/lib/calculators/schemaGenerator';
import { siteConfig } from '@/lib/config';
import { copyToClipboard } from '@/lib/format';
import type { ToolDefinition } from '@/types/tool';

interface SchemaGeneratorToolProps {
  tool: ToolDefinition;
}

const SCHEMA_TABS: Array<{ id: SchemaType; label: string }> = [
  { id: 'FAQPage', label: 'FAQPage' },
  { id: 'Product', label: 'Product' },
  { id: 'Article', label: 'Article' },
  { id: 'LocalBusiness', label: 'LocalBusiness' },
];

const INITIAL_FAQS: FaqRow[] = [
  {
    question: 'Do you offer free shipping across the United States?',
    answer: 'Yes, all US orders over $75 qualify for free standard USPS or UPS ground shipping.',
  },
  {
    question: 'What is your 30-day return policy?',
    answer: 'Unused items in original packaging can be returned within 30 days for a full refund.',
  },
];

const INITIAL_PRODUCT: ProductSchemaInput = {
  name: 'Stainless Steel Travel Tumbler (24 oz)',
  description: 'Double-wall vacuum insulated tumbler built to keep coffee hot for 12 hours.',
  brand: siteConfig.brandName,
  sku: 'TUMB-24-BLK',
  imageUrl: `${siteConfig.url}/images/tumbler.jpg`,
  productUrl: `${siteConfig.url}/products/travel-tumbler`,
  price: '34.99',
  currency: 'USD',
  availability: 'InStock',
  ratingValue: '4.8',
  reviewCount: '142',
};

const INITIAL_ARTICLE: ArticleSchemaInput = {
  headline: 'How US E-commerce Sellers Can Lower Payment Processing Fees in 2026',
  description: 'A practical breakdown of Shopify Payments, Stripe ACH caps, and PayPal rates.',
  url: `${siteConfig.url}/guides/lower-processing-fees`,
  imageUrl: `${siteConfig.url}/images/guide-cover.jpg`,
  authorName: 'Jordan Lee',
  authorType: 'Person',
  publisherName: siteConfig.brandName,
  publisherLogoUrl: `${siteConfig.url}/favicon.svg`,
  datePublished: '2026-11-24',
  dateModified: '2026-11-24',
};

const INITIAL_LOCAL: LocalBusinessSchemaInput = {
  name: 'Summit Bookkeeping & Tax LLC',
  businessType: 'AccountingService',
  url: siteConfig.url,
  telephone: '+1-512-555-0194',
  priceRange: '$$',
  streetAddress: '401 Congress Ave, Suite 1540',
  addressLocality: 'Austin',
  addressRegion: 'TX',
  postalCode: '78701',
  addressCountry: 'US',
  openingHours: 'Mo-Fr 09:00-17:00',
};

export default function SchemaGeneratorTool({ tool }: SchemaGeneratorToolProps) {
  const initialType = (tool.defaults.type as SchemaType) || 'FAQPage';
  const [schemaType, setSchemaType] = useState<SchemaType>(initialType);
  const [faqs, setFaqs] = useState<FaqRow[]>(INITIAL_FAQS);
  const [product, setProduct] = useState<ProductSchemaInput>(INITIAL_PRODUCT);
  const [article, setArticle] = useState<ArticleSchemaInput>(INITIAL_ARTICLE);
  const [localBusiness, setLocalBusiness] = useState<LocalBusinessSchemaInput>(INITIAL_LOCAL);
  const [wrapScriptTag, setWrapScriptTag] = useState(true);
  const [copied, setCopied] = useState(false);

  const output = useMemo(
    () =>
      buildSchemaOutput({
        type: schemaType,
        faqs,
        product,
        article,
        localBusiness,
      }),
    [schemaType, faqs, product, article, localBusiness]
  );

  const codeToDisplay = wrapScriptTag ? output.scriptTag : output.jsonLd;

  const handleReset = () => {
    setSchemaType(initialType);
    setFaqs(INITIAL_FAQS);
    setProduct(INITIAL_PRODUCT);
    setArticle(INITIAL_ARTICLE);
    setLocalBusiness(INITIAL_LOCAL);
    setWrapScriptTag(true);
    setCopied(false);
  };

  const handleCopy = async () => {
    const ok = await copyToClipboard(codeToDisplay);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const inputClass =
    'mt-1 min-h-[40px] w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:ring-3 focus:ring-sky-600/15 focus:outline-none';
  const selectClass =
    'ui-select mt-1 min-h-[40px] w-full min-w-0 truncate rounded-lg border border-slate-300 bg-white py-2 pl-3 text-sm font-medium text-slate-900 focus:border-sky-600 focus:ring-3 focus:ring-sky-600/15 focus:outline-none';

  return (
    <section
      aria-label="JSON-LD Schema Markup Generator"
      className="rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900">
            Select Schema Type &amp; Edit Properties
          </h2>
          <p className="text-xs text-slate-500">
            Outputs clean, Google-compliant JSON-LD structured data.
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
                Copy JSON-LD
              </>
            )}
          </button>
        </div>
      </div>

      {/* Schema Type Tabs */}
      <div className="border-b border-slate-200 bg-slate-50/70 px-4 py-3 sm:px-6">
        <div role="tablist" aria-label="Schema.org types" className="flex flex-wrap gap-2">
          {SCHEMA_TABS.map((tab) => {
            const active = schemaType === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSchemaType(tab.id)}
                className={`min-h-[34px] rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 p-4 sm:p-6 xl:grid-cols-12">
        {/* Left: Form Builder */}
        <div className="min-w-0 space-y-4 xl:col-span-6">
          {schemaType === 'FAQPage' && (
            <div className="space-y-4">
              {faqs.map((row, idx) => (
                <div
                  key={idx}
                  className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/60 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">Question #{idx + 1}</span>
                    {faqs.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setFaqs((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label={`Remove question ${idx + 1}`}
                        className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Remove
                      </button>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor={`faq-q-${idx}`}
                      className="block text-xs font-semibold text-slate-600"
                    >
                      Question
                    </label>
                    <input
                      id={`faq-q-${idx}`}
                      type="text"
                      value={row.question}
                      onChange={(e) =>
                        setFaqs((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, question: e.target.value } : item
                          )
                        )
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`faq-a-${idx}`}
                      className="block text-xs font-semibold text-slate-600"
                    >
                      Answer
                    </label>
                    <textarea
                      id={`faq-a-${idx}`}
                      rows={2}
                      value={row.answer}
                      onChange={(e) =>
                        setFaqs((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, answer: e.target.value } : item
                          )
                        )
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setFaqs((prev) => [...prev, { question: '', answer: '' }])}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add FAQ Pair
              </button>
            </div>
          )}

          {schemaType === 'Product' && (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="prod-name" className="block text-xs font-semibold text-slate-700">
                  Product Name *
                </label>
                <input
                  id="prod-name"
                  type="text"
                  value={product.name}
                  onChange={(e) => setProduct((p) => ({ ...p, name: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="prod-desc" className="block text-xs font-semibold text-slate-700">
                  Description
                </label>
                <textarea
                  id="prod-desc"
                  rows={2}
                  value={product.description}
                  onChange={(e) => setProduct((p) => ({ ...p, description: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="prod-brand" className="block text-xs font-semibold text-slate-700">
                  Brand
                </label>
                <input
                  id="prod-brand"
                  type="text"
                  value={product.brand}
                  onChange={(e) => setProduct((p) => ({ ...p, brand: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="prod-sku" className="block text-xs font-semibold text-slate-700">
                  SKU
                </label>
                <input
                  id="prod-sku"
                  type="text"
                  value={product.sku}
                  onChange={(e) => setProduct((p) => ({ ...p, sku: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="prod-price" className="block text-xs font-semibold text-slate-700">
                  Price (USD) *
                </label>
                <input
                  id="prod-price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={product.price}
                  onChange={(e) => setProduct((p) => ({ ...p, price: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div className="min-w-0">
                <label htmlFor="prod-avail" className="block text-xs font-semibold text-slate-700">
                  Availability
                </label>
                <select
                  id="prod-avail"
                  value={product.availability}
                  onChange={(e) =>
                    setProduct((p) => ({
                      ...p,
                      availability: e.target.value as ProductSchemaInput['availability'],
                    }))
                  }
                  className={selectClass}
                >
                  <option value="InStock">InStock</option>
                  <option value="OutOfStock">OutOfStock</option>
                  <option value="PreOrder">PreOrder</option>
                </select>
              </div>
              <div>
                <label htmlFor="prod-rating" className="block text-xs font-semibold text-slate-700">
                  Rating (1–5, optional)
                </label>
                <input
                  id="prod-rating"
                  type="text"
                  value={product.ratingValue}
                  onChange={(e) => setProduct((p) => ({ ...p, ratingValue: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="prod-reviews" className="block text-xs font-semibold text-slate-700">
                  Review Count (optional)
                </label>
                <input
                  id="prod-reviews"
                  type="text"
                  value={product.reviewCount}
                  onChange={(e) => setProduct((p) => ({ ...p, reviewCount: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="prod-image" className="block text-xs font-semibold text-slate-700">
                  Image URL
                </label>
                <input
                  id="prod-image"
                  type="url"
                  value={product.imageUrl}
                  onChange={(e) => setProduct((p) => ({ ...p, imageUrl: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="prod-url" className="block text-xs font-semibold text-slate-700">
                  Product Offer URL
                </label>
                <input
                  id="prod-url"
                  type="url"
                  value={product.productUrl}
                  onChange={(e) => setProduct((p) => ({ ...p, productUrl: e.target.value }))}
                  className={inputClass}
                />
              </div>
            </div>
          )}

          {schemaType === 'Article' && (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="art-headline" className="block text-xs font-semibold text-slate-700">
                  Headline *
                </label>
                <input
                  id="art-headline"
                  type="text"
                  value={article.headline}
                  onChange={(e) => setArticle((p) => ({ ...p, headline: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="art-desc" className="block text-xs font-semibold text-slate-700">
                  Article Summary
                </label>
                <textarea
                  id="art-desc"
                  rows={2}
                  value={article.description}
                  onChange={(e) => setArticle((p) => ({ ...p, description: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="art-author" className="block text-xs font-semibold text-slate-700">
                  Author Name *
                </label>
                <input
                  id="art-author"
                  type="text"
                  value={article.authorName}
                  onChange={(e) => setArticle((p) => ({ ...p, authorName: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="art-pub" className="block text-xs font-semibold text-slate-700">
                  Publisher Name
                </label>
                <input
                  id="art-pub"
                  type="text"
                  value={article.publisherName}
                  onChange={(e) => setArticle((p) => ({ ...p, publisherName: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="art-date-pub" className="block text-xs font-semibold text-slate-700">
                  Date Published *
                </label>
                <input
                  id="art-date-pub"
                  type="date"
                  value={article.datePublished}
                  onChange={(e) => setArticle((p) => ({ ...p, datePublished: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="art-date-mod" className="block text-xs font-semibold text-slate-700">
                  Date Modified
                </label>
                <input
                  id="art-date-mod"
                  type="date"
                  value={article.dateModified}
                  onChange={(e) => setArticle((p) => ({ ...p, dateModified: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="art-url" className="block text-xs font-semibold text-slate-700">
                  Canonical Article URL
                </label>
                <input
                  id="art-url"
                  type="url"
                  value={article.url}
                  onChange={(e) => setArticle((p) => ({ ...p, url: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="art-img" className="block text-xs font-semibold text-slate-700">
                  Featured Image URL
                </label>
                <input
                  id="art-img"
                  type="url"
                  value={article.imageUrl}
                  onChange={(e) => setArticle((p) => ({ ...p, imageUrl: e.target.value }))}
                  className={inputClass}
                />
              </div>
            </div>
          )}

          {schemaType === 'LocalBusiness' && (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="lb-name" className="block text-xs font-semibold text-slate-700">
                  Business Name *
                </label>
                <input
                  id="lb-name"
                  type="text"
                  value={localBusiness.name}
                  onChange={(e) => setLocalBusiness((p) => ({ ...p, name: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="lb-type" className="block text-xs font-semibold text-slate-700">
                  Schema Subtype
                </label>
                <input
                  id="lb-type"
                  type="text"
                  value={localBusiness.businessType}
                  onChange={(e) =>
                    setLocalBusiness((p) => ({ ...p, businessType: e.target.value }))
                  }
                  placeholder="LocalBusiness, Dentist, Store..."
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="lb-phone" className="block text-xs font-semibold text-slate-700">
                  Phone Number
                </label>
                <input
                  id="lb-phone"
                  type="text"
                  value={localBusiness.telephone}
                  onChange={(e) => setLocalBusiness((p) => ({ ...p, telephone: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="lb-price" className="block text-xs font-semibold text-slate-700">
                  Price Range
                </label>
                <input
                  id="lb-price"
                  type="text"
                  value={localBusiness.priceRange}
                  onChange={(e) => setLocalBusiness((p) => ({ ...p, priceRange: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="lb-street" className="block text-xs font-semibold text-slate-700">
                  Street Address *
                </label>
                <input
                  id="lb-street"
                  type="text"
                  value={localBusiness.streetAddress}
                  onChange={(e) =>
                    setLocalBusiness((p) => ({ ...p, streetAddress: e.target.value }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="lb-city" className="block text-xs font-semibold text-slate-700">
                  City *
                </label>
                <input
                  id="lb-city"
                  type="text"
                  value={localBusiness.addressLocality}
                  onChange={(e) =>
                    setLocalBusiness((p) => ({ ...p, addressLocality: e.target.value }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="lb-state" className="block text-xs font-semibold text-slate-700">
                  State (US) *
                </label>
                <input
                  id="lb-state"
                  type="text"
                  value={localBusiness.addressRegion}
                  onChange={(e) =>
                    setLocalBusiness((p) => ({ ...p, addressRegion: e.target.value }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="lb-zip" className="block text-xs font-semibold text-slate-700">
                  ZIP Code
                </label>
                <input
                  id="lb-zip"
                  type="text"
                  value={localBusiness.postalCode}
                  onChange={(e) => setLocalBusiness((p) => ({ ...p, postalCode: e.target.value }))}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="lb-hours" className="block text-xs font-semibold text-slate-700">
                  Opening Hours
                </label>
                <input
                  id="lb-hours"
                  type="text"
                  value={localBusiness.openingHours}
                  onChange={(e) =>
                    setLocalBusiness((p) => ({ ...p, openingHours: e.target.value }))
                  }
                  className={inputClass}
                />
              </div>
            </div>
          )}
        </div>

        {/* Right: Output Code + Validation */}
        <div className="min-w-0 flex flex-col space-y-3 xl:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {output.isValid ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Valid JSON-LD
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-800">
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Missing Required Fields
              </span>
            )}

            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={wrapScriptTag}
                onChange={(e) => setWrapScriptTag(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-slate-900"
              />
              Wrap in &lt;script&gt; tag
            </label>
          </div>

          {(output.errors.length > 0 || output.warnings.length > 0) && (
            <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
              {output.errors.map((err) => (
                <p key={err} className="font-medium text-rose-700">
                  &bull; {err}
                </p>
              ))}
              {output.warnings.map((warn) => (
                <p key={warn} className="font-medium text-amber-700">
                  &bull; Tip: {warn}
                </p>
              ))}
            </div>
          )}

          <div className="min-w-0 flex-1 overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-2 text-[11px] font-semibold text-slate-400">
              <span>JSON-LD Output ({schemaType})</span>
              <span>application/ld+json</span>
            </div>
            <pre className="max-h-[430px] overflow-auto p-4 font-mono text-xs leading-relaxed text-sky-200">
              <code>{codeToDisplay}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
