import { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  Copy,
  Download,
  FlipHorizontal2,
  Hash,
  MonitorPlay,
  Pause,
  Play,
  QrCode,
  RotateCcw,
  Subtitles,
  Youtube,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { downloadDataUrl, downloadText } from '../../utils/pdfUtils';

// 1. QR Code Generator (Real qrcode SVG & PNG)
export function QrCodeGeneratorTool() {
  const { recordToolRun, showToast } = useApp();
  const [content, setContent] = useState('https://toolnest.app/tools');
  const [fgColor, setFgColor] = useState('#1E1B4B');
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [ecLevel, setEcLevel] = useState('M');
  const [pngUrl, setPngUrl] = useState('');
  const [svgMarkup, setSvgMarkup] = useState('');

  useEffect(() => {
    const val = content.trim() || 'https://toolnest.app';
    QRCode.toDataURL(val, {
      width: 512,
      margin: 2,
      errorCorrectionLevel: ecLevel,
      color: { dark: fgColor, light: bgColor },
    })
      .then(setPngUrl)
      .catch(() => {});

    QRCode.toString(val, {
      type: 'svg',
      margin: 2,
      errorCorrectionLevel: ecLevel,
      color: { dark: fgColor, light: bgColor },
    })
      .then(setSvgMarkup)
      .catch(() => {});
  }, [content, fgColor, bgColor, ecLevel]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 font-display font-bold text-base">
          <QrCode className="w-5 h-5 text-[#4F46E5]" /> QR Payload & Styling
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1.5">URL, Text, or Wi-Fi String</label>
          <textarea
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="https://example.com or WIFI:T:WPA;S:MyNetwork;P:Secret;;"
            className="w-full rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] p-3.5 text-sm focus:outline-none focus:border-[#4F46E5]"
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <label className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3 cursor-pointer">
            <span className="block text-[11px] font-semibold text-gray-500 mb-1">Foreground</span>
            <div className="flex items-center gap-2">
              <input type="color" value={fgColor} onChange={(e) => setFgColor(e.target.value)} className="w-6 h-6 border-0 cursor-pointer" />
              <span className="font-mono text-xs">{fgColor}</span>
            </div>
          </label>
          <label className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3 cursor-pointer">
            <span className="block text-[11px] font-semibold text-gray-500 mb-1">Background</span>
            <div className="flex items-center gap-2">
              <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-6 h-6 border-0 cursor-pointer" />
              <span className="font-mono text-xs">{bgColor}</span>
            </div>
          </label>
          <div className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3">
            <span className="block text-[11px] font-semibold text-gray-500 mb-1">Error Correction</span>
            <select value={ecLevel} onChange={(e) => setEcLevel(e.target.value)} className="w-full bg-transparent text-xs font-bold focus:outline-none">
              <option value="L">L (7%)</option>
              <option value="M">M (15%)</option>
              <option value="Q">Q (25%)</option>
              <option value="H">H (30%)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 flex flex-col items-center justify-center space-y-5">
        {pngUrl && (
          <div className="p-4 rounded-2xl bg-white border border-gray-100 shadow-lg">
            <img src={pngUrl} alt="Generated QR Code" className="w-52 h-52 object-contain" />
          </div>
        )}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              downloadDataUrl(pngUrl, 'toolnest-qr.png');
              recordToolRun('qr-code-generator', `Generated PNG QR (${ecLevel})`);
              showToast('Downloaded PNG QR code');
            }}
            className="tn-btn-primary px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Download PNG (512px)
          </button>
          <button
            type="button"
            onClick={() => {
              downloadText(svgMarkup, 'toolnest-qr.svg', 'image/svg+xml');
              recordToolRun('qr-code-generator', `Generated vector SVG QR`);
              showToast('Downloaded SVG vector');
            }}
            className="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] text-xs font-semibold hover:border-[#4F46E5] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Export Vector SVG
          </button>
        </div>
      </div>
    </div>
  );
}

