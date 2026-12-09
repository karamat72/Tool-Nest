import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getToolBySlug } from '../data/tools';

const DEFAULT_AVATAR = '/src/assets/images/avatar_alex_morgan_1796749057651.jpg';

const DEFAULT_FAVORITES = [
  'compress-pdf',
  'background-remover',
  'mp4-to-mp3',
  'json-formatter',
  'image-resizer',
  'qr-code-generator',
  'merge-pdf',
  'solana-base58',
];

const DEFAULT_HISTORY = [
  {
    id: 'h-1',
    slug: 'compress-pdf',
    name: 'Compress PDF',
    category: 'PDF Tools',
    summary: 'financial_report_q3_final.pdf · Saved 2.2 MB (-64%)',
    timeLabel: '2 hours ago',
    group: 'Today',
    timestamp: Date.now() - 2 * 3600 * 1000,
  },
  {
    id: 'h-2',
    slug: 'mp4-to-mp3',
    name: 'MP4 to MP3 Converter',
    category: 'Audio & Video',
    summary: 'keynote_recording_obs.mp4 · 320kbps WAV export',
    timeLabel: 'Yesterday at 4:15 PM',
    group: 'Yesterday',
    timestamp: Date.now() - 22 * 3600 * 1000,
  },
  {
    id: 'h-3',
    slug: 'json-formatter',
    name: 'JSON Studio & Tree Fixer',
    category: 'Developer & Text',
    summary: 'api_response_auth.json · Validated schema · 24 KB',
    timeLabel: 'Yesterday at 11:20 AM',
    group: 'Yesterday',
    timestamp: Date.now() - 27 * 3600 * 1000,
  },
  {
    id: 'h-4',
    slug: 'background-remover',
    name: 'Background Remover',
    category: 'Removal Tools',
    summary: 'profile_headshot_raw.png · Transparent PNG export',
    timeLabel: '2 days ago',
    group: 'Earlier',
    timestamp: Date.now() - 48 * 3600 * 1000,
  },
  {
    id: 'h-5',
    slug: 'solana-base58',
    name: 'Solana Base58 Converter',
    category: 'Blockchain & Crypto',
    summary: 'SPL Token Mint · Public key decoded',
    timeLabel: '3 days ago',
    group: 'Earlier',
    timestamp: Date.now() - 72 * 3600 * 1000,
  },
];

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('tn_theme') || 'light';
    } catch {
      return 'light';
    }
  });

  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('tn_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem('tn_favorites');
      return saved ? JSON.parse(saved) : DEFAULT_FAVORITES;
    } catch {
      return DEFAULT_FAVORITES;
    }
  });

  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem('tn_history');
      return saved ? JSON.parse(saved) : DEFAULT_HISTORY;
    } catch {
      return DEFAULT_HISTORY;
    }
  });

  const [saveHistory, setSaveHistory] = useState(() => {
    try {
      const saved = localStorage.getItem('tn_save_history');
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  const [authPromptOpen, setAuthPromptOpen] = useState(false);
  const [pendingFavoriteSlug, setPendingFavoriteSlug] = useState(null);
  const [suggestModalOpen, setSuggestModalOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('tn_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem('tn_favorites', JSON.stringify(favorites));
    } catch {}
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem('tn_history', JSON.stringify(history));
    } catch {}
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem('tn_save_history', JSON.stringify(saveHistory));
    } catch {}
  }, [saveHistory]);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 2800 ? null : prev));
    }, 3000);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const loginUser = useCallback(
    (profile) => {
      const nextUser = {
        name: profile?.name || 'Alex Morgan',
        email: profile?.email || 'alex.morgan@example.com',
        avatar: profile?.avatar || DEFAULT_AVATAR,
        tier: 'Pro Plan Unlimited',
      };
      setUser(nextUser);
      try {
        localStorage.setItem('tn_user', JSON.stringify(nextUser));
      } catch {}
      if (pendingFavoriteSlug) {
        setFavorites((prev) =>
          prev.includes(pendingFavoriteSlug) ? prev : [pendingFavoriteSlug, ...prev]
        );
        setPendingFavoriteSlug(null);
      }
      setAuthPromptOpen(false);
      showToast(`Signed in as ${nextUser.name}`);
    },
    [pendingFavoriteSlug, showToast]
  );

  const logoutUser = useCallback(() => {
    setUser(null);
    try {
      localStorage.removeItem('tn_user');
    } catch {}
    showToast('Signed out');
  }, [showToast]);

  const updateUserProfile = useCallback(
    (updates) => {
      setUser((prev) => {
        const next = { ...(prev || { name: 'Alex Morgan', email: 'alex.morgan@example.com', avatar: DEFAULT_AVATAR }), ...updates };
        try {
          localStorage.setItem('tn_user', JSON.stringify(next));
        } catch {}
        return next;
      });
      showToast('Profile settings saved locally');
    },
    [showToast]
  );

  const toggleFavorite = useCallback(
    (slug, forceAllowGuest = false) => {
      if (!user && !forceAllowGuest && !favorites.includes(slug)) {
        // Show Page 48 Auth Modal if guest clicks to favorite for the first time,
        // while allowing "Continue exploring as guest" to still save locally!
        setPendingFavoriteSlug(slug);
        setAuthPromptOpen(true);
        return;
      }
      setFavorites((prev) => {
        const exists = prev.includes(slug);
        const next = exists ? prev.filter((s) => s !== slug) : [slug, ...prev];
        showToast(exists ? 'Removed from favorites' : 'Saved to favorites');
        return next;
      });
    },
    [user, favorites, showToast]
  );

  const continueAsGuestSaveFavorite = useCallback(() => {
    if (pendingFavoriteSlug) {
      setFavorites((prev) =>
        prev.includes(pendingFavoriteSlug) ? prev : [pendingFavoriteSlug, ...prev]
      );
      showToast('Saved to local browser favorites');
      setPendingFavoriteSlug(null);
    }
    setAuthPromptOpen(false);
  }, [pendingFavoriteSlug, showToast]);

  const recordToolRun = useCallback(
    (slug, summary = 'Processed locally in browser') => {
      if (!saveHistory) return;
      const tool = getToolBySlug(slug);
      if (!tool) return;
      const entry = {
        id: `h-${Date.now()}`,
        slug,
        name: tool.name,
        category: tool.categoryId.replace('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        summary,
        timeLabel: 'Just now',
        group: 'Today',
        timestamp: Date.now(),
      };
      setHistory((prev) => [entry, ...prev].slice(0, 50));
    },
    [saveHistory]
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
    showToast('Local execution history cleared');
  }, [showToast]);

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        user,
        loginUser,
        logoutUser,
        updateUserProfile,
        favorites,
        toggleFavorite,
        history,
        recordToolRun,
        saveHistory,
        setSaveHistory,
        clearHistory,
        authPromptOpen,
        setAuthPromptOpen,
        continueAsGuestSaveFavorite,
        suggestModalOpen,
        setSuggestModalOpen,
        toast,
        showToast,
        DEFAULT_AVATAR,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
