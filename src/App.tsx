import { Navigate, Route, Routes } from "react-router-dom";
import AppShell from "./components/layout/AppShell";
import MissionListPage from "./pages/MissionListPage";
import MissionDetailPage from "./pages/MissionDetailPage";
import MissionCreatePage from "./pages/MissionCreatePage";
import PromotersPage from "./pages/PromotersPage";
import EventLogsPage from "./pages/EventLogsPage";

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<Navigate to="/missions" replace />} />
        <Route path="/missions" element={<MissionListPage />} />
        <Route path="/missions/new" element={<MissionCreatePage />} />
        <Route path="/missions/:id" element={<MissionDetailPage />} />
        <Route path="/promoters" element={<PromotersPage />} />
        <Route path="/logs" element={<EventLogsPage />} />
      </Route>
    </Routes>
  );
}