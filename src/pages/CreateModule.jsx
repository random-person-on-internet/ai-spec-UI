import { useState } from "react";
import { saveJsonSpec } from "../services/api";
import { generateModule } from "../services/api";

export default function CreateModule({ onBack }) {
  const [fileName, setFileName] = useState("");
  const [jsonText, setJsonText] = useState("");
  const [uploaded, setUploaded] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const text = await file.text();

    setJsonText(text);
    setFileName(file.name);
  };

  const handleSave = async () => {
    try {
      setLoading(true);

      await saveJsonSpec(fileName, jsonText);

      setUploaded(true);
      alert("JSON spec saved!");
    } catch (e) {
      alert("Error saving JSON: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-slate-900 text-white">
      <div className="w-full max-w-lg bg-slate-800 p-8 rounded-2xl shadow-xl border border-slate-700 text-center">
        {/* BACK */}
        <button
          onClick={onBack}
          className="absolute top-6 left-6 bg-gray-700 px-3 py-1 rounded hover:bg-gray-600"
        >
          ← Back
        </button>

        {/* HEADER */}
        <div className="text-5xl mb-3">📄</div>
        <h2 className="text-2xl font-semibold mb-2">Upload JSON Spec</h2>
        <p className="text-gray-400 mb-6">
          Select or drag & drop your JSON file
        </p>

        {/* HIDDEN INPUT */}
        <input
          id="fileUpload"
          type="file"
          accept=".json"
          onChange={handleUpload}
          className="hidden"
        />

        {/* UPLOAD BOX */}
        <label
          htmlFor="fileUpload"
          className="cursor-pointer block border-2 border-dashed border-slate-600 rounded-xl p-6 hover:border-blue-500 transition"
        >
          <p className="text-gray-300">Click to upload or drag file here</p>
          {fileName && (
            <p className="mt-2 text-green-400 text-sm">{fileName}</p>
          )}
        </label>

        {/* SAVE BUTTON */}
        {jsonText && (
          <button
            onClick={handleSave}
            className="mt-6 w-full bg-green-500 hover:bg-green-600 transition py-2 rounded font-medium"
          >
            {loading ? "Saving..." : "Save Spec"}
          </button>
        )}

        {/* BUILD + DEPLOY */}
        {uploaded && (
          <div className="mt-6 p-4 border border-slate-600 rounded-xl">
            <button
              className="w-full bg-blue-500 hover:bg-blue-600 transition py-2 rounded font-medium"
              onClick={async () => {
                try {
                  const res = await generateModule(fileName);
                  alert(res);
                } catch (e) {
                  alert("Failed: " + e.message);
                }
              }}
            >
              {/* // TODO: trigger backend commands  */}
              🚀 Build & Deploy
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
