import { Route, Routes } from "react-router-dom";
import AppFrame from "./components/AppFrame.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import InsightsPage from "./pages/InsightsPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import ObservationsPage from "./pages/ObservationsPage.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<AppFrame />}>
        <Route index element={<DashboardPage />} />
        <Route path="observations" element={<ObservationsPage />} />
        <Route path="insights" element={<InsightsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
