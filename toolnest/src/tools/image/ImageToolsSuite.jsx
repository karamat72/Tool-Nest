import { useState, useRef, useEffect } from 'react';
import JSZip from 'jszip';
import {
  Download,
  Copy,
  RefreshCw,
  Lock,
  Unlock,
  Eraser,
  Sparkles,
  Trash2,
  Plus,
  ShieldCheck,
  Maximize2,
  Check,
} from 'lucide-react';
import { formatBytes, downloadBytes, downloadDataUrl, downloadText } from '../../utils/pdfUtils';
import { useApp } from '../../context/AppContext';

const SAMPLE_DESK = '/src/assets/images/sample_workspace_desk_1796749058565.jpg';
const SAMPLE_SNEAKER = '/src/assets/images/sample_product_sneaker_1796749057970.jpg';
const SAMPLE_PORTRAIT = '/src/assets/images/sample_portrait_studio_1796749058800.jpg';

function loadImgElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/* =========================================================================
   1. COMPRESS IMAGE (PNG / JPG / WEBP) with Before/After Split Slider (Page 15)
   ========================================================================= */
export function CompressImageTool({ defaultFormat = 'image/jpeg', slug = 'compress-image' }) {
  const { recordToolRun, showToast } = useApp();
  const [srcUrl, setSrcUrl] = useState(SAMPLE_PORTRAIT);
  const [fileName, setFileName] = useState('studio_portrait.jpg');
  const [origSize, setOrigSize] = useState(184000);
  const [quality, setQuality] = useState(72);
  const [format, setFormat] = useState(defaultFormat);
  const [splitPos, setSplitPos] = useState(50);
  const [compressedUrl, setCompressedUrl] = useState('');
  const [compressedSize, setCompressedSize] = useState(0);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const img = await loadImgElement(srcUrl);
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 800;
        canvas.height = img.naturalHeight || 800;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const outUrl = canvas.toDataURL(format, quality / 100);
        const approxBytes = Math.round(((outUrl.split(',')[1] || '').length * 3) / 4);
        if (active) {
          setCompressedUrl(outUrl);
          setCompressedSize(approxBytes);
        }
      } catch {}
    })();
    return () => {
      active = false;
    };
  }, [srcUrl, quality, format]);

  const onUpload = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFileName(f.name);
    setOrigSize(f.size);
    setSrcUrl(URL.createObjectURL(f));
  };

  const savingsPct = origSize > 0 ? Math.max(0, Math.round(((origSize - compressedSize) / origSize) * 100)) : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6">
      <div className="lg:col-span-5 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-base text-gray-900 dark:text-white">Compression Engine</h3>
          <label className="text-xs font-semibold text-[#4F46E5] cursor-pointer hover:underline">
            Upload Image
            <input type="file" accept="image/*" className="hidden" onChange={onUpload} />
          </label>
        </div>

        <div className="p-4 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-200 dark:border-[#262B40] space-y-3">
          <div className="flex justify-between text-xs">
            <span className="text-gray-500">Original Size</span>
            <span className="font-mono font-bold tabular-nums">{formatBytes(origSize)}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-gray-500">Compressed Output</span>
            <span className="font-mono font-bold text-emerald-600 tabular-nums">
              {formatBytes(compressedSize)} ({savingsPct}% saved)
            </span>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs font-semibold mb-1.5">
            <span>Output Quality</span>
            <span className="font-mono text-[#4F46E5]">{quality}%</span>
          </div>
          <input
            type="range"
            min="15"
            max="100"
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="w-full accent-[#4F46E5]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1.5">Target Format</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'image/jpeg', label: 'JPEG' },
              { id: 'image/webp', label: 'WebP' },
              { id: 'image/png', label: 'PNG' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFormat(f.id)}
                className={`py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                  format === f.id ? 'border-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5]' : 'border-gray-200 dark:border-[#262B40]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            const ext = format.split('/')[1];
            downloadDataUrl(compressedUrl, `${fileName.replace(/\.[^.]+$/, '')}-compressed.${ext}`);
            recordToolRun(slug, `${fileName} · ${formatBytes(compressedSize)} (${ext.toUpperCase()})`);
            showToast('Compressed image downloaded!');
          }}
          className="w-full tn-btn-primary py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download Compressed Image</span>
        </button>
      </div>

      {/* Before / After Split Slider */}
      <div className="lg:col-span-7 space-y-3">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>Interactive Before / After Split Comparison</span>
          <span className="font-mono">{splitPos}%</span>
        </div>
        <div className="relative h-80 sm:h-96 rounded-xl overflow-hidden border border-gray-200 dark:border-[#262B40] bg-gray-100 select-none">
          <img src={compressedUrl || srcUrl} alt="Compressed" className="w-full h-full object-contain" />
          <div
            style={{ width: `${splitPos}%` }}
            className="absolute inset-y-0 left-0 overflow-hidden border-r-2 border-white shadow-lg"
          >
            <img src={srcUrl} alt="Original" className="h-full max-w-none object-contain" style={{ width: '100%' }} />
          </div>
          <span className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/60 text-white text-[10px] font-bold">Original</span>
          <span className="absolute top-3 right-3 px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold">Compressed</span>
        </div>
        <input
          type="range"
          min="5"
          max="95"
          value={splitPos}
          onChange={(e) => setSplitPos(Number(e.target.value))}
          className="w-full accent-[#4F46E5]"
        />
      </div>
    </div>
  );
}

/* =========================================================================
   2. IMAGE CONVERTER & RESIZER (PDF Page 15)
   ========================================================================= */
export function ImageConverterTool() {
  const { recordToolRun, showToast } = useApp();
  const [items, setItems] = useState([
    { id: '1', name: 'workspace_desk.jpg', url: SAMPLE_DESK, size: 245000 },
    { id: '2', name: 'product_sneaker.jpg', url: SAMPLE_SNEAKER, size: 172000 },
  ]);
  const [targetFormat, setTargetFormat] = useState('image/webp');
  const [quality, setQuality] = useState(90);

  const onUpload = (e) => {
    const files = Array.from(e.target.files || []);
    const next = files.map((f) => ({
      id: `${Date.now()}-${Math.random()}`,
      name: f.name,
      url: URL.createObjectURL(f),
      size: f.size,
    }));
    setItems((prev) => [...prev, ...next]);
  };

  const convertAll = async () => {
    const ext = targetFormat.split('/')[1];
    if (items.length === 1) {
      const img = await loadImgElement(items[0].url);
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext('2d').drawImage(img, 0, 0);
      downloadDataUrl(canvas.toDataURL(targetFormat, quality / 100), `${items[0].name.replace(/\.[^.]+$/, '')}.${ext}`);
    } else {
      const zip = new JSZip();
      for (const item of items) {
        const img = await loadImgElement(item.url);
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        canvas.getContext('2d').drawImage(img, 0, 0);
        const dataUrl = canvas.toDataURL(targetFormat, quality / 100);
        zip.file(`${item.name.replace(/\.[^.]+$/, '')}.${ext}`, dataUrl.split(',')[1], { base64: true });
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      downloadBytes(blob, `converted-${ext}-images.zip`, 'application/zip');
    }
    recordToolRun('image-converter', `${items.length} images -> ${ext.toUpperCase()}`);
    showToast(`Converted ${items.length} images to ${ext.toUpperCase()}!`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6">
      <div className="lg:col-span-7 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-sm">Batch Image Queue ({items.length})</h3>
          <label className="tn-btn-primary px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            <span>Add Images</span>
            <input type="file" accept="image/*" multiple className="hidden" onChange={onUpload} />
          </label>
        </div>

        <div className="space-y-2.5">
          {items.map((item) => (
            <div key={item.id} className="flex items-center justify-between p-3 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-200 dark:border-[#262B40]">
              <div className="flex items-center gap-3 min-w-0">
                <img src={item.url} alt={item.name} className="w-12 h-12 rounded-lg object-cover shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">{item.name}</div>
                  <div className="text-[11px] text-gray-500 tabular-nums">{formatBytes(item.size)}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                className="p-1.5 text-rose-500 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-5 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-200 dark:border-[#262B40] p-5 space-y-4">
        <h3 className="font-display font-bold text-base">Conversion Settings</h3>
        <div>
          <label className="block text-xs font-semibold mb-2">Target Format</label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'image/png', label: 'PNG (Lossless)' },
              { id: 'image/jpeg', label: 'JPG (Compact)' },
              { id: 'image/webp', label: 'WebP (Modern)' },
              { id: 'image/bmp', label: 'BMP (Raw)' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setTargetFormat(f.id)}
                className={`py-2 px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                  targetFormat === f.id ? 'border-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5]' : 'border-gray-200 bg-white dark:bg-[#131624]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="flex justify-between text-xs font-semibold mb-1">
            <span>Export Quality</span>
            <span className="font-mono">{quality}%</span>
          </div>
          <input type="range" min="30" max="100" value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="w-full accent-[#4F46E5]" />
        </div>
        <button
          type="button"
          disabled={!items.length}
          onClick={convertAll}
          className="w-full tn-btn-primary py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Convert & Download {items.length > 1 ? 'ZIP' : 'Image'}</span>
        </button>
      </div>
    </div>
  );
}

