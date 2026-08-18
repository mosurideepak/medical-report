import React from "react";
import { Layers, Database, Sparkles, FileText } from "lucide-react";
import { ChunkItem } from "../types";

interface RagInspectorProps {
  chunks: ChunkItem[];
  reportText: string;
  onClose: () => void;
}

export function RagInspector({ chunks, reportText, onClose }: RagInspectorProps) {
  const [activeTab, setActiveTab] = React.useState<"chunks" | "raw">("chunks");

  return (
    <div
      id="rag-inspector-modal"
      className="bg-white border border-sky-200 rounded-2xl p-5 shadow-sm my-5"
    >
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-sky-600" />
          <h3 className="font-bold text-slate-900 text-sm">
            RAG Pipeline & FAISS Vector Index Inspector
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-slate-100 p-0.5 rounded-lg text-xs">
            <button
              onClick={() => setActiveTab("chunks")}
              className={`px-3 py-1 rounded-md font-medium transition-colors ${
                activeTab === "chunks" ? "bg-white text-sky-700 shadow-xs" : "text-slate-600"
              }`}
            >
              FAISS Chunks ({chunks.length})
            </button>
            <button
              onClick={() => setActiveTab("raw")}
              className={`px-3 py-1 rounded-md font-medium transition-colors ${
                activeTab === "raw" ? "bg-white text-sky-700 shadow-xs" : "text-slate-600"
              }`}
            >
              Extracted Text
            </button>
          </div>
          <button
            onClick={onClose}
            className="text-xs text-slate-400 hover:text-slate-700 px-2 py-1"
          >
            Close
          </button>
        </div>
      </div>

      <div className="mt-4">
        {activeTab === "chunks" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
            {chunks.map((chunk) => (
              <div
                key={chunk.id}
                className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 text-xs text-slate-700 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between font-semibold text-slate-900 mb-1.5 pb-1 border-b border-slate-200">
                  <span className="flex items-center gap-1.5 text-sky-700">
                    <Layers className="w-3.5 h-3.5" /> Chunk #{chunk.id + 1}
                  </span>
                  <span className="text-[11px] text-slate-500 font-mono">
                    {chunk.text.length} chars
                  </span>
                </div>
                <p className="text-[12.5px] leading-relaxed text-slate-800 whitespace-pre-wrap line-clamp-6">
                  {chunk.text}
                </p>
                <div className="mt-2 pt-1 border-t border-slate-100 flex items-center gap-1 text-[10.5px] text-slate-400">
                  <Sparkles className="w-3 h-3 text-sky-500" />
                  <span>384-d normalized vector (all-MiniLM-L6-v2)</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 max-h-80 overflow-y-auto font-mono text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">
            {reportText}
          </div>
        )}
      </div>
    </div>
  );
}
