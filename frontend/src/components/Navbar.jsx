import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { Menu, X, LogOut, Sun, Moon, ChevronDown, LayoutDashboard } from "lucide-react";

const Navbar = ({ activeView, setActiveView, onOpenAuth }) => {
  const { user, logout, theme, toggleTheme } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [activeNavId, setActiveNavId] = useState("landing");

  useEffect(() => {
    if (activeView !== "landing") {
      setActiveNavId("");
    } else if (!activeNavId) {
      setActiveNavId("landing");
    }
  }, [activeView]);

  const navLinks = [
    { id: "landing", label: "Overview" },
    { id: "skill-checker", label: "Skill Analysis", anchor: "#skill-checker" },
    { id: "universities", label: "Institutions", anchor: "#universities" }
  ];

  const initials = (user?.name || "U")
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleNavClick = (item) => {
    setMobileMenuOpen(false);
    setActiveNavId(item.id);
    if (item.anchor) {
      if (activeView !== "landing") {
        setActiveView("landing");
        setTimeout(() => {
          document.querySelector(item.anchor)?.scrollIntoView({ behavior: "smooth" });
        }, 60);
      } else {
        document.querySelector(item.anchor)?.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      setActiveView(item.id);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F4F5F7]/90 dark:bg-[#0F1115]/90 backdrop-blur-md border-b border-neutral-200/80 dark:border-neutral-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Mark */}
        <button
          onClick={() => {
            setActiveNavId("landing");
            setActiveView("landing");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="flex items-center gap-2.5 shrink-0 text-left"
        >
          <div className="w-8 h-8 rounded-xl bg-[#F15A29] text-white flex items-center justify-center font-extrabold text-sm shadow-xs">
            U
          </div>
          <span className="text-lg font-bold tracking-tight text-neutral-900 dark:text-white">
            uniBridge
          </span>
        </button>

        {/* Center Floating Nav */}
        <nav className="hidden md:flex items-center gap-1 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-1 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          {navLinks.map((item) => {
            const isActive = activeView === "landing" && activeNavId === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item)}
                className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  isActive
                    ? "bg-[#1A1A1A] text-white dark:bg-white dark:text-neutral-900"
                    : "text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Actions & User Profile Corner */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            className="p-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
          </button>

          {user ? (
            <div className="relative hidden sm:block">
              <button
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors"
              >
                <div className="w-7 h-7 rounded-lg bg-[#1A1A1A] dark:bg-[#F15A29] text-white flex items-center justify-center text-xs font-bold">
                  {initials}
                </div>
                <div className="text-left leading-tight">
                  <p className="text-xs font-semibold text-neutral-900 dark:text-white max-w-[120px] truncate">
                    {user.name}
                  </p>
                  <p className="text-[10px] text-neutral-500 max-w-[120px] truncate">
                    {user.email}
                  </p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl shadow-lg py-1.5 z-50 text-xs">
                  <button
                    onClick={() => {
                      setProfileMenuOpen(false);
                      setActiveView("portal");
                    }}
                    className="w-full px-3.5 py-2 text-left font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5 text-[#F15A29]" />
                    <span>Open Dashboard</span>
                  </button>
                  <button
                    onClick={() => {
                      setProfileMenuOpen(false);
                      logout();
                    }}
                    className="w-full px-3.5 py-2 text-left font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="hidden sm:inline-flex px-4 py-2 text-xs font-semibold text-white bg-[#1A1A1A] hover:bg-neutral-800 dark:bg-[#F15A29] dark:hover:bg-[#D94A1E] rounded-xl transition-colors"
            >
              Get Started
            </button>
          )}

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            className="md:hidden p-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-4 py-4 space-y-2">
          {navLinks.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item)}
              className="block w-full text-left py-2 px-3 rounded-lg text-sm font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800 space-y-2">
            {user ? (
              <>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setActiveView("portal");
                  }}
                  className="w-full py-2.5 text-sm font-semibold text-white bg-[#1A1A1A] rounded-xl"
                >
                  Open Dashboard ({user.name})
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth();
                }}
                className="w-full py-2.5 text-sm font-semibold text-white bg-[#1A1A1A] rounded-xl"
              >
                Get Started
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export { Navbar };
