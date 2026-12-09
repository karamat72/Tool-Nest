import { useMemo, useState } from 'react';
import { marked } from 'marked';
import {
  AlignLeft,
  Braces,
  Check,
  CheckCircle2,
  Code,
  Copy,
  Download,
  FileCode2,
  GitCompare,
  Layers,
  Link2,
  Plus,
  RefreshCw,
  Shield,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { downloadText } from '../../utils/pdfUtils';

function CopyButton({ value, label = 'Copy' }) {
  const { showToast } = useApp();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(String(value || '')).catch(() => {});
    setCopied(true);
    showToast('Copied to clipboard');
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-[#262B40] bg-white dark:bg-[#131624] text-xs font-semibold text-gray-700 dark:text-gray-200 hover:border-[#4F46E5] hover:text-[#4F46E5] transition-colors cursor-pointer"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
      <span>{copied ? 'Copied' : label}</span>
    </button>
  );
}

// 1. Base64 Encode & Decode
export function Base64Tool() {
  const { recordToolRun } = useApp();
  const [mode, setMode] = useState('encode');
  const [urlSafe, setUrlSafe] = useState(false);
  const [input, setInput] = useState('{"workspace":"ToolNest","engine":"client-browser","zeroUpload":true}');
  const [error, setError] = useState('');

  const output = useMemo(() => {
    setError('');
    if (!input) return '';
    try {
      if (mode === 'encode') {
        const bytes = new TextEncoder().encode(input);
        let bin = '';
        bytes.forEach((b) => {
          bin += String.fromCharCode(b);
        });
        let b64 = btoa(bin);
        if (urlSafe) b64 = b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        return b64;
      } else {
        let clean = input.trim().replace(/-/g, '+').replace(/_/g, '/');
        while (clean.length % 4) clean += '=';
        const bin = atob(clean);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return new TextDecoder().decode(bytes);
      }
    } catch {
      return '';
    }
  }, [input, mode, urlSafe]);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setMode('decode');
      const result = String(reader.result || '');
      const base64Part = result.includes(',') ? result.split(',')[1] : result;
      setInput(base64Part);
      recordToolRun('base64-encode-decode', `Converted ${file.name} to Base64`);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-1 border border-gray-200 dark:border-[#262B40]">
          {['encode', 'decode'].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors cursor-pointer ${
                mode === m ? 'bg-[#4F46E5] text-white' : 'text-gray-600 dark:text-gray-300'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300 cursor-pointer">
            <input
              type="checkbox"
              checked={urlSafe}
              onChange={(e) => setUrlSafe(e.target.checked)}
              className="accent-[#4F46E5]"
            />
            <span>URL-Safe RFC 4648 (-_)</span>
          </label>
          <label className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-[#262B40] text-xs font-semibold hover:border-[#4F46E5] cursor-pointer">
            Encode File
            <input type="file" className="hidden" onChange={handleFile} />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
              {mode === 'encode' ? 'Plain UTF-8 Input' : 'Base64 Input'}
            </span>
            <button
              type="button"
              onClick={() => setInput('')}
              className="text-xs text-gray-400 hover:text-rose-500 cursor-pointer"
            >
              Clear
            </button>
          </div>
          <textarea
            rows={8}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] p-3.5 font-mono text-xs focus:outline-none focus:border-[#4F46E5]"
          />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
              {mode === 'encode' ? 'Base64 Output' : 'Decoded UTF-8 Output'}
            </span>
            <CopyButton value={output} />
          </div>
          <textarea
            readOnly
            rows={8}
            value={output || (error ? error : mode === 'decode' && input ? 'Invalid Base64 string' : '')}
            className="w-full rounded-xl border border-gray-200 dark:border-[#262B40] bg-gray-50 dark:bg-[#0B0D14] p-3.5 font-mono text-xs focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}

// 2. Case Converter (with 9 modes + Developer Identifier Grid)
export function CaseConverterTool() {
  const { showToast, recordToolRun } = useApp();
  const [text, setText] = useState('toolnest local browser engine v2');
  const [activeCase, setActiveCase] = useState('Title Case');

  const words = useMemo(
    () =>
      text
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .replace(/[_-]+/g, ' ')
        .trim()
        .split(/\s+/)
        .filter(Boolean),
    [text]
  );

  const transforms = useMemo(
    () => ({
      'Sentence case': text ? text.charAt(0).toUpperCase() + text.slice(1).toLowerCase() : '',
      'lower case': text.toLowerCase(),
      'UPPER CASE': text.toUpperCase(),
      'Title Case': words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' '),
      'camelCase': words
        .map((w, i) => (i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()))
        .join(''),
      'PascalCase': words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(''),
      'snake_case': words.map((w) => w.toLowerCase()).join('_'),
      'kebab-case': words.map((w) => w.toLowerCase()).join('-'),
      'CONSTANT_CASE': words.map((w) => w.toUpperCase()).join('_'),
    }),
    [text, words]
  );

  const applyCase = (name) => {
    setActiveCase(name);
    setText(transforms[name]);
    recordToolRun('case-converter', `Converted text to ${name}`);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap gap-2">
          {Object.keys(transforms).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => applyCase(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeCase === c
                  ? 'bg-[#4F46E5] text-white'
                  : 'bg-[#F8F8FC] dark:bg-[#1A1E30] text-gray-700 dark:text-gray-300 hover:border-[#4F46E5] border border-gray-200 dark:border-[#262B40]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <textarea
          rows={5}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type or paste text to convert across 9 formatting styles..."
          className="w-full rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] p-4 text-sm focus:outline-none focus:border-[#4F46E5]"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-gray-500 tabular-nums">
            {text.length} characters · {words.length} words
          </span>
          <div className="flex items-center gap-2">
            <CopyButton value={text} label="Copy Text" />
            <button
              type="button"
              onClick={() => downloadText(text, 'converted-text.txt')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-[#262B40] text-xs font-semibold hover:border-[#4F46E5] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Export TXT
            </button>
          </div>
        </div>
      </div>

      {/* Developer Programmatic Identifier Previews */}
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 sm:p-6">
        <h3 className="font-display font-bold text-sm text-gray-900 dark:text-white mb-4">
          Developer Programmatic Identifier Previews
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {['camelCase', 'PascalCase', 'snake_case', 'kebab-case', 'CONSTANT_CASE', 'Title Case'].map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(transforms[k]);
                showToast(`Copied ${k}`);
              }}
              className="text-left rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-200 dark:border-[#262B40] p-3 hover:border-[#4F46E5] transition-colors cursor-pointer"
            >
              <div className="text-[11px] font-bold text-[#4F46E5] mb-1">{k}</div>
              <div className="font-mono text-xs text-gray-800 dark:text-gray-200 truncate">
                {transforms[k] || '—'}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// 3. Word & Character Counter (with Platform limits, Keyword Density, Flesch Reading Ease)
export function WordCounterTool() {
  const [text, setText] = useState(
    'ToolNest delivers private, browser-native document processing and creative utilities with zero uploads. Every PDF compressor, image studio, cryptographic hasher, and developer formatter runs cleanly inside client memory so sensitive company assets remain strictly on your device.'
  );

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const chars = text.length;
    const charsNoSpace = text.replace(/\s/g, '').length;
    const sentences = trimmed ? trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0).length : 0;
    const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length : 0;
    const readingMin = Math.max(1, Math.ceil(words.length / 225));
    const speakingMin = Math.max(1, Math.ceil(words.length / 135));

    // Syllables estimate for Flesch Reading Ease
    const countSyllables = (w) => {
      const clean = w.toLowerCase().replace(/[^a-z]/g, '');
      if (clean.length <= 3) return 1;
      const m = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').match(/[aeiouy]{1,2}/g);
      return m ? Math.max(1, m.length) : 1;
    };
    const totalSyllables = words.reduce((a, w) => a + countSyllables(w), 0);
    const flesch =
      words.length > 0 && sentences > 0
        ? Math.min(100, Math.max(0, Math.round(206.835 - 1.015 * (words.length / sentences) - 84.6 * (totalSyllables / words.length))))
        : 0;

    const stopWords = new Set(['the', 'and', 'for', 'with', 'that', 'this', 'your', 'from', 'into', 'are', 'you', 'all']);
    const freq = {};
    words.forEach((w) => {
      const clean = w.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (clean.length >= 3 && !stopWords.has(clean)) {
        freq[clean] = (freq[clean] || 0) + 1;
      }
    });
    const topKeywords = Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([word, count]) => ({
        word,
        count,
        pct: words.length ? ((count / words.length) * 100).toFixed(1) : '0.0',
      }));

    return { words: words.length, chars, charsNoSpace, sentences, paragraphs, readingMin, speakingMin, flesch, topKeywords };
  }, [text]);

  const platforms = [
    { name: 'X / Twitter Post', limit: 280 },
    { name: 'SEO Meta Description', limit: 160 },
    { name: 'Instagram Caption', limit: 2200 },
    { name: 'LinkedIn Post', limit: 3000 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Words', val: stats.words },
          { label: 'Characters', val: stats.chars },
          { label: 'No Spaces', val: stats.charsNoSpace },
          { label: 'Sentences', val: stats.sentences },
          { label: 'Paragraphs', val: stats.paragraphs },
          { label: 'Read / Speak', val: `${stats.readingMin}m / ${stats.speakingMin}m` },
        ].map((m) => (
          <div key={m.label} className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-4">
            <div className="text-[11px] font-semibold text-gray-500">{m.label}</div>
            <div className="font-display font-extrabold text-2xl text-gray-900 dark:text-white tabular-nums mt-0.5">
              {m.val}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
              <AlignLeft className="w-4 h-4 text-[#4F46E5]" /> Editor Canvas
            </span>
            <div className="flex items-center gap-2">
              <CopyButton value={text} />
              <button
                type="button"
                onClick={() => setText('')}
                className="text-xs text-gray-400 hover:text-rose-500 cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>
          <textarea
            rows={12}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Start typing or paste your article, copy, or code comments..."
            className="w-full rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] p-4 text-sm leading-relaxed focus:outline-none focus:border-[#4F46E5]"
          />
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-gray-700 dark:text-gray-300">Flesch Reading Ease</span>
              <span className="font-display font-extrabold text-lg text-[#4F46E5] tabular-nums">{stats.flesch}/100</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-gray-100 dark:bg-[#1A1E30] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] to-emerald-500 transition-all"
                style={{ width: `${stats.flesch}%` }}
              />
            </div>
            <p className="text-[11px] text-gray-500 mt-2">
              {stats.flesch >= 60 ? 'Clear & accessible for general web audiences.' : 'Dense technical or academic phrasing.'}
            </p>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-3">
            <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300">Social & SEO Platform Limits</h4>
            {platforms.map((p) => {
              const pct = Math.min(100, Math.round((stats.chars / p.limit) * 100));
              const over = stats.chars > p.limit;
              return (
                <div key={p.name}>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-gray-600 dark:text-gray-300">{p.name}</span>
                    <span className={`font-bold tabular-nums ${over ? 'text-rose-500' : 'text-emerald-600'}`}>
                      {stats.chars}/{p.limit}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-gray-100 dark:bg-[#1A1E30] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${over ? 'bg-rose-500' : 'bg-[#4F46E5]'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5">
            <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-2.5">Top Keyword Density</h4>
            {stats.topKeywords.length === 0 ? (
              <p className="text-xs text-gray-400">Add text to inspect keyword frequencies.</p>
            ) : (
              <div className="space-y-1.5">
                {stats.topKeywords.map((kw) => (
                  <div key={kw.word} className="flex items-center justify-between text-xs py-1 border-b border-gray-100 dark:border-[#262B40] last:border-0">
                    <span className="font-mono text-gray-800 dark:text-gray-200">{kw.word}</span>
                    <span className="text-gray-500 tabular-nums">
                      {kw.count}× ({kw.pct}%)
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// 4. URL Encode & Decode + Query Parameter Inspector
export function UrlEncodeDecodeTool() {
  const [rawUrl, setRawUrl] = useState('https://toolnest.app/search?q=compress+pdf+high+quality&category=pdf-tools&local=true');
  const [componentInput, setComponentInput] = useState('compress pdf & merge files @ 300 DPI');
  const [encodeMode, setEncodeMode] = useState('component');

  const parsed = useMemo(() => {
    try {
      const u = new URL(rawUrl);
      return {
        valid: true,
        protocol: u.protocol,
        host: u.host,
        pathname: u.pathname,
        hash: u.hash,
        params: Array.from(u.searchParams.entries()),
      };
    } catch {
      return { valid: false, params: [] };
    }
  }, [rawUrl]);

  const encodedComponent = useMemo(() => {
    try {
      return encodeMode === 'component' ? encodeURIComponent(componentInput) : encodeURI(componentInput);
    } catch {
      return 'Encoding error';
    }
  }, [componentInput, encodeMode]);

  const updateParam = (idx, key, val) => {
    try {
      const u = new URL(rawUrl);
      const entries = Array.from(u.searchParams.entries());
      entries[idx] = [key, val];
      u.search = new URLSearchParams(entries).toString();
      setRawUrl(u.toString());
    } catch {}
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display font-bold text-base text-gray-900 dark:text-white flex items-center gap-2">
            <Link2 className="w-4 h-4 text-[#4F46E5]" /> Live URL Structure & Query Parameter Inspector
          </h3>
          <CopyButton value={rawUrl} label="Copy Full URL" />
        </div>
        <input
          type="text"
          value={rawUrl}
          onChange={(e) => setRawUrl(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-mono text-xs focus:outline-none focus:border-[#4F46E5]"
        />
        {parsed.valid ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Protocol', v: parsed.protocol },
                { label: 'Host', v: parsed.host },
                { label: 'Path', v: parsed.pathname },
                { label: 'Params', v: `${parsed.params.length} keys` },
              ].map((item) => (
                <div key={item.label} className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3">
                  <div className="text-[11px] text-gray-500">{item.label}</div>
                  <div className="font-mono text-xs font-bold text-gray-900 dark:text-white truncate">{item.v}</div>
                </div>
              ))}
            </div>
            {parsed.params.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-bold text-gray-700 dark:text-gray-300">Editable Query Parameters</div>
                {parsed.params.map(([k, v], idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      value={k}
                      onChange={(e) => updateParam(idx, e.target.value, v)}
                      className="px-3 py-2 rounded-lg border border-gray-200 dark:border-[#262B40] bg-white dark:bg-[#0B0D14] font-mono text-xs"
                    />
                    <input
                      value={v}
                      onChange={(e) => updateParam(idx, k, e.target.value)}
                      className="px-3 py-2 rounded-lg border border-gray-200 dark:border-[#262B40] bg-white dark:bg-[#0B0D14] font-mono text-xs"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="text-xs text-amber-600">Enter a full URL starting with https:// to inspect structured parts.</div>
        )}
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-sm text-gray-900 dark:text-white">RFC 3986 Percent Encoder / Decoder</h3>
          <div className="inline-flex rounded-lg bg-[#F8F8FC] dark:bg-[#1A1E30] p-1">
            {['component', 'uri'].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setEncodeMode(m)}
                className={`px-3 py-1 rounded text-xs font-semibold cursor-pointer ${
                  encodeMode === m ? 'bg-[#4F46E5] text-white' : 'text-gray-600 dark:text-gray-300'
                }`}
              >
                {m === 'component' ? 'encodeURIComponent' : 'encodeURI'}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <textarea
            rows={4}
            value={componentInput}
            onChange={(e) => setComponentInput(e.target.value)}
            className="w-full rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] p-3 font-mono text-xs"
          />
          <div className="relative">
            <textarea
              readOnly
              rows={4}
              value={encodedComponent}
              className="w-full rounded-xl border border-gray-200 dark:border-[#262B40] bg-gray-50 dark:bg-[#0B0D14] p-3 font-mono text-xs"
            />
            <div className="mt-2 flex justify-end">
              <CopyButton value={encodedComponent} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 5. JSON Studio & Editor Pro
function jsonToTs(obj, name = 'RootObject') {
  if (obj === null) return `export type ${name} = null;`;
  if (typeof obj !== 'object') return `export type ${name} = ${typeof obj};`;
  if (Array.isArray(obj)) {
    const itemType = obj.length > 0 ? typeof obj[0] : 'unknown';
    return `export type ${name} = ${itemType}[];`;
  }
  const lines = [`export interface ${name} {`];
  Object.entries(obj).forEach(([k, v]) => {
    const t = v === null ? 'null' : Array.isArray(v) ? `${v.length ? typeof v[0] : 'unknown'}[]` : typeof v;
    lines.push(`  ${/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : `"${k}"`}: ${t};`);
  });
  lines.push('}');
  return lines.join('\n');
}

export function JsonStudioTool() {
  const { recordToolRun } = useApp();
  const [raw, setRaw] = useState(
    JSON.stringify(
      {
        platform: 'ToolNest',
        version: 2.4,
        clientSideOnly: true,
        categories: ['PDF Tools', 'Image Tools', 'Blockchain & Crypto'],
        metrics: { localTools: 103, telemetryBytes: 0 },
      },
      null,
      2
    )
  );
  const [viewTab, setViewTab] = useState('formatted');

  const analysis = useMemo(() => {
    try {
      const parsed = JSON.parse(raw);
      return {
        valid: true,
        parsed,
        formatted: JSON.stringify(parsed, null, 2),
        minified: JSON.stringify(parsed),
        tsInterface: jsonToTs(parsed, 'ToolNestPayload'),
        keysCount: typeof parsed === 'object' && parsed ? Object.keys(parsed).length : 0,
      };
    } catch (err) {
      return { valid: false, error: err.message };
    }
  }, [raw]);

  return (
    <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!analysis.valid}
            onClick={() => {
              setRaw(analysis.formatted);
              recordToolRun('json-formatter', 'Prettified JSON payload');
            }}
            className="tn-btn-primary px-3.5 py-2 rounded-xl text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            Beautify (2 Spaces)
          </button>
          <button
            type="button"
            disabled={!analysis.valid}
            onClick={() => {
              setRaw(analysis.minified);
              recordToolRun('json-formatter', 'Minified JSON payload');
            }}
            className="px-3.5 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] text-xs font-semibold hover:border-[#4F46E5] disabled:opacity-40 cursor-pointer"
          >
            Minify
          </button>
          <span
            className={`px-3 py-1 rounded-lg text-xs font-semibold ${
              analysis.valid
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
            }`}
          >
            {analysis.valid ? `Valid JSON · ${analysis.keysCount} top keys` : `Syntax Error`}
          </span>
        </div>

        <div className="inline-flex rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-1 border border-gray-200 dark:border-[#262B40]">
          {[
            { id: 'formatted', label: 'Tree / Preview' },
            { id: 'ts', label: 'TypeScript Types' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setViewTab(t.id)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                viewTab === t.id ? 'bg-[#4F46E5] text-white' : 'text-gray-600 dark:text-gray-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
              <Braces className="w-4 h-4 text-[#4F46E5]" /> Raw JSON Input
            </span>
            <CopyButton value={raw} />
          </div>
          <textarea
            rows={14}
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            className="w-full rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] p-4 font-mono text-xs focus:outline-none focus:border-[#4F46E5]"
          />
          {!analysis.valid && <p className="mt-2 text-xs text-rose-500 font-mono">{analysis.error}</p>}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
              {viewTab === 'ts' ? 'Generated Interface' : 'Formatted Output'}
            </span>
            <CopyButton value={analysis.valid ? (viewTab === 'ts' ? analysis.tsInterface : analysis.formatted) : ''} />
          </div>
          <pre className="h-[314px] overflow-auto rounded-xl border border-gray-200 dark:border-[#262B40] bg-gray-950 text-emerald-300 p-4 font-mono text-xs">
            {analysis.valid
              ? viewTab === 'ts'
                ? analysis.tsInterface
                : analysis.formatted
              : 'Fix JSON syntax error on the left to inspect output.'}
          </pre>
        </div>
      </div>
    </div>
  );
}

// 6. JWT Debugger
const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3JfOWYxYTJjIiwidXNlciI6IkFsZXggTW9yZ2FuIiwicGxhbiI6InBybyIsImlhdCI6MTczNTY4OTYwMCwiZXhwIjoxODkzNDU2MDAwfQ.8xF4uQp_toolnest_sample_signature';

export function JwtDebuggerTool() {
  const [token, setToken] = useState(SAMPLE_JWT);

  const decoded = useMemo(() => {
    const parts = token.trim().split('.');
    if (parts.length !== 3) return { valid: false, error: 'JWT must contain 3 dot-separated segments (header.payload.signature).' };
    try {
      const decodeB64Url = (s) => {
        let p = s.replace(/-/g, '+').replace(/_/g, '/');
        while (p.length % 4) p += '=';
        return JSON.parse(atob(p));
      };
      const header = decodeB64Url(parts[0]);
      const payload = decodeB64Url(parts[1]);
      const exp = payload.exp ? new Date(payload.exp * 1000) : null;
      const expired = exp ? exp.getTime() < Date.now() : false;
      return { valid: true, header, payload, signature: parts[2], exp, expired };
    } catch {
      return { valid: false, error: 'Invalid Base64URL or JSON structure in JWT.' };
    }
  }, [token]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-[#4F46E5]" /> Encoded JWT Token
          </span>
          <button
            type="button"
            onClick={() => setToken(SAMPLE_JWT)}
            className="text-xs font-semibold text-[#4F46E5] hover:underline cursor-pointer"
          >
            Load Sample JWT
          </button>
        </div>
        <textarea
          rows={10}
          value={token}
          onChange={(e) => setToken(e.target.value)}
          className="w-full rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] p-3.5 font-mono text-xs break-all focus:outline-none focus:border-[#4F46E5]"
        />
        {decoded.valid ? (
          <div className={`text-xs font-semibold px-3 py-2 rounded-xl ${decoded.expired ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>
            {decoded.exp ? `Expires: ${decoded.exp.toUTCString()} (${decoded.expired ? 'Expired' : 'Active'})` : 'No exp claim present'}
          </div>
        ) : (
          <div className="text-xs text-rose-500">{decoded.error}</div>
        )}
      </div>

      <div className="space-y-4">
        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-rose-600">HEADER: Algorithm & Token Type</span>
            <CopyButton value={decoded.valid ? JSON.stringify(decoded.header, null, 2) : ''} />
          </div>
          <pre className="rounded-xl bg-[#F8F8FC] dark:bg-[#0B0D14] p-3 font-mono text-xs overflow-auto">
            {decoded.valid ? JSON.stringify(decoded.header, null, 2) : '—'}
          </pre>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[#4F46E5]">PAYLOAD: Claims & Data</span>
            <CopyButton value={decoded.valid ? JSON.stringify(decoded.payload, null, 2) : ''} />
          </div>
          <pre className="rounded-xl bg-[#F8F8FC] dark:bg-[#0B0D14] p-3 font-mono text-xs overflow-auto max-h-56">
            {decoded.valid ? JSON.stringify(decoded.payload, null, 2) : '—'}
          </pre>
        </div>
      </div>
    </div>
  );
}

// 7. Visual Regex Sandbox
export function RegexTesterTool() {
  const [pattern, setPattern] = useState('([a-zA-Z0-9._-]+)@([a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})');
  const [flags, setFlags] = useState('g');
  const [testText, setTestText] = useState('Reach engineering at dev@toolnest.app or support@acme-corp.io for local audits.');

  const result = useMemo(() => {
    try {
      const safeFlags = flags.includes('g') ? flags : `${flags}g`;
      const rx = new RegExp(pattern, safeFlags);
      const matches = [];
      let m;
      let guard = 0;
      while ((m = rx.exec(testText)) !== null && guard < 100) {
        matches.push({ value: m[0], index: m.index, groups: m.slice(1) });
        if (m[0] === '') rx.lastIndex++;
        guard++;
      }
      return { valid: true, matches };
    } catch (e) {
      return { valid: false, error: e.message, matches: [] };
    }
  }, [pattern, flags, testText]);

  return (
    <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 sm:p-6 space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="sm:col-span-3">
          <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">Regular Expression</label>
          <input
            type="text"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-mono text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">Flags</label>
          <input
            type="text"
            value={flags}
            onChange={(e) => setFlags(e.target.value.replace(/[^gimsuy]/g, ''))}
            placeholder="gim"
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-mono text-xs"
          />
        </div>
      </div>

      {!result.valid && <div className="text-xs text-rose-500 font-mono">{result.error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1.5">Test String</label>
          <textarea
            rows={7}
            value={testText}
            onChange={(e) => setTestText(e.target.value)}
            className="w-full rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] p-3.5 font-mono text-xs"
          />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
              Matched Tokens ({result.matches.length})
            </span>
          </div>
          <div className="rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] p-3.5 space-y-2 max-h-[190px] overflow-y-auto">
            {result.matches.length === 0 ? (
              <div className="text-xs text-gray-400">No matches found.</div>
            ) : (
              result.matches.map((m, idx) => (
                <div key={idx} className="rounded-lg bg-white dark:bg-[#131624] p-2.5 border border-gray-100 dark:border-[#262B40] text-xs">
                  <div className="flex justify-between font-mono">
                    <span className="font-bold text-[#4F46E5]">{m.value}</span>
                    <span className="text-gray-400">index {m.index}</span>
                  </div>
                  {m.groups.length > 0 && (
                    <div className="text-[11px] text-gray-500 mt-1 font-mono">
                      Groups: {m.groups.map((g, gi) => `$${gi + 1}="${g}"`).join(' · ')}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// 8. Diff Checker
export function DiffCheckerTool() {
  const [left, setLeft] = useState('const engine = "server";\nconst maxUploadMB = 25;\nconst telemetry = true;');
  const [right, setRight] = useState('const engine = "client-browser";\nconst maxUploadMB = Infinity;\nconst telemetry = false;\nconst zeroUploads = true;');

  const diffRows = useMemo(() => {
    const a = left.split('\n');
    const b = right.split('\n');
    const maxLen = Math.max(a.length, b.length);
    const rows = [];
    for (let i = 0; i < maxLen; i++) {
      const l = a[i];
      const r = b[i];
      if (l === r) {
        rows.push({ line: i + 1, status: 'same', text: l ?? '' });
      } else {
        if (l !== undefined) rows.push({ line: i + 1, status: 'removed', text: l });
        if (r !== undefined) rows.push({ line: i + 1, status: 'added', text: r });
      }
    }
    return rows;
  }, [left, right]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-4">
          <div className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-2">Original Text</div>
          <textarea
            rows={7}
            value={left}
            onChange={(e) => setLeft(e.target.value)}
            className="w-full rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] p-3 font-mono text-xs"
          />
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-4">
          <div className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-2">Modified Text</div>
          <textarea
            rows={7}
            value={right}
            onChange={(e) => setRight(e.target.value)}
            className="w-full rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] p-3 font-mono text-xs"
          />
        </div>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5">
        <div className="flex items-center gap-2 mb-3">
          <GitCompare className="w-4 h-4 text-[#4F46E5]" />
          <h3 className="font-display font-bold text-sm text-gray-900 dark:text-white">Line-by-Line Comparison</h3>
        </div>
        <div className="rounded-xl overflow-hidden border border-gray-200 dark:border-[#262B40] font-mono text-xs divide-y divide-gray-100 dark:divide-[#262B40]">
          {diffRows.map((row, idx) => (
            <div
              key={idx}
              className={`flex items-center px-3 py-1.5 ${
                row.status === 'added'
                  ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300'
                  : row.status === 'removed'
                  ? 'bg-rose-50 text-rose-800 dark:bg-rose-950/30 dark:text-rose-300'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              <span className="w-8 shrink-0 text-gray-400 tabular-nums">{row.line}</span>
              <span className="w-5 shrink-0 font-bold">{row.status === 'added' ? '+' : row.status === 'removed' ? '-' : ' '}</span>
              <span className="break-all">{row.text || ' '}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// 9. CSS Gradient Studio
export function CssGradientStudioTool() {
  const [angle, setAngle] = useState(135);
  const [c1, setC1] = useState('#4F46E5');
  const [c2, setC2] = useState('#7C3AED');
  const [c3, setC3] = useState('#10B981');
  const [type, setType] = useState('linear');

  const cssVal =
    type === 'linear'
      ? `linear-gradient(${angle}deg, ${c1} 0%, ${c2} 50%, ${c3} 100%)`
      : `radial-gradient(circle at center, ${c1} 0%, ${c2} 55%, ${c3} 100%)`;

  const cssSnippet = `background: ${cssVal};`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div
        className="min-h-[280px] rounded-2xl border border-gray-200 dark:border-[#262B40] shadow-inner flex items-end p-5"
        style={{ background: cssVal }}
      >
        <div className="rounded-xl bg-white/90 backdrop-blur px-4 py-2 text-xs font-mono text-gray-900 shadow-sm">
          {cssSnippet}
        </div>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-4">
        <div className="flex gap-2">
          {['linear', 'radial'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                type === t ? 'bg-[#4F46E5] text-white' : 'bg-[#F8F8FC] dark:bg-[#1A1E30]'
              }`}
            >
              {t} Gradient
            </button>
          ))}
        </div>

        {type === 'linear' && (
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span>Angle</span>
              <span className="tabular-nums text-[#4F46E5]">{angle}°</span>
            </div>
            <input type="range" min="0" max="360" value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full accent-[#4F46E5]" />
          </div>
        )}

        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Stop 1', val: c1, set: setC1 },
            { label: 'Stop 2', val: c2, set: setC2 },
            { label: 'Stop 3', val: c3, set: setC3 },
          ].map((stop) => (
            <label key={stop.label} className="block rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3 cursor-pointer">
              <span className="block text-[11px] font-semibold text-gray-500 mb-1.5">{stop.label}</span>
              <div className="flex items-center gap-2">
                <input type="color" value={stop.val} onChange={(e) => stop.set(e.target.value)} className="w-7 h-7 rounded border-0 cursor-pointer" />
                <span className="font-mono text-xs">{stop.val}</span>
              </div>
            </label>
          ))}
        </div>

        <div className="rounded-xl bg-gray-950 text-indigo-200 p-3.5 font-mono text-xs flex items-center justify-between gap-2">
          <span className="truncate">{cssSnippet}</span>
          <CopyButton value={cssSnippet} />
        </div>
      </div>
    </div>
  );
}

// 10. Box Shadow Designer
export function BoxShadowDesignerTool() {
  const [x, setX] = useState(0);
  const [y, setY] = useState(18);
  const [blur, setBlur] = useState(40);
  const [spread, setSpread] = useState(-10);
  const [opacity, setOpacity] = useState(0.22);

  const shadowValue = `${x}px ${y}px ${blur}px ${spread}px rgba(79, 70, 229, ${opacity})`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="min-h-[300px] rounded-2xl bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-200 dark:border-[#262B40] flex items-center justify-center p-8">
        <div
          className="w-56 h-36 rounded-2xl bg-white dark:bg-[#131624] border border-gray-100 dark:border-[#262B40] flex flex-col items-center justify-center p-4 text-center"
          style={{ boxShadow: shadowValue }}
        >
          <Layers className="w-6 h-6 text-[#4F46E5] mb-2" />
          <div className="font-display font-bold text-sm text-gray-900 dark:text-white">Elevation Preview</div>
          <div className="text-[11px] text-gray-500">Soft Indigo Glow</div>
        </div>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-4">
        {[
          { label: 'Horizontal Offset (X)', val: x, min: -40, max: 40, set: setX, unit: 'px' },
          { label: 'Vertical Offset (Y)', val: y, min: -40, max: 60, set: setY, unit: 'px' },
          { label: 'Blur Radius', val: blur, min: 0, max: 100, set: setBlur, unit: 'px' },
          { label: 'Spread Radius', val: spread, min: -30, max: 30, set: setSpread, unit: 'px' },
        ].map((ctrl) => (
          <div key={ctrl.label}>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span>{ctrl.label}</span>
              <span className="tabular-nums text-[#4F46E5]">
                {ctrl.val}
                {ctrl.unit}
              </span>
            </div>
            <input type="range" min={ctrl.min} max={ctrl.max} value={ctrl.val} onChange={(e) => ctrl.set(Number(e.target.value))} className="w-full accent-[#4F46E5]" />
          </div>
        ))}
        <div>
          <div className="flex justify-between text-xs font-semibold mb-1">
            <span>Shadow Opacity</span>
            <span className="tabular-nums text-[#4F46E5]">{Math.round(opacity * 100)}%</span>
          </div>
          <input type="range" min="0.05" max="0.6" step="0.01" value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} className="w-full accent-[#4F46E5]" />
        </div>
        <div className="rounded-xl bg-gray-950 text-emerald-300 p-3.5 font-mono text-xs flex items-center justify-between gap-2">
          <span className="truncate">box-shadow: {shadowValue};</span>
          <CopyButton value={`box-shadow: ${shadowValue};`} />
        </div>
      </div>
    </div>
  );
}

// 11. Markdown & Rich HTML Studio
export function MarkdownRichEditorTool({ mode = 'markdown' }) {
  const [md, setMd] = useState(
    `# ToolNest Technical Brief\n\nWrite clean **GitHub-flavored Markdown** with live HTML compilation.\n\n- 100% client-side execution\n- Zero server telemetry\n- Instant HTML & MD export\n\n\`\`\`js\nconst engine = "browser-local";\n\`\`\`\n`
  );
  const [richHtml, setRichHtml] = useState(
    '<h2>Quarterly Product Roadmap</h2><p>Compose rich content visually and copy clean semantic HTML markup.</p><ul><li>Local PDF & Image Engine</li><li>Zero Cloud Storage Dependencies</li></ul>'
  );

  const renderedMd = useMemo(() => marked.parse(md || ''), [md]);

  if (mode === 'rich') {
    const exec = (cmd) => document.execCommand(cmd, false, null);
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-3">
          <div className="flex flex-wrap gap-1.5 pb-2 border-b border-gray-100 dark:border-[#262B40]">
            {[
              { label: 'Bold', cmd: 'bold' },
              { label: 'Italic', cmd: 'italic' },
              { label: 'Underline', cmd: 'underline' },
              { label: 'Bullet List', cmd: 'insertUnorderedList' },
            ].map((b) => (
              <button
                key={b.cmd}
                type="button"
                onClick={() => exec(b.cmd)}
                className="px-3 py-1 rounded-lg bg-[#F8F8FC] dark:bg-[#1A1E30] text-xs font-semibold hover:bg-indigo-50 cursor-pointer"
              >
                {b.label}
              </button>
            ))}
          </div>
          <div
            contentEditable
            suppressContentEditableWarning
            onInput={(e) => setRichHtml(e.currentTarget.innerHTML)}
            dangerouslySetInnerHTML={{ __html: richHtml }}
            className="min-h-[240px] rounded-xl border border-gray-200 dark:border-[#262B40] p-4 text-sm focus:outline-none prose dark:prose-invert max-w-none"
          />
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-700 dark:text-gray-300">Semantic HTML Output</span>
            <CopyButton value={richHtml} />
          </div>
          <textarea
            rows={12}
            value={richHtml}
            onChange={(e) => setRichHtml(e.target.value)}
            className="w-full rounded-xl bg-gray-950 text-emerald-300 p-4 font-mono text-xs"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
            <FileCode2 className="w-4 h-4 text-[#4F46E5]" /> Markdown Input
          </span>
          <button
            type="button"
            onClick={() => downloadText(md, 'document.md')}
            className="text-xs font-semibold text-[#4F46E5] hover:underline cursor-pointer"
          >
            Download .MD
          </button>
        </div>
        <textarea
          rows={14}
          value={md}
          onChange={(e) => setMd(e.target.value)}
          className="w-full rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] p-4 font-mono text-xs"
        />
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-gray-700 dark:text-gray-300">Rendered HTML Preview</span>
          <CopyButton value={renderedMd} label="Copy HTML" />
        </div>
        <div
          className="h-[314px] overflow-y-auto rounded-xl border border-gray-200 dark:border-[#262B40] p-4 prose prose-sm dark:prose-invert max-w-none"
          dangerouslySetInnerHTML={{ __html: renderedMd }}
        />
      </div>
    </div>
  );
}

// 12. Formatter Suite: CSV to JSON, SQL Formatter, UUID Generator, AI Prompt Formatter, Code Beautifier
export function FormatterSuiteTool({ slug }) {
  const { recordToolRun } = useApp();

  // UUID Generator
  const [uuids, setUuids] = useState(() => Array.from({ length: 5 }, () => crypto.randomUUID()));
  const [uuidCount, setUuidCount] = useState(5);

  // CSV to JSON
  const [csv, setCsv] = useState('id,name,category,local\n1,Compress PDF,PDF Tools,true\n2,Background Remover,Removal,true\n3,Keccak256 Engine,Crypto,true');

  // SQL Formatter
  const [sql, setSql] = useState('select u.id, u.email, count(t.id) as runs from users u inner join tool_runs t on t.user_id = u.id where u.plan = "pro" group by u.id order by runs desc limit 25;');

  // AI Prompt Formatter
  const [rolePrompt, setRolePrompt] = useState('Senior Frontend Engineer');
  const [taskPrompt, setTaskPrompt] = useState('Audit component accessibility and reduce bundle weight.');
  const [constraintsPrompt, setConstraintsPrompt] = useState('Zero external APIs; strict WCAG AA contrast.');

  // Code Beautifier
  const [codeLang, setCodeLang] = useState('js');
  const [codeRaw, setCodeRaw] = useState('function compressAsset(bytes,quality){if(!bytes)return null;return {size:bytes.length,quality};}');

  if (slug === 'uuid-generator') {
    const regenerate = () => {
      setUuids(Array.from({ length: Math.min(50, Math.max(1, uuidCount)) }, () => crypto.randomUUID()));
      recordToolRun(slug, `Generated ${uuidCount} RFC-4122 UUID v4 IDs`);
    };
    return (
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">Quantity:</label>
            <input
              type="number"
              min="1"
              max="50"
              value={uuidCount}
              onChange={(e) => setUuidCount(Number(e.target.value))}
              className="w-20 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-xs font-bold tabular-nums"
            />
            <button type="button" onClick={regenerate} className="tn-btn-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
              <RefreshCw className="w-3.5 h-3.5" /> Generate UUIDs
            </button>
          </div>
          <CopyButton value={uuids.join('\n')} label="Copy All" />
        </div>
        <div className="space-y-2">
          {uuids.map((id) => (
            <div key={id} className="flex items-center justify-between rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] px-4 py-2.5">
              <span className="font-mono text-xs sm:text-sm text-gray-900 dark:text-gray-100">{id}</span>
              <CopyButton value={id} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (slug === 'csv-to-json') {
    const lines = csv.trim().split('\n').filter(Boolean);
    const headers = lines[0] ? lines[0].split(',').map((h) => h.trim()) : [];
    const jsonArr = lines.slice(1).map((line) => {
      const vals = line.split(',').map((v) => v.trim());
      const obj = {};
      headers.forEach((h, i) => {
        const v = vals[i] ?? '';
        obj[h] = v === 'true' ? true : v === 'false' ? false : !isNaN(Number(v)) && v !== '' ? Number(v) : v;
      });
      return obj;
    });
    const outJson = JSON.stringify(jsonArr, null, 2);
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-2">
          <div className="text-xs font-bold text-gray-700 dark:text-gray-300">CSV Input</div>
          <textarea rows={10} value={csv} onChange={(e) => setCsv(e.target.value)} className="w-full rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] p-3.5 font-mono text-xs" />
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-700 dark:text-gray-300">Structured JSON Array ({jsonArr.length} rows)</span>
            <CopyButton value={outJson} />
          </div>
          <pre className="h-[235px] overflow-auto rounded-xl bg-gray-950 text-emerald-300 p-3.5 font-mono text-xs">{outJson}</pre>
        </div>
      </div>
    );
  }

  if (slug === 'sql-formatter') {
    const formattedSql = sql
      .replace(/\b(select|from|inner join|left join|right join|where|group by|order by|having|limit|insert into|values|update|set)\b/gi, (m) => `\n${m.toUpperCase()}`)
      .trim();
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-2">
          <div className="text-xs font-bold text-gray-700 dark:text-gray-300">Raw SQL Query</div>
          <textarea rows={9} value={sql} onChange={(e) => setSql(e.target.value)} className="w-full rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] p-3.5 font-mono text-xs" />
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-700 dark:text-gray-300">Formatted ANSI SQL</span>
            <CopyButton value={formattedSql} />
          </div>
          <pre className="h-[215px] overflow-auto rounded-xl bg-gray-950 text-indigo-200 p-3.5 font-mono text-xs">{formattedSql}</pre>
        </div>
      </div>
    );
  }

  if (slug === 'ai-prompt-formatter') {
    const compiled = `<role>\n${rolePrompt}\n</role>\n\n<task>\n${taskPrompt}\n</task>\n\n<constraints>\n${constraintsPrompt}\n</constraints>`;
    const estTokens = Math.max(1, Math.ceil(compiled.length / 4));
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-3">
          {[
            { label: 'System / Role Persona', val: rolePrompt, set: setRolePrompt },
            { label: 'Primary Task Instruction', val: taskPrompt, set: setTaskPrompt },
            { label: 'Strict Output Constraints', val: constraintsPrompt, set: setConstraintsPrompt },
          ].map((f) => (
            <div key={f.label}>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">{f.label}</label>
              <textarea rows={3} value={f.val} onChange={(e) => f.set(e.target.value)} className="w-full rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] p-2.5 text-xs" />
            </div>
          ))}
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#4F46E5]" /> Structured XML Prompt (~{estTokens} tokens)
            </span>
            <CopyButton value={compiled} />
          </div>
          <pre className="h-[250px] overflow-auto rounded-xl bg-gray-950 text-emerald-300 p-4 font-mono text-xs">{compiled}</pre>
        </div>
      </div>
    );
  }

  // Code Beautifier
  const prettyCode = codeRaw
    .replace(/;/g, ';\n')
    .replace(/\{/g, ' {\n  ')
    .replace(/\}/g, '\n}\n')
    .replace(/\n\s*\n/g, '\n')
    .trim();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold flex items-center gap-1.5">
            <Code className="w-4 h-4 text-[#4F46E5]" /> Source Code
          </span>
          <div className="flex gap-1.5">
            {['js', 'css', 'html'].map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setCodeLang(l)}
                className={`px-2.5 py-1 rounded text-xs font-bold uppercase cursor-pointer ${
                  codeLang === l ? 'bg-[#4F46E5] text-white' : 'bg-[#F8F8FC] dark:bg-[#1A1E30]'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
        <textarea rows={9} value={codeRaw} onChange={(e) => setCodeRaw(e.target.value)} className="w-full rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] p-3.5 font-mono text-xs" />
      </div>
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold">Formatted {codeLang.toUpperCase()}</span>
          <CopyButton value={prettyCode} />
        </div>
        <pre className="h-[215px] overflow-auto rounded-xl bg-gray-950 text-emerald-300 p-3.5 font-mono text-xs">{prettyCode}</pre>
      </div>
    </div>
  );
}
