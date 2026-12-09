import { useState } from 'react';
import { FileText, Image as ImageIcon, Music, Sparkles, Video } from 'lucide-react';
import { SignPdfTool } from '../tools/pdf/PdfToolsSuite';
import { ResizeImageTool } from '../tools/image/ImageToolsSuite';
import { AudioProcessingTool, VideoStudioTool } from '../tools/media/MediaToolsSuite';

const STUDIO_MODES = [
  { id: 'pdf', label: 'PDF Redact & Sign Studio', icon: FileText },
  { id: 'image', label: 'Image Crop & Adjust Studio', icon: ImageIcon },
  { id: 'video', label: 'Video Timeline Studio', icon: Video },
  { id: 'audio', label: 'Audio & Ringtone Studio', icon: Music },
];

export default function StudioWorkspace() {
  const [activeMode, setActiveMode] = useState('pdf');

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="rounded-3xl bg-gradient-to-br from-[#4F46E5] to-[#7C3AED] text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl shadow-indigo-950/15">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-100 mb-1.5">
            <Sparkles className="w-4 h-4" /> ToolNest Studio Pro
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl">Unified Multi-Mode Browser Studio</h1>
          <p className="text-sm text-indigo-100 mt-1 max-w-2xl">
            Switch effortlessly between PDF signature authoring, image dimension editing, video keyframe extraction, and Web Audio mastering—100% client-side.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {STUDIO_MODES.map((m) => {
          const Icon = m.icon;
          const active = activeMode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setActiveMode(m.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-[#4F46E5] text-white shadow-md shadow-indigo-500/20'
                  : 'bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] text-gray-700 dark:text-gray-200 hover:border-[#4F46E5]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{m.label}</span>
            </button>
          );
        })}
      </div>

      <div>
        {activeMode === 'pdf' && <SignPdfTool />}
        {activeMode === 'image' && <ResizeImageTool />}
        {activeMode === 'video' && <VideoStudioTool mode="extract-frames" />}
        {activeMode === 'audio' && <AudioProcessingTool mode="mp4-to-mp3" />}
      </div>
    </div>
  );
}
