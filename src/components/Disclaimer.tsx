import { AlertTriangle } from "lucide-react";

export function Disclaimer() {
  return (
    <div
      id="medical-disclaimer-box"
      className="bg-slate-50 border border-slate-200 border-l-4 border-l-sky-600 rounded-xl p-3.5 sm:p-4 text-xs sm:text-sm text-slate-600 mb-5 flex items-start gap-3 shadow-xs"
    >
      <AlertTriangle className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
      <p id="medical-disclaimer-text" className="leading-relaxed">
        <strong className="text-slate-800 font-semibold">Medical Safety Notice:</strong> This chatbot provides information based strictly on the uploaded medical report and is not a substitute for professional medical advice, clinical diagnosis, or treatment. Always consult a qualified healthcare professional regarding any clinical questions or lab results.
      </p>
    </div>
  );
}
