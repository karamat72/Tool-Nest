import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, SlidersHorizontal, LayoutGrid, Rows3, ShieldCheck, Zap, MessageSquarePlus } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { TOOLS } from '../data/tools';
import { useApp } from '../context/AppContext';
import ToolCard from '../components/ToolCard';
import ToolIcon from '../components/ToolIcon';
import Breadcrumbs from '../components/Breadcrumbs';

export default function AllTools() {
  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');
  const [sortBy, setSortBy] = useState('popular');
  const [denseView, setDenseView] = useState(false);
  const { setSuggestModalOpen } = useApp();

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = TOOLS.filter((t) => {
      const catOk = selectedCat === 'all' || t.categoryId === selectedCat;
      const qOk =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.includes(q));
      return catOk && qOk;
    });

    if (sortBy === 'az') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'popular') {
      list = [...list].sort((a, b) => Number(b.popular) - Number(a.popular));
    }
    return list;
  }, [query, selectedCat, sortBy]);

  const groupedCategories = useMemo(() => {
    if (selectedCat !== 'all') {
      return CATEGORIES.filter((c) => c.id === selectedCat);
    }
    return CATEGORIES;
  }, [selectedCat]);

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'All Tools Directory' }]} />

      {/* Header matching PDF Page 55 / 109 */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-7">
        <div>
          <div className="text-xs font-semibold text-[#4F46E5] mb-1">
            100% Client-Side Engine · Zero Data Ingestion
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-gray-900 dark:text-white tracking-tight">
              All Tools
            </h1>
            <span className="px-3 py-1 rounded-lg bg-[#EEF2FF] dark:bg-indigo-950/60 text-[#4F46E5] dark:text-indigo-300 text-xs font-bold tabular-nums">
              {TOOLS.length} free tools
            </span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1.5 max-w-2xl">
            Fast, local, and completely free browser utilities with zero cloud uploads. Your data never leaves this machine.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="rounded-xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] px-4 py-2.5 flex items-center gap-2.5">
            <Zap className="w-4 h-4 text-[#4F46E5]" />
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Latency</div>
              <div className="text-xs font-bold text-gray-900 dark:text-white tabular-nums">~0.4ms</div>
            </div>
          </div>
          <div className="rounded-xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] px-4 py-2.5 flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Privacy</div>
              <div className="text-xs font-bold text-gray-900 dark:text-white">Isolated Sandbox</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-4 mb-8 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by tool name, input format, or keyword (e.g. compress pdf, jwt, qr code)..."
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-200 dark:border-[#262B40] text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/30 focus:border-[#4F46E5]"
            />
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="inline-flex items-center gap-2 px-3 h-10 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-200 dark:border-[#262B40] text-xs">
              <SlidersHorizontal className="w-3.5 h-3.5 text-gray-500" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort tools"
                className="bg-transparent font-semibold text-gray-700 dark:text-gray-200 focus:outline-none cursor-pointer"
              >
                <option value="popular">Sort: Most Popular</option>
                <option value="az">Sort: A – Z</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setDenseView((d) => !d)}
              className={`inline-flex items-center gap-1.5 px-3.5 h-10 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                denseView
                  ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                  : 'bg-[#F8F8FC] dark:bg-[#1A1E30] border-gray-200 dark:border-[#262B40] text-gray-700 dark:text-gray-200'
              }`}
            >
              {denseView ? <Rows3 className="w-3.5 h-3.5" /> : <LayoutGrid className="w-3.5 h-3.5" />}
              <span>Dense View</span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCat('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              selectedCat === 'all'
                ? 'bg-[#4F46E5] text-white'
                : 'bg-[#F8F8FC] dark:bg-[#1A1E30] text-gray-600 dark:text-gray-300 hover:text-[#4F46E5]'
            }`}
          >
            All ({TOOLS.length})
          </button>
          {CATEGORIES.map((cat) => {
            const count = TOOLS.filter((t) => t.categoryId === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCat(cat.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCat === cat.id
                    ? 'bg-[#4F46E5] text-white'
                    : 'bg-[#F8F8FC] dark:bg-[#1A1E30] text-gray-600 dark:text-gray-300 hover:text-[#4F46E5]'
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Sections */}
      {filteredTools.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-12 text-center">
          <p className="font-display font-bold text-lg text-gray-900 dark:text-white mb-2">
            No matching tools found for &ldquo;{query}&rdquo;
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">
            Try clearing your search filter or browsing all categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedCat('all');
            }}
            className="tn-btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-12">
          {groupedCategories.map((cat) => {
            const catTools = filteredTools.filter((t) => t.categoryId === cat.id);
            if (!catTools.length) return null;

            return (
              <section key={cat.id}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-3">
                    <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${cat.bgClass} ${cat.textClass}`}>
                      <ToolIcon name={cat.icon} className="w-5 h-5" />
                    </span>
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h2 className="font-display font-bold text-xl text-gray-900 dark:text-white">
                          {cat.name}
                        </h2>
                        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 tabular-nums">
                          {catTools.length} tools
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{cat.description}</p>
                    </div>
                  </div>
                  <Link
                    to={`/category/${cat.slug}`}
                    className="text-xs font-semibold text-[#4F46E5] hover:underline whitespace-nowrap"
                  >
                    See all {cat.name} →
                  </Link>
                </div>

                <div
                  className={`grid gap-4 ${
                    denseView
                      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5'
                      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
                  }`}
                >
                  {catTools.map((tool) => (
                    <ToolCard
                      key={tool.slug}
                      tool={tool}
                      showCategoryLabel={false}
                      actionLabel="Run"
                      dense={denseView}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Suggest a Tool Banner matching PDF Page 1 / 56 */}
      <section className="mt-14 rounded-2xl bg-[#EEF2FF]/75 dark:bg-[#1A1E30] border border-indigo-200/70 dark:border-[#262B40] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="text-xs font-semibold text-[#4F46E5] mb-1">
            Open Utility Architecture
          </div>
          <h3 className="font-display font-bold text-xl text-gray-900 dark:text-white mb-1">
            Missing a specific calculation or converter?
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 max-w-xl">
            Request a local client-side utility or launch our integrated multi-mode ToolNest Studio for advanced document, image, video, and audio editing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setSuggestModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#2E3550] text-sm font-semibold text-gray-800 dark:text-gray-100 hover:border-[#4F46E5] transition-colors cursor-pointer"
          >
            <MessageSquarePlus className="w-4 h-4 text-[#4F46E5]" />
            <span>Suggest a Tool</span>
          </button>
          <Link
            to="/studio"
            className="tn-btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold"
          >
            Open ToolNest Studio →
          </Link>
        </div>
      </section>
    </div>
  );
}