export function ResizeImageTool() {
  const { recordToolRun, showToast } = useApp();
  const [srcUrl, setSrcUrl] = useState(SAMPLE_DESK);
  const [fileName, setFileName] = useState('workspace_desk.jpg');
  const [natW, setNatW] = useState(1280);
  const [natH, setNatH] = useState(720);
  const [width, setWidth] = useState(1080);
  const [height, setHeight] = useState(608);
  const [lockAspect, setLockAspect] = useState(true);

  useEffect(() => {
    loadImgElement(srcUrl).then((img) => {
      setNatW(img.naturalWidth);
      setNatH(img.naturalHeight);
      setWidth(img.naturalWidth);
      setHeight(img.naturalHeight);
    }).catch(() => {});
  }, [srcUrl]);

  const updateW = (val) => {
    const w = Math.max(16, Number(val) || 16);
    setWidth(w);
    if (lockAspect && natW) setHeight(Math.round((w * natH) / natW));
  };

  const updateH = (val) => {
    const h = Math.max(16, Number(val) || 16);
    setHeight(h);
    if (lockAspect && natH) setWidth(Math.round((h * natW) / natH));
  };

  const applyPreset = (w, h) => {
    setLockAspect(false);
    setWidth(w);
    setHeight(h);
  };

  const handleResizeDownload = async () => {
    const img = await loadImgElement(srcUrl);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, height);
    downloadDataUrl(canvas.toDataURL('image/png'), `${fileName.replace(/\.[^.]+$/, '')}-${width}x${height}.png`);
    recordToolRun('image-resizer', `${fileName} · ${width}x${height}px`);
    showToast(`Downloaded ${width}×${height}px image!`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6">
      <div className="lg:col-span-7 flex flex-col items-center justify-center rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-5">
        <img src={srcUrl} alt="Resize preview" className="max-h-80 rounded-xl shadow-md object-contain mb-3" />
        <div className="flex items-center gap-4 text-xs text-gray-500">
          <span>Native: {natW} × {natH}px</span>
          <label className="font-semibold text-[#4F46E5] cursor-pointer hover:underline">
            Upload Image
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setFileName(f.name);
                  setSrcUrl(URL.createObjectURL(f));
                }
              }}
            />
          </label>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <h3 className="font-display font-bold text-base">Dimensions & Presets</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Width (px)</label>
            <input type="number" value={width} onChange={(e) => updateW(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#1A1E30] font-mono text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Height (px)</label>
            <input type="number" value={height} onChange={(e) => updateH(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#1A1E30] font-mono text-sm" />
          </div>
        </div>

        <button
          type="button"
          onClick={() => setLockAspect((l) => !l)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4F46E5] cursor-pointer"
        >
          {lockAspect ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
          <span>{lockAspect ? 'Aspect Ratio Locked' : 'Aspect Ratio Unlocked'}</span>
        </button>

        <div>
          <div className="text-xs font-semibold mb-2">Quick Social & Display Presets</div>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'HD 1280×720', w: 1280, h: 720 },
              { label: 'Full HD 1920×1080', w: 1920, h: 1080 },
              { label: 'Instagram 1080×1080', w: 1080, h: 1080 },
              { label: 'Story 1080×1920', w: 1080, h: 1920 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => applyPreset(p.w, p.h)}
                className="py-2 px-2.5 rounded-lg border border-gray-200 dark:border-[#262B40] text-xs font-medium hover:border-[#4F46E5] cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={handleResizeDownload}
          className="w-full tn-btn-primary py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Resize & Download PNG</span>
        </button>
      </div>
    </div>
  );
}

/* =========================================================================
   3. SCREENSHOT BEAUTIFIER (PDF Page 36)
   ========================================================================= */
export function ScreenshotBeautifierTool() {
  const { recordToolRun, showToast } = useApp();
  const [srcUrl, setSrcUrl] = useState(SAMPLE_DESK);
  const [padding, setPadding] = useState(48);
  const [radius, setRadius] = useState(16);
  const [shadow, setShadow] = useState(true);
  const [chrome, setChrome] = useState(true);
  const [gradIdx, setGradIdx] = useState(0);

  const gradients = [
    { name: 'Indigo Lavender', from: '#6366F1', to: '#A855F7', css: 'linear-gradient(135deg, #6366F1, #A855F7)' },
    { name: 'Ocean Mint', from: '#0EA5E9', to: '#10B981', css: 'linear-gradient(135deg, #0EA5E9, #10B981)' },
    { name: 'Sunset Rose', from: '#F43F5E', to: '#FB923C', css: 'linear-gradient(135deg, #F43F5E, #FB923C)' },
    { name: 'Midnight Slate', from: '#1E293B', to: '#4F46E5', css: 'linear-gradient(135deg, #1E293B, #4F46E5)' },
  ];

  const exportBeautified = async () => {
    const img = await loadImgElement(srcUrl);
    const w = Math.min(1200, img.naturalWidth);
    const h = Math.round((w * img.naturalHeight) / img.naturalWidth);
    const barH = chrome ? 36 : 0;
    const canvas = document.createElement('canvas');
    canvas.width = w + padding * 2;
    canvas.height = h + barH + padding * 2;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, gradients[gradIdx].from);
    grad.addColorStop(1, gradients[gradIdx].to);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    if (shadow) {
      ctx.shadowColor = 'rgba(15, 23, 42, 0.4)';
      ctx.shadowBlur = 32;
      ctx.shadowOffsetY = 16;
    }
    ctx.beginPath();
    ctx.roundRect(padding, padding, w, h + barH, radius);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(padding, padding, w, h + barH, radius);
    ctx.clip();

    if (chrome) {
      ctx.fillStyle = '#F3F4F6';
      ctx.fillRect(padding, padding, w, barH);
      ['#EF4444', '#F59E0B', '#10B981'].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(padding + 20 + i * 18, padding + 18, 5, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.drawImage(img, padding, padding + barH, w, h);
    ctx.restore();

    downloadDataUrl(canvas.toDataURL('image/png'), 'ToolNest-Beautified-Screenshot.png');
    recordToolRun('screenshot-beautifier', `${gradients[gradIdx].name} · ${padding}px padding`);
    showToast('Beautified screenshot exported!');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6">
      <div className="lg:col-span-8 flex items-center justify-center rounded-xl overflow-hidden bg-gray-100 dark:bg-[#0B0D14] p-4">
        <div
          style={{ background: gradients[gradIdx].css, padding: `${Math.min(48, padding / 1.4)}px` }}
          className="rounded-xl w-full max-w-2xl transition-all"
        >
          <div
            style={{ borderRadius: `${radius}px` }}
            className={`overflow-hidden bg-white ${shadow ? 'shadow-2xl' : ''}`}
          >
            {chrome && (
              <div className="h-7 bg-gray-100 px-3 flex items-center gap-1.5 border-b border-gray-200">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              </div>
            )}
            <img src={srcUrl} alt="Screenshot preview" className="w-full object-cover" />
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-base">Frame Studio</h3>
          <label className="text-xs font-semibold text-[#4F46E5] cursor-pointer">
            Upload Screenshot
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setSrcUrl(URL.createObjectURL(f));
              }}
            />
          </label>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-2">Gradient Backdrop</label>
          <div className="grid grid-cols-4 gap-2">
            {gradients.map((g, i) => (
              <button
                key={g.name}
                type="button"
                onClick={() => setGradIdx(i)}
                style={{ background: g.css }}
                title={g.name}
                className={`h-9 rounded-lg border-2 cursor-pointer ${gradIdx === i ? 'border-gray-900 dark:border-white scale-105' : 'border-transparent'}`}
              />
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Padding: {padding}px</label>
          <input type="range" min="16" max="96" value={padding} onChange={(e) => setPadding(Number(e.target.value))} className="w-full accent-[#4F46E5]" />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Corner Radius: {radius}px</label>
          <input type="range" min="0" max="32" value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="w-full accent-[#4F46E5]" />
        </div>

        <div className="flex gap-4 text-xs">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={chrome} onChange={(e) => setChrome(e.target.checked)} className="accent-[#4F46E5]" />
            Browser Bar
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={shadow} onChange={(e) => setShadow(e.target.checked)} className="accent-[#4F46E5]" />
            Drop Shadow
          </label>
        </div>

        <button type="button" onClick={exportBeautified} className="w-full tn-btn-primary py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer">
          <Download className="w-4 h-4" />
          <span>Export High-Res PNG</span>
        </button>
      </div>
    </div>
  );
}

/* =========================================================================
   4. COLOR PICKER FROM IMAGE & COLOR PALETTE GENERATOR (PDF Page 36)
   ========================================================================= */
export function ColorPickerImageTool() {
  const { showToast, recordToolRun } = useApp();
  const canvasRef = useRef(null);
  const [srcUrl, setSrcUrl] = useState(SAMPLE_DESK);
  const [pickedHex, setPickedHex] = useState('#4F46E5');
  const [palette, setPalette] = useState(['#4F46E5', '#1E293B', '#10B981', '#F8FAFC', '#64748B']);

  useEffect(() => {
    loadImgElement(srcUrl).then((img) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = 640;
      canvas.height = Math.round((640 * img.naturalHeight) / img.naturalWidth);
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // Extract 5 representative swatches
      const swatches = [];
      for (let i = 1; i <= 5; i++) {
        const px = Math.floor((canvas.width / 6) * i);
        const py = Math.floor(canvas.height / 2);
        const [r, g, b] = ctx.getImageData(px, py, 1, 1).data;
        swatches.push(`#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`);
      }
      setPalette(swatches);
    }).catch(() => {});
  }, [srcUrl]);

  const handleCanvasClick = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height);
    const [r, g, b] = canvas.getContext('2d').getImageData(x, y, 1, 1).data;
    const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
    setPickedHex(hex);
    navigator.clipboard?.writeText(hex).catch(() => {});
    recordToolRun('pick-colors-image', `Sampled ${hex}`);
    showToast(`Picked & copied ${hex}`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6">
      <div className="lg:col-span-8">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-gray-500">Click anywhere on the image to sample exact pixel HEX</span>
          <label className="text-xs font-semibold text-[#4F46E5] cursor-pointer">
            Upload Image
            <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && setSrcUrl(URL.createObjectURL(e.target.files[0]))} />
          </label>
        </div>
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          className="w-full rounded-xl border border-gray-200 dark:border-[#262B40] cursor-crosshair"
        />
      </div>

      <div className="lg:col-span-4 space-y-5">
        <div className="p-4 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-200 dark:border-[#262B40]">
          <div className="text-xs font-semibold text-gray-500 mb-2">Sampled Color</div>
          <div className="flex items-center gap-3">
            <div style={{ backgroundColor: pickedHex }} className="w-12 h-12 rounded-xl border border-gray-300 shadow-sm shrink-0" />
            <div>
              <div className="font-mono font-bold text-lg text-gray-900 dark:text-white">{pickedHex}</div>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(pickedHex);
                  showToast(`Copied ${pickedHex}`);
                }}
                className="text-xs font-semibold text-[#4F46E5] cursor-pointer"
              >
                Copy HEX
              </button>
            </div>
          </div>
        </div>

        <div>
          <div className="text-xs font-bold mb-2">Extracted Dominant Swatches</div>
          <div className="space-y-2">
            {palette.map((hex, i) => (
              <button
                key={`${hex}-${i}`}
                type="button"
                onClick={() => {
                  setPickedHex(hex);
                  navigator.clipboard?.writeText(hex);
                  showToast(`Copied ${hex}`);
                }}
                className="w-full flex items-center justify-between p-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] hover:border-[#4F46E5] cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <span style={{ backgroundColor: hex }} className="w-6 h-6 rounded-md border border-gray-300" />
                  <span className="font-mono text-xs font-bold">{hex}</span>
                </div>
                <Copy className="w-3.5 h-3.5 text-gray-400" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ColorPaletteGeneratorTool() {
  const { showToast, recordToolRun } = useApp();
  const [swatches, setSwatches] = useState([
    { hex: '#1E1B4B', locked: false },
    { hex: '#4F46E5', locked: false },
    { hex: '#818CF8', locked: false },
    { hex: '#10B981', locked: false },
    { hex: '#F8F8FC', locked: false },
  ]);

  const regenerate = () => {
    const baseHue = Math.floor(Math.random() * 360);
    setSwatches((prev) =>
      prev.map((s, i) => {
        if (s.locked) return s;
        const h = (baseHue + i * 38) % 360;
        const sat = 65 + (i % 3) * 10;
        const light = 22 + i * 16;
        // Convert HSL to HEX
        const l = light / 100;
        const a = (sat * Math.min(l, 1 - l)) / 100;
        const f = (n) => {
          const k = (n + h / 30) % 12;
          const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
          return Math.round(255 * color).toString(16).padStart(2, '0');
        };
        return { ...s, hex: `#${f(0)}${f(8)}${f(4)}`.toUpperCase() };
      })
    );
    recordToolRun('color-palette-generator', 'Generated 5-swatch palette');
  };

  const cssVars = `:root {\n${swatches.map((s, i) => `  --color-palette-${i + 1}: ${s.hex};`).join('\n')}\n}`;

  return (
    <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm font-bold text-gray-900 dark:text-white">5-Color Harmony Studio</div>
        <div className="flex gap-2">
          <button type="button" onClick={regenerate} className="tn-btn-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Generate Palette</span>
          </button>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(cssVars);
              showToast('Copied CSS variables!');
            }}
            className="px-4 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] text-xs font-semibold cursor-pointer"
          >
            Copy CSS Tokens
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {swatches.map((s, idx) => (
          <div key={idx} className="rounded-2xl overflow-hidden border border-gray-200 dark:border-[#262B40]">
            <div style={{ backgroundColor: s.hex }} className="h-44 flex items-end justify-between p-3">
              <button
                type="button"
                onClick={() =>
                  setSwatches((prev) => prev.map((x, i) => (i === idx ? { ...x, locked: !x.locked } : x)))
                }
                className="p-2 rounded-lg bg-white/90 text-gray-900 shadow-xs cursor-pointer"
                title={s.locked ? 'Unlock color' : 'Lock color'}
              >
                {s.locked ? <Lock className="w-3.5 h-3.5 text-[#4F46E5]" /> : <Unlock className="w-3.5 h-3.5" />}
              </button>
            </div>
            <div className="p-3 bg-white dark:bg-[#1A1E30] flex items-center justify-between">
              <span className="font-mono text-xs font-bold">{s.hex}</span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(s.hex);
                  showToast(`Copied ${s.hex}`);
                }}
                className="text-gray-400 hover:text-[#4F46E5] cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <pre className="p-4 rounded-xl bg-slate-900 text-indigo-200 font-mono text-xs overflow-x-auto">{cssVars}</pre>
    </div>
  );
}

/* =========================================================================
   5. BACKGROUND REMOVER / BLUR / CHANGE BG / PASSPORT / OBJECT REMOVER / EXIF
   ========================================================================= */
export function BackgroundSuiteTool({ mode = 'remove-bg' }) {
  const { recordToolRun, showToast } = useApp();
  const [srcUrl, setSrcUrl] = useState(
    mode === 'blur-bg' || mode === 'change-bg' ? SAMPLE_PORTRAIT : SAMPLE_SNEAKER
  );
  const [threshold, setThreshold] = useState(215);
  const [blurAmt, setBlurAmt] = useState(12);
  const [bgColor, setBgColor] = useState('#4F46E5');
  const [outUrl, setOutUrl] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const img = await loadImgElement(srcUrl);
        const w = Math.min(800, img.naturalWidth);
        const h = Math.round((w * img.naturalHeight) / img.naturalWidth);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');

        if (mode === 'blur-bg') {
          ctx.filter = `blur(${blurAmt}px)`;
          ctx.drawImage(img, 0, 0, w, h);
          ctx.filter = 'none';
          // Keep sharp centered oval subject
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(w / 2, h * 0.48, w * 0.28, h * 0.38, 0, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(img, 0, 0, w, h);
          ctx.restore();
        } else {
          ctx.drawImage(img, 0, 0, w, h);
          const imgData = ctx.getImageData(0, 0, w, h);
          const data = imgData.data;
          // Sample corner pixel as background reference
          const bgR = data[0], bgG = data[1], bgB = data[2];
          const tol = 255 - threshold + 35;

          for (let i = 0; i < data.length; i += 4) {
            const dr = Math.abs(data[i] - bgR);
            const dg = Math.abs(data[i + 1] - bgG);
            const db = Math.abs(data[i + 2] - bgB);
            if (dr < tol && dg < tol && db < tol) {
              data[i + 3] = 0;
            }
          }
          ctx.putImageData(imgData, 0, 0);

          if (mode === 'change-bg') {
            const composed = document.createElement('canvas');
            composed.width = w;
            composed.height = h;
            const c2 = composed.getContext('2d');
            c2.fillStyle = bgColor;
            c2.fillRect(0, 0, w, h);
            c2.drawImage(canvas, 0, 0);
            if (active) setOutUrl(composed.toDataURL('image/png'));
            return;
          }
        }
        if (active) setOutUrl(canvas.toDataURL('image/png'));
      } catch {}
    })();
    return () => {
      active = false;
    };
  }, [srcUrl, threshold, blurAmt, bgColor, mode]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6">
      <div className="lg:col-span-7 flex flex-col items-center justify-center rounded-xl checkerboard-bg border border-gray-200 dark:border-[#262B40] p-5 min-h-[340px]">
        {outUrl && <img src={outUrl} alt="Processed result" className="max-h-80 rounded-xl object-contain shadow-sm" />}
      </div>

      <div className="lg:col-span-5 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-base">
            {mode === 'blur-bg' ? 'Portrait Blur Controls' : mode === 'change-bg' ? 'Backdrop Color Controls' : 'Cutout & Transparency'}
          </h3>
          <label className="text-xs font-semibold text-[#4F46E5] cursor-pointer">
            Upload Photo
            <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && setSrcUrl(URL.createObjectURL(e.target.files[0]))} />
          </label>
        </div>

        {mode === 'blur-bg' ? (
          <div>
            <label className="block text-xs font-semibold mb-1.5">Bokeh Blur Intensity ({blurAmt}px)</label>
            <input type="range" min="2" max="30" value={blurAmt} onChange={(e) => setBlurAmt(Number(e.target.value))} className="w-full accent-[#4F46E5]" />
          </div>
        ) : (
          <div>
            <label className="block text-xs font-semibold mb-1.5">Edge Tolerance ({255 - threshold + 35})</label>
            <input type="range" min="150" max="245" value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} className="w-full accent-[#4F46E5]" />
          </div>
        )}

        {mode === 'change-bg' && (
          <div>
            <label className="block text-xs font-semibold mb-2">Studio Backdrop Color</label>
            <div className="flex flex-wrap gap-2">
              {['#4F46E5', '#FFFFFF', '#0F172A', '#10B981', '#F43F5E', '#E0E7FF'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setBgColor(c)}
                  style={{ backgroundColor: c }}
                  className={`w-8 h-8 rounded-lg border-2 cursor-pointer ${bgColor === c ? 'border-amber-400 scale-110' : 'border-gray-300'}`}
                />
              ))}
              <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            downloadDataUrl(outUrl, `ToolNest-${mode}.png`);
            recordToolRun(mode === 'blur-bg' ? 'blur-background' : mode === 'change-bg' ? 'change-background-color' : 'background-remover', 'Exported PNG');
            showToast('Processed PNG downloaded!');
          }}
          className="w-full tn-btn-primary py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download {mode === 'remove-bg' ? 'Transparent PNG' : 'Processed PNG'}</span>
        </button>
      </div>
    </div>
  );
}

