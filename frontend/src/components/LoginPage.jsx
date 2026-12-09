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
  CheckCircle2,
  Eye,
  EyeOff,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
  X
} from "lucide-react";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const getPasswordStrength = (pwd) => {
  if (!pwd) return { label: "", color: "", width: "0%" };
  let score = 0;
  if (pwd.length >= 6) score++;
  if (pwd.length >= 10) score++;
  if (/[A-Z]/.test(pwd) && /[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  if (score <= 1) return { label: "Weak", color: "bg-rose-500", text: "text-rose-600", width: "33%" };
  if (score <= 2) return { label: "Fair", color: "bg-amber-500", text: "text-amber-600", width: "66%" };
  return { label: "Strong", color: "bg-teal-500", text: "text-teal-600", width: "100%" };
};

const LoginPage = ({ onBackToHome, onSuccessRedirect }) => {
  const { loginWithEmail, registerUser, loginAsDemoUser } = useAuth();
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

  const handleSelectPersona = (role) => {
    setSelectedRole(role);
    setErrorMessage("");
  };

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
    <div className="min-h-screen bg-[#F4F5F7] dark:bg-[#0F1115] flex flex-col justify-center py-6 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-5xl w-full mx-auto bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Panel — Simple Clean Institutional Branding */}
        <div className="lg:col-span-5 bg-[#1A1A1A] text-white flex flex-col justify-between p-6 sm:p-8 lg:p-10">
          {/* Top Bar */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Portal</span>
            </button>
          </div>

          {/* Main Content */}
          <div className="my-8 space-y-6">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#F15A29] text-white flex items-center justify-center font-extrabold text-base">
                U
              </div>
              <span className="text-lg font-bold tracking-tight text-white">
                uniBridge
              </span>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight leading-snug">
                Campus Placements, Simplified.
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                One workspace for students, placement cells, and recruiters to connect, track applications, and manage campus drives.
              </p>
            </div>

            {/* Clean Placement Stats */}
            <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700/80 grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-400">Placement Rate</p>
                <p className="text-xl font-bold font-mono text-white mt-0.5">
                  {stats?.placementPercentage ?? 88.4}%
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Active Partners</p>
                <p className="text-xl font-bold font-mono text-[#F15A29] mt-0.5">
                  {stats?.activeHiringPartners ?? 32}+ Orgs
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Info */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-teal-400" />
              <span>Verified Institutional Portal</span>
            </span>
          </div>
        </div>

        {/* Right Panel — Clean White Authentication Workspace (~58.3%) */}
        <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
          <div className="space-y-5">
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                  {tab === "signin" ? "Sign In to Your Workspace" : "Create Your Account"}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {tab === "signin"
                    ? "Enter your institutional credentials to access your placement workspace."
                    : "Register with your university or corporate affiliation."}
                </p>
              </div>
              <span className="text-sm font-bold text-neutral-900 dark:text-white shrink-0 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-md bg-[#F15A29] text-white inline-flex items-center justify-center text-[10px] font-extrabold">U</span>
                <span>uniBridge</span>
              </span>
            </div>

            {/* Sign In / Register Account Tabs */}
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="p-1 bg-slate-100 dark:bg-slate-800 rounded-xl grid grid-cols-2 gap-1 border border-slate-200 dark:border-slate-700"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tab === "signin"}
                onClick={() => {
                  setTab("signin");
                  setErrorMessage("");
                }}
                className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                  tab === "signin"
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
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
                className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                  tab === "register"
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Register Account
              </button>
            </div>

            {/* Persona Selection Cards */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {tab === "signin" ? "Select Role Context:" : "Choose Account Role:"}
                </span>
                {tab === "signin" && (
                  <span className="text-[11px] text-slate-400">
                    Verified by backend on sign-in
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {[
                  {
                    id: "student",
                    label: "Student",
                    desc: "Campus candidate",
                    icon: GraduationCap,
                    iconColor: "text-teal-600 dark:text-teal-400"
                  },
                  {
                    id: "tpo",
                    label: "Univ TPO",
                    desc: "Placement officer",
                    icon: Building2,
                    iconColor: "text-amber-600 dark:text-amber-400"
                  },
                  {
                    id: "recruiter",
                    label: "Recruiter",
                    desc: "Hiring partner",
                    icon: Briefcase,
                    iconColor: "text-[#F15A29]"
                  }
                ].map((persona) => {
                  const Icon = persona.icon;
                  const isSelected = selectedRole === persona.id;
                  return (
                    <button
                      key={persona.id}
                      type="button"
                      onClick={() => handleSelectPersona(persona.id)}
                      aria-pressed={isSelected}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        isSelected
                          ? "border-slate-900 dark:border-white bg-slate-50 dark:bg-slate-800/80 ring-1 ring-slate-900 dark:ring-white"
                          : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900"
                      }`}
                    >
                      <Icon className={`w-4 h-4 mb-1.5 ${isSelected ? persona.iconColor : "text-slate-400"}`} />
                      <p className="text-xs font-bold text-slate-900 dark:text-white">{persona.label}</p>
                      <p className="text-[11px] text-slate-500 leading-tight mt-0.5 truncate">{persona.desc}</p>
                    </button>
                  );
                })}
              </div>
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

            {/* Main Form */}
            <form onSubmit={handleSubmit} noValidate className="space-y-3.5 text-xs">
              {tab === "register" && (
                <div className="space-y-3">
                  <div>
                    <label htmlFor="reg-name" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Full Legal Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                      <input
                        id="reg-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Aarav Sharma"
                        className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#F15A29]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="reg-org" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {selectedRole === "recruiter" ? "Company / Enterprise Name" : "College / University Name"}
                    </label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                      <input
                        id="reg-org"
                        type="text"
                        required
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        placeholder={
                          selectedRole === "recruiter"
                            ? "e.g. NovaTech Solutions"
                            : "e.g. Chandigarh University"
                        }
                        className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#F15A29]"
                      />
                    </div>
                  </div>

                  {selectedRole === "student" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="reg-degree" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Degree &amp; Course
                        </label>
                        <input
                          id="reg-degree"
                          type="text"
                          value={degree}
                          onChange={(e) => setDegree(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#F15A29]"
                        />
                      </div>
                      <div>
                        <label htmlFor="reg-gpa" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Cumulative GPA
                        </label>
                        <input
                          id="reg-gpa"
                          type="number"
                          step="0.01"
                          min="0"
                          max="10"
                          value={gpa}
                          onChange={(e) => setGpa(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-mono focus:outline-none focus:ring-2 focus:ring-[#F15A29]"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Institutional / Corporate Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@university.edu"
                    className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#F15A29]"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="auth-password" className="font-semibold text-slate-700 dark:text-slate-300">
                    Password
                  </label>
                  {tab === "signin" && (
                    <button
                      type="button"
                      onClick={() => setShowForgotModal(true)}
                      className="text-[11px] font-medium text-[#F15A29] hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete={tab === "signin" ? "current-password" : "new-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-9 pr-10 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#F15A29]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {tab === "register" && password && (
                  <div className="mt-1.5 space-y-1">
                    <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${pwdStrength.color}`}
                        style={{ width: pwdStrength.width }}
                      />
                    </div>
                    <p className={`text-[11px] font-medium ${pwdStrength.text}`}>
                      Password strength: {pwdStrength.label}
                    </p>
                  </div>
                )}
              </div>

              {tab === "register" && (
                <div>
                  <label htmlFor="reg-confirm-pwd" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                    <input
                      id="reg-confirm-pwd"
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      className="w-full pl-9 pr-10 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#F15A29]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                      className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              {tab === "signin" && (
                <div className="flex items-center justify-between pt-0.5">
                  <label className="flex items-center gap-2 cursor-pointer text-slate-600 dark:text-slate-400">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-slate-300 text-[#F15A29] focus:ring-[#F15A29]"
                    />
                    <span>Remember this device</span>
                  </label>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || !!demoLoadingRole}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#1A1A1A] hover:bg-neutral-800 dark:bg-[#F15A29] dark:hover:bg-[#D94A1E] rounded-xl transition-colors shadow-xs flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>{tab === "signin" ? "Signing In..." : "Creating Account..."}</span>
                  </>
                ) : (
                  <span>{tab === "signin" ? "Sign In to Portal" : "Create Account"}</span>
                )}
              </button>
            </form>

            {/* Quick Demo Access */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
              <span className="text-xs text-slate-500 font-medium block">
                Quick Demo Access
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  { role: "student", label: "Student Demo", icon: GraduationCap, color: "text-teal-600" },
                  { role: "tpo", label: "TPO Demo", icon: Building2, color: "text-amber-600" },
                  { role: "recruiter", label: "Recruiter Demo", icon: Briefcase, color: "text-[#F15A29]" }
                ].map((demo) => {
                  const Icon = demo.icon;
                  const busy = demoLoadingRole === demo.role;
                  return (
                    <button
                      key={demo.role}
                      type="button"
                      disabled={isLoading || !!demoLoadingRole}
                      onClick={() => handleDemoAccess(demo.role)}
                      className="px-3 py-2 text-xs font-semibold bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-1.5 border border-slate-200 dark:border-slate-700 disabled:opacity-50"
                    >
                      <Icon className={`w-3.5 h-3.5 ${demo.color}`} />
                      <span>{busy ? "Signing in..." : demo.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Password Recovery Information Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-sm w-full p-6 space-y-4 text-xs shadow-xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Password Assistance</h3>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                aria-label="Close modal"
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Self-service email password reset is not configured on this server. Please contact your university Training &amp; Placement Officer (TPO) or platform administrator to reset your account credentials.
            </p>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="px-4 py-2 font-semibold text-white bg-[#1A1A1A] hover:bg-neutral-800 dark:bg-[#F15A29] rounded-xl"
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
