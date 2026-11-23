import { createContext, useContext, useState, type ReactNode } from "react";
import type { AuthResponse, AuthUser } from "../types/auth";

interface AuthContextType {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (authData: AuthResponse, fallbackEmail?: string, fallbackUsername?: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const decodeJwtPayload = (token: string): Record<string, unknown> => {
  try {
    const base64Url = token.split(".")[1];
    if (!base64Url) return {};
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64)) as Record<string, unknown>;
  } catch {
    return {};
  }
};

const buildUserFromAuth = (
  authData: AuthResponse,
  fallbackEmail?: string,
  fallbackUsername?: string
): AuthUser => {
  const claims = decodeJwtPayload(authData.token);
  const email =
    authData.email ||
    (typeof claims.sub === "string" ? claims.sub : "") ||
    fallbackEmail ||
    "";
  const username =
    authData.username ||
    (typeof claims.username === "string" ? claims.username : "") ||
    fallbackUsername ||
    email.split("@")[0] ||
    "Traveler";
  const rawId = authData.id ?? authData.userId ?? claims.id ?? claims.userId;
  const id = typeof rawId === "number" ? rawId : Number(rawId) || undefined;

  return { id, username, email };
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [user, setUser] = useState<AuthUser | null>(() => {
    const saved = localStorage.getItem("user");
    if (!saved) return null;
    try {
      return JSON.parse(saved) as AuthUser;
    } catch {
      return null;
    }
  });

  const login = (authData: AuthResponse, fallbackEmail?: string, fallbackUsername?: string) => {
    const parsedUser = buildUserFromAuth(authData, fallbackEmail, fallbackUsername);
    localStorage.setItem("token", authData.token);
    localStorage.setItem("user", JSON.stringify(parsedUser));
    setToken(authData.token);
    setUser(parsedUser);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: !!token,
        login,
        logout
      }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
