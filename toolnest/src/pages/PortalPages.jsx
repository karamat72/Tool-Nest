import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Clock,
  Grid,
  History,
  LayoutDashboard,
  List,
  LogOut,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  UploadCloud,
  Wrench,
} from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { getToolBySlug, TOOLS } from '../data/tools';
import { useApp } from '../context/AppContext';
import ToolCard from '../components/ToolCard';
import ToolIcon from '../components/ToolIcon';

function PortalShell({ children, title, subtitle }) {
  const { user, logoutUser, loginUser, favorites, history } = useApp();
  const navigate = useNavigate();

  const activeUser = user || {
    name: 'Alex Morgan',
    email: 'alex.morgan@example.com',
    avatar: '/src/assets/images/avatar_alex_morgan_1796749057651.jpg',
    tier: 'Pro Plan Unlimited',
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar matching PDF Page 49-54 */}
        <aside className="lg:col-span-3 space-y-5">
          <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5">
            <div className="flex items-center gap-3 pb-4 border-b border-gray-100 dark:border-[#262B40]">
              <img
                src={activeUser.avatar}
                alt={activeUser.name}
                className="w-11 h-11 rounded-full object-cover border border-indigo-200"
              />
              <div className="min-w-0">
                <div className="font-display font-bold text-sm text-gray-900 dark:text-white truncate">{activeUser.name}</div>
                <div className="text-xs text-gray-500 truncate">{activeUser.email}</div>
              </div>
            </div>

            {!user && (
              <button
                type="button"
                onClick={() => loginUser({ name: 'Alex Morgan' })}
                className="mt-3 w-full py-2 rounded-xl bg-[#EEF2FF] dark:bg-indigo-950/40 text-[#4F46E5] text-xs font-bold cursor-pointer"
              >
                Activate Local Session
              </button>
            )}

            <nav className="mt-4 space-y-1">
              {[
                { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
                { to: '/favorites', icon: Star, label: `Favorites (${favorites.length})` },
                { to: '/history', icon: History, label: `History (${history.length})` },
                { to: '/tools', icon: Wrench, label: 'All Tools (103)' },
                { to: '/settings', icon: Settings, label: 'Account Settings' },
              ].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-[#4F46E5] text-white shadow-sm'
                        : 'text-gray-600 dark:text-gray-300 hover:bg-[#F8F8FC] dark:hover:bg-[#1A1E30]'
                    }`
                  }
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>

            <div className="mt-5 pt-4 border-t border-gray-100 dark:border-[#262B40]">
              <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400 px-3 mb-2">Suites</div>
              <div className="space-y-1 max-h-56 overflow-y-auto">
                {CATEGORIES.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/category/${cat.id}`}
                    className="flex items-center justify-between px-3 py-1.5 rounded-lg text-xs text-gray-600 dark:text-gray-300 hover:bg-[#F8F8FC] dark:hover:bg-[#1A1E30]"
                  >
                    <span className="truncate">{cat.name}</span>
                    <span className="text-[11px] text-gray-400 tabular-nums">{cat.toolCount}</span>
                  </Link>
                ))}
              </div>
            </div>

            {user && (
              <button
                type="button"
                onClick={() => {
                  logoutUser();
                  navigate('/');
                }}
                className="mt-4 w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
              >
                <LogOut className="w-4 h-4" /> Log out
              </button>
            )}
          </div>
        </aside>

        {/* Main Portal Area */}
        <main className="lg:col-span-9 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-gray-900 dark:text-white">{title}</h1>
              {subtitle && <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{subtitle}</p>}
            </div>
            <Link to="/studio" className="tn-btn-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" /> Open Multi-Mode Studio
            </Link>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}

