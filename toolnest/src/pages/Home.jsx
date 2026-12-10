import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Search,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Infinity as InfinityIcon,
  Lock,
  Zap,
  MonitorSmartphone,
  UserPlus,
} from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { TOOLS, POPULAR_TOOL_SLUGS, NEW_TOOL_SLUGS, searchTools } from '../data/tools';
import { useApp } from '../context/AppContext';
// import ThreeHeroCanvas from '../components/ThreeHeroCanvas';
import ToolCard from '../components/ToolCard';
import ToolIcon from '../components/ToolIcon';
import TiltCard from '../components/TiltCard';
import FAQ from '../components/FAQ';

const QUICK_CHIPS = [
  { label: 'Compress PDF', slug: 'compress-pdf', dot: 'bg-rose-500' },
  { label: 'Remove Background', slug: 'background-remover', dot: 'bg-pink-500' },
  { label: 'MP4 to MP3', slug: 'mp4-to-mp3', dot: 'bg-amber-500' },
  { label: 'Merge PDF', slug: 'merge-pdf', dot: 'bg-indigo-500' },
  { label: 'QR Code', slug: 'qr-code-generator', dot: 'bg-sky-500' },
  { label: 'Resize Image', slug: 'image-resizer', dot: 'bg-violet-500' },
];

const HOME_FAQS = [
  {
    q: 'Are all tools really free?',
    a: 'Yes! Every single utility across all 11 categories on ToolNest is 100% free forever with no paywalls, watermarks, or daily caps.',
  },
  {
    q: 'Do I need an account to use the tools?',
    a: 'No account is required to run any tool. Creating a free local profile simply lets you organize favorite tools, review recent execution history, and jump to your personalized workspace.',
  },
  {
    q: 'Are my files uploaded to your servers?',
    a: 'Never. All PDF merging, image editing, audio extraction, hashing, and conversions execute locally inside your browser using JavaScript, Canvas, Web Crypto, and WebAssembly APIs.',
  },
  {
    q: 'Is there a file size limit?',
    a: 'There are no artificial server limits. Processing capacity depends solely on your device memory and browser sandbox.',
  },
  {
    q: 'Do the tools work on mobile devices?',
    a: 'Yes. Every layout and workspace control is responsive and touch-friendly across desktop, laptop, tablet, iOS, and Android browsers.',
  },
  {
    q: 'Do you add watermarks to exported files?',
    a: 'Never. Exported PDFs, images, GIFs, audio files, and invoices remain clean and unbranded.',
  },
];

