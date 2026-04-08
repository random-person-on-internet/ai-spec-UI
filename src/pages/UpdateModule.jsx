import Sidebar from "../components/Sidebar";
import Editor from "../components/Editor";
import Loader from "../components/Loader";
import yaml from "js-yaml";
import { useEffect, useState } from "react";
import { getFolders, getFiles, getFileContent } from "../services/api";

export default function UpdateModule({ onBack }) {
  const [folders, setFolders] = useState([]);
  const [filesMap, setFilesMap] = useState({});
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const [selectedFolder, setSelectedFolder] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    getFolders().then(setFolders);
  }, []);

  const handleFolderClick = async (folder) => {
    setSelectedFolder(folder);

    if (filesMap[folder]) return;

    const files = await getFiles(folder);
    setFilesMap((prev) => ({ ...prev, [folder]: files }));
  };

  const handleFileClick = async (folder, file) => {
    try {
      setLoading(true);

      setSelectedFolder(folder);
      setSelectedFile(file);

      const text = await getFileContent(folder, file);

      const parsed = yaml.load(text);
      console.log("PARSED YAML:", parsed); // 👈 DEBUG

      setData(parsed);
    } catch (e) {
      console.error(e);
      alert("Error parsing YAML");
    } finally {
      setLoading(false);
    }
  };

  const loadData = async () => {
    const folders = await getFolders();

    const filesMap = {};
    for (const f of folders) {
      filesMap[f] = await getFiles(f);
    }

    setFolders(folders);
    setFilesMap(filesMap);
  };

  return (
    <div className="flex h-screen">
      {/* SIDEBAR */}
      <Sidebar
        folders={folders}
        filesMap={filesMap}
        onFolderClick={handleFolderClick}
        onFileClick={handleFileClick}
        onRefresh={loadData}
      />

      {/* MAIN */}
      <div className="flex-1 p-6 bg-slate-900 text-white overflow-y-auto">
        {/* BACK */}
        <button onClick={onBack} className="mb-4 bg-gray-600 px-3 py-1 rounded">
          ← Back
        </button>

        {/* DEBUG UI */}
        {!data && <div>Select a file to start editing</div>}

        {data && (
          <Editor
            data={data}
            setData={setData}
            currentFolder={selectedFolder}
            currentFile={selectedFile}
          />
        )}
      </div>

      {loading && <Loader />}
    </div>
  );
}
