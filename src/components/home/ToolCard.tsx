import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  Bot,
  Briefcase,
  Calculator,
  CalendarClock,
  Code2,
  CreditCard,
  Filter,
  Landmark,
  Link2,
  Mail,
  Package,
  Search,
  Share2,
  ShoppingBag,
  Store,
  Tag,
  TrendingUp,
  Truck,
} from 'lucide-react';
import type { Category, ToolDefinition } from '@/types/tool';

interface ToolCardProps {
  tool: ToolDefinition;
  categories: Category[];
}

function ToolIcon({ icon }: { icon: ToolDefinition['icon'] }) {
  switch (icon) {
    case 'tiktok':
      return <ShoppingBag className="h-5 w-5 text-sky-600" aria-hidden="true" />;
    case 'shopify':
      return <Store className="h-5 w-5 text-emerald-600" aria-hidden="true" />;
    case 'stripe-paypal':
      return <CreditCard className="h-5 w-5 text-indigo-600" aria-hidden="true" />;
    case 'serp':
      return <Search className="h-5 w-5 text-blue-600" aria-hidden="true" />;
    case 'schema':
      return <Code2 className="h-5 w-5 text-violet-600" aria-hidden="true" />;
    case 'roas':
      return <TrendingUp className="h-5 w-5 text-amber-600" aria-hidden="true" />;
    case 'tax':
      return <Landmark className="h-5 w-5 text-teal-600" aria-hidden="true" />;
    case 'amazon':
      return <Package className="h-5 w-5 text-orange-600" aria-hidden="true" />;
    case 'etsy':
      return <Tag className="h-5 w-5 text-rose-600" aria-hidden="true" />;
    case 'freelance-rate':
      return <Briefcase className="h-5 w-5 text-cyan-600" aria-hidden="true" />;
    case 'ltv-cac':
      return <BarChart3 className="h-5 w-5 text-emerald-600" aria-hidden="true" />;
    case 'robots':
      return <Bot className="h-5 w-5 text-purple-600" aria-hidden="true" />;
    case 'cpm-funnel':
      return <Filter className="h-5 w-5 text-amber-600" aria-hidden="true" />;
    case 'dropshipping':
      return <Truck className="h-5 w-5 text-sky-600" aria-hidden="true" />;
    case 'meta-og':
      return <Share2 className="h-5 w-5 text-indigo-600" aria-hidden="true" />;
    case 'utm':
      return <Link2 className="h-5 w-5 text-blue-600" aria-hidden="true" />;
    case 'quarterly-tax':
      return <CalendarClock className="h-5 w-5 text-teal-600" aria-hidden="true" />;
    case 'email-roi':
      return <Mail className="h-5 w-5 text-emerald-600" aria-hidden="true" />;
    default:
      return <Calculator className="h-5 w-5 text-slate-700" aria-hidden="true" />;
  }
}

export default function ToolCard({ tool, categories }: ToolCardProps) {
  const primaryCat = categories.find((c) => c.id === tool.primaryCategory);

  return (
    <Link
      href={`/tools/${tool.slug}`}
      className="group flex h-full min-w-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-150 hover:border-slate-300 hover:shadow-md"
    >
      <div className="min-w-0">
        <div className="flex items-start justify-between gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50">
            <ToolIcon icon={tool.icon} />
          </span>
          {primaryCat && (
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
              {primaryCat.name}
            </span>
          )}
        </div>

        <h3 className="mt-4 text-lg font-bold tracking-tight text-slate-900 group-hover:text-sky-700">
          {tool.name}
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-slate-600">{tool.cardSummary}</p>

        {tool.highlights.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {tool.highlights.map((item) => (
              <span
                key={item}
                className="rounded-md border border-slate-200/80 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600"
              >
                {item}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 flex items-center gap-1.5 text-sm font-semibold text-slate-900 group-hover:text-sky-700">
        <span>{tool.primaryCategory === 'seo-tools' ? 'Open Tool' : 'Calculate Now'}</span>
        <ArrowRight
          className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}
