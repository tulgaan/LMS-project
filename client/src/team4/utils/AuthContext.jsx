import { createContext, useContext, useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  login as apiLogin,
  logout as apiLogout,
  apiGet,
  parseField,
} from "./api";
import {
  STORAGE_KEYS,
  LEGACY_KEYS,
  ROLES,
  SESSION_EXPIRED_EVENT,
} from "./constants";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.USER));
    } catch {
      return null;
    }
  });

  const [school, setSchool] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.SCHOOL));
    } catch {
      return null;
    }
  });

  // role is stored as a number (10 / 20 / 30); localStorage always returns
  // strings so coerce on rehydration.
  const [role, setRole] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.ROLE);
    return stored ? Number(stored) : null;
  });

  // If the token-refresh path in api.js gives up, it fires this event.
  // Centralise the redirect so individual components don't need to.
  useEffect(() => {
    function handleExpired() {
      setUser(null);
      setSchool(null);
      setRole(null);
      navigate("/team4/login", { replace: true });
    }
    window.addEventListener(SESSION_EXPIRED_EVENT, handleExpired);
    return () =>
      window.removeEventListener(SESSION_EXPIRED_EVENT, handleExpired);
  }, [navigate]);

  async function login(identifier, password) {
    // Fresh login → drop any previously-selected school / role.
    localStorage.removeItem(STORAGE_KEYS.SCHOOL);
    localStorage.removeItem(STORAGE_KEYS.ROLE);
    localStorage.removeItem(LEGACY_KEYS.SCHOOL_ID);
    localStorage.removeItem(LEGACY_KEYS.SCHOOL_NAME);
    localStorage.removeItem(LEGACY_KEYS.USER_ROLE);
    setSchool(null);
    setRole(null);

    const me = await apiLogin(identifier, password);
    setUser(me);
    return me;
  }

  async function logout() {
    await apiLogout();
    setUser(null);
    setSchool(null);
    setRole(null);
  }

  async function refreshUser() {
    try {
      const me = await apiGet("/users/me");
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(me));
      setUser(me);
    } catch {
      /* ignore */
    }
  }

  function selectSchool(schoolObj) {
    const parsedRole = parseField(schoolObj, "role");
    const roleId = parsedRole?.id ?? null;

    localStorage.setItem(STORAGE_KEYS.SCHOOL, JSON.stringify(schoolObj));
    if (roleId != null) {
      localStorage.setItem(STORAGE_KEYS.ROLE, String(roleId));
    } else {
      localStorage.removeItem(STORAGE_KEYS.ROLE);
    }

    // Keep legacy keys in sync for feature pages we don't modify.
    if (schoolObj?.id != null) {
      localStorage.setItem(LEGACY_KEYS.SCHOOL_ID, String(schoolObj.id));
    }
    if (schoolObj?.name) {
      localStorage.setItem(LEGACY_KEYS.SCHOOL_NAME, schoolObj.name);
    }
    if (parsedRole?.name) {
      localStorage.setItem(LEGACY_KEYS.USER_ROLE, parsedRole.name);
    }

    setSchool(schoolObj);
    setRole(roleId);
  }

  const isAdmin = role === ROLES.ADMIN;
  const isTeacher = role === ROLES.TEACHER;
  const isStudent = role === ROLES.STUDENT;

  return (
    <AuthContext.Provider
      value={{
        user,
        school,
        role,
        isAdmin,
        isTeacher,
        isStudent,
        login,
        logout,
        selectSchool,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}

// Redirects:
//   no user             → /team4/login
//   no school selected  → /team4/schools/current  (unless skipSchoolCheck)
//   role mismatch       → /team4/  (home)
export function ProtectedRoute({
  children,
  role: requiredRole,
  skipSchoolCheck = false,
}) {
  const { user, role, school } = useAuth();
  const location = useLocation();

  if (!user) {
    return (
      <Navigate to="/team4/login" state={{ from: location }} replace />
    );
  }

  if (!skipSchoolCheck && !school) {
    return <Navigate to="/team4/schools/current" replace />;
  }

  if (requiredRole != null) {
    const allowed = Array.isArray(requiredRole)
      ? requiredRole.includes(role)
      : role === requiredRole;
    if (!allowed) return <Navigate to="/team4/" replace />;
  }

  return children;
}
