import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { detectRole, getCurrentUser, loginByEmail, logout as apiLogout } from "../api/team2Api";

const Team2AuthContext = createContext(null);

export const Team2AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState("guest");
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  const reloadUser = async () => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      setLoading(false);
      return null;
    }
    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
      setRole(detectRole(currentUser));
      setAuthError("");
      return currentUser;
    } catch (error) {
      setAuthError(error.message);
      setUser(null);
      setRole("guest");
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reloadUser();
  }, []);

  const login = async (credentials) => {
    setLoading(true);
    try {
      const result = await loginByEmail(credentials);
      setUser(result.user);
      setRole(result.role);
      setAuthError("");
      return result;
    } catch (error) {
      setAuthError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    apiLogout();
    setUser(null);
    setRole("guest");
  };

  const value = useMemo(() => ({ user, role, loading, authError, login, logout, reloadUser }), [user, role, loading, authError]);

  return <Team2AuthContext.Provider value={value}>{children}</Team2AuthContext.Provider>;
};

export const useTeam2Auth = () => useContext(Team2AuthContext);
