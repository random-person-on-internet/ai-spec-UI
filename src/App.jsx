import { BrowserRouter, Routes, Route } from "react-router-dom";
import Connect from "./pages/Connect";
import Dashboard from "./pages/Dashboard";
import CreateModule from "./pages/CreateModule";
import UpdateModule from "./pages/UpdateModule";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Connect />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/create" element={<CreateModule />} />
        <Route path="/update" element={<UpdateModule />} />
      </Routes>
    </BrowserRouter>
  );
}