export default function Home() {
  const [heroQuery, setHeroQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const carouselRef = useRef(null);
  const navigate = useNavigate();
  const { user, loginUser } = useApp();

  const popularTools = POPULAR_TOOL_SLUGS.map((s) => TOOLS.find((t) => t.slug === s)).filter(Boolean);
  const newTools = NEW_TOOL_SLUGS.map((s) => TOOLS.find((t) => t.slug === s)).filter(Boolean);
  const liveMatches = heroQuery.trim() ? searchTools(heroQuery).slice(0, 6) : [];

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = heroQuery.trim();
    if (q) {
      navigate(`/search?q=${encodeURIComponent(q)}`);
    } else {
      navigate('/tools');
    }
  };

  const scrollCarousel = (dir) => {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  return (
    <div>
      {/* Hero Section with Interactive 3D Geometric Backdrop */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#F8F8FC] to-[#F3F4FA] dark:from-[#131624] dark:via-[#0F121D] dark:to-[#0B0D14] border-b border-gray-200/70 dark:border-[#262B40]">
  //      <ThreeHeroCanvas className="absolute inset-0 w-full h-full opacity-75 dark:opacity-65" />

        <div className="relative z-10 max-w-[1040px] mx-auto px-4 sm:px-6 pt-14 pb-16 sm:pt-20 sm:pb-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <h1 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-[54px] tracking-tight text-gray-900 dark:text-white leading-[1.12] text-balance mb-4">
              Every tool you need.{' '}
              <span className="text-[#4F46E5] dark:text-indigo-400">100% free.</span>
            </h1>

            <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 max-w-xl mx-auto mb-8">
              Edit, convert and create with {TOOLS.length}+ tools. Your files never leave your device.
            </p>
          </motion.div>

          {/* Hero Search Bar */}
          <div className="relative max-w-2xl mx-auto mb-6">
            <form onSubmit={handleHeroSearch} className="relative">
              <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={heroQuery}
                onFocus={() => setDropdownOpen(true)}
                onBlur={() => setTimeout(() => setDropdownOpen(false), 180)}
                onChange={(e) => {
                  setHeroQuery(e.target.value);
                  setDropdownOpen(true);
                }}
                placeholder={`Search ${TOOLS.length}+ tools... (e.g. compress pdf, qr code, regex, bmi)`}
                className="w-full h-14 pl-12 pr-28 rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#2E3550] shadow-xl shadow-indigo-500/8 text-sm sm:text-base text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-4 focus:ring-[#4F46E5]/15 focus:border-[#4F46E5]"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 tn-btn-primary px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer"
              >
                Search
              </button>
            </form>

            {dropdownOpen && liveMatches.length > 0 && (
              <div className="absolute left-0 right-0 mt-2 rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] shadow-2xl overflow-hidden text-left z-30">
                {liveMatches.map((tool) => (
                  <Link
                    key={tool.slug}
                    to={`/tool/${tool.slug}`}
                    className="flex items-center justify-between px-4 py-3 hover:bg-[#F8F8FC] dark:hover:bg-[#1A1E30] border-b last:border-b-0 border-gray-100 dark:border-[#262B40]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-[#4F46E5] flex items-center justify-center shrink-0">
                        <ToolIcon name={tool.icon} className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-gray-900 dark:text-white truncate">{tool.name}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 truncate">{tool.description}</div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#4F46E5] shrink-0 ml-2" />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* 3 Trust Indicators */}
          <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-7 text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-6">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              No sign-up needed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#4F46E5]" />
              Files stay on your device
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-500" />
              No watermarks
            </span>
          </div>

          {/* Quick Tool Chips */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {QUICK_CHIPS.map((chip) => (
              <Link
                key={chip.slug}
                to={`/tool/${chip.slug}`}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 dark:bg-[#131624]/90 border border-gray-200 dark:border-[#262B40] text-xs font-medium text-gray-700 dark:text-gray-200 hover:border-[#4F46E5] hover:text-[#4F46E5] transition-all shadow-xs"
              >
                <span className={`w-1.5 h-1.5 rounded-full ${chip.dot}`} />
                <span>{chip.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 space-y-16 py-12">
        {/* Most Popular Tools (12 cards) */}
        <section>
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display font-bold text-2xl text-gray-900 dark:text-white">
                Most popular tools
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                Ranked by monthly browser utility execution
              </p>
            </div>
            <Link
              to="/tools"
              className="text-sm font-semibold text-[#4F46E5] hover:underline whitespace-nowrap"
            >
              View all tools →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {popularTools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        </section>

        {/* Browse by Category (11 categories) */}
        <section>
          <div className="mb-6">
            <h2 className="font-display font-bold text-2xl text-gray-900 dark:text-white">
              Browse by category
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              Explore {TOOLS.length}+ utilities organized across 11 purpose-built suites
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CATEGORIES.map((cat) => (
              <TiltCard key={cat.id} maxTilt={4} className="h-full">
                <Link
                  to={`/category/${cat.slug}`}
                  className="tn-card rounded-2xl p-5 flex flex-col justify-between h-full group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3.5">
                      <span
                        className={`w-10 h-10 rounded-xl flex items-center justify-center ${cat.bgClass} ${cat.textClass}`}
                      >
                        <ToolIcon name={cat.icon} className="w-5 h-5" />
                      </span>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-[#F8F8FC] dark:bg-[#1A1E30] text-gray-600 dark:text-gray-300 border border-gray-100 dark:border-[#262B40] tabular-nums">
                        {cat.toolCount} tools
                      </span>
                    </div>

                    <h3 className="font-display font-bold text-base text-gray-900 dark:text-white group-hover:text-[#4F46E5] transition-colors mb-2">
                      {cat.name}
                    </h3>

                    <ul className="space-y-1 text-xs text-gray-500 dark:text-gray-400 mb-4">
                      {cat.highlights.map((h) => (
                        <li key={h} className="truncate">
                          · {h}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-gray-100 dark:border-[#262B40] flex items-center justify-between text-xs font-semibold text-[#4F46E5]">
                    <span>Browse Suite</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Link>
              </TiltCard>
            ))}
          </div>
        </section>

        {/* New Tools Carousel */}
        <section>
          <div className="flex items-center justify-between gap-4 mb-5">
            <div className="flex items-center gap-3">
              <h2 className="font-display font-bold text-2xl text-gray-900 dark:text-white">
                New tools
              </h2>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                Latest Release
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollCarousel(-1)}
                aria-label="Scroll previous"
                className="w-9 h-9 rounded-lg border border-gray-200 dark:border-[#262B40] bg-white dark:bg-[#131624] flex items-center justify-center text-gray-600 dark:text-gray-300 hover:border-[#4F46E5] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel(1)}
                aria-label="Scroll next"
                className="w-9 h-9 rounded-lg border border-gray-200 dark:border-[#262B40] bg-white dark:bg-[#131624] flex items-center justify-center text-gray-600 dark:text-gray-300 hover:border-[#4F46E5] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={carouselRef}
            className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth"
          >
            {newTools.map((tool) => (
              <div key={tool.slug} className="min-w-[270px] sm:min-w-[290px] snap-start">
                <ToolCard tool={tool} actionLabel="Try now" />
              </div>
            ))}
          </div>
        </section>

        {/* Why use ToolNest */}
        <section>
          <div className="text-center mb-8">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-gray-900 dark:text-white mb-2">
              Why use ToolNest
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Built to respect your privacy, your workflow speed, and your device resources.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: InfinityIcon,
                color: 'bg-indigo-50 text-[#4F46E5] dark:bg-indigo-950/50 dark:text-indigo-300',
                title: 'Free forever',
                desc: 'No hidden paywalls, no artificial credit systems, and no arbitrary daily caps. Pure accessible utility.',
              },
              {
                icon: Lock,
                color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300',
                title: '100% Private',
                desc: 'Processed locally in your browser sandbox using WebAssembly & Canvas. Files never touch a remote server.',
              },
              {
                icon: Zap,
                color: 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-300',
                title: 'Lightning Fast',
                desc: 'Zero network upload delay or queuing latency. Work gets calculated right on your hardware instantly.',
              },
              {
                icon: MonitorSmartphone,
                color: 'bg-sky-50 text-sky-600 dark:bg-sky-950/50 dark:text-sky-300',
                title: 'Works everywhere',
                desc: 'Responsive on mobile, tablet, laptop, and high-DPI desktop displays without downloading extra apps.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6"
              >
                <span className={`w-10 h-10 rounded-xl inline-flex items-center justify-center mb-4 ${item.color}`}>
                  <item.icon className="w-5 h-5" />
                </span>
                <h3 className="font-display font-bold text-base text-gray-900 dark:text-white mb-1.5">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section>
          <div className="text-center mb-8">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-gray-900 dark:text-white mb-2">
              How it works
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Get your job done in seconds with zero complicated setups.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                num: '1',
                title: 'Choose a tool',
                desc: 'Browse through our categorized directory or jump straight to any tool using the fast interactive search.',
              },
              {
                num: '2',
                title: 'Add your file',
                desc: 'Drag & drop into your browser workspace. Computation kicks off locally using native Web APIs.',
              },
              {
                num: '3',
                title: 'Download the result',
                desc: 'Instant high-speed local export. No watermarks added; clean deliverables saved directly to your device.',
              },
            ].map((step) => (
              <div
                key={step.num}
                className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 text-center"
              >
                <div className="w-9 h-9 mx-auto mb-3 rounded-full bg-[#4F46E5] text-white font-display font-bold text-sm flex items-center justify-center">
                  {step.num}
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
        </section>

        {/* Create a free account CTA Banner */}
        <section className="rounded-2xl bg-gradient-to-r from-[#EEF2FF] via-[#F5F3FF] to-[#ECFDF5] dark:from-[#1B1F38] dark:via-[#171A2E] dark:to-[#132924] border border-indigo-200/70 dark:border-[#2A3150] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="inline-block text-xs font-semibold text-[#4F46E5] dark:text-indigo-300 mb-1.5">
              Enhance your workflow
            </span>
            <h2 className="font-display font-bold text-2xl text-gray-900 dark:text-white mb-1">
              {user ? `Welcome back, ${user.name}` : 'Create a free account'}
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Save favorite tools, view your local history, and launch custom workspace shortcuts across sessions.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {user ? (
              <Link
                to="/dashboard"
                className="tn-btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/signup"
                  className="tn-btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Sign up free</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    loginUser({ name: 'Alex Morgan', email: 'alex.morgan@example.com' });
                    navigate('/dashboard');
                  }}
                  className="px-5 py-2.5 rounded-xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#2E3550] text-sm font-semibold text-gray-800 dark:text-gray-100 hover:border-[#4F46E5] transition-colors cursor-pointer"
                >
                  Open Demo Portal
                </button>
              </>
            )}
          </div>
        </section>

        {/* Frequently Asked Questions */}
        <FAQ
          subtitle="Everything you need to know about ToolNest's privacy & browser engines."
          items={HOME_FAQS}
        />
      </div>
    </div>
  );
}
