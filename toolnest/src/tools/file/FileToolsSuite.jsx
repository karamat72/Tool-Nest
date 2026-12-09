import { useState } from 'react';
import JSZip from 'jszip';
import {
  Archive,
  CheckCircle2,
  Copy,
  Download,
  FileCheck2,
  FileSearch,
  FolderOpen,
  FolderPlus,
  Plus,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import UploadZone from '../../components/UploadZone';
import { useApp } from '../../context/AppContext';
import { downloadBytes, formatBytes } from '../../utils/pdfUtils';

function crc32(bytes) {
  let crc = 0 ^ -1;
  for (let i = 0; i < bytes.length; i++) {
    crc ^= bytes[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return ((crc ^ -1) >>> 0).toString(16).padStart(8, '0').toUpperCase();
}

function bufferToHex(buf) {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

const MAGIC_SIGNATURES = [
  { hex: '25 50 44 46', ext: 'PDF', mime: 'application/pdf', desc: 'Adobe Portable Document Format (%PDF)' },
  { hex: '89 50 4E 47 0D 0A 1A 0A', ext: 'PNG', mime: 'image/png', desc: 'Portable Network Graphics' },
  { hex: 'FF D8 FF', ext: 'JPG / JPEG', mime: 'image/jpeg', desc: 'JPEG / JFIF / Exif Image' },
  { hex: '47 49 46 38', ext: 'GIF', mime: 'image/gif', desc: 'Graphics Interchange Format (GIF87a/89a)' },
  { hex: '52 49 46 46', ext: 'WEBP / WAV / AVI', mime: 'audio/wav or image/webp', desc: 'RIFF Resource Container' },
  { hex: '50 4B 03 04', ext: 'ZIP / DOCX / XLSX', mime: 'application/zip', desc: 'PKZIP Archive or Office Open XML' },
  { hex: '1F 8B 08', ext: 'GZ', mime: 'application/gzip', desc: 'GZIP Compressed Stream' },
  { hex: '52 61 72 21', ext: 'RAR', mime: 'application/vnd.rar', desc: 'RAR Archive Container' },
  { hex: '37 7A BC AF 27 1C', ext: '7Z', mime: 'application/x-7z-compressed', desc: '7-Zip LZMA Archive' },
  { hex: '49 44 33', ext: 'MP3', mime: 'audio/mpeg', desc: 'MP3 Audio with ID3v2 Metadata' },
  { hex: '00 00 00', ext: 'MP4 / MOV', mime: 'video/mp4', desc: 'ISO Base Media Container (check ftyp at byte 4)' },
  { hex: '1A 45 DF A3', ext: 'WEBM / MKV', mime: 'video/webm', desc: 'Matroska / EBML Media Stream' },
  { hex: '7F 45 4C 46', ext: 'ELF', mime: 'application/x-executable', desc: 'Linux Executable and Linkable Format' },
  { hex: '4D 5A', ext: 'EXE / DLL', mime: 'application/x-msdownload', desc: 'DOS/Windows PE Executable' },
];

function detectSignature(u8) {
  const hexBytes = Array.from(u8.slice(0, 16))
    .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
    .join(' ');
  for (const sig of MAGIC_SIGNATURES) {
    if (hexBytes.startsWith(sig.hex)) {
      return { ...sig, matchedHex: sig.hex, previewHex: hexBytes };
    }
  }
  const ascii = Array.from(u8.slice(0, 64))
    .map((b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : '.'))
    .join('');
  const looksText = u8.slice(0, 64).every((b) => b === 9 || b === 10 || b === 13 || (b >= 32 && b <= 126));
  if (looksText && u8.length > 0) {
    const trimmed = ascii.trim();
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      return { ext: 'JSON', mime: 'application/json', desc: 'UTF-8 JSON Structured Data', matchedHex: 'ASCII', previewHex: hexBytes };
    }
    if (trimmed.startsWith('<svg') || trimmed.startsWith('<?xml') || trimmed.startsWith('<!DOCTYPE') || trimmed.startsWith('<html')) {
      return { ext: 'HTML / XML / SVG', mime: 'text/html', desc: 'Markup Document', matchedHex: 'ASCII', previewHex: hexBytes };
    }
    return { ext: 'TXT / CSV / CODE', mime: 'text/plain', desc: 'Plain UTF-8 / ASCII Text', matchedHex: 'ASCII', previewHex: hexBytes };
  }
  return { ext: 'BINARY', mime: 'application/octet-stream', desc: 'Unrecognized binary stream', matchedHex: 'N/A', previewHex: hexBytes };
}

export function ZipExtractorTool({ slug = 'zip-extractor' }) {
  const { recordToolRun, showToast } = useApp();
  const [archiveName, setArchiveName] = useState('');
  const [archiveSize, setArchiveSize] = useState(0);
  const [entries, setEntries] = useState([]);
  const [filter, setFilter] = useState('');
  const [selectedPreview, setSelectedPreview] = useState(null);
  const [error, setError] = useState('');

  const inspectZipBuffer = async (arrayBuffer, name, size) => {
    setError('');
    try {
      const zip = await JSZip.loadAsync(arrayBuffer);
      const list = [];
      zip.forEach((relPath, fileObj) => {
        list.push({
          path: relPath,
          dir: fileObj.dir,
          date: fileObj.date,
          compressedSize: fileObj._data?.compressedSize ?? 0,
          uncompressedSize: fileObj._data?.uncompressedSize ?? 0,
          fileObj,
        });
      });
      setArchiveName(name);
      setArchiveSize(size);
      setEntries(list);
      setSelectedPreview(null);
      recordToolRun(slug, `Unpacked ${name} (${list.length} entries)`);
      showToast(`Opened ${name}`);
    } catch {
      setError(
        slug === 'archive-opener'
          ? 'Browser-native unpacking supports standard .ZIP and OpenXML containers directly. Pure RAR/7Z proprietary streams cannot be decoded without native WASM codecs; inspect magic bytes with File Type Detector or load a ZIP/sample bundle.'
          : 'Could not parse file as a valid ZIP archive.'
      );
    }
  };

  const handleFiles = async (files) => {
    const f = files[0];
    if (!f) return;
    const buf = await f.arrayBuffer();
    await inspectZipBuffer(buf, f.name, f.size);
  };

  const loadSample = async () => {
    const zip = new JSZip();
    zip.file('README.md', '# ToolNest Sample Archive\n\nExtracted 100% locally using JSZip in browser memory.\n');
    zip.file('config/app-settings.json', JSON.stringify({ engine: 'local-browser', telemetry: false, version: '2.4.0' }, null, 2));
    zip.file('assets/palette.css', ':root {\n  --primary: #4F46E5;\n  --accent: #10B981;\n}\n');
    zip.file('docs/notes.txt', 'Sample deliverable ready for single-file extraction.\n');
    const bytes = await zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
    await inspectZipBuffer(bytes.buffer, 'toolnest_sample_bundle.zip', bytes.byteLength);
  };

  const extractSingle = async (entry) => {
    const blob = await entry.fileObj.async('blob');
    const fname = entry.path.split('/').pop() || 'extracted_file';
    downloadBytes(blob, fname, blob.type || 'application/octet-stream');
    showToast(`Downloaded ${fname}`);
  };

  const previewText = async (entry) => {
    const text = await entry.fileObj.async('string');
    setSelectedPreview({ path: entry.path, content: text.slice(0, 4000) });
  };

  const visible = entries.filter((e) => e.path.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="space-y-6">
      {entries.length === 0 ? (
        <div className="space-y-4">
          <UploadZone
            accept={slug === 'archive-opener' ? '.zip,.tar,.gz,.rar,.7z' : '.zip'}
            title={slug === 'archive-opener' ? 'Drop ZIP, TAR, GZ, or archive container' : 'Drop a .ZIP archive to unpack'}
            subtitle="Browse every folder and extract individual files directly in browser memory"
            buttonLabel="Select Archive"
            onFilesSelected={handleFiles}
            onLoadSample={loadSample}
            sampleLabel="Load Sample ZIP Bundle"
          />
          {error && (
            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-4 text-sm text-amber-800 dark:text-amber-300">
              {error}
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-gray-200 dark:border-[#262B40] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-[#4F46E5] flex items-center justify-center">
                  <FolderOpen className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-display font-bold text-sm text-gray-900 dark:text-white">{archiveName}</div>
                  <div className="text-xs text-gray-500">
                    {entries.filter((e) => !e.dir).length} files · {formatBytes(archiveSize)} compressed
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder="Filter paths..."
                  className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-[#262B40] bg-gray-50 dark:bg-[#1A1E30] text-xs focus:outline-none focus:border-[#4F46E5]"
                />
                <button
                  type="button"
                  onClick={() => setEntries([])}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-[#262B40] text-xs font-semibold hover:bg-gray-50 dark:hover:bg-[#1A1E30] cursor-pointer"
                >
                  Open Another
                </button>
              </div>
            </div>

            <div className="divide-y divide-gray-100 dark:divide-[#262B40] max-h-[420px] overflow-y-auto">
              {visible.map((entry) => (
                <div
                  key={entry.path}
                  className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#F8F8FC] dark:hover:bg-[#1A1E30]/60 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-mono text-xs font-medium text-gray-800 dark:text-gray-200 truncate">
                      {entry.path}
                    </div>
                    {!entry.dir && (
                      <div className="text-[11px] text-gray-400 tabular-nums mt-0.5">
                        {formatBytes(entry.uncompressedSize)} raw · {formatBytes(entry.compressedSize)} packed
                      </div>
                    )}
                  </div>
                  {!entry.dir && (
                    <div className="flex items-center gap-2 shrink-0">
                      {/\.(txt|md|json|css|js|html|csv|xml|svg)$/i.test(entry.path) && (
                        <button
                          type="button"
                          onClick={() => previewText(entry)}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold text-[#4F46E5] bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 cursor-pointer"
                        >
                          Preview
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => extractSingle(entry)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 hover:bg-emerald-100 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Extract</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 flex flex-col">
            <div className="flex items-center gap-2 mb-3">
              <Archive className="w-4 h-4 text-[#4F46E5]" />
              <h3 className="font-display font-bold text-sm text-gray-900 dark:text-white">
                {selectedPreview ? selectedPreview.path : 'File Inspector'}
              </h3>
            </div>
            {selectedPreview ? (
              <pre className="flex-1 rounded-xl bg-gray-950 text-gray-100 p-3.5 text-xs font-mono overflow-auto max-h-[340px]">
                {selectedPreview.content}
              </pre>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] text-xs text-gray-500">
                Click <strong>Preview</strong> on any text, JSON, CSS, or Markdown file to inspect contents before extracting.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function CreateZipTool() {
  const { recordToolRun, showToast } = useApp();
  const [items, setItems] = useState([]);
  const [zipName, setZipName] = useState('toolnest-bundle.zip');
  const [level, setLevel] = useState(6);
  const [building, setBuilding] = useState(false);

  const addFiles = (files) => {
    const next = Array.from(files).map((f) => ({
      id: `${f.name}-${Date.now()}-${Math.random()}`,
      name: f.name,
      size: f.size,
      file: f,
    }));
    setItems((prev) => [...prev, ...next]);
  };

  const addSampleFiles = () => {
    const sample1 = new File(['ToolNest Bundle Manifest\nCreated locally in browser.\n'], 'manifest.txt', { type: 'text/plain' });
    const sample2 = new File([JSON.stringify({ generatedAt: new Date().toISOString(), status: 'ready' }, null, 2)], 'metadata.json', { type: 'application/json' });
    addFiles([sample1, sample2]);
    showToast('Added 2 sample files to ZIP queue');
  };

  const buildZip = async () => {
    if (items.length === 0) return;
    setBuilding(true);
    try {
      const zip = new JSZip();
      for (const item of items) {
        const buf = await item.file.arrayBuffer();
        zip.file(item.name, buf);
      }
      const out = await zip.generateAsync({
        type: 'uint8array',
        compression: level === 0 ? 'STORE' : 'DEFLATE',
        compressionOptions: { level: Math.max(1, level) },
      });
      const finalName = zipName.endsWith('.zip') ? zipName : `${zipName}.zip`;
      downloadBytes(out, finalName, 'application/zip');
      recordToolRun('create-zip', `Created ${finalName} (${items.length} files, ${formatBytes(out.byteLength)})`);
      showToast(`Downloaded ${finalName}`);
    } finally {
      setBuilding(false);
    }
  };

  const totalRaw = items.reduce((acc, i) => acc + i.size, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4">
        <UploadZone
          multiple
          title="Add files to pack into a .ZIP archive"
          subtitle="Select multiple documents, photos, or folders from your device"
          buttonLabel="Add Files"
          onFilesSelected={addFiles}
          onLoadSample={addSampleFiles}
          sampleLabel="Add Sample Files"
        />

        {items.length > 0 && (
          <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] divide-y divide-gray-100 dark:divide-[#262B40]">
            {items.map((item) => (
              <div key={item.id} className="flex items-center justify-between px-4 py-3">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-gray-900 dark:text-white truncate">{item.name}</div>
                  <div className="text-xs text-gray-500 tabular-nums">{formatBytes(item.size)}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 space-y-4 h-fit">
        <div className="flex items-center gap-2">
          <FolderPlus className="w-5 h-5 text-[#4F46E5]" />
          <h3 className="font-display font-bold text-base text-gray-900 dark:text-white">ZIP Archive Options</h3>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1.5">Archive Filename</label>
          <input
            type="text"
            value={zipName}
            onChange={(e) => setZipName(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] bg-gray-50 dark:bg-[#1A1E30] text-sm"
          />
        </div>
        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1.5">
            <span>DEFLATE Compression</span>
            <span className="text-[#4F46E5] tabular-nums">{level === 0 ? 'Store (0)' : `Level ${level}`}</span>
          </div>
          <input
            type="range"
            min="0"
            max="9"
            value={level}
            onChange={(e) => setLevel(Number(e.target.value))}
            className="w-full accent-[#4F46E5]"
          />
        </div>
        <div className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3 text-xs space-y-1">
          <div className="flex justify-between">
            <span className="text-gray-500">Queued files</span>
            <span className="font-bold text-gray-900 dark:text-white tabular-nums">{items.length}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Uncompressed total</span>
            <span className="font-bold text-gray-900 dark:text-white tabular-nums">{formatBytes(totalRaw)}</span>
          </div>
        </div>
        <button
          type="button"
          disabled={items.length === 0 || building}
          onClick={buildZip}
          className="w-full tn-btn-primary py-3 rounded-xl text-sm font-semibold disabled:opacity-40 cursor-pointer flex items-center justify-center gap-2"
        >
          <Download className="w-4 h-4" />
          <span>{building ? 'Compressing...' : 'Build & Download ZIP'}</span>
        </button>
      </div>
    </div>
  );
}

export function FileHashVerifierTool() {
  const { recordToolRun, showToast } = useApp();
  const [fileInfo, setFileInfo] = useState(null);
  const [hashes, setHashes] = useState(null);
  const [expected, setExpected] = useState('');

  const computeHashes = async (u8, name, size) => {
    const [sha256, sha512, sha1] = await Promise.all([
      crypto.subtle.digest('SHA-256', u8),
      crypto.subtle.digest('SHA-512', u8),
      crypto.subtle.digest('SHA-1', u8),
    ]);
    const res = {
      'SHA-256': bufferToHex(sha256),
      'SHA-512': bufferToHex(sha512),
      'SHA-1': bufferToHex(sha1),
      CRC32: crc32(u8),
    };
    setFileInfo({ name, size });
    setHashes(res);
    recordToolRun('file-hash-verifier', `Computed SHA-256 & CRC32 for ${name}`);
  };

  const handleFiles = async (files) => {
    const f = files[0];
    if (!f) return;
    const buf = new Uint8Array(await f.arrayBuffer());
    await computeHashes(buf, f.name, f.size);
  };

  const loadSample = async () => {
    const data = new TextEncoder().encode('ToolNest Integrity Verification Sample Payload v2.4');
    await computeHashes(data, 'release_manifest_v2.4.txt', data.byteLength);
  };

  const normalizedExpected = expected.trim().toLowerCase();
  const matchedAlgo =
    hashes && normalizedExpected
      ? Object.entries(hashes).find(([, val]) => val.toLowerCase() === normalizedExpected)?.[0] || null
      : null;

  return (
    <div className="space-y-6">
      <UploadZone
        title="Drop any file to compute cryptographic checksums"
        subtitle="Uses hardware-accelerated Web Crypto API directly in your browser"
        buttonLabel="Select File to Hash"
        onFilesSelected={handleFiles}
        onLoadSample={loadSample}
        sampleLabel="Hash Sample Release File"
      />

      {hashes && (
        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100 dark:border-[#262B40]">
            <div className="flex items-center gap-3">
              <FileCheck2 className="w-6 h-6 text-[#4F46E5]" />
              <div>
                <div className="font-display font-bold text-base text-gray-900 dark:text-white">{fileInfo.name}</div>
                <div className="text-xs text-gray-500 tabular-nums">{formatBytes(fileInfo.size)}</div>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
              <ShieldCheck className="w-3.5 h-3.5" /> Verified Locally
            </span>
          </div>

          <div className="space-y-3">
            {Object.entries(hashes).map(([algo, digest]) => (
              <div key={algo} className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3.5">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{algo}</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(digest);
                      showToast(`${algo} copied`);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] hover:underline cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy
                  </button>
                </div>
                <div className="font-mono text-xs text-gray-800 dark:text-gray-200 break-all select-all">{digest}</div>
              </div>
            ))}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1.5">
              Compare with Expected Checksum (paste SHA-256, SHA-512, SHA-1, or CRC32)
            </label>
            <input
              type="text"
              value={expected}
              onChange={(e) => setExpected(e.target.value)}
              placeholder="Paste official checksum hash to verify file integrity..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-white dark:bg-[#0B0D14] font-mono text-xs focus:outline-none focus:border-[#4F46E5]"
            />
            {normalizedExpected && (
              <div
                className={`mt-2.5 flex items-center gap-2 text-xs font-semibold px-3.5 py-2 rounded-xl ${
                  matchedAlgo
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                    : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                }`}
              >
                {matchedAlgo ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Exact match confirmed ({matchedAlgo}) — file integrity is intact.</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 shrink-0" />
                    <span>Checksum mismatch — pasted hash does not match any computed digest.</span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function FileTypeDetectorTool() {
  const { recordToolRun } = useApp();
  const [inspection, setInspection] = useState(null);

  const inspectBytes = (u8, name, size, reportedType) => {
    const result = detectSignature(u8);
    setInspection({
      name,
      size,
      reportedType: reportedType || 'Not specified',
      ...result,
    });
    recordToolRun('file-type-detector', `Detected ${result.ext} signature for ${name}`);
  };

  const handleFiles = async (files) => {
    const f = files[0];
    if (!f) return;
    const slice = await f.slice(0, 128).arrayBuffer();
    inspectBytes(new Uint8Array(slice), f.name, f.size, f.type);
  };

  const loadSample = () => {
    // PNG magic signature bytes
    const samplePng = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52]);
    inspectBytes(samplePng, 'unknown_attachment.dat', 42810, 'application/octet-stream');
  };

  return (
    <div className="space-y-6">
      <UploadZone
        title="Inspect true file format via magic-byte header signatures"
        subtitle="Detect renamed or corrupted extensions locally by reading binary headers"
        buttonLabel="Inspect File"
        onFilesSelected={handleFiles}
        onLoadSample={loadSample}
        sampleLabel="Inspect Sample Binary File"
      />

      {inspection && (
        <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-[#4F46E5] flex items-center justify-center">
                <FileSearch className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs font-semibold text-gray-500">Detected File Signature</div>
                <div className="font-display font-extrabold text-2xl text-gray-900 dark:text-white">
                  {inspection.ext}
                </div>
                <div className="text-xs text-gray-500">{inspection.desc}</div>
              </div>
            </div>
            <span className="px-3 py-1 rounded-lg bg-[#EEF2FF] dark:bg-indigo-950/50 text-[#4F46E5] font-mono text-xs font-semibold">
              {inspection.mime}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3.5">
              <div className="text-[11px] font-semibold text-gray-500">Filename</div>
              <div className="text-sm font-bold text-gray-900 dark:text-white truncate mt-0.5">{inspection.name}</div>
            </div>
            <div className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3.5">
              <div className="text-[11px] font-semibold text-gray-500">Size</div>
              <div className="text-sm font-bold text-gray-900 dark:text-white tabular-nums mt-0.5">{formatBytes(inspection.size)}</div>
            </div>
            <div className="rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-3.5">
              <div className="text-[11px] font-semibold text-gray-500">Matched Header</div>
              <div className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-1">{inspection.matchedHex}</div>
            </div>
          </div>

          <div className="rounded-xl bg-gray-950 text-emerald-300 p-4 font-mono text-xs overflow-x-auto">
            <div className="text-gray-400 mb-1">First 16 Header Bytes (Hex):</div>
            <div>{inspection.previewHex}</div>
          </div>
        </div>
      )}
    </div>
  );
}
