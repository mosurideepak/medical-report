import { FileText, CheckCircle2, Layers, BookOpen, Clock } from "lucide-react";
import { ReportMetadata } from "../types";

interface ReportStatusProps {
  metadata: ReportMetadata;
}

export function ReportStatus({ metadata }: ReportStatusProps) {
  return (
    <div
      id="report-status-card"
      className="bg-white border border-sky-200/80 rounded-2xl p-4 sm:p-5 shadow-xs mb-5"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-600 shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span id="report-filename" className="font-semibold text-slate-900 text-base">
                {metadata.filename}
              </span>
              <span
                id="report-status-badge"
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sky-100/70 border border-sky-200 text-sky-800 text-xs font-medium"
              >
                <CheckCircle2 className="w-3 h-3 text-sky-600" />
                Indexed & Ready
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> Uploaded: {metadata.uploadedAt}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs sm:text-sm text-slate-600 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-100">
            <BookOpen className="w-4 h-4 text-slate-400" />
            <span>Pages: <strong className="text-slate-900">{metadata.pageCount}</strong></span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-100">
            <Layers className="w-4 h-4 text-slate-400" />
            <span>RAG Chunks: <strong className="text-slate-900">{metadata.chunkCount}</strong></span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-100">
            <span>Words: <strong className="text-slate-900">{metadata.wordCount.toLocaleString()}</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
}
