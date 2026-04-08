import React from "react";

export default function Loader({ text = "Loading..." }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-slate-800 px-6 py-4 rounded-xl flex items-center gap-4 shadow-lg">
        {/* Spinner */}
        <div className="w-6 h-6 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>

        <span className="text-white">{text}</span>
      </div>
    </div>
  );
}