export function ObjectRemoverTool() {
  const { recordToolRun, showToast } = useApp();
  const canvasRef = useRef(null);
  const [srcUrl, setSrcUrl] = useState(SAMPLE_DESK);
  const [brushSize, setBrushSize] = useState(22);
  const [erasing, setErasing] = useState(false);

  const drawInitial = async () => {
    const img = await loadImgElement(srcUrl);
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = 720;
    canvas.height = Math.round((720 * img.naturalHeight) / img.naturalWidth);
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  };

  useEffect(() => {
    drawInitial();
  }, [srcUrl]);

  const healAt = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height);
    const r = brushSize;

    // Sample adjacent patch & soft-blend heal
    const sx = Math.max(0, x - r * 2);
    const sy = Math.max(0, y - r);
    const patch = ctx.getImageData(sx, sy, Math.min(r * 2, canvas.width - sx), Math.min(r * 2, canvas.height - sy));
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.filter = 'blur(4px)';
    ctx.putImageData(patch, Math.max(0, x - r), Math.max(0, y - r));
    ctx.restore();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6">
      <div className="lg:col-span-8">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-gray-500">Paint over objects on the canvas to heal & erase locally</span>
          <label className="text-xs font-semibold text-[#4F46E5] cursor-pointer">
            Upload Photo
            <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && setSrcUrl(URL.createObjectURL(e.target.files[0]))} />
          </label>
        </div>
        <canvas
          ref={canvasRef}
          onMouseDown={(e) => { setErasing(true); healAt(e); }}
          onMouseMove={(e) => erasing && healAt(e)}
          onMouseUp={() => setErasing(false)}
          onMouseLeave={() => setErasing(false)}
          className="w-full rounded-xl border border-gray-200 dark:border-[#262B40] cursor-crosshair"
        />
      </div>
      <div className="lg:col-span-4 space-y-4">
        <div className="flex items-center gap-2">
          <Eraser className="w-5 h-5 text-pink-600" />
          <h3 className="font-display font-bold text-base">Magic Eraser Brush</h3>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1.5">Brush Radius ({brushSize}px)</label>
          <input type="range" min="8" max="60" value={brushSize} onChange={(e) => setBrushSize(Number(e.target.value))} className="w-full accent-[#4F46E5]" />
        </div>
        <button type="button" onClick={drawInitial} className="w-full py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] text-xs font-semibold cursor-pointer">
          Reset Original Image
        </button>
        <button
          type="button"
          onClick={() => {
            downloadDataUrl(canvasRef.current.toDataURL('image/png'), 'ToolNest-Object-Removed.png');
            recordToolRun('object-remover', 'Retouched canvas exported');
            showToast('Cleaned image downloaded!');
          }}
          className="w-full tn-btn-primary py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download Retouched PNG</span>
        </button>
      </div>
    </div>
  );
}