// 2. Hashtag Generator
export function HashtagGeneratorTool() {
  const { showToast, recordToolRun } = useApp();
  const [topic, setTopic] = useState('saas productivity');
  const [platform, setPlatform] = useState('Instagram');

  const clusters = useMemo(() => {
    const clean = topic.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim() || 'creator';
    const base = clean.split(/\s+/).filter(Boolean);
    const joined = base.join('');
    return {
      HighReach: [`#${joined}`, `#${base[0] || 'tech'}`, '#productivity', '#digitalworkflow', '#creatortools'],
      NicheSpecific: [`#${joined}tips`, `#${joined}2025`, `#buildinpublic`, `#microsaas`, `#indiehacker`],
      Community: [`#${platform.toLowerCase()}creators`, '#worksmart', '#modernworkflow', '#solopreneur', '#techstack'],
    };
  }, [topic, platform]);

  const allTags = [...clusters.HighReach, ...clusters.NicheSpecific, ...clusters.Community].join(' ');

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">Niche or Content Topic</label>
            <input value={topic} onChange={(e) => setTopic(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">Target Platform</label>
            <select value={platform} onChange={(e) => setPlatform(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-sm">
              {['Instagram', 'TikTok', 'YouTube Shorts', 'LinkedIn', 'X / Twitter'].map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.entries(clusters).map(([group, tags]) => (
            <div key={group} className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-4 space-y-2.5">
              <div className="text-xs font-bold text-[#4F46E5] flex items-center gap-1.5">
                <Hash className="w-3.5 h-3.5" /> {group.replace(/([A-Z])/g, ' $1').trim()}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {tags.map((t) => (
                  <span key={t} className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] text-xs font-mono">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-gray-500">Recommended Strategy for {platform}: 3–8 targeted tags</span>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(allTags);
              recordToolRun('hashtag-generator', `Copied 15 hashtags for ${platform}`);
              showToast('Copied 15 hashtags');
            }}
            className="tn-btn-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" /> Copy All 15 Tags
          </button>
        </div>
      </div>
    </div>
  );
}

// 3. YouTube Title & Description Checker
export function YoutubeTitleCheckerTool() {
  const [title, setTitle] = useState('I Built 100+ Browser Tools With Zero Backend Servers (Full Architecture)');
  const [desc, setDesc] = useState(
    'Discover how modern WebAssembly, Canvas, and Web Crypto APIs power an entire file toolkit right inside Chrome without sending a single byte to external servers.\n\n00:00 Local Architecture\n02:15 Client-side PDF Compression\n05:40 Three.js Interactive Workspace'
  );

  const foldPreview = desc.slice(0, 148);
  const titleWarn = title.length > 62;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 sm:p-6 space-y-4">
        <div>
          <div className="flex justify-between text-xs font-semibold mb-1.5">
            <span>Video Title</span>
            <span className={`tabular-nums ${titleWarn ? 'text-amber-600' : 'text-emerald-600'}`}>
              {title.length} / 100 chars {titleWarn ? '(May truncate >62 chars)' : '(Optimal)'}
            </span>
          </div>
          <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-sm" />
        </div>

        <div>
          <div className="flex justify-between text-xs font-semibold mb-1.5">
            <span>Description (First 150 chars shown above "Show more")</span>
            <span className="tabular-nums text-gray-500">{desc.length} / 5000</span>
          </div>
          <textarea rows={7} value={desc} onChange={(e) => setDesc(e.target.value)} className="w-full rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] p-3.5 text-xs leading-relaxed" />
        </div>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2 font-display font-bold text-sm">
          <Youtube className="w-5 h-5 text-rose-600" /> Desktop & Mobile Search Truncation Preview
        </div>
        <div className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-4 flex gap-3.5">
          <div className="w-40 h-24 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-700 shrink-0 flex items-center justify-center text-white text-xs font-bold">
            16:9 Preview
          </div>
          <div className="min-w-0">
            <div className="font-bold text-sm text-gray-900 dark:text-white line-clamp-2">{title || 'Untitled Video'}</div>
            <div className="text-[11px] text-gray-500 mt-1">ToolNest Studio · 42K views · 2 days ago</div>
            <div className="text-[11px] text-gray-500 mt-1 line-clamp-2">{foldPreview}{desc.length > 148 ? '...' : ''}</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          {[
            { label: 'Title Length', val: `${title.length} ch`, good: title.length >= 35 && title.length <= 65 },
            { label: 'Chapters Detected', val: /\d{1,2}:\d{2}/.test(desc) ? 'Yes' : 'No', good: /\d{1,2}:\d{2}/.test(desc) },
            { label: 'Above-Fold Hook', val: desc.length >= 90 ? 'Strong' : 'Short', good: desc.length >= 90 },
          ].map((a) => (
            <div key={a.label} className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3">
              <div className="text-[11px] text-gray-500">{a.label}</div>
              <div className={`font-display font-bold text-sm mt-0.5 ${a.good ? 'text-emerald-600' : 'text-amber-600'}`}>{a.val}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// 4. YouTube Thumbnail Maker & Live Feed Preview (PDF Page 19)
export function YoutubeThumbnailMakerTool() {
  const { recordToolRun, showToast } = useApp();
  const canvasRef = useRef(null);
  const [headline, setHeadline] = useState('ZERO BACKEND');
  const [subline, setSubline] = useState('100+ LOCAL TOOLS');
  const [bgHex, setBgHex] = useState('#312E81');
  const [accentHex, setAccentHex] = useState('#10B981');
  const [thumbDataUrl, setThumbDataUrl] = useState('');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 1280, 720);
    grad.addColorStop(0, bgHex);
    grad.addColorStop(1, '#0F172A');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1280, 720);

    ctx.fillStyle = accentHex;
    ctx.beginPath();
    ctx.arc(1050, 180, 220, 0, Math.PI * 2);
    ctx.globalAlpha = 0.22;
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.fillStyle = accentHex;
    ctx.fillRect(72, 185, 360, 62);
    ctx.fillStyle = '#0B0D14';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(subline.toUpperCase().slice(0, 24), 92, 228);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 112px sans-serif';
    ctx.fillText(headline.toUpperCase().slice(0, 18), 70, 385);

    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '600 32px sans-serif';
    ctx.fillText('100% Browser Engine · Fast & Private', 74, 465);

    setThumbDataUrl(canvas.toDataURL('image/png'));
  }, [headline, subline, bgHex, accentHex]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-4">
          <canvas ref={canvasRef} className="w-full aspect-video rounded-xl border border-gray-200 dark:border-[#262B40]" />
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-4">
          <div className="flex items-center gap-2 font-display font-bold text-sm">
            <MonitorPlay className="w-4 h-4 text-[#4F46E5]" /> 1280×720 Composer
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Badge Text</label>
            <input value={subline} onChange={(e) => setSubline(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Main Headline</label>
            <input value={headline} onChange={(e) => setHeadline(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-sm font-bold" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-2.5 cursor-pointer text-xs">
              Background
              <input type="color" value={bgHex} onChange={(e) => setBgHex(e.target.value)} className="mt-1 block w-full h-7 border-0" />
            </label>
            <label className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-2.5 cursor-pointer text-xs">
              Accent
              <input type="color" value={accentHex} onChange={(e) => setAccentHex(e.target.value)} className="mt-1 block w-full h-7 border-0" />
            </label>
          </div>
          <button
            type="button"
            onClick={() => {
              downloadDataUrl(thumbDataUrl, 'youtube-thumbnail-1280x720.png');
              recordToolRun('youtube-thumbnail-maker', 'Exported 1280×720 PNG thumbnail');
              showToast('Downloaded 1280×720 thumbnail');
            }}
            className="w-full tn-btn-primary py-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Download 1280×720 PNG
          </button>
        </div>
      </div>

      {/* Live YouTube Feed Preview */}
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5">
        <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Live YouTube Home Feed Context Check</div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-2">
            {thumbDataUrl && <img src={thumbDataUrl} alt="Your thumbnail" className="w-full aspect-video rounded-xl object-cover ring-2 ring-[#4F46E5]" />}
            <div className="text-xs font-bold text-gray-900 dark:text-white">{headline} — {subline} (Your Video)</div>
            <div className="text-[11px] text-gray-500">Your Channel · Just now</div>
          </div>
          {[
            { title: 'Why Client-Side WASM Tools Are Taking Over in 2025', ch: 'Frontend Weekly' },
            { title: '10 Design Tricks for High-Contrast Thumbnails', ch: 'Creator Lab' },
          ].map((comp, i) => (
            <div key={i} className="space-y-2 opacity-75">
              <div className="w-full aspect-video rounded-xl bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center text-white/70 text-xs font-semibold">
                Competitor Feed Item
              </div>
              <div className="text-xs font-semibold text-gray-800 dark:text-gray-200">{comp.title}</div>
              <div className="text-[11px] text-gray-500">{comp.ch} · 118K views</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// 5. Subtitle Editor, Timing Shifter & SRT-to-Text
const SAMPLE_SRT = `1
00:00:01,000 --> 00:00:04,200
Welcome to ToolNest — private utilities right inside your browser.

2
00:00:04,500 --> 00:00:08,100
Every file transformation happens locally with zero server uploads.

3
00:00:08,400 --> 00:00:12,000
Export crisp SRT, WebVTT, or clean plain text transcripts instantaneously.`;

function shiftSrtTimestamp(ts, offsetMs) {
  const m = ts.match(/(\d{2}):(\d{2}):(\d{2})[,.](\d{3})/);
  if (!m) return ts;
  const totalMs = Math.max(
    0,
    Number(m[1]) * 3600000 + Number(m[2]) * 60000 + Number(m[3]) * 1000 + Number(m[4]) + offsetMs
  );
  const h = Math.floor(totalMs / 3600000).toString().padStart(2, '0');
  const min = Math.floor((totalMs % 3600000) / 60000).toString().padStart(2, '0');
  const sec = Math.floor((totalMs % 60000) / 1000).toString().padStart(2, '0');
  const ms = (totalMs % 1000).toString().padStart(3, '0');
  return `${h}:${min}:${sec},${ms}`;
}

export function SubtitleTools({ slug }) {
  const { showToast } = useApp();
  const [srt, setSrt] = useState(SAMPLE_SRT);
  const [shiftMs, setShiftMs] = useState(1500);

  const shiftedSrt = useMemo(() => {
    return srt.replace(/(\d{2}:\d{2}:\d{2}[,.]\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}[,.]\d{3})/g, (_, a, b) => {
      return `${shiftSrtTimestamp(a, shiftMs)} --> ${shiftSrtTimestamp(b, shiftMs)}`;
    });
  }, [srt, shiftMs]);

  const cleanText = useMemo(() => {
    return srt
      .replace(/^\d+\s*$/gm, '')
      .replace(/\d{2}:\d{2}:\d{2}[,.]\d{3}\s*-->\s*\d{2}:\d{2}:\d{2}[,.]\d{3}.*$/gm, '')
      .replace(/<[^>]+>/g, '')
      .replace(/\n{2,}/g, '\n')
      .trim();
  }, [srt]);

  const vttOut = useMemo(() => `WEBVTT\n\n${srt.replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2')}`, [srt]);

  return (
    <div className="space-y-6">
      {slug === 'subtitle-timing-shifter' && (
        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold">Time Offset (milliseconds):</span>
            <input
              type="number"
              step="100"
              value={shiftMs}
              onChange={(e) => setShiftMs(Number(e.target.value))}
              className="w-28 px-3 py-1.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-mono text-xs font-bold"
            />
            {[-1000, -500, 500, 1500].map((v) => (
              <button key={v} type="button" onClick={() => setShiftMs(v)} className="px-2.5 py-1 rounded-lg bg-[#EEF2FF] dark:bg-indigo-950/40 text-[#4F46E5] text-xs font-semibold cursor-pointer">
                {v > 0 ? `+${v}ms` : `${v}ms`}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => downloadText(shiftedSrt, 'shifted-subtitles.srt')}
            className="tn-btn-primary px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
          >
            Download Shifted SRT
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold flex items-center gap-1.5">
              <Subtitles className="w-4 h-4 text-[#4F46E5]" /> Source SRT / VTT Cues
            </span>
            <button type="button" onClick={() => setSrt(SAMPLE_SRT)} className="text-xs font-semibold text-[#4F46E5] hover:underline cursor-pointer">
              Reset Sample
            </button>
          </div>
          <textarea rows={12} value={srt} onChange={(e) => setSrt(e.target.value)} className="w-full rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] p-3.5 font-mono text-xs" />
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold">
              {slug === 'srt-to-text' ? 'Clean Transcript Output' : slug === 'subtitle-timing-shifter' ? 'Shifted Output' : 'WebVTT Export Preview'}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  const payload = slug === 'srt-to-text' ? cleanText : slug === 'subtitle-timing-shifter' ? shiftedSrt : vttOut;
                  navigator.clipboard?.writeText(payload);
                  showToast('Output copied');
                }}
                className="px-3 py-1 rounded-lg border border-gray-200 dark:border-[#262B40] text-xs font-semibold cursor-pointer"
              >
                Copy
              </button>
              <button
                type="button"
                onClick={() => {
                  if (slug === 'srt-to-text') downloadText(cleanText, 'transcript.txt');
                  else downloadText(vttOut, 'captions.vtt');
                }}
                className="px-3 py-1 rounded-lg bg-[#4F46E5] text-white text-xs font-semibold cursor-pointer"
              >
                Export
              </button>
            </div>
          </div>
          <pre className="h-[268px] overflow-auto rounded-xl bg-gray-950 text-emerald-300 p-3.5 font-mono text-xs whitespace-pre-wrap">
            {slug === 'srt-to-text' ? cleanText : slug === 'subtitle-timing-shifter' ? shiftedSrt : vttOut}
          </pre>
        </div>
      </div>
    </div>
  );
}

// 6. Online Teleprompter Studio
export function TeleprompterStudioTool() {
  const [script, setScript] = useState(
    'Welcome to the ToolNest Teleprompter Studio.\n\nAdjust your reading speed in words per minute, scale the display font, or toggle mirror mode for physical glass beam-splitters.\n\nEverything runs smoothly in your local browser with zero cloud lag.\n\nLook directly at the lens, breathe evenly, and deliver your keynote cleanly.'
  );
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(38);
  const [fontSize, setFontSize] = useState(32);
  const [mirrored, setMirrored] = useState(false);
  const scrollerRef = useRef(null);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      if (scrollerRef.current) {
        scrollerRef.current.scrollTop += Math.max(1, Math.round(speed / 22));
      }
    }, 30);
    return () => clearInterval(id);
  }, [playing, speed]);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="tn-btn-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{playing ? 'Pause Scroll' : 'Start Prompting'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              if (scrollerRef.current) scrollerRef.current.scrollTop = 0;
            }}
            className="px-3 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Top
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
          <label className="flex items-center gap-2">
            <span>Speed ({speed})</span>
            <input type="range" min="15" max="100" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="accent-[#4F46E5]" />
          </label>
          <label className="flex items-center gap-2">
            <span>Size ({fontSize}px)</span>
            <input type="range" min="20" max="54" value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="accent-[#4F46E5]" />
          </label>
          <button
            type="button"
            onClick={() => setMirrored((m) => !m)}
            className={`px-3 py-1.5 rounded-lg border text-xs inline-flex items-center gap-1 cursor-pointer ${
              mirrored ? 'bg-[#4F46E5] text-white border-[#4F46E5]' : 'border-gray-200 dark:border-[#262B40]'
            }`}
          >
            <FlipHorizontal2 className="w-3.5 h-3.5" /> Mirror X
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="h-72 overflow-y-auto rounded-2xl bg-gray-950 text-white p-8 border-2 border-[#4F46E5]/30 relative"
      >
        <div
          className="max-w-3xl mx-auto font-display font-bold leading-relaxed whitespace-pre-wrap transition-transform"
          style={{ fontSize: `${fontSize}px`, transform: mirrored ? 'scaleX(-1)' : 'none' }}
        >
          {script}
          <div className="h-44" />
        </div>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-4">
        <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 mb-2">Edit Script Text</label>
        <textarea rows={4} value={script} onChange={(e) => setScript(e.target.value)} className="w-full rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] p-3 text-xs" />
      </div>
    </div>
  );
}
