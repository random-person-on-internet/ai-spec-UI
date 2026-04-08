import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { setBaseUrl, getFolders } from "../services/api";
import Loader from "../components/Loader";

export default function Connect() {
  const [ip, setIp] = useState("");
  const [port, setPort] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleConnect = async () => {
    if (!ip || !port) {
      alert("Enter IP and Port");
      return;
    }

    try {
      setLoading(true);

      setBaseUrl(ip, port);

      // 🔥 REAL CONNECTION TEST
      await getFolders();

      // ✅ SUCCESS → GO TO DASHBOARD
      navigate("/dashboard");
    } catch (e) {
      alert("Cannot connect to backend");
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-linear-to-br from-slate-900 to-slate-800 text-white">
      {loading && <Loader />}

      <div className="bg-slate-800/80 backdrop-blur p-8 rounded-2xl w-96 shadow-xl border border-slate-700">
        <h2 className="text-2xl font-semibold mb-6 text-center">
          Connect to Backend
        </h2>

        <input
          className="w-full mb-3 p-2 rounded bg-slate-700"
          placeholder="IP"
          onChange={(e) => setIp(e.target.value)}
        />

        <input
          className="w-full mb-4 p-2 rounded bg-slate-700"
          placeholder="Port"
          onChange={(e) => setPort(e.target.value)}
        />

        <button
          className="w-full bg-blue-500 py-2 rounded"
          onClick={handleConnect}
        >
          Connect
        </button>
      </div>
    </div>
  );
}