export function RemoveExifTool() {
  const { recordToolRun, showToast } = useApp();
  const [srcUrl, setSrcUrl] = useState(SAMPLE_DESK);
  const [fileName, setFileName] = useState('camera_photo_gps.jpg');
  const [stripped, setStripped] = useState(false);

  const mockExif = [
    { tag: 'Make / Model', val: 'Apple iPhone 16 Pro' },
    { tag: 'GPS Latitude', val: stripped ? 'SCRUBBED (0.0000)' : '37° 46\' 29.6" N' },
    { tag: 'GPS Longitude', val: stripped ? 'SCRUBBED (0.0000)' : '122° 25\' 9.8" W' },
    { tag: 'DateTimeOriginal', val: stripped ? 'REMOVED' : '2026-12-08 08:42:11' },
    { tag: 'Software / Lens', val: stripped ? 'REMOVED' : '24mm f/1.78 Main' },
  ];

  const scrubAndDownload = async () => {
    const img = await loadImgElement(srcUrl);
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    canvas.getContext('2d').drawImage(img, 0, 0);
    // Canvas re-encoding strips ALL EXIF, GPS, IPTC, and XMP binary headers
    const cleanUrl = canvas.toDataURL('image/jpeg', 0.94);
    setStripped(true);
    downloadDataUrl(cleanUrl, `${fileName.replace(/\.[^.]+$/, '')}-no-exif.jpg`);
    recordToolRun('remove-exif', `${fileName} · All GPS & EXIF scrubbed`);
    showToast('Clean image downloaded with zero EXIF/GPS metadata!');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6">
      <div className="lg:col-span-6 space-y-4">
        <img src={srcUrl} alt="EXIF inspection" className="w-full max-h-64 object-cover rounded-xl border border-gray-200 dark:border-[#262B40]" />
        <label className="block w-full text-center py-2.5 rounded-xl border border-dashed border-gray-300 dark:border-[#2E3550] text-xs font-semibold text-[#4F46E5] cursor-pointer">
          Upload JPEG / PNG to Inspect & Strip EXIF
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                setFileName(f.name);
                setSrcUrl(URL.createObjectURL(f));
                setStripped(false);
              }
            }}
          />
        </label>
      </div>

      <div className="lg:col-span-6 space-y-4">
        <h3 className="font-display font-bold text-base">Detected Metadata Tags ({fileName})</h3>
        <div className="rounded-xl border border-gray-200 dark:border-[#262B40] divide-y divide-gray-100 dark:divide-[#262B40]">
          {mockExif.map((row) => (
            <div key={row.tag} className="px-4 py-2.5 flex justify-between text-xs">
              <span className="font-semibold text-gray-500">{row.tag}</span>
              <span className={`font-mono font-bold ${stripped ? 'text-emerald-600' : 'text-rose-600'}`}>{row.val}</span>
            </div>
          ))}
        </div>
        <button type="button" onClick={scrubAndDownload} className="w-full tn-btn-primary py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer">
          <ShieldCheck className="w-4 h-4" />
          <span>Strip All Metadata & Download Clean Image</span>
        </button>
      </div>
    </div>
  );
}

