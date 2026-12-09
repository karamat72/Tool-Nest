import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function FAQ({ title = 'Frequently Asked Questions', subtitle = 'Everything you need to know about our browser-native utilities.', items = [] }) {
  const [openIdx, setOpenIdx] = useState(0);

  if (!items.length) return null;

  return (
    <section className="max-w-3xl mx-auto py-8">
      <div className="text-center mb-7">
        <h2 className="font-display font-bold text-2xl sm:text-3xl text-gray-900 dark:text-white mb-2">
          {title}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>
      </div>

      <div className="space-y-3">
        {items.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={idx}
              className="rounded-xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-semibold text-sm sm:text-[15px] text-gray-900 dark:text-white hover:bg-[#F8F8FC] dark:hover:bg-[#1A1E30] transition-colors cursor-pointer"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-gray-500 shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-[#4F46E5]' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-5 pb-4 pt-1 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-[#262B40]">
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
