import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  ChevronDown,
  Star,
  Sun,
  Moon,
  Menu,
  X,
  Grid3X3,
  Layers,
  LayoutDashboard,
  History,
  Settings,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { useApp } from '../context/AppContext';
import ToolIcon from './ToolIcon';

export default function Navbar() {
  const { theme, toggleTheme, user, logoutUser, favorites } = useApp();
  const [query, setQuery] = useState('');
  const [megaOpen, setMegaOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const searchInputRef = useRef(null);
  const megaRef = useRef(null);
  const userMenuRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === 'Escape') {
        setMegaOpen(false);
        setUserMenuOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    setMegaOpen(false);
    setUserMenuOpen(false);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (megaRef.current && !megaRef.current.contains(e.target)) {
        setMegaOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/tools');
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#131624]/95 border-b border-[#E5E7EB] dark:border-[#262B40] backdrop-blur-md">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand + All Tools Dropdown + Nav Links */}
        <div className="flex items-center gap-5 lg:gap-6 min-w-0">
          <Link
            to="/"
            className="flex items-center gap-2.5 shrink-0 whitespace-nowrap group"
          >
            <span className="w-8 h-8 rounded-lg bg-[#4F46E5] flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
              <Layers className="w-4 h-4" />
            </span>
            <span className="font-display font-bold text-lg tracking-tight text-gray-900 dark:text-white">
              ToolNest
            </span>
          </Link>

          <div className="relative hidden md:block" ref={megaRef}>
            <button
              type="button"
              onClick={() => setMegaOpen((o) => !o)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100/80 dark:bg-[#1E2238] hover:bg-indigo-50 dark:hover:bg-indigo-950/50 hover:text-[#4F46E5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Grid3X3 className="w-3.5 h-3.5 text-[#4F46E5]" />
              <span>All Tools</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${megaOpen ? 'rotate-180' : ''}`} />
            </button>

            {megaOpen && (
              <div className="absolute left-0 mt-2 w-[660px] rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] shadow-2xl p-5 z-50">
                <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-gray-100 dark:border-[#262B40]">
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    11 Specialized Browser Suites
                  </span>
                  <Link
                    to="/tools"
                    className="text-xs font-semibold text-[#4F46E5] hover:underline"
                  >
                    Browse All 100+ Tools →
                  </Link>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {CATEGORIES.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/category/${cat.slug}`}
                      className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-[#F8F8FC] dark:hover:bg-[#1A1E30] transition-colors group"
                    >
                      <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${cat.bgClass} ${cat.textClass}`}>
                        <ToolIcon name={cat.icon} className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-gray-900 dark:text-gray-100 truncate group-hover:text-[#4F46E5]">
                          {cat.name}
                        </div>
                        <div className="text-[11px] text-gray-500 dark:text-gray-400 tabular-nums">
                          {cat.toolCount} tools
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <nav className="hidden xl:flex items-center gap-5 text-sm font-medium">
            <Link
              to="/"
              className={`whitespace-nowrap shrink-0 transition-colors ${
                isActive('/')
                  ? 'text-[#4F46E5] font-semibold'
                  : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Home
            </Link>
            <Link
              to="/tools"
              className={`whitespace-nowrap shrink-0 transition-colors ${
                isActive('/tools')
                  ? 'text-[#4F46E5] font-semibold'
                  : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Categories
            </Link>
            <Link
              to="/category/pdf-tools"
              className={`whitespace-nowrap shrink-0 transition-colors ${
                location.pathname.startsWith('/category/pdf')
                  ? 'text-[#4F46E5] font-semibold'
                  : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              PDF Suite
            </Link>
            <Link
              to="/studio"
              className={`whitespace-nowrap shrink-0 transition-colors ${
                isActive('/studio')
                  ? 'text-[#4F46E5] font-semibold'
                  : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Studio
            </Link>
          </nav>
        </div>

        {/* Center/Right: Search Bar + Actions */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <form onSubmit={handleSearchSubmit} className="relative hidden sm:block w-48 lg:w-64">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search 100+ tools..."
              aria-label="Search tools"
              className="w-full h-9 pl-9 pr-8 rounded-lg bg-[#F8F8FC] dark:bg-[#1A1E30] border border-[#E5E7EB] dark:border-[#262B40] text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/30 focus:border-[#4F46E5]"
            />
            <kbd className="hidden lg:inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-mono text-gray-400 bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] rounded absolute right-2 top-1/2 -translate-y-1/2">
              /
            </kbd>
          </form>

          <Link
            to="/favorites"
            title="Favorite Tools"
            className="hidden sm:inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#1A1E30] transition-colors whitespace-nowrap shrink-0"
          >
            <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
            <span className="tabular-nums">{favorites.length}</span>
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#1A1E30] transition-colors cursor-pointer shrink-0"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          {user ? (
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((o) => !o)}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-lg border border-gray-200 dark:border-[#262B40] bg-white dark:bg-[#1A1E30] hover:border-[#4F46E5]/50 transition-colors cursor-pointer"
              >
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-7 h-7 rounded-full object-cover"
                />
                <span className="hidden md:inline text-xs font-semibold text-gray-800 dark:text-gray-100 max-w-[100px] truncate">
                  {user.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] shadow-xl py-2 z-50">
                  <div className="px-3.5 py-2 border-b border-gray-100 dark:border-[#262B40]">
                    <div className="text-xs font-semibold text-gray-900 dark:text-white truncate">{user.name}</div>
                    <div className="text-[11px] text-gray-500 dark:text-gray-400 truncate">{user.email}</div>
                  </div>
                  <Link
                    to="/dashboard"
                    className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-gray-700 dark:text-gray-200 hover:bg-[#F8F8FC] dark:hover:bg-[#1A1E30]"
                  >
                    <LayoutDashboard className="w-4 h-4 text-[#4F46E5]" />
                    Dashboard
                  </Link>
                  <Link
                    to="/favorites"
                    className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-gray-700 dark:text-gray-200 hover:bg-[#F8F8FC] dark:hover:bg-[#1A1E30]"
                  >
                    <Star className="w-4 h-4 text-amber-500" />
                    Favorites
                  </Link>
                  <Link
                    to="/history"
                    className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-gray-700 dark:text-gray-200 hover:bg-[#F8F8FC] dark:hover:bg-[#1A1E30]"
                  >
                    <History className="w-4 h-4 text-emerald-500" />
                    History
                  </Link>
                  <Link
                    to="/settings"
                    className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-gray-700 dark:text-gray-200 hover:bg-[#F8F8FC] dark:hover:bg-[#1A1E30]"
                  >
                    <Settings className="w-4 h-4 text-gray-500" />
                    Account Settings
                  </Link>
                  <div className="my-1 border-t border-gray-100 dark:border-[#262B40]" />
                  <button
                    type="button"
                    onClick={() => {
                      logoutUser();
                      setUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2 shrink-0">
              <Link
                to="/login"
                className="px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-[#4F46E5] transition-colors whitespace-nowrap shrink-0"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="tn-btn-primary px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0"
              >
                Sign up free
              </Link>
            </div>
          )}

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#1A1E30] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-200 dark:border-[#262B40] bg-white dark:bg-[#131624] px-4 py-4 space-y-4">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search 100+ tools..."
              className="w-full h-10 pl-9 pr-4 rounded-lg bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-200 dark:border-[#262B40] text-sm"
            />
          </form>

          <div className="grid grid-cols-2 gap-2 text-sm font-medium">
            <Link to="/" className="p-2.5 rounded-lg bg-[#F8F8FC] dark:bg-[#1A1E30] text-gray-800 dark:text-gray-100">
              Home
            </Link>
            <Link to="/tools" className="p-2.5 rounded-lg bg-[#F8F8FC] dark:bg-[#1A1E30] text-gray-800 dark:text-gray-100">
              All Tools (100+)
            </Link>
            <Link to="/category/pdf-tools" className="p-2.5 rounded-lg bg-[#F8F8FC] dark:bg-[#1A1E30] text-gray-800 dark:text-gray-100">
              PDF Tools
            </Link>
            <Link to="/studio" className="p-2.5 rounded-lg bg-[#F8F8FC] dark:bg-[#1A1E30] text-gray-800 dark:text-gray-100">
              ToolNest Studio
            </Link>
            <Link to="/dashboard" className="p-2.5 rounded-lg bg-[#F8F8FC] dark:bg-[#1A1E30] text-gray-800 dark:text-gray-100">
              Workspace Portal
            </Link>
            <Link to="/favorites" className="p-2.5 rounded-lg bg-[#F8F8FC] dark:bg-[#1A1E30] text-gray-800 dark:text-gray-100">
              Favorites ({favorites.length})
            </Link>
          </div>

          {!user && (
            <div className="flex items-center gap-2 pt-2 border-t border-gray-100 dark:border-[#262B40]">
              <Link
                to="/login"
                className="flex-1 text-center py-2.5 rounded-lg border border-gray-200 dark:border-[#262B40] text-sm font-semibold text-gray-800 dark:text-gray-100"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="flex-1 text-center py-2.5 rounded-lg tn-btn-primary text-sm font-semibold"
              >
                Sign up free
              </Link>
            </div>
          )}

          <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 pt-1">
            <ShieldCheck className="w-4 h-4" />
            <span>100% Client-Side Processing · Zero Server Uploads</span>
          </div>
        </div>
      )}
    </header>
  );
}
