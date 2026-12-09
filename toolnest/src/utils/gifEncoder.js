/**
 * Pure JavaScript Animated GIF89a Encoder (256-color quantized palette + LZW)
 * Allows real browser-side GIF creation from canvases/images/video frames.
 */
function quantizeRgba(rgba, width, height) {
  // 6x6x6 web-safe uniform color cube (216 colors) + 40 grayscale = 256 colors
  const palette = new Uint8Array(256 * 3);
  let p = 0;
  for (let r = 0; r < 6; r++) {
    for (let g = 0; g < 6; g++) {
      for (let b = 0; b < 6; b++) {
        palette[p++] = r * 51;
        palette[p++] = g * 51;
        palette[p++] = b * 51;
      }
    }
  }
  for (let i = 0; i < 40; i++) {
    const v = Math.round((i / 39) * 255);
    palette[p++] = v;
    palette[p++] = v;
    palette[p++] = v;
  }

  const pixels = width * height;
  const indexed = new Uint8Array(pixels);
  for (let i = 0; i < pixels; i++) {
    const o = i * 4;
    const r = rgba[o];
    const g = rgba[o + 1];
    const b = rgba[o + 2];
    const ri = Math.round(r / 51);
    const gi = Math.round(g / 51);
    const bi = Math.round(b / 51);
    indexed[i] = ri * 36 + gi * 6 + bi;
  }
  return { palette, indexed };
}

function lzwEncode(indexed, minCodeSize = 8) {
  const clearCode = 1 << minCodeSize;
  const endCode = clearCode + 1;
  const output = [];
  let bitBuf = 0;
  let bitCount = 0;

  const writeBits = (code, size) => {
    bitBuf |= code << bitCount;
    bitCount += size;
    while (bitCount >= 8) {
      output.push(bitBuf & 0xff);
      bitBuf >>= 8;
      bitCount -= 8;
    }
  };

  let codeSize = minCodeSize + 1;
  let nextCode = endCode + 1;
  let dict = new Map();

  const resetDict = () => {
    dict = new Map();
    codeSize = minCodeSize + 1;
    nextCode = endCode + 1;
  };

  writeBits(clearCode, codeSize);
  let prefix = indexed[0];

  for (let i = 1; i < indexed.length; i++) {
    const k = indexed[i];
    const key = (prefix << 8) | k;
    if (dict.has(key)) {
      prefix = dict.get(key);
    } else {
      writeBits(prefix, codeSize);
      if (nextCode < 4096) {
        dict.set(key, nextCode++);
        if (nextCode > 1 << codeSize && codeSize < 12) {
          codeSize++;
        }
      } else {
        writeBits(clearCode, codeSize);
        resetDict();
      }
      prefix = k;
    }
  }
  writeBits(prefix, codeSize);
  writeBits(endCode, codeSize);
  if (bitCount > 0) output.push(bitBuf & 0xff);

  // Split into <=255 byte sub-blocks
  const blocks = [];
  for (let i = 0; i < output.length; i += 255) {
    const slice = output.slice(i, i + 255);
    blocks.push(slice.length, ...slice);
  }
  blocks.push(0); // block terminator
  return blocks;
}

export function encodeAnimatedGif(frames, width, height, delayMs = 250, loopCount = 0) {
  const bytes = [];
  const pushStr = (s) => {
    for (let i = 0; i < s.length; i++) bytes.push(s.charCodeAt(i));
  };
  const push16 = (v) => {
    bytes.push(v & 0xff, (v >> 8) & 0xff);
  };

  // Header
  pushStr('GIF89a');
  push16(width);
  push16(height);
  bytes.push(0x80 | 0x70 | 0x07); // Global Color Table flag=1, color res=7, size=7 (256 colors)
  bytes.push(0); // bg index
  bytes.push(0); // aspect

  // Global palette placeholder from first frame
  const firstQ = quantizeRgba(frames[0], width, height);
  for (let i = 0; i < firstQ.palette.length; i++) bytes.push(firstQ.palette[i]);

  // Netscape 2.0 Application Extension for looping
  bytes.push(0x21, 0xff, 0x0b);
  pushStr('NETSCAPE2.0');
  bytes.push(0x03, 0x01);
  push16(loopCount);
  bytes.push(0x00);

  const delayCs = Math.max(2, Math.round(delayMs / 10));

  for (let f = 0; f < frames.length; f++) {
    const { indexed } = f === 0 ? firstQ : quantizeRgba(frames[f], width, height);
    // Graphic Control Extension
    bytes.push(0x21, 0xf9, 0x04, 0x04);
    push16(delayCs);
    bytes.push(0x00, 0x00);

    // Image Descriptor
    bytes.push(0x2c);
    push16(0);
    push16(0);
    push16(width);
    push16(height);
    bytes.push(0x00); // no local color table

    // Image Data
    bytes.push(8); // LZW min code size
    const compressed = lzwEncode(indexed, 8);
    for (let i = 0; i < compressed.length; i++) bytes.push(compressed[i]);
  }

  bytes.push(0x3b); // GIF trailer
  return new Uint8Array(bytes);
}
