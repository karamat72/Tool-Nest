import { useState, useMemo, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, X, ShieldCheck, Zap, Cpu, Sparkles } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { searchTools, TOOLS } from '../data/tools';
import Breadcrumbs from '../components/Breadcrumbs';
import ToolCard from '../components/ToolCard';
import ToolIcon from '../components/ToolIcon';

/**
 * Faithful recreation of PDF Pages 5–6 / 60–61: Search Results Page
 */
export default function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [catFilter, setCatFilter] = useState('all');

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
  }, [searchParams]);

  const results = useMemo(() => searchTools(query), [query]);

  const filteredByCat = useMemo(() => {
    if (catFilter === 'all') return results;
    return results.filter((t) => t.categoryId === catFilter);
  }, [results, catFilter]);

  const categoriesWithResults = useMemo(() => {
    const map = new Map();
    results.forEach((t) => {
      map.set(t.categoryId, (map.get(t.categoryId) || 0) + 1);
    });
    return CATEGORIES.filter((c) => map.has(c.id)).map((c) => ({
      ...c,
      matchCount: map.get(c.id),
    }));
  }, [results]);

  const handleQueryChange = (val) => {
    setQuery(val);
    if (val.trim()) {
      setSearchParams({ q: val });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-7">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <Breadcrumbs items={[{ label: 'Catalog', to: '/tools' }, { label: 'Search Results' }]} />
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-lg bg-[#4F46E5] text-white text-xs font-bold tabular-nums">
            Active Results ({filteredByCat.length})
          </span>
          {query && (
            <button
              type="button"
              onClick={() => {
                handleQueryChange('');
                setCatFilter('all');
              }}
              className="px-3 py-1 rounded-lg border border-gray-200 dark:border-[#262B40] bg-white dark:bg-[#131624] text-xs font-semibold text-gray-600 dark:text-gray-300 hover:border-[#4F46E5] cursor-pointer"
            >
              Clear Query
            </button>
          )}
        </div>
      </div>

      {/* Instant Client-Side Search Box */}
      <div className="rounded-2xl bg-gradient-to-r from-[#EEF2FF]/90 via-white to-[#EEF2FF]/60 dark:from-[#1A1E30] dark:via-[#131624] dark:to-[#1A1E30] border border-indigo-200/70 dark:border-[#262B40] p-6 mb-6">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#4F46E5] mb-2">
          Instant Client-Side Search
        </div>
        <div className="relative mb-3">
          <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder={`Search ${TOOLS.length}+ tools (e.g. compress, pdf, base64, calculator)...`}
            className="w-full h-12 pl-12 pr-12 rounded-xl bg-white dark:bg-[#0B0D14] border border-gray-200 dark:border-[#2E3550] text-base font-medium text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/30 focus:border-[#4F46E5]"
          />
          {query && (
            <button
              type="button"
              onClick={() => handleQueryChange('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600 dark:text-gray-400">
          <span className="font-semibold text-gray-900 dark:text-white tabular-nums">
            {results.length} results {query ? `for "${query}"` : 'across all suites'}
          </span>
          <span>0.2ms Index Lookup · 100% In-Browser</span>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        <button
          type="button"
          onClick={() => setCatFilter('all')}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
            catFilter === 'all'
              ? 'bg-[#4F46E5] text-white'
              : 'bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] text-gray-700 dark:text-gray-300'
          }`}
        >
          All Results {results.length}
        </button>
        {categoriesWithResults.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCatFilter(cat.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
              catFilter === cat.id
                ? 'bg-[#4F46E5] text-white'
                : 'bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] text-gray-700 dark:text-gray-300 hover:border-[#4F46E5]'
            }`}
          >
            {cat.name} {cat.matchCount}
          </button>
        ))}
      </div>

      {/* 4 Info Strip Cards matching PDF Page 5 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
        {[
          { icon: ShieldCheck, title: 'Client-Side', sub: 'Zero server uploads' },
          { icon: Sparkles, title: '100% Private', sub: 'Local browser memory' },
          { icon: Zap, title: 'Up to -90%', sub: 'Instant optimization' },
          { icon: Cpu, title: 'Browser Core', sub: 'Local native APIs' },
        ].map((card) => (
          <div
            key={card.title}
            className="rounded-xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-3.5 flex items-center gap-3"
          >
            <span className="w-9 h-9 rounded-lg bg-[#EEF2FF] dark:bg-indigo-950/50 text-[#4F46E5] flex items-center justify-center shrink-0">
              <card.icon className="w-4 h-4" />
            </span>
            <div>
              <div className="text-xs font-bold text-gray-900 dark:text-white">{card.title}</div>
              <div className="text-[11px] text-gray-500 dark:text-gray-400">{card.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Grouped Search Results or Empty State */}
      {filteredByCat.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-12 text-center">
          <Search className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <h2 className="font-display font-bold text-xl text-gray-900 dark:text-white mb-2">
            No tools matched &ldquo;{query}&rdquo;
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto mb-6">
            Try searching for common keywords like &ldquo;compress&rdquo;, &ldquo;pdf&rdquo;, &ldquo;image&rdquo;, &ldquo;base64&rdquo;, &ldquo;qr&rdquo;, or &ldquo;calculator&rdquo;.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {['compress', 'pdf', 'image', 'json', 'youtube', 'emi'].map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => handleQueryChange(term)}
                className="px-3.5 py-1.5 rounded-lg bg-[#EEF2FF] dark:bg-indigo-950/50 text-[#4F46E5] dark:text-indigo-300 text-xs font-semibold cursor-pointer"
              >
                Try &ldquo;{term}&rdquo;
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-10">
          {categoriesWithResults
            .filter((c) => catFilter === 'all' || c.id === catFilter)
            .map((cat) => {
              const catItems = filteredByCat.filter((t) => t.categoryId === cat.id);
              if (!catItems.length) return null;

              return (
                <section key={cat.id}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2.5">
                      <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${cat.bgClass} ${cat.textClass}`}>
                        <ToolIcon name={cat.icon} className="w-4 h-4" />
                      </span>
                      <h2 className="font-display font-bold text-lg text-gray-900 dark:text-white">
                        {cat.name}
                      </h2>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-gray-100 dark:bg-[#1A1E30] text-gray-600 dark:text-gray-300 tabular-nums">
                        {catItems.length} {catItems.length === 1 ? 'solution' : 'solutions'}
                      </span>
                    </div>
                    <Link
                      to={`/category/${cat.slug}`}
                      className="text-xs font-semibold text-[#4F46E5] hover:underline"
                    >
                      Open Suite →
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {catItems.map((tool) => (
                      <ToolCard key={tool.slug} tool={tool} actionLabel="Launch Tool" />
                    ))}
                  </div>
                </section>
              );
            })}
        </div>
      )}
    </div>
  );
}
