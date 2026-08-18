import React, { useRef } from "react";
import { UploadCloud, FileText, CheckCircle, ShieldAlert, Sparkles } from "lucide-react";

interface WelcomeUploadProps {
  onFileUpload: (file: File) => void;
  onLoadSample: () => void;
  isLoading: boolean;
}

export function WelcomeUpload({ onFileUpload, onLoadSample, isLoading }: WelcomeUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
        onFileUpload(file);
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div
      id="welcome-upload-container"
      className="bg-white border border-sky-200/80 rounded-2xl p-6 md:p-10 shadow-xs text-center my-4"
    >
      <div
        id="welcome-drag-zone"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onClick={() => fileInputRef.current?.click()}
        className="border-2 border-dashed border-sky-300 hover:border-sky-500 bg-sky-50/50 hover:bg-sky-50/80 transition-all rounded-2xl p-8 md:p-12 cursor-pointer max-w-2xl mx-auto flex flex-col items-center justify-center group"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              onFileUpload(e.target.files[0]);
            }
          }}
        />

        <div className="w-16 h-16 rounded-2xl bg-white shadow-xs border border-sky-100 flex items-center justify-center text-sky-600 mb-4 group-hover:scale-105 transition-transform">
          <UploadCloud className="w-8 h-8 stroke-[1.8]" />
        </div>

        <h2 id="welcome-title" className="text-xl font-bold text-slate-900 mb-2">
          Upload Your Medical Report
        </h2>
        <p className="text-sm text-slate-500 max-w-md mx-auto mb-5 leading-relaxed">
          Drag and drop your clinical laboratory PDF, pathology report, or discharge summary here, or click to browse.
        </p>

        <div className="flex items-center gap-3">
          <button
            type="button"
            id="browse-files-btn"
            disabled={isLoading}
            className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-medium text-sm shadow-xs transition-colors"
          >
            {isLoading ? "Processing PDF..." : "Browse PDF File"}
          </button>
        </div>

        <p className="text-xs text-slate-400 mt-4">
          Supported format: PDF document with digital selectable text
        </p>
      </div>

      {/* Quick start sample report card */}
      <div className="mt-8 pt-6 border-t border-slate-100 max-w-2xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-left">
          <span className="text-xs font-semibold text-sky-700 bg-sky-100/60 px-2.5 py-0.5 rounded-full inline-block mb-1">
            Instant Demonstration
          </span>
          <p className="text-sm font-medium text-slate-800">
            Don't have a report handy? Test with sample clinical blood data
          </p>
        </div>
        <button
          type="button"
          id="load-sample-btn"
          onClick={onLoadSample}
          disabled={isLoading}
          className="px-4 py-2 rounded-xl bg-white border border-sky-200 hover:border-sky-400 text-sky-700 hover:bg-sky-50 text-sm font-semibold shadow-2xs transition-all flex items-center gap-2 shrink-0"
        >
          <Sparkles className="w-4 h-4 text-sky-600" />
          Load Sample Lab Report
        </button>
      </div>

      {/* Key Features Pill Badges */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-600">
        <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200">
          <CheckCircle className="w-3.5 h-3.5 text-sky-600" />
          <span>LangChain + FAISS Chunking</span>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200">
          <CheckCircle className="w-3.5 h-3.5 text-sky-600" />
          <span>Sentence Transformers (384-d)</span>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200">
          <ShieldAlert className="w-3.5 h-3.5 text-teal-600" />
          <span>Refuses Out-of-Context Questions</span>
        </div>
      </div>
    </div>
  );
}
