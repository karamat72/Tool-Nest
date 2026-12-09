import { Star, Share2, ShieldCheck, Lock, Zap, Infinity as InfinityIcon } from 'lucide-react';
import { getCategoryBySlug } from '../data/categories';
import { useApp } from '../context/AppContext';
import Breadcrumbs from './Breadcrumbs';
import ToolIcon from './ToolIcon';
import FAQ from './FAQ';
import RelatedTools from './RelatedTools';

export default function ToolPageShell({ tool, children, steps = null, faqs = null }) {
  const { favorites, toggleFavorite, showToast } = useApp();
  const category = getCategoryBySlug(tool.categoryId);
  const isFav = favorites.includes(tool.slug);

  const defaultSteps = steps || tool.steps || [
    {
      title: 'Provide your input or file',
      desc: `Drop files directly into the ${tool.name} workspace or load our built-in sample to test immediately.`,
    },
    {
      title: 'Adjust local parameters',
      desc: 'Customize quality, formatting, or calculation parameters right inside your browser with live updates.',
    },
    {
      title: 'Export or copy result',
      desc: 'Download processed deliverables or copy formatted output instantly with zero server uploads.',
    },
  ];

  const defaultFaqs = faqs || [
    {
      q: `Is ${tool.name} completely free and private?`,
      a: 'Yes. Every computation runs 100% locally inside your web browser using JavaScript, Canvas, Web Crypto, and WebAssembly APIs. Your files never leave your device.',
    },
    {
      q: 'Are there file limits or watermarks added to exported files?',
      a: 'Never. ToolNest enforces zero artificial usage caps, zero paywalls, and never stamps watermarks onto your exported documents or media.',
    },
    {
      q: 'Does this utility work offline or on mobile devices?',
      a: 'Yes. All processing logic lives in the client bundle and adapts cleanly across desktop, tablet, and smartphone screens.',
    },
  ];

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    showToast('Tool link copied to clipboard');
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: category?.name || 'Tools', to: `/category/${tool.categoryId}` },
          { label: tool.name },
        ]}
      />

      {/* Tool Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-6 border-b border-gray-200 dark:border-[#262B40]">
        <div className="flex items-start gap-4">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${
              category?.bgClass || 'bg-indigo-50'
            } ${category?.textClass || 'text-indigo-600'}`}
          >
            <ToolIcon name={tool.icon} className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-1">
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-gray-900 dark:text-white tracking-tight">
                {tool.name}
              </h1>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                {tool.specBadge}
              </span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 max-w-2xl">
              {tool.description}
            </p>
            <div className="flex flex-wrap items-center gap-4 mt-2.5 text-xs text-gray-500 dark:text-gray-400">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                Local Browser Engine
              </span>
              <span className="inline-flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-[#4F46E5]" />
                Zero Server Uploads
              </span>
              <span className="inline-flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                Instant Client Execution
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => toggleFavorite(tool.slug)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
              isFav
                ? 'border-amber-300 bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:border-amber-700 dark:text-amber-300'
                : 'border-gray-200 dark:border-[#262B40] bg-white dark:bg-[#131624] text-gray-700 dark:text-gray-200 hover:border-[#4F46E5]'
            }`}
          >
            <Star className={`w-4 h-4 ${isFav ? 'fill-amber-400 text-amber-500' : ''}`} />
            <span>{isFav ? 'Favorited' : 'Favorite'}</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-white dark:bg-[#131624] text-xs font-semibold text-gray-700 dark:text-gray-200 hover:border-[#4F46E5] transition-colors cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>Share</span>
          </button>
        </div>
      </div>

      {/* Main Tool Interface */}
      <div className="mb-12">{children}</div>

      {/* 3-Step Guide matching PDF Tool Pages */}
      <section className="py-8 border-t border-gray-200 dark:border-[#262B40]">
        <div className="text-center mb-7">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#4F46E5]">
            Streamlined Workflow
          </span>
          <h2 className="font-display font-bold text-2xl text-gray-900 dark:text-white mt-1">
            How to use {tool.name} in 3 simple steps
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
          {defaultSteps.map((step, i) => (
            <div
              key={i}
              className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5"
            >
              <div className="w-8 h-8 rounded-lg bg-[#4F46E5] text-white font-display font-bold text-sm flex items-center justify-center mb-3">
                {i + 1}
              </div>
              <h3 className="font-display font-bold text-base text-gray-900 dark:text-white mb-1.5">
                {step.title}
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                {step.desc}
              </p>
            </div>
          ))}
        </div>

        {/* 4 Feature Highlights bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 rounded-2xl bg-[#EEF2FF]/70 dark:bg-[#1A1E30] border border-indigo-100 dark:border-[#262B40] p-5">
          <div className="flex items-start gap-3">
            <InfinityIcon className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold text-gray-900 dark:text-white">100% Free Forever</div>
              <div className="text-[11px] text-gray-500 dark:text-gray-400">No subscriptions or daily limits</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-[#4F46E5] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold text-gray-900 dark:text-white">Private & Local Engine</div>
              <div className="text-[11px] text-gray-500 dark:text-gray-400">Files never leave your RAM</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold text-gray-900 dark:text-white">No Watermarks Added</div>
              <div className="text-[11px] text-gray-500 dark:text-gray-400">Clean, crisp deliverables</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Zap className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold text-gray-900 dark:text-white">Instant Processing</div>
              <div className="text-[11px] text-gray-500 dark:text-gray-400">Zero network upload latency</div>
            </div>
          </div>
        </div>
      </section>

      <FAQ items={defaultFaqs} />

      <RelatedTools currentSlug={tool.slug} categoryId={tool.categoryId} />
    </div>
  );
}