// 1. Dashboard Page (PDF Page 49)
export function DashboardPage() {
  const { user, favorites, history, showToast } = useApp();
  const navigate = useNavigate();
  const firstName = (user?.name || 'Alex Morgan').split(' ')[0];

  const handleUniversalDrop = (file) => {
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext === 'pdf') navigate('/tool/compress-pdf');
    else if (['png', 'jpg', 'jpeg', 'webp'].includes(ext)) navigate('/tool/compress-image');
    else if (['mp4', 'webm', 'mov', 'mp3', 'wav'].includes(ext)) navigate('/tool/mp4-to-mp3');
    else if (ext === 'zip') navigate('/tool/zip-extractor');
    else if (ext === 'json') navigate('/tool/json-formatter');
    else navigate('/tool/file-type-detector');
    showToast(`Routed ${file.name} to best matching tool`);
  };

  const favTools = favorites.map((slug) => getToolBySlug(slug)).filter(Boolean).slice(0, 6);
  const recommended = TOOLS.filter((t) => t.popular).slice(0, 3);

  return (
    <PortalShell title={`Good morning, ${firstName}`} subtitle="Your local browser workspace, saved tools, and recent execution logs.">
      {/* 3 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Favorite Utilities', value: favorites.length, sub: 'Synced in browser storage' },
          { label: 'Local Runs Logged', value: history.length, sub: 'Zero server telemetry' },
          { label: 'Available Tools', value: TOOLS.length, sub: '11 specialized suites' },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5">
            <div className="text-xs font-semibold text-gray-500">{kpi.label}</div>
            <div className="font-display font-extrabold text-3xl text-gray-900 dark:text-white tabular-nums mt-1">{kpi.value}</div>
            <div className="text-[11px] text-emerald-600 font-semibold mt-1">{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Universal Smart File Drop */}
      <label className="block rounded-2xl border-2 border-dashed border-indigo-200 dark:border-[#2E3550] bg-[#EEF2FF]/50 dark:bg-[#131624] p-6 text-center cursor-pointer hover:border-[#4F46E5] transition-colors">
        <input type="file" className="hidden" onChange={(e) => handleUniversalDrop(e.target.files?.[0])} />
        <UploadCloud className="w-8 h-8 text-[#4F46E5] mx-auto mb-2" />
        <div className="font-display font-bold text-sm text-gray-900 dark:text-white">
          Universal Smart File Drop — Drop any PDF, Photo, Audio, ZIP, or JSON
        </div>
        <div className="text-xs text-gray-500 mt-0.5">Automatically opens the right ToolNest engine locally</div>
      </label>

      {/* Pinned Favorites */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display font-bold text-lg text-gray-900 dark:text-white">Your Favorite Tools</h2>
          <Link to="/favorites" className="text-xs font-bold text-[#4F46E5] hover:underline">View all</Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {favTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      </div>

      {/* Continue where you left off + Recommended */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-3">
          <h3 className="font-display font-bold text-base">Continue Where You Left Off</h3>
          {history.slice(0, 4).map((h) => (
            <Link key={h.id} to={`/tool/${h.slug}`} className="flex items-center justify-between p-3 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] hover:border-[#4F46E5] border border-transparent transition-colors">
              <div className="min-w-0">
                <div className="font-bold text-xs text-gray-900 dark:text-white truncate">{h.name}</div>
                <div className="text-[11px] text-gray-500 truncate">{h.summary}</div>
              </div>
              <span className="text-[11px] text-gray-400 shrink-0 ml-2">{h.timeLabel}</span>
            </Link>
          ))}
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-3">
          <h3 className="font-display font-bold text-base">Recommended For You</h3>
          {recommended.map((t) => (
            <Link key={t.slug} to={`/tool/${t.slug}`} className="flex items-center gap-3 p-3 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] hover:border-[#4F46E5] border border-transparent transition-colors">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-[#4F46E5] flex items-center justify-center shrink-0">
                <ToolIcon name={t.icon} className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-xs text-gray-900 dark:text-white">{t.name}</div>
                <div className="text-[11px] text-gray-500 truncate">{t.description}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </PortalShell>
  );
}

// 2. Favorites Page (PDF Pages 52-53)
export function FavoritesPage() {
  const { favorites } = useApp();
  const [search, setSearch] = useState('');
  const [view, setView] = useState('grid');
  const [showEmptyDemo, setShowEmptyDemo] = useState(false);

  const favList = showEmptyDemo
    ? []
    : favorites
        .map((s) => getToolBySlug(s))
        .filter(Boolean)
        .filter((t) => t.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <PortalShell title="Favorite Tools" subtitle="Quick-launch dock for your starred browser utilities">
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-4 flex flex-wrap items-center justify-between gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter saved favorites..."
          className="px-3.5 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-xs w-64"
        />
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowEmptyDemo((v) => !v)}
            className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-[#262B40] text-xs font-semibold cursor-pointer"
          >
            {showEmptyDemo ? 'Show Saved Grid' : 'Preview Empty State'}
          </button>
          <button type="button" onClick={() => setView('grid')} className={`p-2 rounded-lg cursor-pointer ${view === 'grid' ? 'bg-[#4F46E5] text-white' : 'bg-[#F8F8FC] dark:bg-[#1A1E30]'}`}>
            <Grid className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => setView('list')} className={`p-2 rounded-lg cursor-pointer ${view === 'list' ? 'bg-[#4F46E5] text-white' : 'bg-[#F8F8FC] dark:bg-[#1A1E30]'}`}>
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {favList.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-12 text-center space-y-4">
          <Star className="w-10 h-10 text-amber-400 mx-auto" />
          <h3 className="font-display font-bold text-lg">No favorite tools yet</h3>
          <p className="text-sm text-gray-500 max-w-md mx-auto">
            Click the star icon on any tool card to pin it here for instant one-click access.
          </p>
          <Link to="/tools" className="inline-block tn-btn-primary px-5 py-2.5 rounded-xl text-xs font-semibold">
            Explore All 103 Tools
          </Link>
        </div>
      ) : (
        <div className={view === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}>
          {favList.map((t) => (
            <ToolCard key={t.slug} tool={t} />
          ))}
        </div>
      )}
    </PortalShell>
  );
}

// 3. History Page (PDF Page 54)
export function HistoryPage() {
  const { history, saveHistory, setSaveHistory, clearHistory } = useApp();
  const weeklyBars = [
    { day: 'Mon', val: 4 },
    { day: 'Tue', val: 7 },
    { day: 'Wed', val: 5 },
    { day: 'Thu', val: 9 },
    { day: 'Fri', val: 6 },
    { day: 'Sat', val: 3 },
    { day: 'Sun', val: 5 },
  ];

  return (
    <PortalShell title="Execution History" subtitle="Local-only activity log stored strictly in your browser">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100 dark:border-[#262B40]">
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input type="checkbox" checked={saveHistory} onChange={(e) => setSaveHistory(e.target.checked)} className="accent-[#4F46E5]" />
              <span>Save tool execution logs locally</span>
            </label>
            <button
              type="button"
              onClick={clearHistory}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear History
            </button>
          </div>

          {history.length === 0 ? (
            <div className="py-10 text-center text-sm text-gray-500">No execution history recorded yet.</div>
          ) : (
            <div className="space-y-2.5">
              {history.map((item) => (
                <Link key={item.id} to={`/tool/${item.slug}`} className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] hover:border-[#4F46E5] border border-transparent transition-colors">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-gray-900 dark:text-white">{item.name}</span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-indigo-50 text-[#4F46E5] dark:bg-indigo-950/40">{item.category}</span>
                    </div>
                    <div className="text-xs text-gray-500 truncate mt-0.5">{item.summary}</div>
                  </div>
                  <div className="text-[11px] text-gray-400 shrink-0 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {item.timeLabel}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5">
            <h3 className="font-display font-bold text-sm mb-4">Weekly Usage Rhythm</h3>
            <div className="flex items-end justify-between gap-2 h-32">
              {weeklyBars.map((b) => (
                <div key={b.day} className="flex-1 flex flex-col items-center gap-1.5">
                  <div className="w-full rounded-t-lg bg-[#4F46E5]/85" style={{ height: `${b.val * 10}px` }} />
                  <span className="text-[11px] text-gray-500">{b.day}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="w-4 h-4" /> Client-Isolated Storage
            </div>
            <p className="text-xs text-emerald-800/80 dark:text-emerald-200/80 leading-relaxed">
              Your history never touches external servers. Clear it anytime with one click.
            </p>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}

// 4. Settings Page (PDF Pages 50-51)
export function SettingsPage() {
  const { user, updateUserProfile, theme, toggleTheme, clearHistory, showToast } = useApp();
  const [tab, setTab] = useState('profile');
  const [name, setName] = useState(user?.name || 'Alex Morgan');
  const [email, setEmail] = useState(user?.email || 'alex.morgan@example.com');

  return (
    <PortalShell title="Account Settings" subtitle="Manage local profile details, appearance preferences, and storage controls">
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 sm:p-6 space-y-6">
        <div className="flex flex-wrap gap-2 border-b border-gray-100 dark:border-[#262B40] pb-3">
          {[
            { id: 'profile', label: 'Profile' },
            { id: 'preferences', label: 'Preferences' },
            { id: 'security', label: 'Privacy & Storage' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-4 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                tab === t.id ? 'bg-[#4F46E5] text-white' : 'bg-[#F8F8FC] dark:bg-[#1A1E30] text-gray-600 dark:text-gray-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'profile' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateUserProfile({ name, email });
            }}
            className="space-y-4 max-w-lg"
          >
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">Display Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">Email Address</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-sm" />
            </div>
            <button type="submit" className="tn-btn-primary px-5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer">
              Save Changes Locally
            </button>
          </form>
        )}

        {tab === 'preferences' && (
          <div className="space-y-4 max-w-lg">
            <div className="flex items-center justify-between p-4 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30]">
              <div>
                <div className="text-sm font-bold">Color Theme</div>
                <div className="text-xs text-gray-500">Current: {theme === 'dark' ? 'Dark Mode' : 'Light Lavender'}</div>
              </div>
              <button type="button" onClick={toggleTheme} className="tn-btn-primary px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer">
                Switch Theme
              </button>
            </div>
          </div>
        )}

        {tab === 'security' && (
          <div className="space-y-4 max-w-lg">
            <div className="p-4 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-emerald-500" />
                <div>
                  <div className="text-sm font-bold">Reset Browser Storage</div>
                  <div className="text-xs text-gray-500">Clears execution history and local workspace cache</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  clearHistory();
                  showToast('Workspace storage cleaned');
                }}
                className="px-4 py-2 rounded-xl border border-rose-200 text-rose-600 text-xs font-semibold hover:bg-rose-50 cursor-pointer"
              >
                Reset Logs
              </button>
            </div>
          </div>
        )}
      </div>
    </PortalShell>
  );
}
