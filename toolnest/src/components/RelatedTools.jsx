import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { TOOLS } from '../data/tools';
import { getCategoryBySlug } from '../data/categories';
import ToolIcon from './ToolIcon';

export default function RelatedTools({ currentSlug, categoryId }) {
  const category = getCategoryBySlug(categoryId);
  const related = TOOLS.filter((t) => t.categoryId === categoryId && t.slug !== currentSlug).slice(0, 4);
  if (!related.length) return null;

  return (
    <section className="py-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-display font-bold text-lg text-gray-900 dark:text-white">
            Related {category?.name || 'Utilities'}
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Complementary client-side tools to streamline your workflow
          </p>
        </div>
        <Link
          to={`/category/${categoryId}`}
          className="text-xs font-semibold text-[#4F46E5] hover:underline whitespace-nowrap"
        >
          View all {category?.toolCount || ''} tools →
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {related.map((tool) => (
          <Link
            key={tool.slug}
            to={`/tool/${tool.slug}`}
            className="tn-card rounded-xl p-4 flex flex-col justify-between group"
          >
            <div>
              <span
                className={`w-9 h-9 rounded-lg inline-flex items-center justify-center mb-3 ${
                  category?.bgClass || 'bg-indigo-50'
                } ${category?.textClass || 'text-indigo-600'}`}
              >
                <ToolIcon name={tool.icon} className="w-4 h-4" />
              </span>
              <h4 className="font-display font-bold text-sm text-gray-900 dark:text-white group-hover:text-[#4F46E5] mb-1">
                {tool.name}
              </h4>
              <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
                {tool.description}
              </p>
            </div>
            <div className="mt-3 pt-2.5 border-t border-gray-100 dark:border-[#262B40] flex items-center justify-between text-xs font-semibold text-[#4F46E5]">
              <span>Open tool</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
