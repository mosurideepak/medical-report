import { Stethoscope, ShieldCheck } from "lucide-react";

export function HeaderBanner() {
  return (
    <header
      id="header-banner"
      className="bg-white/80 backdrop-blur border border-slate-200/80 rounded-2xl p-5 md:p-6 shadow-xs mb-5 flex items-center justify-between gap-4"
    >
      <div className="flex items-center gap-4">
        <div
          id="header-icon-box"
          className="w-12 h-12 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-600 shadow-xs shrink-0"
        >
          <Stethoscope className="w-6 h-6 stroke-[2.2]" />
        </div>
        <div>
          <h1
            id="app-title"
            className="text-2xl font-bold tracking-tight text-slate-900"
          >
            Medical Report Chatbot
          </h1>
          <p
            id="app-subtitle"
            className="text-sm text-slate-500 mt-0.5"
          >
            Upload your medical report and ask questions based strictly on your document.
          </p>
        </div>
      </div>
      <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
        <ShieldCheck className="w-4 h-4" />
        <span>Strictly Grounded RAG</span>
      </div>
    </header>
  );
}