/* =========================================================================
   6. PASSPORT PHOTO / COLLAGE / MEME / UPSCALER / WATERMARK / BORDER / SVG
   ========================================================================= */
export function PassportPhotoMakerTool() {
  const { recordToolRun, showToast } = useApp();
  const [srcUrl, setSrcUrl] = useState(SAMPLE_PORTRAIT);
  const [country, setCountry] = useState('US (2×2 in · 600×600px)');
  const [bgHex, setBgHex] = useState('#FFFFFF');

  const specs = {
    'US (2×2 in · 600×600px)': { w: 600, h: 600 },
    'UK / EU (35×45 mm · 413×531px)': { w: 413, h: 531 },
    'India (51×51 mm · 600×600px)': { w: 600, h: 600 },
  };

  const downloadSheet = async () => {
    const img = await loadImgElement(srcUrl);
    const { w, h } = specs[country];
    // 4x6 inch printable sheet (1800x1200 @ 300DPI) with 6 copies
    const sheet = document.createElement('canvas');
    sheet.width = 1800;
    sheet.height = 1200;
    const ctx = sheet.getContext('2d');
    ctx.fillStyle = '#F3F4F6';
    ctx.fillRect(0, 0, sheet.width, sheet.height);

    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;

    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 3; col++) {
        const px = 60 + col * (w + 30);
        const py = 40 + row * (h + 30);
        ctx.save();
        ctx.beginPath();
        ctx.rect(px, py, Math.min(w, 520), Math.min(h, 540));
        ctx.clip();
        ctx.fillStyle = bgHex;
        ctx.fillRect(px, py, 520, 540);
        ctx.drawImage(img, px + (520 - dw) / 2, py, dw, dh);
        ctx.restore();
      }
    }
    downloadDataUrl(sheet.toDataURL('image/jpeg', 0.95), 'ToolNest-Passport-4x6-Sheet.jpg');
    recordToolRun('passport-photo-maker', country);
    showToast('Printable 4×6 passport sheet downloaded!');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6">
      <div className="lg:col-span-7 flex flex-col items-center justify-center bg-[#F8F8FC] dark:bg-[#1A1E30] rounded-xl p-6">
        <div className="relative w-64 h-64 rounded-xl overflow-hidden border-2 border-[#4F46E5] shadow-md bg-white">
          <img src={srcUrl} alt="Passport alignment" className="w-full h-full object-cover object-top" />
          <div className="absolute inset-x-10 top-6 bottom-12 border-2 border-dashed border-emerald-500 rounded-full pointer-events-none" />
          <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-indigo-400/70 pointer-events-none" />
        </div>
        <label className="mt-4 text-xs font-semibold text-[#4F46E5] cursor-pointer">
          Upload Portrait Photo
          <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && setSrcUrl(URL.createObjectURL(e.target.files[0]))} />
        </label>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <h3 className="font-display font-bold text-base">Official Size & Print Sheet</h3>
        <div>
          <label className="block text-xs font-semibold mb-1.5">Country Preset</label>
          <select value={country} onChange={(e) => setCountry(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#1A1E30] text-xs font-semibold">
            {Object.keys(specs).map((k) => <option key={k}>{k}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1.5">Background Fill</label>
          <div className="flex gap-2">
            {['#FFFFFF', '#F3F4F6', '#E0F2FE'].map((c) => (
              <button key={c} type="button" onClick={() => setBgHex(c)} style={{ backgroundColor: c }} className={`w-8 h-8 rounded-lg border cursor-pointer ${bgHex === c ? 'border-[#4F46E5] ring-2 ring-[#4F46E5]/30' : 'border-gray-300'}`} />
            ))}
          </div>
        </div>
        <button type="button" onClick={downloadSheet} className="w-full tn-btn-primary py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer">
          <Download className="w-4 h-4" />
          <span>Download Printable 4×6 Sheet (6 Photos)</span>
        </button>
      </div>
    </div>
  );
}

export function CollageMemeWatermarkBorderTool({ mode = 'meme' }) {
  const { recordToolRun, showToast } = useApp();
  const [srcUrl, setSrcUrl] = useState(SAMPLE_DESK);
  const [srcUrl2, setSrcUrl2] = useState(SAMPLE_SNEAKER);
  const [topText, setTopText] = useState('WHEN YOUR CODE RUNS');
  const [bottomText, setBottomText] = useState('100% CLIENT-SIDE IN BROWSER');
  const [watermarkText, setWatermarkText] = useState('© ToolNest Studio');
  const [radius, setRadius] = useState(28);
  const [borderW, setBorderW] = useState(12);
  const [borderColor, setBorderColor] = useState('#4F46E5');
  const [gap, setGap] = useState(12);

  const exportResult = async () => {
    const img1 = await loadImgElement(srcUrl);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (mode === 'collage') {
      const img2 = await loadImgElement(srcUrl2);
      canvas.width = 1000;
      canvas.height = 520;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, 1000, 520);
      const cellW = (1000 - gap * 3) / 2;
      const cellH = 520 - gap * 2;
      ctx.drawImage(img1, gap, gap, cellW, cellH);
      ctx.drawImage(img2, gap * 2 + cellW, gap, cellW, cellH);
    } else if (mode === 'border') {
      const w = 800, h = Math.round((800 * img1.naturalHeight) / img1.naturalWidth);
      canvas.width = w + borderW * 2;
      canvas.height = h + borderW * 2;
      ctx.beginPath();
      ctx.roundRect(0, 0, canvas.width, canvas.height, radius + borderW);
      ctx.fillStyle = borderColor;
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(borderW, borderW, w, h, radius);
      ctx.clip();
      ctx.drawImage(img1, borderW, borderW, w, h);
      ctx.restore();
    } else {
      const w = 800, h = Math.round((800 * img1.naturalHeight) / img1.naturalWidth);
      canvas.width = w;
      canvas.height = h;
      ctx.drawImage(img1, 0, 0, w, h);
      if (mode === 'meme') {
        ctx.font = '900 42px Impact, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 5;
        ctx.strokeText(topText, w / 2, 58);
        ctx.fillText(topText, w / 2, 58);
        ctx.strokeText(bottomText, w / 2, h - 28);
        ctx.fillText(bottomText, w / 2, h - 28);
      } else {
        ctx.font = 'bold 28px sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.fillText(watermarkText, 32, h - 32);
      }
    }

    downloadDataUrl(canvas.toDataURL('image/png'), `ToolNest-${mode}.png`);
    recordToolRun(
      mode === 'collage' ? 'photo-collage-maker' : mode === 'border' ? 'border-round-corners' : mode === 'watermark' ? 'bulk-watermark-photos' : 'meme-generator',
      'Exported PNG'
    );
    showToast('Image downloaded!');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6">
      <div className="lg:col-span-7 flex items-center justify-center rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-5">
        {mode === 'collage' ? (
          <div style={{ gap: `${gap}px` }} className="grid grid-cols-2 w-full bg-white p-3 rounded-xl shadow-sm">
            <img src={srcUrl} alt="Slot 1" className="w-full h-56 object-cover rounded-lg" />
            <img src={srcUrl2} alt="Slot 2" className="w-full h-56 object-cover rounded-lg" />
          </div>
        ) : mode === 'border' ? (
          <div style={{ border: `${borderW}px solid ${borderColor}`, borderRadius: `${radius + borderW}px` }} className="overflow-hidden shadow-lg max-w-md">
            <img src={srcUrl} alt="Border preview" style={{ borderRadius: `${radius}px` }} className="w-full object-cover" />
          </div>
        ) : (
          <div className="relative max-w-lg rounded-xl overflow-hidden shadow-md">
            <img src={srcUrl} alt="Preview" className="w-full object-cover" />
            {mode === 'meme' ? (
              <>
                <div className="absolute top-3 inset-x-4 text-center font-black text-xl sm:text-2xl text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.95)] uppercase">{topText}</div>
                <div className="absolute bottom-3 inset-x-4 text-center font-black text-xl sm:text-2xl text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.95)] uppercase">{bottomText}</div>
              </>
            ) : (
              <div className="absolute bottom-4 left-5 font-bold text-lg text-white/75 drop-shadow">{watermarkText}</div>
            )}
          </div>
        )}
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-base capitalize">{mode} Controls</h3>
          <label className="text-xs font-semibold text-[#4F46E5] cursor-pointer">
            Upload Photo
            <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && setSrcUrl(URL.createObjectURL(e.target.files[0]))} />
          </label>
        </div>

        {mode === 'meme' && (
          <>
            <input type="text" value={topText} onChange={(e) => setTopText(e.target.value)} placeholder="Top Caption" className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#1A1E30] text-sm font-semibold" />
            <input type="text" value={bottomText} onChange={(e) => setBottomText(e.target.value)} placeholder="Bottom Caption" className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#1A1E30] text-sm font-semibold" />
          </>
        )}

        {mode === 'watermark' && (
          <input type="text" value={watermarkText} onChange={(e) => setWatermarkText(e.target.value)} placeholder="Watermark text" className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#1A1E30] text-sm font-semibold" />
        )}

        {mode === 'border' && (
          <>
            <div>
              <label className="block text-xs font-semibold mb-1">Corner Radius: {radius}px</label>
              <input type="range" min="0" max="60" value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="w-full accent-[#4F46E5]" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Border Width: {borderW}px</label>
              <input type="range" min="0" max="32" value={borderW} onChange={(e) => setBorderW(Number(e.target.value))} className="w-full accent-[#4F46E5]" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold">Border Color:</span>
              <input type="color" value={borderColor} onChange={(e) => setBorderColor(e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
            </div>
          </>
        )}

        {mode === 'collage' && (
          <>
            <div>
              <label className="block text-xs font-semibold mb-1">Grid Gap: {gap}px</label>
              <input type="range" min="0" max="32" value={gap} onChange={(e) => setGap(Number(e.target.value))} className="w-full accent-[#4F46E5]" />
            </div>
            <label className="block text-xs font-semibold text-[#4F46E5] cursor-pointer">
              Change Second Collage Photo
              <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && setSrcUrl2(URL.createObjectURL(e.target.files[0]))} />
            </label>
          </>
        )}

        <button type="button" onClick={exportResult} className="w-full tn-btn-primary py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer">
          <Download className="w-4 h-4" />
          <span>Export High-Res PNG</span>
        </button>
      </div>
    </div>
  );
}

export function SvgAndUpscaleTool({ mode = 'svg-optimizer' }) {
  const { recordToolRun, showToast } = useApp();
  const [svgInput, setSvgInput] = useState(
    `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">\n  <!-- Editor Metadata Comment -->\n  <rect x="12" y="12" width="136" height="136" rx="28" fill="#4F46E5" />\n  <circle cx="80" cy="80" r="36" fill="#10B981" />\n</svg>`
  );
  const [scale, setScale] = useState(2);

  if (mode === 'upscaler') {
    const runUpscale = async () => {
      const img = await loadImgElement(SAMPLE_SNEAKER);
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth * scale;
      canvas.height = img.naturalHeight * scale;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.filter = 'contrast(1.06) saturate(1.05)';
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      downloadDataUrl(canvas.toDataURL('image/png'), `ToolNest-Upscaled-${scale}x.png`);
      recordToolRun('image-upscaler', `${scale}x high-DPI export`);
      showToast(`Upscaled ${scale}x PNG downloaded!`);
    };

    return (
      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <img src={SAMPLE_SNEAKER} alt="Upscaler preview" className="rounded-xl border border-gray-200" />
        <div className="space-y-4">
          <h3 className="font-display font-bold text-lg">Bicubic Upscaler & Crisp Filter</h3>
          <div className="flex gap-2">
            {[2, 3, 4].map((s) => (
              <button key={s} type="button" onClick={() => setScale(s)} className={`flex-1 py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${scale === s ? 'border-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5]' : 'border-gray-200'}`}>
                {s}x Resolution
              </button>
            ))}
          </div>
          <button type="button" onClick={runUpscale} className="w-full tn-btn-primary py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer">
            <Maximize2 className="w-4 h-4" />
            <span>Upscale & Download {scale}x PNG</span>
          </button>
        </div>
      </div>
    );
  }

  const minified = svgInput
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/>\s+</g, '><')
    .trim();

  const exportSvgToPng = () => {
    const blob = new Blob([minified], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    loadImgElement(url).then((img) => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 512;
      c.getContext('2d').drawImage(img, 0, 0, 512, 512);
      downloadDataUrl(c.toDataURL('image/png'), 'ToolNest-Vector-Canvas.png');
      URL.revokeObjectURL(url);
      recordToolRun(mode, 'SVG rendered & exported');
      showToast('Rendered PNG downloaded!');
    });
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-bold mb-1.5">SVG Source Code</label>
          <textarea rows={8} value={svgInput} onChange={(e) => setSvgInput(e.target.value)} className="w-full p-3.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-mono text-xs" />
          <div className="mt-2 text-xs text-emerald-600 font-semibold tabular-nums">
            Original: {svgInput.length} bytes → Optimized: {minified.length} bytes ({Math.max(0, Math.round(((svgInput.length - minified.length) / Math.max(1, svgInput.length)) * 100))}% smaller)
          </div>
        </div>
        <div className="flex flex-col items-center justify-center rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-200 dark:border-[#262B40] p-6">
          <div className="mb-4" dangerouslySetInnerHTML={{ __html: minified }} />
          <div className="flex gap-2">
            <button type="button" onClick={() => { downloadText(minified, 'optimized.svg', 'image/svg+xml'); recordToolRun('svg-optimizer', 'SVG minified'); showToast('Optimized SVG downloaded!'); }} className="px-4 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-white dark:bg-[#131624] text-xs font-semibold cursor-pointer">
              Download SVG
            </button>
            <button type="button" onClick={exportSvgToPng} className="tn-btn-primary px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer">
              Render Canvas PNG
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
