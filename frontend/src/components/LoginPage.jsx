import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { apiUrl } from "../utils/api";
import {
  Lock,
  Mail,
  User,
  Building2,
  GraduationCap,
  Briefcase,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Sun,
  Moon,
  X
} from "lucide-react";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const getPasswordStrength = (pwd) => {
  if (!pwd) return { label: "", color: "", text: "", width: "0%" };
  let score = 0;
  if (pwd.length >= 6) score++;
  if (pwd.length >= 10) score++;
  if (/[A-Z]/.test(pwd) && /[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  if (score <= 1) return { label: "Weak", color: "bg-rose-500", text: "text-rose-600", width: "33%" };
  if (score <= 2) return { label: "Fair", color: "bg-amber-500", text: "text-amber-600", width: "66%" };
  return { label: "Strong", color: "bg-emerald-500", text: "text-emerald-600", width: "100%" };
};

const LoginPage = ({ onBackToHome, onSuccessRedirect }) => {
  const { loginWithEmail, registerUser, loginAsDemoUser, theme, toggleTheme } = useAuth();
  const [tab, setTab] = useState("signin");
  const [selectedRole, setSelectedRole] = useState("student");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [organization, setOrganization] = useState("");
  const [degree, setDegree] = useState("B.Tech Computer Science");
  const [gpa, setGpa] = useState("8.50");
  const [rememberMe, setRememberMe] = useState(true);

  const [isLoading, setIsLoading] = useState(false);
  const [demoLoadingRole, setDemoLoadingRole] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetch(apiUrl("/api/stats"))
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.stats) setStats(data.stats);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    setErrorMessage("");

    const trimmedEmail = email.trim();
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setErrorMessage("Please enter a valid institutional or corporate email address.");
      return;
    }

    if (!password) {
      setErrorMessage("Password is required.");
      return;
    }

    if (tab === "register") {
      if (!name.trim()) {
        setErrorMessage("Full legal name is required.");
        return;
      }
      if (!organization.trim()) {
        setErrorMessage(
          selectedRole === "recruiter"
            ? "Company name is required."
            : "University or institution name is required."
        );
        return;
      }
      if (password.length < 4) {
        setErrorMessage("Password must be at least 4 characters long.");
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage("Passwords do not match.");
        return;
      }
    }

    setIsLoading(true);
    try {
      if (tab === "signin") {
        const res = await loginWithEmail(trimmedEmail, password, rememberMe);
        if (res.success) {
          if (onSuccessRedirect) onSuccessRedirect();
          else onBackToHome();
        } else {
          setErrorMessage(res.error || "Invalid email or password.");
        }
      } else {
        const res = await registerUser({
          name: name.trim(),
          email: trimmedEmail,
          role: selectedRole,
          organization: organization.trim(),
          degree: selectedRole === "student" ? degree.trim() : void 0,
          gpa: selectedRole === "student" && gpa ? Number(gpa) : void 0,
          skills: [],
          password
        });
        if (res.success) {
          if (onSuccessRedirect) onSuccessRedirect();
          else onBackToHome();
        } else {
          setErrorMessage(res.error || "Registration failed.");
        }
      }
    } catch (err) {
      setErrorMessage(err.message || "Network connection failed.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoAccess = async (role) => {
    if (isLoading || demoLoadingRole) return;
    setErrorMessage("");
    setDemoLoadingRole(role);
    try {
      const res = await loginAsDemoUser(role);
      if (res?.success) {
        if (onSuccessRedirect) onSuccessRedirect();
        else onBackToHome();
      } else {
        setErrorMessage(res?.error || "Demo login failed.");
      }
    } finally {
      setDemoLoadingRole(null);
    }
  };

  const pwdStrength = getPasswordStrength(password);

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F4F5F7] dark:bg-[#0F1115] text-neutral-900 dark:text-neutral-100 relative overflow-hidden transition-colors">
      {/* Subtle warm ambient accents matching reference */}
      <div className="pointer-events-none absolute -top-28 -right-24 w-96 h-96 rounded-full bg-[#F15A29]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-24 w-96 h-96 rounded-full bg-[#F15A29]/8 blur-3xl" />

      {/* Top Header */}
      <header className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToHome}
          className="flex items-center gap-2.5 text-left group"
        >
          <div className="w-9 h-9 rounded-xl bg-[#F15A29] text-white flex items-center justify-center font-extrabold text-sm shadow-xs">
            U
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-neutral-900 dark:text-white block leading-none">
              uniBridge
            </span>
            <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Placement Platform
            </span>
          </div>
        </button>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            className="p-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
          >
            {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
          </button>
          <button
            type="button"
            onClick={onBackToHome}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-neutral-700 dark:text-neutral-200 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>
        </div>
      </header>

      {/* Main Split Content */}
      <main className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Side: Clean Institutional Intro + 3 Compact Cards */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs font-medium text-neutral-600 dark:text-neutral-300 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <GraduationCap className="w-3.5 h-3.5 text-[#F15A29]" />
            <span>University &amp; Recruiter Access</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-neutral-900 dark:text-white leading-[1.15]">
              A unified gateway to{" "}
              <span className="text-[#F15A29]">campus placements.</span>
            </h1>
            <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 leading-relaxed max-w-lg">
              Sign in to manage student profiles, track job applications, and coordinate campus recruitment drives in one clear workspace.
            </p>
          </div>

          {/* 3 Compact Feature Cards */}
          <div className="grid grid-cols-3 gap-3 pt-1">
            {[
              {
                icon: GraduationCap,
                title: "Students",
                sub: "Skills & jobs"
              },
              {
                icon: Building2,
                title: "TPO Cell",
                sub: `${stats?.placementPercentage ?? 88.4}% placed`
              },
              {
                icon: Briefcase,
                title: "Recruiters",
                sub: `${stats?.activeHiringPartners ?? 32}+ partners`
              }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                >
                  <Icon className="w-4 h-4 text-[#F15A29] mb-2" />
                  <p className="text-xs font-bold text-neutral-900 dark:text-white">{item.title}</p>
                  <p className="text-[11px] text-neutral-500 mt-0.5">{item.sub}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Clean Floating Auth Card */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <div className="w-full max-w-md bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 sm:p-8 shadow-[0_10px_30px_rgba(0,0,0,0.06)] space-y-5">
            {/* Card Top Icon + Title */}
            <div className="text-center space-y-2">
              <div className="w-11 h-11 rounded-xl bg-[#F15A29] text-white flex items-center justify-center mx-auto shadow-xs">
                <GraduationCap className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-neutral-900 dark:text-white">
                {tab === "signin" ? "uniBridge Portal" : "Create Account"}
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                {tab === "signin"
                  ? "Enter your institutional or corporate credentials"
                  : "Register with your university or company details"}
              </p>
            </div>

            {/* Sign In / Register Switch */}
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="p-1 bg-[#F4F5F7] dark:bg-neutral-800 rounded-xl grid grid-cols-2 gap-1 border border-neutral-200/80 dark:border-neutral-700"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tab === "signin"}
                onClick={() => {
                  setTab("signin");
                  setErrorMessage("");
                }}
                className={`py-2 text-xs font-semibold rounded-lg transition-colors ${
                  tab === "signin"
                    ? "bg-[#1A1A1A] text-white dark:bg-white dark:text-neutral-900"
                    : "text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "register"}
                onClick={() => {
                  setTab("register");
                  setErrorMessage("");
                }}
                className={`py-2 text-xs font-semibold rounded-lg transition-colors ${
                  tab === "register"
                    ? "bg-[#1A1A1A] text-white dark:bg-white dark:text-neutral-900"
                    : "text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white"
                }`}
              >
                Register Account
              </button>
            </div>

            {/* Error Alert */}
            {errorMessage && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} noValidate className="space-y-3.5 text-xs">
              {tab === "register" && (
                <div className="space-y-3">
                  <div>
                    <span className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                      Account Role
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: "student", label: "Student" },
                        { id: "tpo", label: "Univ TPO" },
                        { id: "recruiter", label: "Recruiter" }
                      ].map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setSelectedRole(r.id)}
                          className={`py-2 px-2 rounded-xl border text-xs font-semibold transition-colors ${
                            selectedRole === r.id
                              ? "border-[#F15A29] bg-[#F15A29]/10 text-[#F15A29]"
                              : "border-neutral-200 dark:border-neutral-700 bg-[#F4F5F7] dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300"
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="reg-name" className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 absolute left-3 top-3 text-neutral-400" />
                      <input
                        id="reg-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your full name"
                        className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#F4F5F7] dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#F15A29]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="reg-org" className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      {selectedRole === "recruiter" ? "Company Name" : "University / College Name"}
                    </label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 absolute left-3 top-3 text-neutral-400" />
                      <input
                        id="reg-org"
                        type="text"
                        required
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        placeholder={selectedRole === "recruiter" ? "e.g. NovaTech Solutions" : "e.g. Chandigarh University"}
                        className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#F4F5F7] dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#F15A29]"
                      />
                    </div>
                  </div>

                  {selectedRole === "student" && (
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label htmlFor="reg-degree" className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                          Degree
                        </label>
                        <input
                          id="reg-degree"
                          type="text"
                          value={degree}
                          onChange={(e) => setDegree(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-[#F4F5F7] dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#F15A29]"
                        />
                      </div>
                      <div>
                        <label htmlFor="reg-gpa" className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                          GPA
                        </label>
                        <input
                          id="reg-gpa"
                          type="number"
                          step="0.01"
                          min="0"
                          max="10"
                          value={gpa}
                          onChange={(e) => setGpa(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-[#F4F5F7] dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white font-mono focus:outline-none focus:ring-2 focus:ring-[#F15A29]"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                  Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-3 text-neutral-400" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#F4F5F7] dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#F15A29]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="auth-password" className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-3 text-neutral-400" />
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete={tab === "signin" ? "current-password" : "new-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-9 pr-10 py-2.5 text-sm bg-[#F4F5F7] dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#F15A29]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-3 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {tab === "register" && password && (
                  <div className="mt-1.5 space-y-1">
                    <div className="h-1.5 w-full bg-neutral-200 dark:bg-neutral-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${pwdStrength.color}`}
                        style={{ width: pwdStrength.width }}
                      />
                    </div>
                    <p className={`text-[11px] font-medium ${pwdStrength.text}`}>
                      Strength: {pwdStrength.label}
                    </p>
                  </div>
                )}
              </div>

              {tab === "register" && (
                <div>
                  <label htmlFor="reg-confirm-pwd" className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3 top-3 text-neutral-400" />
                    <input
                      id="reg-confirm-pwd"
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      className="w-full pl-9 pr-10 py-2.5 text-sm bg-[#F4F5F7] dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#F15A29]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                      className="absolute right-3 top-3 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              {tab === "signin" && (
                <div className="flex items-center justify-between pt-0.5">
                  <label className="flex items-center gap-2 cursor-pointer text-neutral-600 dark:text-neutral-400">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-neutral-300 text-[#F15A29] focus:ring-[#F15A29]"
                    />
                    <span>Remember me</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(true)}
                    className="text-[11px] font-semibold text-[#F15A29] hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || !!demoLoadingRole}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#F15A29] hover:bg-[#D94A1E] rounded-xl transition-colors shadow-xs flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>{tab === "signin" ? "Signing in..." : "Creating account..."}</span>
                  </>
                ) : (
                  <>
                    <span>{tab === "signin" ? "Sign In" : "Create Account"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Quick Demo Access */}
            <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 space-y-2">
              <span className="text-[11px] text-neutral-500 font-medium block text-center">
                Quick Demo Access
              </span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { role: "student", label: "Student", icon: GraduationCap },
                  { role: "tpo", label: "TPO", icon: Building2 },
                  { role: "recruiter", label: "Recruiter", icon: Briefcase }
                ].map((demo) => {
                  const Icon = demo.icon;
                  const busy = demoLoadingRole === demo.role;
                  return (
                    <button
                      key={demo.role}
                      type="button"
                      disabled={isLoading || !!demoLoadingRole}
                      onClick={() => handleDemoAccess(demo.role)}
                      className="py-2 px-2 text-xs font-semibold bg-[#F4F5F7] dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200 rounded-xl hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors flex items-center justify-center gap-1.5 border border-neutral-200/80 dark:border-neutral-700 disabled:opacity-50"
                    >
                      <Icon className="w-3.5 h-3.5 text-[#F15A29]" />
                      <span>{busy ? "..." : demo.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Footer */}
      <footer className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-neutral-500">
        <p>© 2026 uniBridge. All rights reserved.</p>
        <p>University Placement &amp; Career Platform</p>
      </footer>

      {/* Password Assistance Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl max-w-sm w-full p-6 space-y-4 text-xs shadow-xl">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-200 dark:border-neutral-800">
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white">Password Assistance</h3>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                aria-label="Close modal"
                className="text-neutral-400 hover:text-neutral-700 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Self-service email password reset is not configured on this server. Please contact your university Training &amp; Placement Officer (TPO) or platform administrator to reset your credentials.
            </p>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="px-4 py-2 font-semibold text-white bg-[#F15A29] hover:bg-[#D94A1E] rounded-xl"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export { LoginPage };
