import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Navbar } from "./components/Navbar";
import { LandingPage } from "./components/LandingPage";
import { StudentPortal } from "./components/StudentPortal";
import { TpoPortal } from "./components/TpoPortal";
import { RecruiterPortal } from "./components/RecruiterPortal";
import { AuthModal } from "./components/AuthModal";
import { LoginPage } from "./components/LoginPage";
import { LegalPage } from "./components/LegalPage";
import { Footer } from "./components/Footer";
import { CheckCircle2, AlertCircle, Info } from "lucide-react";

const AppContent = () => {
  const { user, loginAsDemoUser, notification } = useAuth();
  const [activeView, setActiveView] = useState("landing");
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const handleExploreRole = async (targetRole) => {
    await loginAsDemoUser(targetRole);
    setActiveView("portal");
  };

  const isPortalView =
    user &&
    ["portal", "skill-mapping", "opportunities", "mous", "analytics"].includes(activeView);

  const renderMainContent = () => {
    if (activeView === "login") {
      return (
        <LoginPage
          onBackToHome={() => setActiveView("landing")}
          onSuccessRedirect={() => setActiveView("portal")}
        />
      );
    }

    if (activeView === "privacy" || activeView === "terms") {
      return (
        <LegalPage
          type={activeView}
          onBack={() => setActiveView("landing")}
        />
      );
    }

    if (isPortalView) {
      const goHome = () => setActiveView("landing");
      switch (user.role) {
        case "student":
          return <StudentPortal onNavigateHome={goHome} />;
        case "tpo":
        case "admin":
          return <TpoPortal onNavigateHome={goHome} />;
        case "recruiter":
          return <RecruiterPortal onNavigateHome={goHome} />;
        default:
          return <StudentPortal onNavigateHome={goHome} />;
      }
    }

    return (
      <LandingPage
        onExploreRole={handleExploreRole}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenPortal={() => setActiveView("portal")}
      />
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] dark:bg-[#0F1115] text-neutral-900 dark:text-neutral-100 transition-colors selection:bg-[#F15A29] selection:text-white">
      {!isPortalView && activeView !== "login" && (
        <Navbar
          activeView={activeView}
          setActiveView={setActiveView}
          onOpenAuth={() => setActiveView("login")}
        />
      )}

      <main className="flex-1">{renderMainContent()}</main>

      {!isPortalView && activeView !== "login" && (
        <Footer
          onOpenPrivacy={() => setActiveView("privacy")}
          onOpenTerms={() => setActiveView("terms")}
        />
      )}

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSwitchToFullPage={() => setActiveView("login")}
        onSuccessRedirect={() => setActiveView("portal")}
      />

      {notification && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg bg-[#1A1A1A] text-white dark:bg-white dark:text-neutral-900 text-xs border border-neutral-800 dark:border-neutral-200 transition-all">
          {notification.type === "success" && (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
          )}
          {notification.type === "error" && (
            <AlertCircle className="w-4 h-4 text-rose-400 dark:text-rose-600 shrink-0" />
          )}
          {notification.type === "info" && (
            <Info className="w-4 h-4 text-[#F15A29] shrink-0" />
          )}
          <span className="font-medium">{notification.message}</span>
        </div>
      )}
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export { App as default };
