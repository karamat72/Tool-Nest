import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShieldCheck, Zap, CheckCircle2, ArrowRight, Cpu } from 'lucide-react';
import { CATEGORIES, getCategoryBySlug } from '../data/categories';
import { getToolsByCategory } from '../data/tools';
import Breadcrumbs from '../components/Breadcrumbs';
import ToolCard from '../components/ToolCard';
import ToolIcon from '../components/ToolIcon';
import FAQ from '../components/FAQ';

/**
 * Faithful recreation of PDF Pages 2–3 / 57–58 for PDF Tools & all 11 category suites
 */
export default function CategoryPage() {
  const { categorySlug } = useParams();
  const category = getCategoryBySlug(categorySlug) || CATEGORIES[1];
  const allCatTools = useMemo(() => getToolsByCategory(category.id), [category.id]);
  const [activeSub, setActiveSub] = useState('All');

  const subFilters = category.subFilters || ['All'];
  const visibleTools = useMemo(() => {
    if (activeSub === 'All') return allCatTools;
    return allCatTools.filter((t) => t.subcategory === activeSub);
  }, [allCatTools, activeSub]);

  const otherCategories = CATEGORIES.filter((c) => c.id !== category.id);

  const faqs = [
    {
      q: `Is there any limit on file size or usage for ${category.name}?`,
      a: `No. ToolNest runs ${category.name.toLowerCase()} inside your local browser memory without artificial throttling or page limits.`,
    },
    {
      q: `How does browser-only processing keep ${category.name.toLowerCase()} private?`,
      a: 'Your files never touch a remote server or cloud storage bucket. All computations run via JavaScript, Canvas, Web Crypto, and WebAssembly pipelines inside your active browser tab.',
    },
    {
      q: `Can I use these ${category.name.toLowerCase()} utilities offline?`,
      a: 'Yes. Once loaded, calculations, transformations, and conversions continue executing locally without requiring remote API round-trips.',
    },
  ];

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-7">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: category.name }]} />

      {/* Category Hero Card matching PDF Page 2 */}
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 sm:p-7 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <span
            className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${category.bgClass} ${category.textClass}`}
          >
            <ToolIcon name={category.icon} className="w-7 h-7" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-gray-900 dark:text-white">
                {category.name}
              </h1>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 tabular-nums">
                {allCatTools.length} tools
              </span>
              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                Browser Engine Ready
              </span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 max-w-2xl leading-relaxed">
              {category.description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-200 dark:border-[#262B40] px-4 py-2.5">
            <div className="text-[11px] text-gray-500 dark:text-gray-400">Client State</div>
            <div className="text-sm font-bold text-gray-900 dark:text-white">Offline Ready</div>
          </div>
          <div className="rounded-xl bg-[#EEF2FF] dark:bg-indigo-950/50 border border-indigo-200/70 dark:border-indigo-800/50 px-4 py-2.5">
            <div className="text-[11px] text-[#4F46E5] dark:text-indigo-300">Avg. Speed</div>
            <div className="text-sm font-bold text-[#4F46E5] dark:text-indigo-200 tabular-nums">&lt; 140ms</div>
          </div>
        </div>
      </div>

      {/* Subcategory Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex flex-wrap items-center gap-2">
          {subFilters.map((sub) => {
            const count =
              sub === 'All'
                ? allCatTools.length
                : allCatTools.filter((t) => t.subcategory === sub).length;
            if (sub !== 'All' && count === 0) return null;
            return (
              <button
                key={sub}
                type="button"
                onClick={() => setActiveSub(sub)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                  activeSub === sub
                    ? 'bg-[#4F46E5] text-white'
                    : 'bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] text-gray-700 dark:text-gray-300 hover:border-[#4F46E5]'
                }`}
              >
                {sub} {count}
              </button>
            );
          })}
        </div>
        <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
          Zero Server Uploads
        </span>
      </div>

      {/* Main Grid + Right Sidebar matching PDF Page 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-12">
        <div className="lg:col-span-9">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {visibleTools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} showCategoryLabel={false} />
            ))}
          </div>
        </div>

        {/* Right Sidebar */}
        <aside className="lg:col-span-3 space-y-5">
          {/* Other Categories */}
          <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5">
            <div className="flex items-center justify-between mb-3.5">
              <h3 className="font-display font-bold text-sm text-gray-900 dark:text-white">
                Other Categories
              </h3>
              <span className="text-[11px] text-gray-400">10 suites</span>
            </div>
            <div className="space-y-1.5">
              {otherCategories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/category/${cat.slug}`}
                  onClick={() => setActiveSub('All')}
                  className="flex items-center justify-between px-2.5 py-2 rounded-xl hover:bg-[#F8F8FC] dark:hover:bg-[#1A1E30] transition-colors group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${cat.bgClass} ${cat.textClass}`}>
                      <ToolIcon name={cat.icon} className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-xs font-semibold text-gray-700 dark:text-gray-200 truncate group-hover:text-[#4F46E5]">
                      {cat.name}
                    </span>
                  </div>
                  <span className="text-[11px] text-gray-400 tabular-nums shrink-0">{cat.toolCount} tools</span>
                </Link>
              ))}
            </div>
            <Link
              to="/tools"
              className="mt-4 w-full py-2 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-200 dark:border-[#262B40] text-xs font-semibold text-gray-800 dark:text-gray-200 hover:border-[#4F46E5] flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>View Directory</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* 100% Client-Side Engine Card */}
          <div className="rounded-2xl bg-gradient-to-br from-emerald-50/80 to-white dark:from-emerald-950/30 dark:to-[#131624] border border-emerald-200/80 dark:border-emerald-800/50 p-5">
            <span className="w-9 h-9 rounded-xl bg-emerald-500 text-white inline-flex items-center justify-center mb-3">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <h3 className="font-display font-bold text-sm text-gray-900 dark:text-white mb-1.5">
              100% Client-Side {category.name}
            </h3>
            <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed mb-3">
              Unlike legacy cloud portals, your documents never leave your RAM or get transmitted over HTTP.
            </p>
            <ul className="space-y-1.5 text-xs text-gray-700 dark:text-gray-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                Zero cloud logs or data dumps
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                Works in isolated browser tabs
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                No arbitrary file count quotas
              </li>
            </ul>
          </div>
        </aside>
      </div>

      {/* Client Memory Allocation & Architecture Section matching PDF Page 3 */}
      <section className="space-y-6 mb-10">
        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 max-w-xl">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-[#4F46E5] flex items-center justify-center">
              <Cpu className="w-4 h-4" />
            </span>
            <div>
              <div className="text-xs font-bold text-gray-900 dark:text-white">Client Memory Allocation</div>
              <div className="text-[11px] text-gray-500 dark:text-gray-400">Browser sandbox ready for local processing</div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <Zap className="w-3.5 h-3.5" />
            <span>99.8% Efficiency</span>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 sm:p-8">
          <div className="text-xs font-semibold text-[#4F46E5] mb-1.5">
            Architecture & Capabilities
          </div>
          <h2 className="font-display font-bold text-2xl text-gray-900 dark:text-white mb-4">
            About our free client-side {category.name.toLowerCase()}
          </h2>
          <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed max-w-4xl">
            <p>
              Traditional online utility portals require uploading your confidential tax records, financial statements, images, or code payloads to remote cloud compute instances. ToolNest replaces that model by executing file parsing, rasterization, cryptography, and conversions directly inside your local browser.
            </p>
            <p>
              You retain permanent ownership and strict custody over your data at every phase. Once you close your active browser tab, memory buffers clear without leaving residual traces on any remote server.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-4">
              <div className="font-display font-extrabold text-xl text-[#4F46E5] tabular-nums">0 KB</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Data transmitted to cloud</div>
            </div>
            <div className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-4">
              <div className="font-display font-extrabold text-xl text-emerald-600 tabular-nums">100%</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Free forever, no paywall</div>
            </div>
            <div className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-4">
              <div className="font-display font-extrabold text-xl text-gray-900 dark:text-white tabular-nums">256-Bit</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Browser crypto standard</div>
            </div>
            <div className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-4">
              <div className="font-display font-extrabold text-xl text-gray-900 dark:text-white">∞</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">No arbitrary file limits</div>
            </div>
          </div>
        </div>
      </section>

      <FAQ items={faqs} />
    </div>
  );
}
