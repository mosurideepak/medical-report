import React, { useRef } from "react";
import {
  Stethoscope,
  UploadCloud,
  Trash2,
  Sparkles,
  Code2,
  Layers,
  FileCheck2,
  ExternalLink,
  Shield,
  Flame,
} from "lucide-react";

interface SidebarProps {
  onFileUpload: (file: File) => void;
  onLoadSample: () => void;
  onClearChat: () => void;
  showInspector: boolean;
  setShowInspector: (show: boolean) => void;
  showCodeViewer: boolean;
  setShowCodeViewer: (show: boolean) => void;
  hasReport: boolean;
  isLoading: boolean;
}

export function Sidebar({
  onFileUpload,
  onLoadSample,
  onClearChat,
  showInspector,
  setShowInspector,
  showCodeViewer,
  setShowCodeViewer,
  hasReport,
  isLoading,
}: SidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <aside
      id="app-sidebar"
      className="w-full lg:w-80 shrink-0 bg-slate-50/90 border-r border-slate-200/80 p-5 flex flex-col gap-6 overflow-y-auto"
    >
      {/* App Logo & Brand */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-sky-600 flex items-center justify-center text-white shadow-xs">
          <Stethoscope className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-bold text-slate-900 text-base leading-tight">
            Medical Report AI
          </h2>
          <p className="text-xs text-slate-500 font-medium">Python RAG Architecture</p>
        </div>
      </div>

      <div className="h-px bg-slate-200" />

      {/* Upload Medical Report Section */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Upload Medical Report
        </span>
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
        <button
          type="button"
          id="sidebar-upload-btn"
          disabled={isLoading}
          onClick={() => fileInputRef.current?.click()}
          className="w-full py-2.5 px-4 rounded-xl bg-white border border-slate-200 hover:border-sky-300 text-slate-700 hover:text-sky-700 text-xs font-semibold shadow-2xs transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <UploadCloud className="w-4 h-4 text-sky-600" />
          <span>Upload New PDF Report</span>
        </button>
        <p className="text-[11px] text-slate-400">Supported format: PDF documents</p>
      </div>

      {/* Sample Clinical Report */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Instant Demonstration
        </span>
        <button
          type="button"
          id="sidebar-sample-btn"
          disabled={isLoading}
          onClick={onLoadSample}
          className="w-full py-2.5 px-4 rounded-xl bg-sky-50/80 hover:bg-sky-100/90 border border-sky-200 text-sky-800 text-xs font-semibold shadow-2xs transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-sky-600" />
          <span>Load Sample CBC/CMP Report</span>
        </button>
      </div>

      {/* Action Controls */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Controls & Inspection
        </span>
        <button
          type="button"
          id="sidebar-clear-chat-btn"
          onClick={onClearChat}
          className="w-full py-2 px-3 rounded-xl bg-white border border-slate-200 hover:border-rose-200 hover:bg-rose-50 text-slate-600 hover:text-rose-700 text-xs font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear Chat History</span>
        </button>

        {hasReport && (
          <button
            type="button"
            id="toggle-rag-inspector-btn"
            onClick={() => setShowInspector(!showInspector)}
            className={`w-full py-2 px-3 rounded-xl border text-xs font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer ${
              showInspector
                ? "bg-sky-600 text-white border-sky-600"
                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{showInspector ? "Hide RAG Chunks" : "Inspect FAISS Chunks"}</span>
          </button>
        )}

        <button
          type="button"
          id="toggle-code-viewer-btn"
          onClick={() => setShowCodeViewer(!showCodeViewer)}
          className={`w-full py-2 px-3 rounded-xl border text-xs font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer ${
            showCodeViewer
              ? "bg-slate-900 text-white border-slate-900"
              : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>{showCodeViewer ? "Hide Python Files" : "View Python Source Code"}</span>
        </button>
      </div>

      <div className="h-px bg-slate-200" />

      {/* About Project & Tech Stack Section */}
      <div className="flex flex-col gap-3 mt-auto">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
          About Project
        </span>
        <div className="bg-white border border-slate-200/90 rounded-xl p-3 text-xs text-slate-600 space-y-2">
          <div className="flex items-center gap-2 text-slate-800 font-semibold">
            <Shield className="w-3.5 h-3.5 text-sky-600" />
            <span>Allowed Stack Architecture</span>
          </div>
          <ul className="space-y-1.5 text-[11.5px] text-slate-600 pl-1">
            <li className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />
              <span><strong>Python 3.10</strong> + <strong>Streamlit</strong></span>
            </li>
            <li className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />
              <span><strong>pdfplumber / PyPDF2</strong> (Text Extraction)</span>
            </li>
            <li className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />
              <span><strong>LangChain</strong> + <strong>FAISS</strong> (Vector Store)</span>
            </li>
            <li className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />
              <span><strong>Sentence Transformers</strong> (384-d Embeddings)</span>
            </li>
            <li className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />
              <span><strong>Gemini API</strong> (Grounded Answering)</span>
            </li>
            <li className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
              <span className="flex items-center gap-1"><strong>Firebase</strong> Firestore <Flame className="w-3 h-3 text-amber-500 inline" /></span>
            </li>
          </ul>
        </div>
      </div>
    </aside>
  );
}
