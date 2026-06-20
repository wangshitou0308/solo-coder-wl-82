import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import AppLayout from "@/components/Layout/AppLayout";
import DashboardPage from "@/pages/Dashboard/DashboardPage";
import EquipmentPage from "@/pages/Equipment/EquipmentPage";
import InspectionPage from "@/pages/Inspection/InspectionPage";
import EscapeRoutePage from "@/pages/EscapeRoute/EscapeRoutePage";
import GasSafetyPage from "@/pages/GasSafety/GasSafetyPage";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/equipment" element={<EquipmentPage />} />
          <Route path="/inspection" element={<InspectionPage />} />
          <Route path="/escape" element={<EscapeRoutePage />} />
          <Route path="/gas" element={<GasSafetyPage />} />
        </Route>
      </Routes>
    </Router>
  );
}
