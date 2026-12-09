import { Link } from 'react-router-dom';
import { Lock, Star, History, ShieldCheck, X, UserPlus } from 'lucide-react';
import { useApp } from '../context/AppContext';

/**
 * Faithful recreation of PDF Page 48 / 102: "Log in to save favorites" modal
 */
export default function AuthPromptModal() {
  const { authPromptOpen, setAuthPromptOpen, continueAsGuestSaveFavorite } = useApp();

  if (!authPromptOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] shadow-2xl p-6 sm:p-7">
        <button
          type="button"
          onClick={() => setAuthPromptOpen(false)}
          aria-label="Close modal"
          className="absolute right-4 top-4 p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-[#1A1E30] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-xs font-semibold text-[#4F46E5] mb-3">
          Account Sync Optional
        </div>

        <div className="flex items-center gap-3 mb-3">
          <div className="w-11 h-11 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center shadow-md shadow-indigo-500/25 shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-lg text-gray-900 dark:text-white">
              Log in to save favorites
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Instant sync for your workflow
            </p>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
          It&apos;s completely free and takes 10 seconds. Star your go-to tools, see your recent file activity, and keep your preferences synced in your browser.
        </p>

        <div className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-100 dark:border-[#262B40] p-4 space-y-3 mb-5">
          <div className="flex items-start gap-2.5">
            <Star className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-semibold text-gray-900 dark:text-white">Favorite unlimited tools</div>
              <div className="text-[11px] text-gray-500 dark:text-gray-400">Instant 1-click execution right from your top menu bar</div>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <History className="w-4 h-4 text-[#4F46E5] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-semibold text-gray-900 dark:text-white">Local tool history & jobs</div>
              <div className="text-[11px] text-gray-500 dark:text-gray-400">Resume parameter setups and review recent client-side runs</div>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-semibold text-gray-900 dark:text-white">100% free forever</div>
              <div className="text-[11px] text-gray-500 dark:text-gray-400">No credit card, no telemetry trackers, no usage quotas</div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 mb-3">
          <Link
            to="/signup"
            onClick={() => setAuthPromptOpen(false)}
            className="flex-1 tn-btn-primary py-2.5 px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <UserPlus className="w-4 h-4" />
            <span>Sign up free</span>
          </Link>
          <Link
            to="/login"
            onClick={() => setAuthPromptOpen(false)}
            className="py-2.5 px-4 rounded-xl border border-gray-200 dark:border-[#262B40] text-sm font-semibold text-gray-800 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-[#1A1E30]"
          >
            Log in
          </Link>
        </div>

        <button
          type="button"
          onClick={continueAsGuestSaveFavorite}
          className="w-full py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-[#4F46E5] transition-colors cursor-pointer"
        >
          Not now, save locally & continue exploring as guest →
        </button>

        <div className="mt-3 pt-3 border-t border-gray-100 dark:border-[#262B40] text-center text-[11px] text-gray-400">
          Client-side encrypted · No spam guaranteed
        </div>
      </div>
    </div>
  );
}
