import { Link } from 'react-router-dom';
import { Star, ArrowRight } from 'lucide-react';
import { getCategoryBySlug } from '../data/categories';
import { useApp } from '../context/AppContext';
import ToolIcon from './ToolIcon';
import TiltCard from './TiltCard';

export default function ToolCard({ tool, showCategoryLabel = true, actionLabel = null, dense = false }) {
  const { favorites, toggleFavorite } = useApp();
  const category = getCategoryBySlug(tool.categoryId);
  const isFav = favorites.includes(tool.slug);

  const handleStarClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(tool.slug);
  };

  return (
    <TiltCard maxTilt={4} className="h-full">
      <Link
        to={`/tool/${tool.slug}`}
        className={`tn-card rounded-2xl flex flex-col justify-between h-full group ${
          dense ? 'p-4' : 'p-5'
        }`}
      >
        <div>
          <div className="flex items-start justify-between gap-3 mb-3.5">
            <div className="flex items-center gap-2.5">
              <span
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  category?.bgClass || 'bg-indigo-50 dark:bg-indigo-950/40'
                } ${category?.textClass || 'text-indigo-600 dark:text-indigo-400'}`}
              >
                <ToolIcon name={tool.icon} className="w-5 h-5" />
              </span>
              {(tool.popular || tool.isNew) && (
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                    tool.isNew
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                      : 'bg-indigo-50 text-[#4F46E5] dark:bg-indigo-950/50 dark:text-indigo-300'
                  }`}
                >
                  {tool.isNew ? 'New' : 'Popular'}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleStarClick}
              aria-label={isFav ? `Remove ${tool.name} from favorites` : `Save ${tool.name} to favorites`}
              className="p-1.5 rounded-lg text-gray-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/30 transition-colors cursor-pointer"
            >
              <Star className={`w-4 h-4 ${isFav ? 'text-amber-500 fill-amber-400' : ''}`} />
            </button>
          </div>

          <h3 className="font-display font-bold text-[15px] text-gray-900 dark:text-white group-hover:text-[#4F46E5] transition-colors mb-1.5 leading-snug">
            {tool.name}
          </h3>
          <p className="text-xs sm:text-[13px] text-gray-600 dark:text-gray-400 leading-relaxed line-clamp-2">
            {tool.description}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-gray-100 dark:border-[#262B40] flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400 truncate">
            {showCategoryLabel && category ? category.name : tool.specBadge}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] group-hover:translate-x-0.5 transition-transform shrink-0">
            {actionLabel && <span>{actionLabel}</span>}
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </Link>
    </TiltCard>
  );
}
