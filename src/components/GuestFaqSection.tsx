import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FaqItem } from '../types';

interface GuestFaqSectionProps {
  faqs: FaqItem[];
}

export function GuestFaqSection({ faqs }: GuestFaqSectionProps) {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  if (faqs.length === 0) return null;

  return (
    <section
      id="faq"
      className="py-16 sm:py-24 max-w-4xl mx-auto px-6 sm:px-10"
      aria-label="Frequently asked questions for guests"
    >
      <div className="text-center space-y-2 mb-12">
        <p className="text-xs uppercase tracking-[0.22em]" style={{ color: 'var(--accent)' }}>
          Guest Essentials
        </p>
        <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.02em]">
          Helpful details before you arrive.
        </h2>
      </div>

      <div className="divide-y hairline-t hairline-b" style={{ borderColor: 'var(--line)' }}>
        {faqs.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id} className="py-5" style={{ borderColor: 'var(--line)' }}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="w-full flex items-center justify-between gap-4 text-left cursor-pointer min-h-[44px]"
              >
                <span className="font-display text-xl sm:text-2xl font-medium" style={{ color: 'var(--ink)' }}>
                  {item.question}
                </span>
                <ChevronDown
                  className={`w-5 h-5 shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                  style={{ color: 'var(--accent)' }}
                />
              </button>
              {isOpen && (
                <p className="pt-3 pr-8 text-sm sm:text-base leading-relaxed" style={{ color: 'var(--muted)' }}>
                  {item.answer}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
