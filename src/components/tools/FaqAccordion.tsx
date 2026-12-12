import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FaqItem } from '@/types/tool';

interface FaqAccordionProps {
  faqs: FaqItem[];
}

export default function FaqAccordion({ faqs }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-24 space-y-4">
      <h2
        id="faq-heading"
        className="border-b border-slate-200 pb-3 text-2xl font-extrabold tracking-tight text-slate-900"
      >
        Frequently Asked Questions
      </h2>

      <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white shadow-2xs">
        {faqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          const panelId = `faq-panel-${idx}`;
          const buttonId = `faq-btn-${idx}`;

          return (
            <div key={faq.question} className="px-5 py-4.5 sm:px-6">
              <h3>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 rounded-md text-left text-base font-semibold text-slate-900 transition-colors hover:text-sky-700 focus-visible:ring-2 focus-visible:ring-sky-600/30 focus-visible:outline-none"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-slate-400 transition-transform duration-150 ${
                      isOpen ? 'rotate-180 text-slate-900' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </h3>
              {/* Keep answer in DOM for static HTML SEO while toggling visual visibility */}
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className={isOpen ? 'mt-3 block' : 'hidden'}
              >
                <p className="text-[15px] leading-[1.72] text-slate-600 sm:text-base">
                  {faq.answer}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
