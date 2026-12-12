import ToolCard from '@/components/home/ToolCard';
import type { Category, ToolDefinition } from '@/types/tool';

interface RelatedToolsProps {
  tools: ToolDefinition[];
  categories: Category[];
  heading?: string;
}

export default function RelatedTools({
  tools,
  categories,
  heading = 'Related US Business Calculators',
}: RelatedToolsProps) {
  if (tools.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="related-tools-heading" className="space-y-4">
      <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
        <h2
          id="related-tools-heading"
          className="text-2xl font-extrabold tracking-tight text-slate-900"
        >
          {heading}
        </h2>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {tools.map((tool) => (
          <ToolCard key={tool.slug} tool={tool} categories={categories} />
        ))}
      </div>
    </section>
  );
}
