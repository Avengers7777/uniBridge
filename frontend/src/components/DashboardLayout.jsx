import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  Menu,
  X,
  Sun,
  Moon,
  LogOut,
  ChevronDown,
  Home,
  Bell
} from "lucide-react";

const getGreeting = () => {
  const hr = new Date().getHours();
  if (hr < 12) return "Good Morning";
  if (hr < 17) return "Good Afternoon";
  return "Good Evening";
};

export const DashboardLayout = ({
  navItems,
  activeTab,
  setActiveTab,
  onNavigateHome,
  subtitle,
  children
}) => {
  const { user, theme, toggleTheme, logout, loginAsDemoUser } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const rawFirst = (user?.name || "User").trim().split(/\s+/)[0] || "User";
  const firstName = rawFirst.charAt(0).toUpperCase() + rawFirst.slice(1);
  const initials = (user?.name || "U")
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] dark:bg-[#0F1115] text-neutral-900 dark:text-neutral-100">
      {/* Top Bar (Reference Finexy Header) */}
      <header className="sticky top-0 z-40 h-16 bg-[#F4F5F7]/95 dark:bg-[#0F1115]/95 backdrop-blur-md border-b border-neutral-200/80 dark:border-neutral-800 px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Left: Mobile menu + Brand */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-200"
            aria-label="Open navigation menu"
          >
            <Menu className="w-4 h-4" />
          </button>

          <button
            onClick={onNavigateHome}
            className="flex items-center gap-2.5 text-left"
            title="Back to Home"
          >
            <div className="w-8 h-8 rounded-xl bg-[#F15A29] text-white flex items-center justify-center font-extrabold text-sm shadow-xs">
              U
            </div>
            <span className="text-lg font-bold tracking-tight text-neutral-900 dark:text-white">
              uniBridge
            </span>
          </button>
        </div>

        {/* Center: Floating Tab Navigation */}
        <nav
          aria-label="Dashboard sections"
          className="hidden lg:flex items-center gap-1 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-1 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
                  isActive
                    ? "bg-[#1A1A1A] text-white dark:bg-white dark:text-neutral-900"
                    : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
                }`}
              >
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.2 rounded-md ${
                      isActive
                        ? "bg-white/20 text-white dark:bg-neutral-900/15 dark:text-neutral-900"
                        : "bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Actions + User Profile Corner */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={onNavigateHome}
            title="Home"
            className="hidden sm:flex p-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <Home className="w-4 h-4" />
          </button>

          <button
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            className="p-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
          </button>

          {/* User Profile Corner */}
          <div className="relative">
            <button
              onClick={() => setProfileMenuOpen(!profileMenuOpen)}
              className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors"
            >
              <div className="w-8 h-8 rounded-lg bg-[#1A1A1A] dark:bg-[#F15A29] text-white flex items-center justify-center text-xs font-bold shrink-0">
                {initials}
              </div>
              <div className="hidden sm:block text-left leading-tight">
                <p className="text-xs font-semibold text-neutral-900 dark:text-white max-w-[130px] truncate">
                  {user?.name || "User"}
                </p>
                <p className="text-[10px] text-neutral-500 max-w-[130px] truncate">
                  {user?.email || ""}
                </p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-neutral-400 hidden sm:block" />
            </button>

            {profileMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl shadow-lg p-2 z-50 text-xs space-y-1">
                <div className="px-2.5 py-2 border-b border-neutral-100 dark:border-neutral-800">
                  <p className="font-bold text-neutral-900 dark:text-white truncate">{user?.name}</p>
                  <p className="text-[11px] text-neutral-500 truncate capitalize">{user?.role} · {user?.organization}</p>
                </div>

                <div className="px-2.5 py-1.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">
                    Switch Demo Role
                  </p>
                  <div className="grid grid-cols-3 gap-1">
                    {["student", "tpo", "recruiter"].map((r) => (
                      <button
                        key={r}
                        onClick={() => {
                          setProfileMenuOpen(false);
                          loginAsDemoUser(r);
                        }}
                        className={`px-2 py-1 rounded-lg text-[11px] font-semibold capitalize transition-colors ${
                          user?.role === r
                            ? "bg-[#F15A29] text-white"
                            : "bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200"
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => {
                    setProfileMenuOpen(false);
                    logout();
                  }}
                  className="w-full px-2.5 py-2 text-left font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg flex items-center gap-2"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
        {/* Slim Left Icon Rail (Desktop) */}
        <aside className="hidden lg:flex flex-col items-center justify-between w-16 py-6 shrink-0">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-1.5 flex flex-col items-center gap-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  title={item.label}
                  aria-label={item.label}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                    isActive
                      ? "bg-[#1A1A1A] text-white dark:bg-[#F15A29] dark:text-white"
                      : "text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 dark:hover:text-white"
                  }`}
                >
                  {Icon && <Icon className="w-4 h-4" />}
                </button>
              );
            })}
          </div>

          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-1.5 flex flex-col items-center gap-1 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <button
              onClick={logout}
              title="Sign Out"
              aria-label="Sign Out"
              className="w-10 h-10 rounded-xl flex items-center justify-center text-neutral-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </aside>

        {/* Mobile Sidebar Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/40 backdrop-blur-xs"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="relative w-64 max-w-[80vw] h-full bg-white dark:bg-neutral-900 border-r border-neutral-200 dark:border-neutral-800 p-4 flex flex-col justify-between z-10">
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800">
                  <span className="text-base font-bold text-neutral-900 dark:text-white">uniBridge</span>
                  <button
                    onClick={() => setSidebarOpen(false)}
                    className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <nav className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveTab(item.id);
                          setSidebarOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                          isActive
                            ? "bg-[#1A1A1A] text-white dark:bg-[#F15A29]"
                            : "text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          {Icon && <Icon className="w-4 h-4" />}
                          <span>{item.label}</span>
                        </span>
                        {item.badge !== undefined && (
                          <span className="font-mono text-[11px]">{item.badge}</span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>
              <button
                onClick={logout}
                className="w-full py-2.5 px-3 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 dark:bg-rose-950/30 flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </aside>
          </div>
        )}

        {/* Main Workspace Content */}
        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:pr-8 py-6 space-y-6">
          {/* Greeting Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-neutral-900 dark:text-white">
                {getGreeting()}, {firstName}
              </h1>
              <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
                {subtitle || "Stay on top of your placement tasks, monitor progress, and track status."}
              </p>
            </div>
          </div>

          <div key={activeTab} className="animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
