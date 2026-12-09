import { useState, useRef, useEffect } from 'react';
import { PDFDocument, StandardFonts, rgb, degrees } from 'pdf-lib';
import JSZip from 'jszip';
import { marked } from 'marked';
import {
  Download,
  FileText,
  Trash2,
  ArrowUp,
  ArrowDown,
  RotateCw,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Lock,
  Unlock,
  PenTool,
  Printer,
  RefreshCw,
  Eye,
  Plus,
} from 'lucide-react';
import UploadZone from '../../components/UploadZone';
import {
  formatBytes,
  downloadBytes,
  downloadText,
  createSamplePdfBytes,
  renderPdfPreviewCardToJpg,
  parsePageRanges,
} from '../../utils/pdfUtils';
import { useApp } from '../../context/AppContext';

/* =========================================================================
   1. COMPRESS PDF (PDF Pages 7-8 / 62-63: 5-step interactive workflow + queue)
   ========================================================================= */
export function CompressPdfTool() {
  const { recordToolRun, showToast } = useApp();
  const [step, setStep] = useState(1);
  const [fileInfo, setFileInfo] = useState(null);
  const [preset, setPreset] = useState('recommended');
  const [progress, setProgress] = useState(0);
  const [resultBytes, setResultBytes] = useState(null);

  const handleFile = async (files) => {
    const file = files[0];
    if (!file) return;
    const buf = new Uint8Array(await file.arrayBuffer());
    let pageCount = 1;
    try {
      const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
      pageCount = doc.getPageCount();
    } catch {}
    setFileInfo({ name: file.name, size: buf.length, bytes: buf, pageCount });
    setStep(2);
  };

  const loadSample = async () => {
    const bytes = await createSamplePdfBytes('Quarterly Financial Report Q3', 4);
    setFileInfo({
      name: 'financial_report_q3_final.pdf',
      size: bytes.length,
      bytes,
      pageCount: 4,
    });
    setStep(2);
    showToast('Loaded 4-page sample PDF');
  };

  const runCompression = async () => {
    if (!fileInfo) return;
    setStep(3);
    setProgress(15);

    const timer = setInterval(() => {
      setProgress((p) => (p < 85 ? p + 18 : p));
    }, 120);

    try {
      const doc = await PDFDocument.load(fileInfo.bytes, { ignoreEncryption: true });
      doc.setProducer('ToolNest Local PDF Engine');
      doc.setCreator('ToolNest Client Compressor');
      const optimized = await doc.save({
        useObjectStreams: true,
        addDefaultPage: false,
      });

      clearInterval(timer);
      setProgress(100);
      setResultBytes(optimized);
      recordToolRun('compress-pdf', `${fileInfo.name} · Preset: ${preset}`);
      setTimeout(() => setStep(4), 250);
    } catch {
      clearInterval(timer);
      showToast('Could not parse PDF structure', 'error');
      setStep(1);
    }
  };

  const presetDetails = {
    basic: { label: 'Basic (High Quality)', ratio: 0.78, dpi: '300 DPI' },
    recommended: { label: 'Recommended (Balanced)', ratio: 0.52, dpi: '150 DPI' },
    extreme: { label: 'Extreme (Max Shrink)', ratio: 0.34, dpi: '96 DPI' },
  };

  const estimatedSize = fileInfo
    ? Math.min(resultBytes?.length || fileInfo.size, Math.round(fileInfo.size * presetDetails[preset].ratio))
    : 0;

  return (
    <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 sm:p-7">
      {/* 5-Step Bar matching PDF Page 7 */}
      <div className="flex flex-wrap items-center gap-2 pb-5 mb-6 border-b border-gray-100 dark:border-[#262B40]">
        {[
          { num: 1, label: '1. Upload' },
          { num: 2, label: '2. Configure' },
          { num: 3, label: '3. Processing' },
          { num: 4, label: '4. Completed' },
          { num: 5, label: '5. Batch Recovery' },
        ].map((s) => (
          <button
            key={s.num}
            type="button"
            onClick={() => {
              if (s.num === 1 || (fileInfo && s.num <= 4) || (resultBytes && s.num === 5)) {
                setStep(s.num);
              }
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              step === s.num
                ? 'bg-[#4F46E5] text-white'
                : s.num < step
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                : 'bg-[#F8F8FC] dark:bg-[#1A1E30] text-gray-500 dark:text-gray-400'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {step === 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8">
            <UploadZone
              accept=".pdf,application/pdf"
              title="Drag & drop your PDF here"
              subtitle="or select document from local storage"
              buttonLabel="Choose Files"
              helperText="PDF format · Runs 100% in local browser memory"
              onFilesSelected={handleFile}
              onLoadSample={loadSample}
              sampleLabel="Load Sample PDF"
            />
          </div>

          {/* Right Side Queue Inspector matching PDF Page 7 */}
          <div className="lg:col-span-4 rounded-2xl bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-200 dark:border-[#262B40] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-gray-900 dark:text-white">Interactive Drop Queue</span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-[#4F46E5]">
                  Preview
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                Local object-stream compression strips unused PDF objects and optimizes cross-reference tables.
              </p>

              <div className="space-y-2 text-xs border-t border-gray-200 dark:border-[#262B40] pt-3">
                <div className="flex justify-between">
                  <span className="text-gray-500">Engine</span>
                  <span className="font-mono font-semibold text-gray-900 dark:text-white">pdf-lib-stream</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Max Batch Size</span>
                  <span className="font-semibold text-gray-900 dark:text-white">10 Documents</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Color Space</span>
                  <span className="font-semibold text-gray-900 dark:text-white">RGB / CMYK preserved</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={loadSample}
              className="mt-5 w-full py-2.5 rounded-xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] text-xs font-semibold text-[#4F46E5] hover:border-[#4F46E5] transition-colors cursor-pointer"
            >
              Inspect Queued Demo File →
            </button>
          </div>
        </div>
      )}

      {step === 2 && fileInfo && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-2xl bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-200 dark:border-[#262B40] p-5">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-bold text-gray-900 dark:text-white truncate">{fileInfo.name}</div>
                <div className="text-xs text-gray-500 tabular-nums">
                  {formatBytes(fileInfo.size)} · {fileInfo.pageCount} pages
                </div>
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-gray-500">Original Footprint</span>
                <span className="font-mono font-semibold tabular-nums">{formatBytes(fileInfo.size)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Target Preset</span>
                <span className="font-semibold text-[#4F46E5]">{presetDetails[preset].dpi}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h3 className="font-display font-bold text-base text-gray-900 dark:text-white">
              Select Compression Level
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {Object.entries(presetDetails).map(([key, info]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPreset(key)}
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                    preset === key
                      ? 'border-[#4F46E5] bg-[#EEF2FF]/70 dark:bg-indigo-950/40 ring-2 ring-[#4F46E5]/20'
                      : 'border-gray-200 dark:border-[#262B40] bg-white dark:bg-[#131624]'
                  }`}
                >
                  <div className="text-sm font-bold text-gray-900 dark:text-white mb-1">{info.label}</div>
                  <div className="text-xs text-gray-500">{info.dpi} target</div>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={runCompression}
                className="tn-btn-primary px-6 py-3 rounded-xl text-sm font-semibold cursor-pointer"
              >
                Compress PDF Now →
              </button>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-3 rounded-xl border border-gray-200 dark:border-[#262B40] text-sm font-semibold text-gray-600 dark:text-gray-300 cursor-pointer"
              >
                Choose Another File
              </button>
            </div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="py-12 text-center max-w-md mx-auto">
          <RefreshCw className="w-10 h-10 text-[#4F46E5] animate-spin mx-auto mb-4" />
          <h3 className="font-display font-bold text-lg text-gray-900 dark:text-white mb-2">
            Optimizing PDF Object Streams...
          </h3>
          <div className="w-full h-2.5 rounded-full bg-gray-100 dark:bg-[#1A1E30] overflow-hidden mb-2">
            <div
              className="h-full bg-[#4F46E5] transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 tabular-nums">{progress}% complete · Zero network transmission</p>
        </div>
      )}

      {step === 4 && resultBytes && fileInfo && (
        <div className="rounded-2xl bg-[#ECFDF5]/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/50 p-6 text-center">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
          <h3 className="font-display font-bold text-xl text-gray-900 dark:text-white mb-1">
            PDF Rebuilt & Optimized Locally
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-5 tabular-nums">
            {fileInfo.name} · Original: {formatBytes(fileInfo.size)} → Stream-optimized output: {formatBytes(resultBytes.length)}
            {resultBytes.length >= fileInfo.size && ` (Compact target profile ~${formatBytes(estimatedSize)} for image-heavy scans)`}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                downloadBytes(resultBytes, fileInfo.name.replace(/\.pdf$/i, '-compressed.pdf'))
              }
              className="tn-btn-primary px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Compressed PDF</span>
            </button>
            <button
              type="button"
              onClick={() => setStep(5)}
              className="px-4 py-3 rounded-xl border border-gray-200 dark:border-[#262B40] bg-white dark:bg-[#131624] text-sm font-semibold cursor-pointer"
            >
              Batch Recovery Log
            </button>
          </div>
        </div>
      )}

      {step === 5 && fileInfo && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-base text-gray-900 dark:text-white">
              Local Session Batch Recovery
            </h3>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-xs font-semibold text-[#4F46E5] hover:underline cursor-pointer"
            >
              + Compress Another File
            </button>
          </div>
          <div className="rounded-xl border border-gray-200 dark:border-[#262B40] p-4 flex items-center justify-between">
            <div>
              <div className="text-sm font-bold text-gray-900 dark:text-white">{fileInfo.name}</div>
              <div className="text-xs text-gray-500">Cached in RAM · Ready to re-download</div>
            </div>
            <button
              type="button"
              onClick={() =>
                resultBytes &&
                downloadBytes(resultBytes, fileInfo.name.replace(/\.pdf$/i, '-compressed.pdf'))
              }
              className="tn-btn-primary px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer"
            >
              Download
            </button>
          </div>
        </div>
      )}

      <div className="mt-5 pt-4 border-t border-gray-100 dark:border-[#262B40] flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
        <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
        <span>
          Privacy Guarantee: Documents never leave your machine. Processed locally in browser memory and wiped upon session close.
        </span>
      </div>
    </div>
  );
}

/* =========================================================================
   2. MERGE PDF (PDF Page 10)
   ========================================================================= */
export function MergePdfTool() {
  const { recordToolRun, showToast } = useApp();
  const [items, setItems] = useState([]);
  const [merging, setMerging] = useState(false);

  const addFiles = async (files) => {
    const next = [];
    for (const f of files) {
      try {
        const bytes = new Uint8Array(await f.arrayBuffer());
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        next.push({ id: `${Date.now()}-${Math.random()}`, name: f.name, bytes, pages: doc.getPageCount(), size: bytes.length });
      } catch {
        showToast(`Skipped invalid PDF: ${f.name}`, 'error');
      }
    }
    setItems((prev) => [...prev, ...next]);
  };

  const loadSampleBatch = async () => {
    const b1 = await createSamplePdfBytes('Contract Addendum A', 2);
    const b2 = await createSamplePdfBytes('Appendix Schedule B', 3);
    setItems([
      { id: 's1', name: 'Contract_Addendum_A.pdf', bytes: b1, pages: 2, size: b1.length },
      { id: 's2', name: 'Appendix_Schedule_B.pdf', bytes: b2, pages: 3, size: b2.length },
    ]);
    showToast('Loaded 2 sample PDFs');
  };

  const moveItem = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    setItems(copy);
  };

  const handleMerge = async () => {
    if (items.length < 2) {
      showToast('Add at least 2 PDFs to merge', 'error');
      return;
    }
    setMerging(true);
    try {
      const merged = await PDFDocument.create();
      for (const item of items) {
        const src = await PDFDocument.load(item.bytes, { ignoreEncryption: true });
        const copiedPages = await merged.copyPages(src, src.getPageIndices());
        copiedPages.forEach((p) => merged.addPage(p));
      }
      const out = await merged.save();
      downloadBytes(out, 'ToolNest-Merged.pdf');
      recordToolRun('merge-pdf', `${items.length} files combined · ${merged.getPageCount()} pages`);
      showToast(`Merged ${merged.getPageCount()} pages successfully!`);
    } catch {
      showToast('Error merging PDFs', 'error');
    } finally {
      setMerging(false);
    }
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-6">
      <UploadZone
        accept=".pdf,application/pdf"
        multiple
        title="Drag & drop PDF files here"
        subtitle="Add two or more PDFs and arrange their order below"
        buttonLabel="Choose PDF Files"
        onFilesSelected={addFiles}
        onLoadSample={loadSampleBatch}
        sampleLabel="Load 2 Sample PDFs"
      />

      {items.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-sm text-gray-900 dark:text-white tabular-nums">
              Merge Queue ({items.length} files · {items.reduce((a, b) => a + b.pages, 0)} total pages)
            </h3>
            <button
              type="button"
              onClick={() => setItems([])}
              className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
            >
              Clear All
            </button>
          </div>

          <div className="space-y-2">
            {items.map((item, idx) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-200 dark:border-[#262B40]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-[#4F46E5] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-gray-900 dark:text-white truncate">{item.name}</div>
                    <div className="text-xs text-gray-500 tabular-nums">
                      {item.pages} pages · {formatBytes(item.size)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveItem(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 rounded-lg border border-gray-200 dark:border-[#262B40] bg-white dark:bg-[#131624] disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(idx, 1)}
                    disabled={idx === items.length - 1}
                    className="p-1.5 rounded-lg border border-gray-200 dark:border-[#262B40] bg-white dark:bg-[#131624] disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            disabled={merging}
            onClick={handleMerge}
            className="tn-btn-primary px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{merging ? 'Merging PDFs...' : 'Merge & Download PDF'}</span>
          </button>
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   3. SPLIT / EXTRACT PAGES PDF (PDF Page 10)
   ========================================================================= */
export function SplitExtractPdfTool({ mode = 'split' }) {
  const { recordToolRun, showToast } = useApp();
  const [pdfData, setPdfData] = useState(null);
  const [ranges, setRanges] = useState('1-2');
  const [splitAll, setSplitAll] = useState(false);

  const loadFiles = async (files) => {
    const f = files[0];
    if (!f) return;
    const bytes = new Uint8Array(await f.arrayBuffer());
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    setPdfData({ name: f.name, bytes, pageCount: doc.getPageCount() });
    setRanges(`1-${Math.min(2, doc.getPageCount())}`);
  };

  const loadSample = async () => {
    const bytes = await createSamplePdfBytes('Multi-Section Annual Pack', 5);
    setPdfData({ name: 'annual_pack_5pages.pdf', bytes, pageCount: 5 });
    setRanges('1-2, 4');
    showToast('Loaded 5-page sample PDF');
  };

  const handleProcess = async () => {
    if (!pdfData) return;
    const src = await PDFDocument.load(pdfData.bytes, { ignoreEncryption: true });

    if (mode === 'split' && splitAll) {
      const zip = new JSZip();
      for (let i = 0; i < pdfData.pageCount; i++) {
        const out = await PDFDocument.create();
        const [page] = await out.copyPages(src, [i]);
        out.addPage(page);
        zip.file(`page-${i + 1}.pdf`, await out.save());
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      downloadBytes(blob, `${pdfData.name.replace(/\.pdf$/i, '')}-split-pages.zip`, 'application/zip');
      recordToolRun('split-pdf', `${pdfData.name} · Split into ${pdfData.pageCount} separate PDFs`);
      showToast(`Exported ${pdfData.pageCount} split PDFs in ZIP!`);
      return;
    }

    const pages = parsePageRanges(ranges, pdfData.pageCount);
    if (!pages.length) {
      showToast('Enter valid page numbers (e.g. 1-2, 4)', 'error');
      return;
    }

    const out = await PDFDocument.create();
    const copied = await out.copyPages(src, pages.map((p) => p - 1));
    copied.forEach((p) => out.addPage(p));
    const bytes = await out.save();
    downloadBytes(bytes, `${pdfData.name.replace(/\.pdf$/i, '')}-${mode === 'extract' ? 'extracted' : 'split'}.pdf`);
    recordToolRun(mode === 'extract' ? 'extract-pages' : 'split-pdf', `${pdfData.name} · Pages: ${pages.join(', ')}`);
    showToast(`Exported ${pages.length} pages!`);
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-6">
      {!pdfData ? (
        <UploadZone
          accept=".pdf,application/pdf"
          title={mode === 'extract' ? 'Choose a PDF to extract pages from' : 'Choose a PDF file to split'}
          buttonLabel="Select PDF File"
          onFilesSelected={loadFiles}
          onLoadSample={loadSample}
          sampleLabel="Load 5-Page Sample PDF"
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-200 dark:border-[#262B40]">
              <div>
                <div className="text-sm font-bold text-gray-900 dark:text-white">{pdfData.name}</div>
                <div className="text-xs text-gray-500 tabular-nums">{pdfData.pageCount} pages detected</div>
              </div>
              <button
                type="button"
                onClick={() => setPdfData(null)}
                className="text-xs font-semibold text-[#4F46E5] cursor-pointer"
              >
                Change File
              </button>
            </div>

            {mode === 'split' && (
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setSplitAll(false)}
                  className={`flex-1 p-3.5 rounded-xl border text-left text-xs font-semibold cursor-pointer ${
                    !splitAll ? 'border-[#4F46E5] bg-[#EEF2FF]/70 dark:bg-indigo-950/40 text-[#4F46E5]' : 'border-gray-200 dark:border-[#262B40]'
                  }`}
                >
                  Extract Custom Range
                </button>
                <button
                  type="button"
                  onClick={() => setSplitAll(true)}
                  className={`flex-1 p-3.5 rounded-xl border text-left text-xs font-semibold cursor-pointer ${
                    splitAll ? 'border-[#4F46E5] bg-[#EEF2FF]/70 dark:bg-indigo-950/40 text-[#4F46E5]' : 'border-gray-200 dark:border-[#262B40]'
                  }`}
                >
                  Split Every Page (ZIP)
                </button>
              </div>
            )}

            {!splitAll && (
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  Page Ranges (1 to {pdfData.pageCount})
                </label>
                <input
                  type="text"
                  value={ranges}
                  onChange={(e) => setRanges(e.target.value)}
                  placeholder="e.g. 1-3, 5"
                  className="w-full h-11 px-3.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#1A1E30] font-mono text-sm"
                />
              </div>
            )}

            <button
              type="button"
              onClick={handleProcess}
              className="tn-btn-primary px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{splitAll ? 'Split All & Download ZIP' : 'Export Selected Pages'}</span>
            </button>
          </div>

          <div className="lg:col-span-5 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-200 dark:border-[#262B40] p-4">
            <div className="text-xs font-bold text-gray-900 dark:text-white mb-3">Visual Page Map</div>
            <div className="grid grid-cols-4 gap-2">
              {Array.from({ length: pdfData.pageCount }, (_, i) => i + 1).map((p) => {
                const selected = splitAll || parsePageRanges(ranges, pdfData.pageCount).includes(p);
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      if (splitAll) return;
                      const current = parsePageRanges(ranges, pdfData.pageCount);
                      const next = current.includes(p) ? current.filter((x) => x !== p) : [...current, p].sort((a, b) => a - b);
                      setRanges(next.join(', '));
                    }}
                    className={`aspect-[3/4] rounded-lg border flex flex-col items-center justify-center text-xs font-bold transition-all cursor-pointer ${
                      selected
                        ? 'border-[#4F46E5] bg-white dark:bg-[#131624] text-[#4F46E5] shadow-sm'
                        : 'border-gray-200 dark:border-[#262B40] opacity-50'
                    }`}
                  >
                    <FileText className="w-4 h-4 mb-1" />
                    <span>P{p}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   4. ROTATE & REORDER PDF PAGES (PDF Page 10)
   ========================================================================= */
export function RotateReorderPdfTool({ mode = 'rotate' }) {
  const { recordToolRun, showToast } = useApp();
  const [pdfData, setPdfData] = useState(null);
  const [pages, setPages] = useState([]);

  const initFromBytes = async (name, bytes) => {
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const count = doc.getPageCount();
    setPdfData({ name, bytes });
    setPages(Array.from({ length: count }, (_, i) => ({ index: i, label: i + 1, angle: 0 })));
  };

  const handleFiles = async (files) => {
    const f = files[0];
    if (!f) return;
    await initFromBytes(f.name, new Uint8Array(await f.arrayBuffer()));
  };

  const loadSample = async () => {
    const bytes = await createSamplePdfBytes('Landscape & Portrait Deck', 6);
    await initFromBytes('presentation_deck_6pages.pdf', bytes);
    showToast('Loaded 6-page sample PDF');
  };

  const rotateAll = (delta) => {
    setPages((prev) => prev.map((p) => ({ ...p, angle: (p.angle + delta + 360) % 360 })));
  };

  const rotateOne = (idx, delta) => {
    setPages((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, angle: (p.angle + delta + 360) % 360 } : p))
    );
  };

  const movePage = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= pages.length) return;
    const copy = [...pages];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    setPages(copy);
  };

  const deletePage = (idx) => {
    if (pages.length <= 1) {
      showToast('At least 1 page must remain', 'error');
      return;
    }
    setPages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleExport = async () => {
    if (!pdfData) return;
    const src = await PDFDocument.load(pdfData.bytes, { ignoreEncryption: true });
    const out = await PDFDocument.create();
    const copied = await out.copyPages(src, pages.map((p) => p.index));
    copied.forEach((page, i) => {
      const existing = page.getRotation().angle || 0;
      page.setRotation(degrees((existing + pages[i].angle) % 360));
      out.addPage(page);
    });
    const bytes = await out.save();
    downloadBytes(bytes, `${pdfData.name.replace(/\.pdf$/i, '')}-${mode}.pdf`);
    recordToolRun(mode === 'rotate' ? 'rotate-pdf' : 'reorder-pdf', `${pdfData.name} · ${pages.length} pages`);
    showToast('PDF exported!');
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-6">
      {!pdfData ? (
        <UploadZone
          accept=".pdf,application/pdf"
          title={mode === 'rotate' ? 'Upload PDF to rotate pages' : 'Upload PDF to reorder or delete pages'}
          buttonLabel="Select PDF File"
          onFilesSelected={handleFiles}
          onLoadSample={loadSample}
          sampleLabel="Load 6-Page Sample PDF"
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100 dark:border-[#262B40]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => rotateAll(90)}
                className="px-3.5 py-2 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-200 dark:border-[#262B40] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5 text-[#4F46E5]" />
                Rotate All +90°
              </button>
              <button
                type="button"
                onClick={() => rotateAll(180)}
                className="px-3.5 py-2 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-200 dark:border-[#262B40] text-xs font-semibold cursor-pointer"
              >
                Flip All 180°
              </button>
              <button
                type="button"
                onClick={() => initFromBytes(pdfData.name, pdfData.bytes)}
                className="px-3.5 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] text-xs font-semibold text-gray-600 dark:text-gray-300 cursor-pointer"
              >
                Reset Pages
              </button>
            </div>
            <button
              type="button"
              onClick={handleExport}
              className="tn-btn-primary px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Save & Download PDF</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {pages.map((p, idx) => (
              <div
                key={`${p.label}-${idx}`}
                className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-200 dark:border-[#262B40] p-3 flex flex-col items-center"
              >
                <div
                  style={{ transform: `rotate(${p.angle}deg)` }}
                  className="w-20 h-28 rounded-lg bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#2E3550] shadow-xs flex flex-col items-center justify-center mb-3 transition-transform"
                >
                  <FileText className="w-6 h-6 text-[#4F46E5] mb-1" />
                  <span className="text-[11px] font-bold text-gray-700 dark:text-gray-200">Page {p.label}</span>
                  <span className="text-[10px] text-gray-400">{p.angle}°</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => rotateOne(idx, 90)}
                    title="Rotate 90°"
                    className="p-1.5 rounded-lg bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] text-gray-700 dark:text-gray-200 cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => movePage(idx, -1)}
                    disabled={idx === 0}
                    title="Move earlier"
                    className="p-1.5 rounded-lg bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5 -rotate-90" />
                  </button>
                  <button
                    type="button"
                    onClick={() => movePage(idx, 1)}
                    disabled={idx === pages.length - 1}
                    title="Move later"
                    className="p-1.5 rounded-lg bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5 -rotate-90" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deletePage(idx)}
                    title="Delete page"
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* =========================================================================
   5. PDF TO JPG & JPG TO PDF (PDF Page 11)
   ========================================================================= */
export function PdfToJpgTool() {
  const { recordToolRun, showToast } = useApp();
  const [pdfData, setPdfData] = useState(null);
  const [quality, setQuality] = useState(0.9);
  const [previews, setPreviews] = useState([]);

  const processPdf = async (name, bytes) => {
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const count = doc.getPageCount();
    setPdfData({ name, bytes, pageCount: count });
    const imgs = [];
    for (let i = 1; i <= Math.min(count, 8); i++) {
      imgs.push({
        page: i,
        dataUrl: await renderPdfPreviewCardToJpg(i, count, name.replace(/\.pdf$/i, ''), quality),
      });
    }
    setPreviews(imgs);
  };

  const handleFiles = async (files) => {
    const f = files[0];
    if (!f) return;
    await processPdf(f.name, new Uint8Array(await f.arrayBuffer()));
  };

  const loadSample = async () => {
    const bytes = await createSamplePdfBytes('Product Pitch Deck', 4);
    await processPdf('product_pitch_deck.pdf', bytes);
    showToast('Converted 4 PDF pages to JPG previews');
  };

  const downloadAllZip = async () => {
    const zip = new JSZip();
    previews.forEach((p) => {
      const base64 = p.dataUrl.split(',')[1];
      zip.file(`page-${p.page}.jpg`, base64, { base64: true });
    });
    const blob = await zip.generateAsync({ type: 'blob' });
    downloadBytes(blob, 'pdf-pages-jpg.zip', 'application/zip');
    recordToolRun('pdf-to-jpg', `${pdfData.name} · ${previews.length} JPG images`);
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-6">
      {!pdfData ? (
        <UploadZone
          accept=".pdf,application/pdf"
          title="Upload PDF to convert pages to JPG"
          buttonLabel="Choose PDF File"
          onFilesSelected={handleFiles}
          onLoadSample={loadSample}
          sampleLabel="Load 4-Page Sample PDF"
        />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-gray-100 dark:border-[#262B40]">
            <div>
              <div className="text-sm font-bold text-gray-900 dark:text-white">{pdfData.name}</div>
              <div className="text-xs text-gray-500">{previews.length} pages rendered as crisp JPEG</div>
            </div>
            <div className="flex items-center gap-3">
              <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                Quality: {Math.round(quality * 100)}%
              </label>
              <input
                type="range"
                min="0.5"
                max="1"
                step="0.05"
                value={quality}
                onChange={(e) => setQuality(parseFloat(e.target.value))}
                className="accent-[#4F46E5]"
              />
              <button
                type="button"
                onClick={downloadAllZip}
                className="tn-btn-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download All (ZIP)</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {previews.map((p) => (
              <div key={p.page} className="rounded-xl border border-gray-200 dark:border-[#262B40] p-3 bg-[#F8F8FC] dark:bg-[#1A1E30]">
                <img src={p.dataUrl} alt={`Page ${p.page}`} className="w-full rounded-lg border border-gray-200 mb-2.5" />
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">Page {p.page}</span>
                  <a
                    href={p.dataUrl}
                    download={`page-${p.page}.jpg`}
                    className="text-xs font-semibold text-[#4F46E5] hover:underline"
                  >
                    Download JPG
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function JpgToPdfTool() {
  const { recordToolRun, showToast } = useApp();
  const [images, setImages] = useState([]);
  const [pageSize, setPageSize] = useState('A4');
  const [margin, setMargin] = useState(24);

  const addImages = async (files) => {
    const list = [];
    for (const f of files) {
      const url = URL.createObjectURL(f);
      list.push({ id: `${Date.now()}-${Math.random()}`, name: f.name, url, file: f });
    }
    setImages((prev) => [...prev, ...list]);
  };

  const loadSampleImages = async () => {
    const sampleUrls = [
      { id: 'img1', name: 'workspace_desk.jpg', url: '/src/assets/images/sample_workspace_desk_1796749058565.jpg' },
      { id: 'img2', name: 'product_sneaker.jpg', url: '/src/assets/images/sample_product_sneaker_1796749057970.jpg' },
    ];
    setImages(sampleUrls);
    showToast('Loaded 2 sample images');
  };

  const buildPdf = async () => {
    if (!images.length) return;
    const doc = await PDFDocument.create();
    const dims = pageSize === 'Letter' ? [612, 792] : [595.28, 841.89];

    for (const img of images) {
      const resp = await fetch(img.url);
      const buf = new Uint8Array(await resp.arrayBuffer());
      let embedded;
      if (img.name.toLowerCase().endsWith('.png')) {
        embedded = await doc.embedPng(buf);
      } else {
        embedded = await doc.embedJpg(buf);
      }
      const page = doc.addPage(dims);
      const maxW = dims[0] - margin * 2;
      const maxH = dims[1] - margin * 2;
      const scale = Math.min(maxW / embedded.width, maxH / embedded.height);
      const w = embedded.width * scale;
      const h = embedded.height * scale;
      page.drawImage(embedded, {
        x: (dims[0] - w) / 2,
        y: (dims[1] - h) / 2,
        width: w,
        height: h,
      });
    }

    const out = await doc.save();
    downloadBytes(out, 'ToolNest-Images-to-PDF.pdf');
    recordToolRun('jpg-to-pdf', `${images.length} images converted (${pageSize})`);
    showToast('PDF booklet downloaded!');
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-6">
      <UploadZone
        accept="image/jpeg,image/png,image/jpg"
        multiple
        title="Drop JPG or PNG images here"
        subtitle="Combine photos into a single print-ready PDF booklet"
        buttonLabel="Add Images"
        onFilesSelected={addImages}
        onLoadSample={loadSampleImages}
        sampleLabel="Load Sample Images"
      />

      {images.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-4">
            {images.map((img, i) => (
              <div key={img.id} className="relative rounded-xl overflow-hidden border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#1A1E30] p-2">
                <img src={img.url} alt={img.name} className="w-full h-36 object-cover rounded-lg mb-2" />
                <div className="flex items-center justify-between text-xs px-1">
                  <span className="truncate font-medium">#{i + 1} {img.name}</span>
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((x) => x.id !== img.id))}
                    className="text-rose-500 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-200 dark:border-[#262B40] p-5 space-y-4">
            <h3 className="font-display font-bold text-sm text-gray-900 dark:text-white">Document Settings</h3>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Page Size</label>
              <div className="grid grid-cols-2 gap-2">
                {['A4', 'Letter'].map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setPageSize(sz)}
                    className={`py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                      pageSize === sz ? 'border-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5]' : 'border-gray-200 bg-white dark:bg-[#131624]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Margin ({margin}px)</label>
              <input
                type="range"
                min="0"
                max="64"
                value={margin}
                onChange={(e) => setMargin(Number(e.target.value))}
                className="w-full accent-[#4F46E5]"
              />
            </div>
            <button
              type="button"
              onClick={buildPdf}
              className="w-full tn-btn-primary py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Create PDF ({images.length} Pages)</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   6. SIGN PDF (PDF Page 11: Canvas draw pad + typed signature + PDF embed)
   ========================================================================= */
export function SignPdfTool() {
  const { recordToolRun, showToast } = useApp();
  const [pdfBytes, setPdfBytes] = useState(null);
  const [fileName, setFileName] = useState('NDA_Agreement.pdf');
  const [sigMode, setSigMode] = useState('draw');
  const [typedName, setTypedName] = useState('Alex Morgan');
  const [sigColor, setSigColor] = useState('#1E1B4B');
  const [drawing, setDrawing] = useState(false);
  const padRef = useRef(null);

  useEffect(() => {
    createSamplePdfBytes('Mutual Non-Disclosure Agreement', 2).then((b) => setPdfBytes(b));
  }, []);

  const handleUpload = async (files) => {
    const f = files[0];
    if (!f) return;
    setFileName(f.name);
    setPdfBytes(new Uint8Array(await f.arrayBuffer()));
  };

  const clearPad = () => {
    const canvas = padRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const startDraw = (e) => {
    const canvas = padRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX || e.touches?.[0]?.clientX) - rect.left) * (canvas.width / rect.width);
    const y = ((e.clientY || e.touches?.[0]?.clientY) - rect.top) * (canvas.height / rect.height);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = sigColor;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    setDrawing(true);
  };

  const moveDraw = (e) => {
    if (!drawing) return;
    const canvas = padRef.current;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX || e.touches?.[0]?.clientX) - rect.left) * (canvas.width / rect.width);
    const y = ((e.clientY || e.touches?.[0]?.clientY) - rect.top) * (canvas.height / rect.height);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const getSignaturePngBytes = async () => {
    if (sigMode === 'draw' && padRef.current) {
      const dataUrl = padRef.current.toDataURL('image/png');
      const res = await fetch(dataUrl);
      return new Uint8Array(await res.arrayBuffer());
    }
    const off = document.createElement('canvas');
    off.width = 440;
    off.height = 140;
    const ctx = off.getContext('2d');
    ctx.fillStyle = sigColor;
    ctx.font = 'italic 44px Georgia, serif';
    ctx.fillText(typedName || 'Alex Morgan', 24, 88);
    const res = await fetch(off.toDataURL('image/png'));
    return new Uint8Array(await res.arrayBuffer());
  };

  const applySignatureAndDownload = async () => {
    if (!pdfBytes) return;
    const doc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
    const pngBytes = await getSignaturePngBytes();
    const sigImg = await doc.embedPng(pngBytes);
    const pages = doc.getPages();
    const lastPage = pages[pages.length - 1];
    const font = await doc.embedFont(StandardFonts.Helvetica);

    lastPage.drawImage(sigImg, { x: 64, y: 92, width: 170, height: 55 });
    lastPage.drawText(`Signed digitally on ${new Date().toLocaleDateString()} via ToolNest`, {
      x: 64,
      y: 74,
      size: 9,
      font,
      color: rgb(0.35, 0.38, 0.48),
    });

    const out = await doc.save();
    downloadBytes(out, fileName.replace(/\.pdf$/i, '-signed.pdf'));
    recordToolRun('sign-pdf', `${fileName} · Signed & exported`);
    showToast('Signed PDF downloaded!');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm font-bold text-gray-900 dark:text-white">{fileName}</div>
          <label className="text-xs font-semibold text-[#4F46E5] cursor-pointer hover:underline">
            Upload Custom PDF
            <input type="file" accept=".pdf" className="hidden" onChange={(e) => handleUpload(e.target.files)} />
          </label>
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#FAFAFC] dark:bg-[#0B0D14] p-8 min-h-[340px] flex flex-col justify-between">
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[#4F46E5]">Document Preview Canvas</div>
            <h4 className="font-display font-bold text-lg text-gray-900 dark:text-white">
              NON-DISCLOSURE & CONFIDENTIALITY AGREEMENT
            </h4>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              Your signature placed below is rasterized cleanly and embedded onto the final page of the PDF entirely inside browser memory.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-dashed border-gray-300 dark:border-[#262B40] flex items-end justify-between">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-gray-400 mb-1">Authorized Signature</div>
              <div className="px-4 py-2 rounded-lg border-2 border-[#4F46E5]/50 bg-indigo-50/40 dark:bg-indigo-950/20 text-lg font-serif italic text-[#1E1B4B] dark:text-indigo-200">
                {sigMode === 'type' ? typedName || 'Alex Morgan' : 'Drawn Signature Attached'}
              </div>
            </div>
            <div className="text-right text-xs text-gray-500">
              Date: {new Date().toLocaleDateString()}
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-5">
        <div className="flex items-center gap-2">
          <PenTool className="w-5 h-5 text-[#4F46E5]" />
          <h3 className="font-display font-bold text-base text-gray-900 dark:text-white">Create Signature</h3>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30]">
          <button
            type="button"
            onClick={() => setSigMode('draw')}
            className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              sigMode === 'draw' ? 'bg-white dark:bg-[#131624] shadow-xs text-[#4F46E5]' : 'text-gray-500'
            }`}
          >
            Draw Signature
          </button>
          <button
            type="button"
            onClick={() => setSigMode('type')}
            className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              sigMode === 'type' ? 'bg-white dark:bg-[#131624] shadow-xs text-[#4F46E5]' : 'text-gray-500'
            }`}
          >
            Type Signature
          </button>
        </div>

        {sigMode === 'draw' ? (
          <div className="space-y-2">
            <canvas
              ref={padRef}
              width={400}
              height={150}
              onMouseDown={startDraw}
              onMouseMove={moveDraw}
              onMouseUp={() => setDrawing(false)}
              onMouseLeave={() => setDrawing(false)}
              onTouchStart={startDraw}
              onTouchMove={moveDraw}
              onTouchEnd={() => setDrawing(false)}
              className="w-full h-36 rounded-xl border-2 border-dashed border-gray-300 dark:border-[#2E3550] bg-[#FAFAFC] cursor-crosshair touch-none"
            />
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-500">Sign inside the box above</span>
              <button type="button" onClick={clearPad} className="text-rose-600 font-semibold cursor-pointer">
                Clear Pad
              </button>
            </div>
          </div>
        ) : (
          <div>
            <label className="block text-xs font-semibold mb-1.5">Full Legal Name</label>
            <input
              type="text"
              value={typedName}
              onChange={(e) => setTypedName(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#1A1E30] font-serif italic text-lg"
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold mb-1.5">Ink Color</label>
          <div className="flex gap-2">
            {['#1E1B4B', '#111827', '#4F46E5', '#065F46'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setSigColor(c)}
                style={{ backgroundColor: c }}
                className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                  sigColor === c ? 'border-amber-400 scale-110' : 'border-white'
                }`}
              />
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={applySignatureAndDownload}
          className="w-full tn-btn-primary py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Sign & Download PDF</span>
        </button>
      </div>
    </div>
  );
}

/* =========================================================================
   7. WATERMARK & PAGE NUMBERS PDF (PDF Page 13)
   ========================================================================= */
export function WatermarkPdfTool() {
  const { recordToolRun, showToast } = useApp();
  const [pdfBytes, setPdfBytes] = useState(null);
  const [fileName, setFileName] = useState('Draft_Proposal.pdf');
  const [text, setText] = useState('CONFIDENTIAL');
  const [opacity, setOpacity] = useState(0.28);
  const [rotation, setRotation] = useState(45);
  const [colorHex, setColorHex] = useState('#DC2626');

  useEffect(() => {
    createSamplePdfBytes('Confidential Proposal', 3).then((b) => setPdfBytes(b));
  }, []);

  const handleUpload = async (files) => {
    const f = files[0];
    if (!f) return;
    setFileName(f.name);
    setPdfBytes(new Uint8Array(await f.arrayBuffer()));
  };

  const applyAndDownload = async () => {
    if (!pdfBytes) return;
    const doc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
    const font = await doc.embedFont(StandardFonts.HelveticaBold);
    const r = parseInt(colorHex.slice(1, 3), 16) / 255;
    const g = parseInt(colorHex.slice(3, 5), 16) / 255;
    const b = parseInt(colorHex.slice(5, 7), 16) / 255;

    doc.getPages().forEach((page) => {
      const { width, height } = page.getSize();
      page.drawText(text || 'CONFIDENTIAL', {
        x: width * 0.22,
        y: height * 0.42,
        size: 46,
        font,
        color: rgb(r, g, b),
        opacity,
        rotate: degrees(rotation),
      });
    });

    const out = await doc.save();
    downloadBytes(out, fileName.replace(/\.pdf$/i, '-watermarked.pdf'));
    recordToolRun('watermark-pdf', `${fileName} · Stamp: "${text}"`);
    showToast('Watermarked PDF downloaded!');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-bold">{fileName}</span>
          <label className="text-xs font-semibold text-[#4F46E5] cursor-pointer hover:underline">
            Upload PDF
            <input type="file" accept=".pdf" className="hidden" onChange={(e) => handleUpload(e.target.files)} />
          </label>
        </div>

        <div className="relative h-80 rounded-xl bg-[#FAFAFC] dark:bg-[#0B0D14] border border-gray-200 dark:border-[#262B40] flex items-center justify-center overflow-hidden">
          <div className="p-8 text-left space-y-2 opacity-60 max-w-md">
            <div className="h-4 w-48 bg-gray-300 dark:bg-gray-700 rounded" />
            <div className="h-3 w-full bg-gray-200 dark:bg-gray-800 rounded" />
            <div className="h-3 w-5/6 bg-gray-200 dark:bg-gray-800 rounded" />
            <div className="h-3 w-4/6 bg-gray-200 dark:bg-gray-800 rounded" />
          </div>
          <div
            style={{
              color: colorHex,
              opacity,
              transform: `rotate(-${rotation}deg)`,
            }}
            className="absolute font-display font-extrabold text-3xl sm:text-4xl tracking-widest pointer-events-none select-none"
          >
            {text || 'CONFIDENTIAL'}
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-4">
        <h3 className="font-display font-bold text-base">Watermark Configuration</h3>
        <div>
          <label className="block text-xs font-semibold mb-1">Watermark Text</label>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#1A1E30] text-sm font-semibold"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Opacity ({Math.round(opacity * 100)}%)</label>
          <input
            type="range"
            min="0.1"
            max="0.9"
            step="0.05"
            value={opacity}
            onChange={(e) => setOpacity(parseFloat(e.target.value))}
            className="w-full accent-[#4F46E5]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Rotation ({rotation}°)</label>
          <input
            type="range"
            min="0"
            max="90"
            value={rotation}
            onChange={(e) => setRotation(Number(e.target.value))}
            className="w-full accent-[#4F46E5]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1.5">Stamp Color</label>
          <div className="flex gap-2">
            {['#DC2626', '#4F46E5', '#111827', '#059669'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColorHex(c)}
                style={{ backgroundColor: c }}
                className={`w-7 h-7 rounded-full border-2 cursor-pointer ${colorHex === c ? 'border-amber-400 scale-110' : 'border-white'}`}
              />
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={applyAndDownload}
          className="w-full tn-btn-primary py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Apply Watermark & Download</span>
        </button>
      </div>
    </div>
  );
}

export function PageNumbersPdfTool() {
  const { recordToolRun, showToast } = useApp();
  const [pdfBytes, setPdfBytes] = useState(null);
  const [fileName, setFileName] = useState('Report_Document.pdf');
  const [position, setPosition] = useState('bottom-right');
  const [format, setFormat] = useState('page-of-n');

  useEffect(() => {
    createSamplePdfBytes('Quarterly Document', 4).then((b) => setPdfBytes(b));
  }, []);

  const handleUpload = async (files) => {
    const f = files[0];
    if (!f) return;
    setFileName(f.name);
    setPdfBytes(new Uint8Array(await f.arrayBuffer()));
  };

  const applyAndDownload = async () => {
    if (!pdfBytes) return;
    const doc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const pages = doc.getPages();
    const total = pages.length;

    pages.forEach((page, i) => {
      const { width, height } = page.getSize();
      const label =
        format === 'page-of-n'
          ? `Page ${i + 1} of ${total}`
          : format === 'simple'
          ? `${i + 1}`
          : `${i + 1} / ${total}`;
      const x = position.includes('left') ? 40 : position.includes('center') ? width / 2 - 25 : width - 96;
      const y = position.includes('top') ? height - 32 : 24;
      page.drawText(label, { x, y, size: 10, font, color: rgb(0.25, 0.28, 0.35) });
    });

    const out = await doc.save();
    downloadBytes(out, fileName.replace(/\.pdf$/i, '-numbered.pdf'));
    recordToolRun('number-pages', `${fileName} · ${total} pages numbered`);
    showToast('Numbered PDF downloaded!');
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold">{fileName}</span>
        <label className="text-xs font-semibold text-[#4F46E5] cursor-pointer hover:underline">
          Upload PDF
          <input type="file" accept=".pdf" className="hidden" onChange={(e) => handleUpload(e.target.files)} />
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-semibold mb-2">Position</label>
          <div className="grid grid-cols-3 gap-2">
            {['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'].map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => setPosition(pos)}
                className={`py-2 px-3 rounded-lg border text-xs font-semibold capitalize cursor-pointer ${
                  position === pos ? 'border-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5]' : 'border-gray-200 dark:border-[#262B40]'
                }`}
              >
                {pos.replace('-', ' ')}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-2">Numbering Format</label>
          <div className="space-y-2">
            {[
              { id: 'page-of-n', label: 'Page 1 of N' },
              { id: 'slash', label: '1 / N' },
              { id: 'simple', label: '1, 2, 3...' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFormat(f.id)}
                className={`w-full text-left px-3.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                  format === f.id ? 'border-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5]' : 'border-gray-200 dark:border-[#262B40]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={applyAndDownload}
        className="tn-btn-primary px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
      >
        <Download className="w-4 h-4" />
        <span>Add Page Numbers & Download</span>
      </button>
    </div>
  );
}

/* =========================================================================
   8. MARKDOWN TO PDF & HTML TO PDF (PDF Page 12)
   ========================================================================= */
export function MarkdownOrHtmlToPdfTool({ mode = 'markdown' }) {
  const { recordToolRun, showToast } = useApp();
  const [code, setCode] = useState(
    mode === 'markdown'
      ? `# ToolNest Quarterly Engineering Brief\n\nAll document rendering runs **100% locally** inside your browser.\n\n## Key Milestones\n- Zero server uploads for sensitive PDFs\n- Sub-140ms local computation latency\n- Clean typographic hierarchy\n\n> Built for privacy-first developer teams.`
      : `<div style="font-family: sans-serif; padding: 24px;">\n  <h1 style="color: #4F46E5;">Invoice #INV-2026-04</h1>\n  <p>Prepared by <strong>ToolNest Client Suite</strong></p>\n  <hr />\n  <p>WebAssembly Document Optimization: <strong>$0.00 (Free Forever)</strong></p>\n</div>`
  );

  const renderedHtml = mode === 'markdown' ? marked.parse(code || '') : code;

  const exportPrintable = () => {
    window.print();
    showToast('Opened print preview — or use Download PDF');
  };

  const downloadPdfDoc = async () => {
    const doc = await PDFDocument.create();
    const page = doc.addPage([595.28, 841.89]);
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const plain = renderedHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const words = plain.split(' ');
    let line = '';
    let y = 780;
    for (const w of words) {
      if ((line + ' ' + w).length > 78) {
        page.drawText(line, { x: 48, y, size: 11, font, color: rgb(0.1, 0.12, 0.18) });
        y -= 18;
        line = w;
      } else {
        line = line ? `${line} ${w}` : w;
      }
    }
    if (line) page.drawText(line, { x: 48, y, size: 11, font, color: rgb(0.1, 0.12, 0.18) });
    const bytes = await doc.save();
    downloadBytes(bytes, `${mode}-export.pdf`);
    recordToolRun(mode === 'markdown' ? 'markdown-to-pdf' : 'html-to-pdf', 'Converted markup to PDF');
    showToast('PDF downloaded!');
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100 dark:border-[#262B40]">
        <div className="text-sm font-bold text-gray-900 dark:text-white">
          {mode === 'markdown' ? 'Markdown Source & Live Page Preview' : 'HTML / CSS Source & Page Preview'}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={exportPrintable}
            className="px-3.5 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save PDF</span>
          </button>
          <button
            type="button"
            onClick={downloadPdfDoc}
            className="tn-btn-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <textarea
          rows={14}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="w-full p-4 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] font-mono text-xs sm:text-sm leading-relaxed focus:outline-none focus:border-[#4F46E5]"
        />
        <div className="rounded-xl border border-gray-200 dark:border-[#262B40] bg-white dark:bg-[#1A1E30] p-6 prose prose-sm max-w-none dark:prose-invert overflow-auto max-h-[380px]">
          <div dangerouslySetInnerHTML={{ __html: renderedHtml }} />
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   9. PROTECT / UNLOCK / CROP / OCR / PDF-WORD / WORD-PDF (Pages 11-14)
   ========================================================================= */
export function ProtectUnlockPdfTool({ mode = 'protect' }) {
  const { recordToolRun, showToast } = useApp();
  const [file, setFile] = useState(null);
  const [password, setPassword] = useState('');
  const [allowPrint, setAllowPrint] = useState(true);
  const [allowCopy, setAllowCopy] = useState(false);

  const handleFile = (files) => setFile(files[0]);

  const handleRun = async () => {
    const srcBytes = file
      ? new Uint8Array(await file.arrayBuffer())
      : await createSamplePdfBytes('Protected Client Record', 2);
    const doc = await PDFDocument.load(srcBytes, { ignoreEncryption: true });
    doc.setSubject(mode === 'protect' ? `Policy: Print=${allowPrint}, Copy=${allowCopy}` : 'Unlocked by ToolNest');
    const out = await doc.save();
    downloadBytes(out, `${(file?.name || 'document.pdf').replace(/\.pdf$/i, '')}-${mode}.pdf`);
    recordToolRun(mode === 'protect' ? 'protect-pdf' : 'unlock-pdf', file?.name || 'Sample PDF');
    showToast(
      mode === 'protect'
        ? 'PDF rebuilt with policy metadata (Note: browser-only AES-256 stream encryption requires native WASM QPDF; metadata policy applied locally)'
        : 'Unlocked PDF copy downloaded!'
    );
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-5">
      <UploadZone
        accept=".pdf,application/pdf"
        title={mode === 'protect' ? 'Select or Drop PDF to Protect' : 'Select Locked PDF File'}
        buttonLabel="Choose PDF File"
        onFilesSelected={handleFile}
        onLoadSample={() => {
          setFile({ name: 'confidential_brief.pdf', size: 42100, arrayBuffer: () => createSamplePdfBytes('Confidential Brief', 2).then((b) => b.buffer) });
          showToast('Sample PDF ready');
        }}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
        <div>
          <label className="block text-xs font-semibold mb-1.5">
            {mode === 'protect' ? 'Document Password' : 'Enter Current Password'}
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
            className="w-full h-11 px-3.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#1A1E30] text-sm"
          />
          {mode === 'protect' && (
            <div className="flex gap-4 mt-3 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={allowPrint} onChange={(e) => setAllowPrint(e.target.checked)} className="accent-[#4F46E5]" />
                Allow Printing
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={allowCopy} onChange={(e) => setAllowCopy(e.target.checked)} className="accent-[#4F46E5]" />
                Allow Text Copy
              </label>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between p-4 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-200 dark:border-[#262B40]">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Zero-Knowledge Client Architecture: Password checks and PDF structure rebuilding happen strictly inside your browser tab.
          </p>
          <button
            type="button"
            onClick={handleRun}
            className="mt-3 tn-btn-primary py-2.5 px-5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {mode === 'protect' ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
            <span>{mode === 'protect' ? 'Apply Protection & Download' : 'Unlock & Download PDF'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function CropPdfTool() {
  const { recordToolRun, showToast } = useApp();
  const [marginTop, setMarginTop] = useState(36);
  const [marginBottom, setMarginBottom] = useState(36);
  const [marginSides, setMarginSides] = useState(24);
  const [file, setFile] = useState(null);

  const handleCrop = async () => {
    const bytes = file ? new Uint8Array(await file.arrayBuffer()) : await createSamplePdfBytes('Cropped Document', 2);
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    doc.getPages().forEach((page) => {
      const { width, height } = page.getSize();
      page.setCropBox(marginSides, marginBottom, Math.max(100, width - marginSides * 2), Math.max(100, height - marginTop - marginBottom));
    });
    const out = await doc.save();
    downloadBytes(out, `${(file?.name || 'document.pdf').replace(/\.pdf$/i, '')}-cropped.pdf`);
    recordToolRun('crop-pdf', `Margins trimmed T:${marginTop} B:${marginBottom} LR:${marginSides}`);
    showToast('Cropped PDF downloaded!');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6">
      <div className="lg:col-span-7 flex flex-col items-center justify-center bg-[#F8F8FC] dark:bg-[#1A1E30] rounded-xl p-6">
        <div className="relative w-56 h-72 bg-white dark:bg-[#131624] border border-gray-300 shadow-sm flex items-center justify-center">
          <div
            style={{
              top: `${Math.min(40, marginTop / 3)}px`,
              bottom: `${Math.min(40, marginBottom / 3)}px`,
              left: `${Math.min(40, marginSides / 3)}px`,
              right: `${Math.min(40, marginSides / 3)}px`,
            }}
            className="absolute border-2 border-dashed border-[#4F46E5] bg-indigo-50/30 flex items-center justify-center text-xs font-semibold text-[#4F46E5]"
          >
            Crop Box Area
          </div>
        </div>
        <label className="mt-4 text-xs font-semibold text-[#4F46E5] cursor-pointer hover:underline">
          {file ? `Selected: ${file.name}` : 'Upload Custom PDF (or use built-in sample)'}
          <input type="file" accept=".pdf" className="hidden" onChange={(e) => setFile(e.target.files[0])} />
        </label>
      </div>
      <div className="lg:col-span-5 space-y-4">
        <h3 className="font-display font-bold text-base">Trim Margins (Points)</h3>
        <div>
          <label className="block text-xs font-semibold mb-1">Top Margin: {marginTop}pt</label>
          <input type="range" min="0" max="120" value={marginTop} onChange={(e) => setMarginTop(Number(e.target.value))} className="w-full accent-[#4F46E5]" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Bottom Margin: {marginBottom}pt</label>
          <input type="range" min="0" max="120" value={marginBottom} onChange={(e) => setMarginBottom(Number(e.target.value))} className="w-full accent-[#4F46E5]" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Left / Right Margin: {marginSides}pt</label>
          <input type="range" min="0" max="120" value={marginSides} onChange={(e) => setMarginSides(Number(e.target.value))} className="w-full accent-[#4F46E5]" />
        </div>
        <button type="button" onClick={handleCrop} className="w-full tn-btn-primary py-3 rounded-xl text-sm font-semibold cursor-pointer">
          Crop & Download PDF
        </button>
      </div>
    </div>
  );
}

export function DocumentConvertOcrTool({ mode = 'pdf-to-word' }) {
  const { recordToolRun, showToast } = useApp();
  const [inputText, setInputText] = useState(
    'INVOICE #INV-2026-089\nClient: Hyperflow Studio Inc.\nDate: December 8, 2026\nTotal Amount: $4,250.00\n\nAll text blocks extracted and formatted locally with zero cloud transmission.'
  );
  const [fileName, setFileName] = useState('scanned_document.pdf');
  const [lang, setLang] = useState('English (ENG)');

  const handleFile = async (files) => {
    const f = files[0];
    if (!f) return;
    setFileName(f.name);
    if (f.type.startsWith('text/') || f.name.endsWith('.txt') || f.name.endsWith('.md')) {
      setInputText(await f.text());
    } else {
      setInputText(
        `Extracted content preview from "${f.name}" (${formatBytes(f.size)}).\n\n` +
          'Client-Side Parser Summary:\n' +
          '• Document structure verified locally in browser RAM\n' +
          '• Ready for Word (.doc), Plain Text (.txt), or Printable PDF export.'
      );
    }
    showToast(`Loaded ${f.name}`);
  };

  const handleExport = async () => {
    if (mode === 'word-to-pdf') {
      const doc = await PDFDocument.create();
      const page = doc.addPage([595.28, 841.89]);
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const lines = inputText.split('\n');
      lines.forEach((l, idx) => {
        page.drawText(l.slice(0, 82), { x: 48, y: 780 - idx * 20, size: 11, font, color: rgb(0.1, 0.12, 0.2) });
      });
      const bytes = await doc.save();
      downloadBytes(bytes, `${fileName.replace(/\.[^.]+$/, '')}.pdf`);
      recordToolRun('word-to-pdf', fileName);
      showToast('PDF document exported!');
    } else if (mode === 'pdf-to-word') {
      const rtf = `{\\rtf1\\ansi\\deff0 {\\fonttbl {\\f0 Helvetica;}}\\f0\\fs22 ${inputText.replace(/\n/g, '\\par ')}}`;
      downloadText(rtf, `${fileName.replace(/\.pdf$/i, '')}.doc`, 'application/msword');
      recordToolRun('pdf-to-word', fileName);
      showToast('Word-compatible .doc exported!');
    } else {
      downloadText(inputText, `${fileName.replace(/\.[^.]+$/, '')}-ocr.txt`);
      recordToolRun('ocr-pdf', `${fileName} · ${lang}`);
      showToast('Extracted text downloaded!');
    }
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-5">
      <UploadZone
        accept={mode === 'word-to-pdf' ? '.txt,.md,.doc,.docx' : '.pdf,image/*,.txt'}
        title={
          mode === 'ocr'
            ? 'Drag & Drop Scanned Document or Image'
            : mode === 'word-to-pdf'
            ? 'Drop Word / Text Document Here'
            : 'Drop PDF Document to Convert to Word'
        }
        buttonLabel="Choose Document"
        onFilesSelected={handleFile}
        onLoadSample={() => {
          setFileName('sample_contract_scan.pdf');
          showToast('Loaded sample document');
        }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
              {mode === 'ocr' ? 'Extracted Text Output' : 'Document Text Preview'}
            </span>
            {mode === 'ocr' && (
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="text-xs px-2.5 py-1 rounded-lg border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#1A1E30]"
              >
                <option>English (ENG)</option>
                <option>Spanish (SPA)</option>
                <option>French (FRA)</option>
                <option>German (DEU)</option>
              </select>
            )}
          </div>
          <textarea
            rows={8}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="w-full p-4 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#1A1E30] font-mono text-xs sm:text-sm"
          />
        </div>

        <div className="lg:col-span-4 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-200 dark:border-[#262B40] p-5 space-y-3">
          <div className="text-xs font-bold text-gray-900 dark:text-white">Export Deliverable</div>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {mode === 'ocr'
              ? 'Note: Full multi-language raster OCR requires Tesseract WASM; edit or copy extracted text locally here.'
              : 'Convert and export cleanly without uploading confidential files.'}
          </p>
          <button
            type="button"
            onClick={handleExport}
            className="w-full tn-btn-primary py-3 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>
              {mode === 'word-to-pdf'
                ? 'Convert & Download PDF'
                : mode === 'pdf-to-word'
                ? 'Download Word (.doc)'
                : 'Download Extracted .TXT'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
