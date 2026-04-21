import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Route, Routes, useLocation } from "react-router-dom";
import { TooltipProvider } from "@radix-ui/react-tooltip";
import { AnalysisProvider } from "@/context/AnalysisContext";
import { LanguageProvider } from "@/context/LanguageContext";
import Navbar from "@/components/Navbar";
import HomePage from "./pages/HomePage";
import AnalyzePage from "./pages/AnalyzePage";
import BulkUploadPage from "./pages/BulkUploadPage";
import ResultsPage from "./pages/ResultsPage";
import DiseaseRiskPage from "./pages/DiseaseRiskPage";
import AboutPage from "./pages/AboutPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();
const HIDE_NAVBAR_ROUTES = ['/', '/signup'];

function AppLayout() {
  const location = useLocation();
  const hideNavbar = HIDE_NAVBAR_ROUTES.includes(location.pathname);
  return (
    <>
      {!hideNavbar && <Navbar />}
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/analyze" element={<AnalyzePage />} />
        <Route path="/bulk-upload" element={<BulkUploadPage />} />
        <Route path="/results" element={<ResultsPage />} />
        <Route path="/disease-risk" element={<DiseaseRiskPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AnalysisProvider>
        <LanguageProvider>
          <AppLayout />
        </LanguageProvider>
      </AnalysisProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
