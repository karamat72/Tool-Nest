import { useRef, useState } from 'react';
import { UploadCloud, Sparkles, FileCheck } from 'lucide-react';

export default function UploadZone({
  accept = '*',
  multiple = false,
  title = 'Drag & drop your file here',
  subtitle = 'or select document from local storage',
  buttonLabel = 'Choose File',
  helperText = 'Processed 100% locally in browser memory',
  onFilesSelected,
  onLoadSample,
  sampleLabel = 'Load Sample File',
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (fileList) => {
    const arr = Array.from(fileList || []);
    if (arr.length > 0 && onFilesSelected) {
      onFilesSelected(multiple ? arr : [arr[0]]);
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
      className={`rounded-2xl border-2 border-dashed transition-all p-7 sm:p-10 text-center ${
        dragging
          ? 'border-[#4F46E5] bg-[#EEF2FF]/70 dark:bg-indigo-950/30 scale-[1.01]'
          : 'border-[#D8DDF2] dark:border-[#2E3550] bg-[#F8F8FC]/70 dark:bg-[#1A1E30]/60 hover:border-[#4F46E5]/60'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />

      <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-[#4F46E5] text-white flex items-center justify-center shadow-lg shadow-indigo-500/20">
        {dragging ? <FileCheck className="w-7 h-7" /> : <UploadCloud className="w-7 h-7" />}
      </div>

      <h3 className="font-display font-bold text-lg text-gray-900 dark:text-white mb-1">
        {title}
      </h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">{subtitle}</p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="tn-btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
        >
          {buttonLabel}
        </button>

        {onLoadSample && (
          <button
            type="button"
            onClick={onLoadSample}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#2E3550] bg-white dark:bg-[#131624] text-sm font-semibold text-gray-700 dark:text-gray-200 hover:border-[#4F46E5] hover:text-[#4F46E5] transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#4F46E5]" />
            <span>{sampleLabel}</span>
          </button>
        )}
      </div>

      <p className="mt-4 text-xs text-gray-400 dark:text-gray-500">{helperText}</p>
    </div>
  );
}
