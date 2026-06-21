import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import AppLayout from "@/components/Layout/AppLayout";
import DashboardPage from "@/pages/Dashboard/DashboardPage";
import EquipmentPage from "@/pages/Equipment/EquipmentPage";
import InspectionPage from "@/pages/Inspection/InspectionPage";
import EscapeRoutePage from "@/pages/EscapeRoute/EscapeRoutePage";
import GasSafetyPage from "@/pages/GasSafety/GasSafetyPage";
import FamilyPage from "@/pages/Family/FamilyPage";
import TodoPage from "@/pages/Todo/TodoPage";
import SafetyArchivePage from "@/pages/SafetyArchive/SafetyArchivePage";
import WorkOrderPage from "@/pages/WorkOrder/WorkOrderPage";
import HazardPage from "@/pages/Hazard/HazardPage";
import SafetyResourcesPage from "@/pages/SafetyResources/SafetyResourcesPage";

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
          <Route path="/family" element={<FamilyPage />} />
          <Route path="/todo" element={<TodoPage />} />
          <Route path="/archive" element={<SafetyArchivePage />} />
          <Route path="/workorder" element={<WorkOrderPage />} />
          <Route path="/hazard" element={<HazardPage />} />
          <Route path="/resources" element={<SafetyResourcesPage />} />
        </Route>
      </Routes>
    </Router>
  );
}
