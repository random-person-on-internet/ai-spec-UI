import { useState } from "react";
import CreateModule from "./CreateModule";
import UpdateModule from "./UpdateModule";

export default function Dashboard() {
  const [mode, setMode] = useState(null);

  if (mode === "create") return <CreateModule onBack={() => setMode(null)} />;

  if (mode === "update") return <UpdateModule onBack={() => setMode(null)} />;

  return (
    <div className="h-screen flex items-center justify-center bg-slate-900 text-white">
      <div className="space-y-4">
        <button
          className="block bg-green-500 px-6 py-3 rounded"
          onClick={() => setMode("create")}
        >
          Create New Module
        </button>

        <button
          className="block bg-yellow-500 px-6 py-3 rounded"
          onClick={() => setMode("update")}
        >
          Update Existing Module
        </button>
      </div>
    </div>
  );
}
