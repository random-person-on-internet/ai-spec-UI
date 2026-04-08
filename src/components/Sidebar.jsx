import React, { useState } from "react";
import { generateDomainSpecs } from "../services/api";

export default function Sidebar({
  folders = [],
  filesMap = {},
  onFolderClick,
  onFileClick,
  onRefresh,
}) {
  const [openFolder, setOpenFolder] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFolderClick = (folder) => {
    if (openFolder === folder) {
      setOpenFolder(null);
    } else {
      setOpenFolder(folder);
      onFolderClick(folder);
    }
  };

  const handleRefresh = async () => {
    try {
      setLoading(true);

      await generateDomainSpecs();
      await onRefresh();
    } catch (e) {
      alert("Failed: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-64 bg-slate-800 text-white h-full overflow-y-auto p-3">
      {/* HEADER + REFRESH */}
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-lg font-semibold">Modules</h2>

        <button
          onClick={handleRefresh}
          className="bg-blue-500 hover:bg-blue-600 px-2 py-1 rounded text-sm"
        >
          {loading ? "..." : "⟳"}
        </button>
      </div>

      {folders.map((folder) => (
        <div key={folder} className="mb-2">
          {/* Folder */}
          <div
            onClick={() => handleFolderClick(folder)}
            className="cursor-pointer px-3 py-2 rounded hover:bg-slate-700 flex justify-between"
          >
            <span>{folder}</span>
            <span>{openFolder === folder ? "−" : "+"}</span>
          </div>

          {/* Files */}
          {openFolder === folder && (
            <div className="ml-3 mt-1">
              {(filesMap[folder] || []).map((file) => (
                <div
                  key={file}
                  onClick={() => onFileClick(folder, file)}
                  className="cursor-pointer px-2 py-1 text-sm text-gray-300 hover:text-white hover:bg-slate-700 rounded"
                >
                  {file}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
