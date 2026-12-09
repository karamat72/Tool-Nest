import { Link } from 'react-router-dom';
import { Layers, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Footer() {
  const { setSuggestModalOpen } = useApp();

  return (
    <footer className="bg-white dark:bg-[#131624] border-t border-[#E5E7EB] dark:border-[#262B40] mt-16">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8 pb-10 border-b border-gray-100 dark:border-[#262B40]">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#4F46E5] flex items-center justify-center text-white">
                <Layers className="w-4 h-4" />
              </span>
              <span className="font-display font-bold text-lg text-gray-900 dark:text-white">
                ToolNest
              </span>
            </Link>
            <p className="text-sm text-gray-600 dark:text-gray-400 max-w-sm leading-relaxed">
              Fast, zero-latency browser utilities executing 100% client-side. No trackers, no data ingestion, and zero servers between your input and output.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="w-4 h-4" />
              <span>100% Client-Side · Zero Telemetry</span>
            </div>
          </div>

          {/* Document & Media */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-gray-100 mb-3.5">
              Document & Media
            </h4>
            <ul className="space-y-2.5 text-sm text-gray-600 dark:text-gray-400">
              <li><Link to="/category/pdf-tools" className="hover:text-[#4F46E5] transition-colors">PDF & Document Tools</Link></li>
              <li><Link to="/tool/compress-pdf" className="hover:text-[#4F46E5] transition-colors">Compress PDF</Link></li>
              <li><Link to="/tool/background-remover" className="hover:text-[#4F46E5] transition-colors">Background Remover</Link></li>
              <li><Link to="/tool/mp4-to-mp3" className="hover:text-[#4F46E5] transition-colors">Audio & Video Studio</Link></li>
              <li><Link to="/tool/markdown-editor" className="hover:text-[#4F46E5] transition-colors">Markdown Studio</Link></li>
            </ul>
          </div>

          {/* Utility & Web3 */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-gray-100 mb-3.5">
              Utility & Web3
            </h4>
            <ul className="space-y-2.5 text-sm text-gray-600 dark:text-gray-400">
              <li><Link to="/tool/zip-extractor" className="hover:text-[#4F46E5] transition-colors">ZIP & Archive Tools</Link></li>
              <li><Link to="/category/blockchain-crypto" className="hover:text-[#4F46E5] transition-colors">Blockchain & Crypto</Link></li>
              <li><Link to="/category/calculators" className="hover:text-[#4F46E5] transition-colors">Financial Calculators</Link></li>
              <li><Link to="/tool/youtube-thumbnail-maker" className="hover:text-[#4F46E5] transition-colors">Creator Studio Tools</Link></li>
              <li><Link to="/category/business-tools" className="hover:text-[#4F46E5] transition-colors">Business Estimators</Link></li>
            </ul>
          </div>

          {/* Dev & Utilities */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-gray-100 mb-3.5">
              Dev & Utilities
            </h4>
            <ul className="space-y-2.5 text-sm text-gray-600 dark:text-gray-400">
              <li><Link to="/tool/json-formatter" className="hover:text-[#4F46E5] transition-colors">JSON Studio & Fixer</Link></li>
              <li><Link to="/tool/base64-encode-decode" className="hover:text-[#4F46E5] transition-colors">Base64 & Hex Suite</Link></li>
              <li><Link to="/tool/regex-tester" className="hover:text-[#4F46E5] transition-colors">Regex Sandbox</Link></li>
              <li><Link to="/tool/color-palette-generator" className="hover:text-[#4F46E5] transition-colors">Color Palette Generator</Link></li>
              <li><Link to="/tool/bmi-calculator" className="hover:text-[#4F46E5] transition-colors">Health & BMI Tools</Link></li>
            </ul>
          </div>

          {/* Platform */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-gray-100 mb-3.5">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm text-gray-600 dark:text-gray-400">
              <li><Link to="/tools" className="hover:text-[#4F46E5] transition-colors">All 100+ Tools</Link></li>
              <li><Link to="/studio" className="hover:text-[#4F46E5] transition-colors">ToolNest Studio</Link></li>
              <li><Link to="/dashboard" className="hover:text-[#4F46E5] transition-colors">Workspace Portal</Link></li>
              <li>
                <button
                  type="button"
                  onClick={() => setSuggestModalOpen(true)}
                  className="hover:text-[#4F46E5] transition-colors cursor-pointer"
                >
                  Suggest a Tool
                </button>
              </li>
              <li><Link to="/settings" className="hover:text-[#4F46E5] transition-colors">Privacy & Storage</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500 dark:text-gray-400">
          <p>© {new Date().getFullYear()} ToolNest. All 100+ tools free forever in your browser.</p>
          <div className="flex items-center gap-5">
            <Link to="/tools" className="hover:text-gray-900 dark:hover:text-white">Zero-Upload Architecture</Link>
            <Link to="/dashboard" className="hover:text-gray-900 dark:hover:text-white">Workspace</Link>
            <Link to="/settings" className="hover:text-gray-900 dark:hover:text-white">Preferences</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
