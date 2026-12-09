import { useState } from 'react';
import { X, Send, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function SuggestToolModal() {
  const { suggestModalOpen, setSuggestModalOpen, showToast } = useApp();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('PDF Tools');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!suggestModalOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const saved = JSON.parse(localStorage.getItem('tn_suggestions') || '[]');
    saved.unshift({ name, category, notes, date: new Date().toISOString() });
    localStorage.setItem('tn_suggestions', JSON.stringify(saved));
    setSubmitted(true);
    showToast('Tool suggestion saved locally');
    setTimeout(() => {
      setSubmitted(false);
      setName('');
      setNotes('');
      setSuggestModalOpen(false);
    }, 1400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] shadow-2xl p-6">
        <button
          type="button"
          onClick={() => setSuggestModalOpen(false)}
          aria-label="Close modal"
          className="absolute right-4 top-4 p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {submitted ? (
          <div className="py-8 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
            <h3 className="font-display font-bold text-lg text-gray-900 dark:text-white">
              Request Logged Locally!
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Thanks for helping shape ToolNest&apos;s client-side suite.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <h3 className="font-display font-bold text-lg text-gray-900 dark:text-white">
                Suggest a Browser Utility
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Request a pure client-side converter, calculator, or studio tool.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Tool Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., SVG to Lottie Converter"
                className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#1A1E30] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#1A1E30] text-sm"
              >
                <option>PDF Tools</option>
                <option>Image Tools</option>
                <option>Audio & Video</option>
                <option>Developer & Text</option>
                <option>Blockchain & Crypto</option>
                <option>Calculators</option>
                <option>Creator Tools</option>
                <option>Business Tools</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Details / Workflow
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Describe inputs, outputs, and expected browser behavior..."
                className="w-full p-3 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#1A1E30] text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full tn-btn-primary py-2.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Submit Suggestion</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
