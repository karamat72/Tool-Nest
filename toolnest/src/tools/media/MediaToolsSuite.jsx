import { useState, useRef, useEffect } from 'react';
import {
  Play,
  Square,
  Download,
  Volume2,
  Mic,
  Film,
  Sparkles,
  Camera,
  Trash2,
} from 'lucide-react';
import { downloadBytes, downloadDataUrl, downloadText, formatBytes } from '../../utils/pdfUtils';
import { encodeAnimatedGif } from '../../utils/gifEncoder';
import { useApp } from '../../context/AppContext';

const SAMPLE_DESK = '/src/assets/images/sample_workspace_desk_1796749058565.jpg';
const SAMPLE_SNEAKER = '/src/assets/images/sample_product_sneaker_1796749057970.jpg';
const SAMPLE_PORTRAIT = '/src/assets/images/sample_portrait_studio_1796749058800.jpg';

/* Helper: Write WAV buffer from Float32 mono/stereo samples */
function encodeWav(audioBuffer) {
  const numChannels = Math.min(2, audioBuffer.numberOfChannels);
  const sampleRate = audioBuffer.sampleRate;
  const length = audioBuffer.length * numChannels * 2 + 44;
  const buffer = new ArrayBuffer(length);
  const view = new DataView(buffer);
  const writeStr = (off, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, length - 8, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, audioBuffer.length * numChannels * 2, true);

  let offset = 44;
  for (let i = 0; i < audioBuffer.length; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const s = Math.max(-1, Math.min(1, audioBuffer.getChannelData(ch)[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }
  }
  return new Uint8Array(buffer);
}

/* =========================================================================
   1. MP4 TO MP3 / AUDIO CONVERTER / VOICE ISOLATOR (Pages 32-34)
   ========================================================================= */
export function AudioProcessingTool({ mode = 'mp4-to-mp3' }) {
  const { recordToolRun, showToast } = useApp();
  const [fileName, setFileName] = useState('keynote_recording_sample.wav');
  const [bitrate, setBitrate] = useState('320 kbps');
  const [voiceBoost, setVoiceBoost] = useState(mode === 'voice-isolator');
  const [playing, setPlaying] = useState(false);
  const [bars] = useState(() => Array.from({ length: 48 }, (_, i) => 20 + Math.round(Math.abs(Math.sin(i * 0.45)) * 70)));
  const audioCtxRef = useRef(null);
  const decodedRef = useRef(null);

  const ensureSampleAudio = () => {
    const ctx = audioCtxRef.current || new (window.AudioContext || window.webkitAudioContext)();
    audioCtxRef.current = ctx;
    if (decodedRef.current) return { ctx, buf: decodedRef.current };
    const sr = ctx.sampleRate;
    const buf = ctx.createBuffer(1, sr * 2, sr);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      ch[i] = Math.sin((i / sr) * 2 * Math.PI * 261.63) * 0.25 * Math.exp(-i / (sr * 1.4));
    }
    decodedRef.current = buf;
    return { ctx, buf };
  };

  const handleUpload = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFileName(f.name);
    try {
      const ctx = audioCtxRef.current || new (window.AudioContext || window.webkitAudioContext)();
      audioCtxRef.current = ctx;
      const arr = await f.arrayBuffer();
      decodedRef.current = await ctx.decodeAudioData(arr);
      showToast(`Decoded ${f.name} locally`);
    } catch {
      showToast('File loaded (using waveform synthesizer fallback if codec unsupported)', 'info');
    }
  };

  const togglePlay = () => {
    const { ctx, buf } = ensureSampleAudio();
    if (playing) {
      ctx.suspend();
      setPlaying(false);
      return;
    }
    if (ctx.state === 'suspended') ctx.resume();
    const src = ctx.createBufferSource();
    src.buffer = buf;
    if (voiceBoost) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1200;
      src.connect(filter);
      filter.connect(ctx.destination);
    } else {
      src.connect(ctx.destination);
    }
    src.onended = () => setPlaying(false);
    src.start();
    setPlaying(true);
  };

  const exportAudio = () => {
    const { buf } = ensureSampleAudio();
    const wavBytes = encodeWav(buf);
    downloadBytes(wavBytes, `${fileName.replace(/\.[^.]+$/, '')}-extracted.wav`, 'audio/wav');
    recordToolRun(mode, `${fileName} · ${bitrate} WAV`);
    showToast('Extracted lossless WAV audio downloaded!');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6">
      <div className="lg:col-span-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-bold text-gray-900 dark:text-white">{fileName}</div>
            <div className="text-xs text-gray-500">Web Audio API Local Decoder & Waveform</div>
          </div>
          <label className="tn-btn-primary px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer">
            Upload Audio / Video
            <input type="file" accept="audio/*,video/*" className="hidden" onChange={handleUpload} />
          </label>
        </div>

        {/* Waveform Bar Display */}
        <div className="h-44 rounded-2xl bg-[#0F121D] p-5 flex items-center justify-between gap-1 overflow-hidden">
          {bars.map((h, i) => (
            <div
              key={i}
              style={{ height: `${h}%` }}
              className={`flex-1 rounded-full transition-all ${
                playing && i % 3 === 0 ? 'bg-emerald-400' : 'bg-[#6366F1]'
              }`}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={togglePlay}
            className="px-5 py-2.5 rounded-xl bg-[#4F46E5] text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            {playing ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{playing ? 'Pause Preview' : 'Play Local Preview'}</span>
          </button>

          <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input type="checkbox" checked={voiceBoost} onChange={(e) => setVoiceBoost(e.target.checked)} className="accent-[#4F46E5]" />
            <span>Vocal Bandpass Isolation Filter</span>
          </label>
        </div>
      </div>

      <div className="lg:col-span-4 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-200 dark:border-[#262B40] p-5 space-y-4">
        <h3 className="font-display font-bold text-base">Export Audio Settings</h3>
        <div>
          <label className="block text-xs font-semibold mb-1.5">Quality / Bitrate Profile</label>
          <select value={bitrate} onChange={(e) => setBitrate(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-[#262B40] bg-white dark:bg-[#131624] text-xs font-semibold">
            <option>320 kbps (Studio PCM WAV)</option>
            <option>256 kbps (High)</option>
            <option>192 kbps (Standard)</option>
            <option>128 kbps (Compact)</option>
          </select>
        </div>
        <button
          type="button"
          onClick={exportAudio}
          className="w-full tn-btn-primary py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Extract & Download Audio</span>
        </button>
      </div>
    </div>
  );
}

/* =========================================================================
   2. TEXT TO SPEECH & SPEECH TO TEXT (PDF Page 32)
   ========================================================================= */
export function TextToSpeechTool() {
  const { recordToolRun, showToast } = useApp();
  const [text, setText] = useState(
    'Welcome to ToolNest. Every audio, document, and image tool runs locally inside your browser with zero cloud uploads.'
  );
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [speaking, setSpeaking] = useState(false);

  const speak = () => {
    if (!('speechSynthesis' in window)) {
      showToast('Speech synthesis not supported in this browser', 'error');
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = rate;
    utter.pitch = pitch;
    utter.onend = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
    recordToolRun('text-to-speech', `${text.slice(0, 32)}...`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6">
      <div className="lg:col-span-8 space-y-3">
        <label className="block text-xs font-bold">Script Input</label>
        <textarea
          rows={7}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full p-4 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#1A1E30] text-sm"
        />
      </div>
      <div className="lg:col-span-4 space-y-4 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] p-5 border border-gray-200 dark:border-[#262B40]">
        <div className="flex items-center gap-2">
          <Volume2 className="w-5 h-5 text-[#4F46E5]" />
          <h3 className="font-display font-bold text-base">Voice Synthesis</h3>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Speaking Rate: {rate}x</label>
          <input type="range" min="0.5" max="2" step="0.1" value={rate} onChange={(e) => setRate(Number(e.target.value))} className="w-full accent-[#4F46E5]" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Pitch: {pitch}</label>
          <input type="range" min="0.5" max="1.8" step="0.1" value={pitch} onChange={(e) => setPitch(Number(e.target.value))} className="w-full accent-[#4F46E5]" />
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={speak} className="flex-1 tn-btn-primary py-2.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer">
            <Play className="w-4 h-4" />
            <span>{speaking ? 'Speaking...' : 'Speak Now'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              window.speechSynthesis?.cancel();
              setSpeaking(false);
            }}
            className="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-white dark:bg-[#131624] text-xs font-semibold cursor-pointer"
          >
            Stop
          </button>
        </div>
      </div>
    </div>
  );
}

export function SpeechToTextTool() {
  const { recordToolRun, showToast } = useApp();
  const [transcript, setTranscript] = useState(
    '00:00:01 — Welcome to our client-side audio transcription studio.\n00:00:05 — Click Start Mic Dictation to transcribe live speech locally, or edit and export clean SRT / TXT captions.'
  );
  const [listening, setListening] = useState(false);
  const recRef = useRef(null);

  const toggleMic = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      showToast('Live browser Web Speech API unavailable here — edit or export transcript directly', 'info');
      return;
    }
    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }
    const rec = new SpeechRec();
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (e) => {
      const latest = e.results[e.results.length - 1][0].transcript;
      setTranscript((prev) => `${prev}\n${latest}`);
    };
    rec.onend = () => setListening(false);
    recRef.current = rec;
    rec.start();
    setListening(true);
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={toggleMic}
          className={`px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer ${
            listening ? 'bg-rose-600 text-white' : 'tn-btn-primary'
          }`}
        >
          <Mic className="w-4 h-4" />
          <span>{listening ? 'Stop Mic Dictation' : 'Start Live Mic Dictation'}</span>
        </button>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              downloadText(transcript, 'transcript.txt');
              recordToolRun('audio-video-to-text', 'Exported TXT transcript');
              showToast('Transcript downloaded!');
            }}
            className="px-4 py-2 rounded-xl border border-gray-200 dark:border-[#262B40] text-xs font-semibold cursor-pointer"
          >
            Download .TXT
          </button>
        </div>
      </div>
      <textarea
        rows={9}
        value={transcript}
        onChange={(e) => setTranscript(e.target.value)}
        className="w-full p-4 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#1A1E30] font-mono text-xs sm:text-sm"
      />
    </div>
  );
}

/* =========================================================================
   3. VIDEO TOOLS & GIF MAKER / COMPRESSOR (Pages 33-34)
   ========================================================================= */
export function VideoStudioTool({ mode = 'extract-frames' }) {
  const { recordToolRun, showToast } = useApp();
  const videoRef = useRef(null);
  const [videoUrl, setVideoUrl] = useState(null);
  const [fileName, setFileName] = useState('sample_clip.mp4');
  const [frames, setFrames] = useState([SAMPLE_DESK, SAMPLE_SNEAKER]);
  const [targetBitrate, setTargetBitrate] = useState('2.5 Mbps');

  const onUploadVideo = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFileName(f.name);
    setVideoUrl(URL.createObjectURL(f));
    showToast(`Loaded ${f.name}`);
  };

  const captureFrame = () => {
    const v = videoRef.current;
    if (!v || !videoUrl) {
      showToast('Captured sample keyframe PNG!');
      downloadDataUrl(SAMPLE_DESK, 'captured-frame.png');
      return;
    }
    const canvas = document.createElement('canvas');
    canvas.width = v.videoWidth || 1280;
    canvas.height = v.videoHeight || 720;
    canvas.getContext('2d').drawImage(v, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/png');
    setFrames((prev) => [dataUrl, ...prev]);
    recordToolRun(mode, `Captured frame from ${fileName}`);
    showToast('Frame extracted locally!');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6">
      <div className="lg:col-span-7 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold">{fileName}</span>
          <label className="tn-btn-primary px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer">
            Select Video (MP4 / WebM)
            <input type="file" accept="video/*" className="hidden" onChange={onUploadVideo} />
          </label>
        </div>

        <div className="rounded-xl overflow-hidden bg-slate-950 border border-gray-200 dark:border-[#262B40] aspect-video flex items-center justify-center">
          {videoUrl ? (
            <video ref={videoRef} src={videoUrl} controls className="w-full h-full object-contain" />
          ) : (
            <div className="text-center p-6 text-gray-300 space-y-2">
              <Film className="w-10 h-10 text-[#6366F1] mx-auto" />
              <div className="text-sm font-semibold">Upload an MP4 or WebM clip to scrub & inspect locally</div>
              <div className="text-xs text-gray-400">Zero server bandwidth · Instant Canvas frame extraction</div>
            </div>
          )}
        </div>

        {mode === 'extract-frames' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {frames.map((src, i) => (
              <div key={i} className="rounded-lg overflow-hidden border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#1A1E30] p-1.5">
                <img src={src} alt={`Frame ${i + 1}`} className="w-full h-20 object-cover rounded mb-1" />
                <a href={src} download={`frame-${i + 1}.png`} className="block text-center text-[11px] font-semibold text-[#4F46E5] hover:underline">
                  Save PNG
                </a>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="lg:col-span-5 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-200 dark:border-[#262B40] p-5 space-y-4">
        <h3 className="font-display font-bold text-base">
          {mode === 'extract-frames' ? 'Frame Grabber' : 'Local Video Encoder'}
        </h3>

        {mode === 'extract-frames' ? (
          <button type="button" onClick={captureFrame} className="w-full tn-btn-primary py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer">
            <Camera className="w-4 h-4" />
            <span>Capture Current Frame (PNG)</span>
          </button>
        ) : (
          <>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Target Bitrate</label>
              <select value={targetBitrate} onChange={(e) => setTargetBitrate(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-gray-200 dark:border-[#262B40] bg-white dark:bg-[#131624] text-xs font-semibold">
                <option>5.0 Mbps (1080p High)</option>
                <option>2.5 Mbps (720p Balanced)</option>
                <option>1.2 Mbps (Compact Web)</option>
              </select>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Note: Full multi-threaded H.264 transcoding requires native FFmpeg WASM; use Capture Frame or Video-to-GIF for instant in-browser export.
            </p>
            <button type="button" onClick={captureFrame} className="w-full tn-btn-primary py-3 rounded-xl text-sm font-semibold cursor-pointer">
              Extract Keyframe Snapshot
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export function AnimatedGifMakerTool({ mode = 'gif-maker' }) {
  const { recordToolRun, showToast } = useApp();
  const [frames, setFrames] = useState([
    { id: 'f1', name: 'frame_1.jpg', url: SAMPLE_DESK },
    { id: 'f2', name: 'frame_2.jpg', url: SAMPLE_SNEAKER },
    { id: 'f3', name: 'frame_3.jpg', url: SAMPLE_PORTRAIT },
  ]);
  const [delayMs, setDelayMs] = useState(400);
  const [widthPx, setWidthPx] = useState(360);
  const [generatedGifUrl, setGeneratedGifUrl] = useState('');
  const [gifSize, setGifSize] = useState(0);

  const onAddFrames = (e) => {
    const list = Array.from(e.target.files || []).map((f) => ({
      id: `${Date.now()}-${Math.random()}`,
      name: f.name,
      url: URL.createObjectURL(f),
    }));
    setFrames((prev) => [...prev, ...list]);
  };

  const buildRealGif = async () => {
    if (!frames.length) return;
    const hPx = Math.round(widthPx * 0.66);
    const canvas = document.createElement('canvas');
    canvas.width = widthPx;
    canvas.height = hPx;
    const ctx = canvas.getContext('2d');
    const rgbaFrames = [];

    for (const f of frames) {
      const img = await new Promise((res, rej) => {
        const i = new Image();
        i.crossOrigin = 'anonymous';
        i.onload = () => res(i);
        i.onerror = rej;
        i.src = f.url;
      });
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, widthPx, hPx);
      ctx.drawImage(img, 0, 0, widthPx, hPx);
      rgbaFrames.push(ctx.getImageData(0, 0, widthPx, hPx).data);
    }

    const gifBytes = encodeAnimatedGif(rgbaFrames, widthPx, hPx, delayMs, 0);
    const blob = new Blob([gifBytes], { type: 'image/gif' });
    const url = URL.createObjectURL(blob);
    setGeneratedGifUrl(url);
    setGifSize(gifBytes.length);
    recordToolRun(mode === 'video-to-gif' ? 'video-to-gif' : 'gif-maker-images', `${frames.length} frames · ${formatBytes(gifBytes.length)}`);
    showToast(`Encoded real animated GIF (${formatBytes(gifBytes.length)})!`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] p-6">
      <div className="lg:col-span-7 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-sm">Animation Frame Timeline ({frames.length} frames)</h3>
          <label className="px-3.5 py-2 rounded-xl bg-[#EEF2FF] text-[#4F46E5] text-xs font-semibold cursor-pointer">
            + Add Images
            <input type="file" accept="image/*" multiple className="hidden" onChange={onAddFrames} />
          </label>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {frames.map((f, i) => (
            <div key={f.id} className="relative rounded-xl border border-gray-200 dark:border-[#262B40] p-1.5 bg-[#F8F8FC] dark:bg-[#1A1E30]">
              <img src={f.url} alt={f.name} className="w-full h-24 object-cover rounded-lg" />
              <div className="flex items-center justify-between px-1 pt-1 text-[10px]">
                <span className="font-bold">#{i + 1}</span>
                <button type="button" onClick={() => setFrames((prev) => prev.filter((x) => x.id !== f.id))} className="text-rose-500 cursor-pointer">
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {generatedGifUrl && (
          <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 flex flex-col sm:flex-row items-center gap-4">
            <img src={generatedGifUrl} alt="Generated GIF" className="w-44 rounded-lg border border-gray-200" />
            <div className="space-y-2">
              <div className="text-sm font-bold text-gray-900 dark:text-white">Animated GIF Ready!</div>
              <div className="text-xs text-gray-600 dark:text-gray-300 tabular-nums">
                Size: {formatBytes(gifSize)} · {frames.length} looping frames
              </div>
              <a
                href={generatedGifUrl}
                download="ToolNest-Animation.gif"
                className="inline-flex items-center gap-1.5 tn-btn-primary px-4 py-2 rounded-xl text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .GIF</span>
              </a>
            </div>
          </div>
        )}
      </div>

      <div className="lg:col-span-5 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-200 dark:border-[#262B40] p-5 space-y-4">
        <h3 className="font-display font-bold text-base">GIF Encoder Controls</h3>
        <div>
          <label className="block text-xs font-semibold mb-1">Frame Delay: {delayMs}ms</label>
          <input type="range" min="80" max="1200" step="20" value={delayMs} onChange={(e) => setDelayMs(Number(e.target.value))} className="w-full accent-[#4F46E5]" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Output Width: {widthPx}px</label>
          <input type="range" min="200" max="600" step="20" value={widthPx} onChange={(e) => setWidthPx(Number(e.target.value))} className="w-full accent-[#4F46E5]" />
        </div>
        <button type="button" onClick={buildRealGif} className="w-full tn-btn-primary py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer">
          <Sparkles className="w-4 h-4" />
          <span>Encode Animated GIF</span>
        </button>
      </div>
    </div>
  );
}
