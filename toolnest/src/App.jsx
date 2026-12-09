import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AuthPromptModal from './components/AuthPromptModal';
import SuggestToolModal from './components/SuggestToolModal';

import Home from './pages/Home';
import AllTools from './pages/AllTools';
import CategoryPage from './pages/CategoryPage';
import SearchResults from './pages/SearchResults';
import ToolDetail from './pages/ToolDetail';
import StudioWorkspace from './pages/StudioWorkspace';
import {
  ForgotPasswordPage,
  LoginPage,
  ResetPasswordPage,
  SignupPage,
  VerifyEmailPage,
} from './pages/AuthPages';
import {
  DashboardPage,
  FavoritesPage,
  HistoryPage,
  SettingsPage,
} from './pages/PortalPages';

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname, search]);
  return null;
}

function ToastBanner() {
  const { toast } = useApp();
  if (!toast) return null;
  return (
    <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-xs font-semibold shadow-xl border border-white/10">
      {toast.message}
    </div>
  );
}

function AppShell() {
  const location = useLocation();
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F8FC] dark:bg-[#0B0D14] text-gray-900 dark:text-gray-100 transition-colors">
      <ScrollToTop />
      <Navbar />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
          >
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/tools" element={<AllTools />} />
              <Route path="/category/:categorySlug" element={<CategoryPage />} />
              <Route path="/search" element={<SearchResults />} />
              <Route path="/tool/:slug" element={<ToolDetail />} />
              <Route path="/studio" element={<StudioWorkspace />} />

              {/* Auth Flows */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />

              {/* User Portal */}
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/favorites" element={<FavoritesPage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/settings" element={<SettingsPage />} />

              {/* Fallback */}
              <Route path="*" element={<Home />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <AuthPromptModal />
      <SuggestToolModal />
      <ToastBanner />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </BrowserRouter>
  );
}
