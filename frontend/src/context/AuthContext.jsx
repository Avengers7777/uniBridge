import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(void 0);

const getStoredAuth = () => {
  try {
    const localUser = localStorage.getItem("nexus_user");
    const localToken = localStorage.getItem("nexus_token");
    if (localUser && localToken) return { user: JSON.parse(localUser), token: localToken };
    const sessionUser = sessionStorage.getItem("nexus_user");
    const sessionToken = sessionStorage.getItem("nexus_token");
    if (sessionUser && sessionToken) return { user: JSON.parse(sessionUser), token: sessionToken };
  } catch {
    return { user: null, token: null };
  }
  return { user: null, token: null };
};

const persistAuth = (userData, authToken, remember = true) => {
  const target = remember ? localStorage : sessionStorage;
  const other = remember ? sessionStorage : localStorage;
  other.removeItem("nexus_user");
  other.removeItem("nexus_token");
  target.setItem("nexus_user", JSON.stringify(userData));
  target.setItem("nexus_token", authToken);
};

const clearStoredAuth = () => {
  localStorage.removeItem("nexus_user");
  localStorage.removeItem("nexus_token");
  sessionStorage.removeItem("nexus_user");
  sessionStorage.removeItem("nexus_token");
};

const AuthProvider = ({ children }) => {
  const initialAuth = getStoredAuth();
  const [user, setUser] = useState(initialAuth.user);
  const [token, setToken] = useState(initialAuth.token);

  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem("nexus_theme") || "light"; }
    catch { return "light"; }
  });

  const [highContrast, setHighContrast] = useState(() => {
    try { return localStorage.getItem("nexus_high_contrast") === "true"; }
    catch { return false; }
  });

  const [fontScale, setFontScaleState] = useState(() => {
    try { return localStorage.getItem("nexus_font_scale") || "normal"; }
    catch { return "normal"; }
  });

  const [notification, setNotification] = useState(null);

  const showNotification = (message, type = "info") => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification((curr) => (curr?.message === message ? null : curr));
    }, 4500);
  };

  const dismissNotification = () => setNotification(null);

  useEffect(() => {
    const root = document.documentElement;
    theme === "dark" ? root.classList.add("dark") : root.classList.remove("dark");
    localStorage.setItem("nexus_theme", theme);
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    highContrast ? root.classList.add("high-contrast") : root.classList.remove("high-contrast");
    localStorage.setItem("nexus_high_contrast", String(highContrast));
  }, [highContrast]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("text-scale-lg", "text-scale-xl");
    if (fontScale === "large") root.classList.add("text-scale-lg");
    if (fontScale === "xlarge") root.classList.add("text-scale-xl");
    localStorage.setItem("nexus_font_scale", fontScale);
  }, [fontScale]);

  const toggleTheme = () => setTheme((prev) => (prev === "light" ? "dark" : "light"));

  const toggleHighContrast = () => {
    setHighContrast((prev) => !prev);
    showNotification(
      !highContrast ? "High Contrast Mode Enabled" : "Standard Contrast Restored",
      "info"
    );
  };

  const setFontScale = (scale) => {
    setFontScaleState(scale);
    showNotification(`Font size: ${scale}`, "info");
  };

  const loginAsDemoUser = async (targetRole) => {
    try {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: targetRole })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.user && data.token) {
        setUser(data.user);
        setToken(data.token);
        persistAuth(data.user, data.token, true);
        showNotification(`Logged in as ${data.user.name} (${data.user.role.toUpperCase()})`, "success");
        return { success: true };
      }
      const errMsg = data.error || "Failed to sign in to demo account";
      showNotification(errMsg, "error");
      return { success: false, error: errMsg };
    } catch (err) {
      console.error(err);
      showNotification("Network error switching account", "error");
      return { success: false, error: err.message || "Network error" };
    }
  };

  const loginWithEmail = async (email, password, rememberMe = true) => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { success: false, error: data.error || "Invalid email or password." };
      }
      setUser(data.user);
      setToken(data.token);
      persistAuth(data.user, data.token, rememberMe);
      showNotification(`Welcome back, ${data.user.name}!`, "success");
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message || "Network error" };
    }
  };

  const registerUser = async (userData) => {
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { success: false, error: data.error || "Registration failed." };
      }
      setUser(data.user);
      setToken(data.token);
      persistAuth(data.user, data.token, true);
      showNotification(`Account created successfully for ${data.user.name}!`, "success");
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message || "Network error" };
    }
  };

  const authFetch = async (url, options = {}) => {
    const activeToken =
      token || localStorage.getItem("nexus_token") || sessionStorage.getItem("nexus_token");
    const headers = {
      ...(options.headers || {}),
      ...(activeToken ? { Authorization: `Bearer ${activeToken}` } : {})
    };
    const res = await fetch(url, { ...options, headers });
    if (res.status === 401 && user) {
      setUser(null);
      setToken(null);
      clearStoredAuth();
      showNotification("Session expired. Please sign in again.", "error");
    }
    return res;
  };

  const updateCurrentUser = async (updates) => {
    if (!user) return;
    try {
      const res = await authFetch(`/api/auth/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        const keepInLocal = !!localStorage.getItem("nexus_token");
        persistAuth(
          data.user,
          token || localStorage.getItem("nexus_token") || sessionStorage.getItem("nexus_token"),
          keepInLocal
        );
        showNotification("Profile updated successfully", "success");
      } else {
        const errData = await res.json().catch(() => ({}));
        showNotification(errData.error || "Failed to update profile", "error");
      }
    } catch (err) {
      console.error("Failed to update profile:", err);
      showNotification("Network error updating profile", "error");
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    clearStoredAuth();
    showNotification("Logged out successfully", "info");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        authFetch,
        role: user?.role || "student",
        isAuthenticated: !!user,
        theme,
        toggleTheme,
        highContrast,
        toggleHighContrast,
        fontScale,
        setFontScale,
        loginAsDemoUser,
        loginWithEmail,
        registerUser,
        updateCurrentUser,
        logout,
        notification,
        showNotification,
        dismissNotification
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};

export { AuthProvider, useAuth };
