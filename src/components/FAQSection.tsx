import { useState } from 'react';

interface FAQItem {
  q: string;
  a: string;
}

const FAQ_ITEMS: FAQItem[] = [
  {
    q: 'How do I measure a room for drywall?',
    a: 'Measure each wall\'s length and height in feet. Multiply length × height for each wall, then add all walls together for gross wall area. Subtract door and window areas (a standard door is ~21 sq ft; a typical window is ~12–20 sq ft). This calculator does all that automatically.',
  },
  {
    q: 'What waste factor should I use?',
    a: 'For a simple rectangular room with no awkward cuts, 10% is the standard. For L-shaped rooms or rooms with alcoves, use 13% (our "L-Shape" setting adds 3%). For rooms with dormers, angled ceilings, or many corners, use 15–16% (our "Multiple Angles" setting adds 6%). Always buy at least 10% extra.',
  },
  {
    q: 'How many screws per drywall sheet?',
    a: 'Roughly 32 screws per 4×8 sheet when fastened to studs 16" on center. This equates to about 1 lb of screws per 5 sheets. Our calculator uses that ratio and rounds up to the nearest 0.5 lb.',
  },
  {
    q: '4×8 vs 4×12 drywall — which is better?',
    a: '4×8 sheets (32 sq ft, ~51 lbs) are easiest to handle solo and suit 8 ft ceilings perfectly. 4×12 sheets (48 sq ft, ~86 lbs) create fewer seams for a smoother finish and are preferred in commercial work, but require two people. Match the sheet length to your ceiling height for minimal waste.',
  },
  {
    q: 'How much joint compound do I need?',
    a: 'A general rule is 1 gallon of all-purpose compound per 100 sq ft of drywall. This covers taping, first coat, and finish coat. Our calculator rounds up to the nearest 0.5 gallon since compound is sold in ½-gallon and 4.5-gallon buckets.',
  },
];

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="max-w-4xl mx-auto mt-16 px-4 pb-16" aria-labelledby="faq-heading">
      <h2 id="faq-heading" className="text-2xl font-bold text-white mb-2 text-center">
        Frequently Asked Questions
      </h2>
      <p className="text-slate-400 text-center text-sm mb-8">
        Common questions about drywall material estimation
      </p>

      <div className="space-y-3">
        {FAQ_ITEMS.map((item, i) => {
          const isOpen = openIndex === i;
          return (
            <div
              key={i}
              className="bg-slate-800/60 border border-slate-700/60 rounded-xl overflow-hidden"
            >
              <button
                id={`faq-btn-${i}`}
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${i}`}
                onClick={() => setOpenIndex(isOpen ? null : i)}
                className="w-full flex items-center justify-between px-5 py-4 text-left text-slate-100 font-medium hover:bg-slate-700/40 transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset"
              >
                <span className="pr-4 text-sm md:text-base">{item.q}</span>
                <span
                  className={`flex-shrink-0 text-blue-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                >
                  ▼
                </span>
              </button>

              {isOpen && (
                <div
                  id={`faq-panel-${i}`}
                  role="region"
                  aria-labelledby={`faq-btn-${i}`}
                  className="px-5 pb-4 text-slate-300 text-sm leading-relaxed border-t border-slate-700/60 pt-3 animate-fade-in"
                >
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
