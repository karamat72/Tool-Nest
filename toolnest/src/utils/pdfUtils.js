import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

export function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export function downloadBytes(bytes, filename, mime = 'application/pdf') {
  const blob = bytes instanceof Blob ? bytes : new Blob([bytes], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function downloadText(text, filename, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([text], { type: mime });
  downloadBytes(blob, filename, mime);
}

export function downloadDataUrl(dataUrl, filename) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export async function createSamplePdfBytes(title = 'ToolNest Sample Document', pageCount = 4) {
  const pdfDoc = await PDFDocument.create();
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontReg = await pdfDoc.embedFont(StandardFonts.Helvetica);

  for (let i = 1; i <= pageCount; i++) {
    const page = pdfDoc.addPage([595.28, 841.89]); // A4
    const { height } = page.getSize();

    page.drawRectangle({
      x: 44,
      y: height - 96,
      width: 507,
      height: 52,
      color: rgb(0.93, 0.94, 0.99),
    });

    page.drawText(`${title}`, {
      x: 60,
      y: height - 68,
      size: 16,
      font: fontBold,
      color: rgb(0.31, 0.27, 0.9),
    });

    page.drawText(`Page ${i} of ${pageCount} · Generated 100% locally in browser memory`, {
      x: 60,
      y: height - 86,
      size: 9.5,
      font: fontReg,
      color: rgb(0.35, 0.38, 0.48),
    });

    const paragraphs = [
      'MUTUAL NON-DISCLOSURE & CLIENT WORKSPACE SPECIFICATION',
      `Section ${i}.1 — Zero-Telemetry Local Processing Guarantee:`,
      'All document parsing, merging, splitting, rotation, watermarking, and digital signature',
      'operations execute strictly inside your local browser memory with zero network uploads.',
      '',
      `Section ${i}.2 — Sample Financial & Operational Summary (Sheet ${i}):`,
      'Quarterly Throughput: 14,820 local operations · Client Latency: < 140ms · Data Sent: 0 KB',
      'Verification Hash: 0x8F4C...92A1 · Status: Verified Client-Side Standard',
    ];

    paragraphs.forEach((line, idx) => {
      page.drawText(line, {
        x: 52,
        y: height - 150 - idx * 24,
        size: idx === 0 ? 12 : 10.5,
        font: idx === 0 ? fontBold : fontReg,
        color: rgb(0.12, 0.14, 0.2),
      });
    });

    // Subtle illustrative chart bars on page
    for (let b = 0; b < 5; b++) {
      const barH = 40 + ((i * 23 + b * 31) % 90);
      page.drawRectangle({
        x: 60 + b * 65,
        y: 260,
        width: 38,
        height: barH,
        color: b % 2 === 0 ? rgb(0.31, 0.27, 0.9) : rgb(0.06, 0.72, 0.51),
      });
    }

    page.drawText('ToolNest Local PDF Engine · Confidential Sample', {
      x: 52,
      y: 44,
      size: 9,
      font: fontReg,
      color: rgb(0.45, 0.48, 0.55),
    });
  }

  return await pdfDoc.save();
}

export async function renderPdfPreviewCardToJpg(pageNum, totalPages, title = 'Document Page', quality = 0.88) {
  const canvas = document.createElement('canvas');
  canvas.width = 794;
  canvas.height = 1123;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#EEF2FF';
  ctx.fillRect(48, 48, canvas.width - 96, 84);
  ctx.fillStyle = '#4F46E5';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(title, 72, 92);
  ctx.fillStyle = '#4B5563';
  ctx.font = '15px sans-serif';
  ctx.fillText(`Page ${pageNum} of ${totalPages} · Rendered locally at high DPI`, 72, 118);

  ctx.fillStyle = '#111827';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(`Document Sheet #${pageNum}`, 56, 190);
  ctx.fillStyle = '#374151';
  ctx.font = '15px sans-serif';
  const lines = [
    'Client-side PDF rasterization preserves typography, layout margins,',
    'and crisp geometric vector accents without transmitting data externally.',
    'Exported JPEG frames are ready for presentations, thumbnails, or archives.',
  ];
  lines.forEach((l, i) => ctx.fillText(l, 56, 230 + i * 28));

  for (let b = 0; b < 6; b++) {
    const h = 70 + ((pageNum * 47 + b * 39) % 160);
    ctx.fillStyle = b % 2 === 0 ? '#4F46E5' : '#10B981';
    ctx.fillRect(72 + b * 105, 560 - h, 64, h);
  }

  return canvas.toDataURL('image/jpeg', quality);
}

export function parsePageRanges(rangeStr, maxPages) {
  const set = new Set();
  const parts = (rangeStr || '')
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  for (const part of parts) {
    if (part.includes('-')) {
      const [a, b] = part.split('-').map((n) => parseInt(n.trim(), 10));
      if (!isNaN(a) && !isNaN(b)) {
        const start = Math.max(1, Math.min(a, b));
        const end = Math.min(maxPages, Math.max(a, b));
        for (let i = start; i <= end; i++) set.add(i);
      }
    } else {
      const n = parseInt(part, 10);
      if (!isNaN(n) && n >= 1 && n <= maxPages) set.add(n);
    }
  }
  return Array.from(set).sort((a, b) => a - b);
}
