import { Lightbulb } from 'lucide-react';
import type { GuideBlock, GuideSection } from '@/types/tool';

interface GuideSectionProps {
  sections: GuideSection[];
}

function renderBlock(block: GuideBlock, idx: number) {
  switch (block.type) {
    case 'paragraph':
      return (
        <p key={idx} className="text-[15.5px] leading-[1.78] text-slate-700 sm:text-base">
          {block.text}
        </p>
      );

    case 'subheading':
      return (
        <h3 key={idx} className="pt-3 text-lg font-bold tracking-tight text-slate-900">
          {block.text}
        </h3>
      );

    case 'list': {
      const ListTag = block.ordered ? 'ol' : 'ul';
      return (
        <ListTag
          key={idx}
          className={`space-y-3 pl-5 text-[15.5px] leading-[1.75] text-slate-700 sm:text-base ${
            block.ordered ? 'list-decimal' : 'list-disc'
          }`}
        >
          {block.items.map((item, i) => (
            <li key={i} className="pl-1.5 marker:font-semibold marker:text-slate-500">
              {item}
            </li>
          ))}
        </ListTag>
      );
    }

    case 'formula':
      return (
        <div
          key={idx}
          className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50/90 px-4 py-4 sm:px-5"
        >
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {block.label}
          </p>
          <p className="mt-1.5 font-mono text-[13px] leading-relaxed font-semibold text-slate-900 sm:text-sm">
            {block.expression}
          </p>
        </div>
      );

    case 'callout':
      return (
        <div
          key={idx}
          className="flex items-start gap-3.5 rounded-xl border border-sky-200/90 bg-sky-50/60 p-4 sm:p-5"
        >
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-sky-600" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900">{block.title}</p>
            <p className="mt-1 text-sm leading-[1.7] text-slate-700">{block.text}</p>
          </div>
        </div>
      );

    case 'table':
      return (
        <div key={idx} className="overflow-x-auto rounded-xl border border-slate-200 shadow-2xs">
          <table className="w-full border-collapse text-left text-sm">
            {block.caption && (
              <caption className="border-b border-slate-200 bg-slate-50 px-4 py-3 text-left text-xs font-semibold text-slate-700">
                {block.caption}
              </caption>
            )}
            <thead className="bg-slate-100/80 text-xs font-bold uppercase tracking-wide text-slate-700">
              <tr>
                {block.headers.map((header) => (
                  <th key={header} className="border-b border-slate-200 px-4 py-3">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {block.rows.map((row, rowIdx) => (
                <tr key={rowIdx} className="even:bg-slate-50/40 hover:bg-slate-50">
                  {row.map((cell, cellIdx) => (
                    <td
                      key={cellIdx}
                      className={`px-4 py-3 leading-snug text-slate-700 ${
                        cellIdx === 0 ? 'font-medium text-slate-900' : 'tabular-nums'
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    default:
      return null;
  }
}

export default function GuideSection({ sections }: GuideSectionProps) {
  return (
    <article className="space-y-11">
      {sections.map((section) => (
        <section key={section.id} id={section.id} className="scroll-mt-24 space-y-4">
          <h2 className="border-b border-slate-200 pb-3 text-2xl font-extrabold tracking-tight text-slate-900">
            {section.heading}
          </h2>
          <div className="space-y-4">{section.blocks.map((block, idx) => renderBlock(block, idx))}</div>
        </section>
      ))}
    </article>
  );
}
