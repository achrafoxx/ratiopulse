import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Calculator, ChevronDown, Menu, X } from 'lucide-react';
import { siteConfig } from '@/lib/config';

interface NavGroup {
  title: string;
  items: Array<{ href: string; label: string }>;
}

const CALCULATOR_GROUPS: NavGroup[] = [
  {
    title: 'E-commerce',
    items: [
      { href: '/tools/tiktok-shop-profit-calculator', label: 'TikTok Shop Profit' },
      { href: '/tools/shopify-fee-calculator', label: 'Shopify Fee & Margin' },
      { href: '/tools/amazon-fba-profit-calculator', label: 'Amazon FBA & FBM' },
      { href: '/tools/etsy-seller-fee-calculator', label: 'Etsy Seller Fees' },
      { href: '/tools/dropshipping-profit-calculator', label: 'Dropshipping & CPA' },
    ],
  },
  {
    title: 'Marketing & Ads',
    items: [
      { href: '/tools/roas-break-even-calculator', label: 'ROAS & Break-Even' },
      { href: '/tools/ltv-cac-ratio-calculator', label: 'LTV to CAC Ratio' },
      { href: '/tools/cpm-cpc-funnel-calculator', label: 'CPM, CPC & Funnel' },
      { href: '/tools/email-marketing-roi-calculator', label: 'Email Marketing ROI' },
      { href: '/tools/utm-builder-generator', label: 'GA4 UTM URL Builder' },
    ],
  },
  {
    title: 'Freelance & US Tax',
    items: [
      { href: '/tools/1099-self-employment-tax-calculator', label: '1099 Self-Employment Tax' },
      { href: '/tools/quarterly-estimated-tax-calculator', label: 'Quarterly Tax & Safe Harbor' },
      { href: '/tools/freelance-hourly-rate-calculator', label: 'Freelance Hourly Rate' },
      { href: '/tools/stripe-paypal-fee-calculator', label: 'Stripe & PayPal Fees' },
    ],
  },
  {
    title: 'SEO Tools',
    items: [
      { href: '/tools/google-serp-preview-tool', label: 'Google SERP Pixel Checker' },
      { href: '/tools/meta-tag-og-generator', label: 'Meta Tag & OG Preview' },
      { href: '/tools/schema-markup-generator', label: 'JSON-LD Schema Generator' },
      { href: '/tools/robots-txt-generator', label: 'Robots.txt & Meta Robots' },
    ],
  },
];

const PRIMARY_LINKS = [
  { href: '/guides', label: 'Guides' },
  { href: '/#calculators', label: 'All Tools' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export default function Header() {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopMenuOpen, setDesktopMenuOpen] = useState(false);
  const [openMobileGroup, setOpenMobileGroup] = useState<string | null>('E-commerce');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleRouteDone = () => {
      setMobileOpen(false);
      setDesktopMenuOpen(false);
    };
    router.events.on('routeChangeComplete', handleRouteDone);
    return () => {
      router.events.off('routeChangeComplete', handleRouteDone);
    };
  }, [router.events]);

  useEffect(() => {
    if (!desktopMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDesktopMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDesktopMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [desktopMenuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-slate-900 transition-opacity hover:opacity-85"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white shadow-xs">
            <Calculator className="h-5 w-5 text-sky-400" aria-hidden="true" />
          </span>
          <span className="text-lg font-bold tracking-tight">{siteConfig.brandName}</span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-6 md:flex">
          {/* Organized Calculators Mega-Dropdown */}
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setDesktopMenuOpen((prev) => !prev)}
              aria-expanded={desktopMenuOpen}
              aria-haspopup="true"
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                desktopMenuOpen
                  ? 'bg-slate-100 text-slate-900'
                  : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span>Calculators</span>
              <ChevronDown
                className={`h-4 w-4 text-slate-500 transition-transform duration-150 ${
                  desktopMenuOpen ? 'rotate-180 text-slate-900' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {desktopMenuOpen && (
              <div
                role="menu"
                aria-label="Calculators by category"
                className="absolute right-0 mt-2.5 w-[680px] max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200 bg-white p-5 shadow-xl lg:w-[760px]"
              >
                <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
                  {CALCULATOR_GROUPS.map((group) => (
                    <div key={group.title} className="min-w-0">
                      <p className="border-b border-slate-100 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        {group.title}
                      </p>
                      <ul className="mt-2.5 space-y-1">
                        {group.items.map((tool) => {
                          const isCurrent = router.asPath.split('?')[0] === tool.href;
                          return (
                            <li key={tool.href}>
                              <Link
                                href={tool.href}
                                onClick={() => setDesktopMenuOpen(false)}
                                className={`block rounded-lg px-2 py-1.5 text-[13px] font-medium transition-colors ${
                                  isCurrent
                                    ? 'bg-sky-50 font-semibold text-sky-800'
                                    : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                                }`}
                              >
                                {tool.label}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs">
                  <span className="text-slate-500">
                    18 free client-side calculators &amp; technical SEO generators
                  </span>
                  <Link
                    href="/#calculators"
                    onClick={() => setDesktopMenuOpen(false)}
                    className="inline-flex items-center gap-1 font-semibold text-sky-700 hover:text-sky-900"
                  >
                    <span>Browse &amp; Search All Tools</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            )}
          </div>

          {PRIMARY_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <nav aria-label="Mobile Navigation" className="space-y-4">
            <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-3">
              {PRIMARY_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="space-y-2">
              <p className="px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Calculators by Category
              </p>
              {CALCULATOR_GROUPS.map((group) => {
                const expanded = openMobileGroup === group.title;
                return (
                  <div
                    key={group.title}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50/50"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenMobileGroup((prev) => (prev === group.title ? null : group.title))
                      }
                      aria-expanded={expanded}
                      className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-bold uppercase tracking-wide text-slate-800"
                    >
                      <span>
                        {group.title}{' '}
                        <span className="ml-1 font-medium text-slate-400">
                          ({group.items.length})
                        </span>
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 text-slate-500 transition-transform duration-150 ${
                          expanded ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {expanded && (
                      <ul className="space-y-0.5 border-t border-slate-200/80 bg-white px-2 py-2">
                        {group.items.map((tool) => (
                          <li key={tool.href}>
                            <Link
                              href={tool.href}
                              onClick={() => setMobileOpen(false)}
                              className="block rounded-lg px-2.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                            >
                              {tool.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
