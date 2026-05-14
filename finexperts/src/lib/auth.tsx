import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type UserRole = "super_admin" | "broker" | "client" | null;
export type BrokerAccount = { name: string; brokerId: string; password: string };
export type ClientAccount = { name: string; password: string };

export interface AuthUser {
  id?: string;
  email: string;
  name: string;
  role: UserRole;
  brokerId?: string | null;
  loginAt: number;
}

interface AuthContextType {
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  isBroker: boolean;
  isLoggedIn: boolean;
  failedAttempts: number;
  isLocked: boolean;
  lockRemainingMin: number;
  token: string | null;
}

const API_BASE: string = (import.meta as any).env?.VITE_API_BASE_URL ?? "";
const TOKEN_KEY = "finexperts_token";
const USER_KEY = "finexperts_user";
const SESSION_MS = 8 * 60 * 60 * 1000;
const FAIL_KEY = "finexperts_fails";
const LOCK_KEY = "finexperts_lockuntil";
const MAX_FAILS = 5;
const LOCK_MS = 15 * 60 * 1000;

export type AuditEvent = {
  ts: number;
  type: "login_success" | "login_fail" | "logout" | "lockout";
  email: string;
  ip?: string;
};

export function getAuditLog(): AuditEvent[] {
  try { return JSON.parse(localStorage.getItem("finexperts_audit") || "[]"); } catch { return []; }
}
function appendAudit(ev: AuditEvent) {
  try {
    const log = getAuditLog().slice(-199);
    log.push(ev);
    localStorage.setItem("finexperts_audit", JSON.stringify(log));
  } catch { /* ignore */ }
}

// Legacy: returned a static map of broker accounts. Kept for compatibility — used by admin UI for display.
// Source of truth is now the backend `/api/users`.
export const BROKER_ACCOUNTS: Record<string, BrokerAccount> = {
  "alexandra.achim@finexperts.ro": { name: "Alexandra Achim", brokerId: "alexandra-achim", password: "" },
  "cristina.coman@finexperts.ro": { name: "Cristina Coman", brokerId: "cristina-coman", password: "" },
  "ana-maria.gheorghe@finexperts.ro": { name: "Ana-Maria Erji", brokerId: "ana-maria-erji", password: "" },
  "mihai.tudor@finexperts.ro": { name: "Mihai Tudor", brokerId: "tudor-mihai", password: "" },
};

export function getBrokerAccounts(): Record<string, BrokerAccount> {
  try {
    const saved = localStorage.getItem("finexperts_broker_accounts");
    if (saved) return JSON.parse(saved);
  } catch { /* ignore */ }
  return BROKER_ACCOUNTS;
}
export function setBrokerAccounts(accounts: Record<string, BrokerAccount>) {
  try { localStorage.setItem("finexperts_broker_accounts", JSON.stringify(accounts)); } catch { /* ignore */ }
}
export function getBrokerAccountsList() {
  return Object.entries(getBrokerAccounts()).map(([email, account]) => ({ email, account }));
}
export function getClientAccounts(): Record<string, ClientAccount> {
  try { return JSON.parse(localStorage.getItem("finexperts_client_accounts") || "{}"); } catch { return {}; }
}
export function setClientAccounts(accounts: Record<string, ClientAccount>) {
  try { localStorage.setItem("finexperts_client_accounts", JSON.stringify(accounts)); } catch { /* ignore */ }
}

export function checkEmailExists(_email: string): "broker" | "admin" | "client" | null {
  // No client-side enumeration. Always return null; backend handles existence checks.
  return null;
}

// Password reset: route through backend. Token returned only in dev (RESET_EXPOSE_TOKEN=true).
export async function createPasswordResetRequest(email: string): Promise<string | null> {
  try {
    const res = await fetch(`${API_BASE}/api/auth/forgot-password`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.token || null;
  } catch { return null; }
}
export function getPasswordResetEmail(_token: string): string | null { return null; /* backend-only */ }
export async function consumePasswordResetToken(token: string, newPassword: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/auth/reset-password`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password: newPassword }),
    });
    return res.ok;
  } catch { return false; }
}

function getFails() { return parseInt(localStorage.getItem(FAIL_KEY) || "0", 10); }
function getLockUntil() { return parseInt(localStorage.getItem(LOCK_KEY) || "0", 10); }
function incFail(email: string) {
  const n = getFails() + 1;
  localStorage.setItem(FAIL_KEY, String(n));
  if (n >= MAX_FAILS) {
    localStorage.setItem(LOCK_KEY, String(Date.now() + LOCK_MS));
    appendAudit({ ts: Date.now(), type: "lockout", email });
  }
}
function resetFails() {
  localStorage.removeItem(FAIL_KEY);
  localStorage.removeItem(LOCK_KEY);
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  login: async () => ({ success: false }),
  logout: () => {},
  isAdmin: false, isSuperAdmin: false, isBroker: false, isLoggedIn: false,
  failedAttempts: 0, isLocked: false, lockRemainingMin: 0, token: null,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem(USER_KEY);
      if (!saved) return null;
      const u: AuthUser = JSON.parse(saved);
      if (Date.now() - u.loginAt > SESSION_MS) {
        localStorage.removeItem(USER_KEY); localStorage.removeItem(TOKEN_KEY);
        return null;
      }
      return u;
    } catch { return null; }
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [failedAttempts, setFailedAttempts] = useState(getFails);
  const [lockUntil, setLockUntil] = useState(getLockUntil);

  const isLocked = Date.now() < lockUntil;
  const lockRemainingMin = isLocked ? Math.ceil((lockUntil - Date.now()) / 60000) : 0;

  // Validate token on mount
  useEffect(() => {
    if (!token) return;
    fetch(`${API_BASE}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (r) => {
        if (!r.ok) throw new Error("invalid");
        const data = await r.json();
        const u: AuthUser = {
          id: data.user.id, email: data.user.email, name: data.user.name,
          role: data.user.role, brokerId: data.user.brokerId, loginAt: Date.now(),
        };
        setUser(u);
        localStorage.setItem(USER_KEY, JSON.stringify(u));
      })
      .catch(() => {
        setUser(null); setToken(null);
        localStorage.removeItem(USER_KEY); localStorage.removeItem(TOKEN_KEY);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email: string, password: string) => {
    const now = Date.now();
    if (now < getLockUntil()) {
      const min = Math.ceil((getLockUntil() - now) / 60000);
      return { success: false, error: `Cont blocat temporar. Reincearca in ${min} minut${min > 1 ? "e" : ""}.` };
    }
    const emailNorm = email.trim().toLowerCase();
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailNorm, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        incFail(emailNorm);
        setFailedAttempts(getFails()); setLockUntil(getLockUntil());
        appendAudit({ ts: now, type: "login_fail", email: emailNorm });
        const remaining = MAX_FAILS - getFails();
        if (remaining <= 0) {
          return { success: false, error: `Prea multe incercari esuate. Cont blocat ${Math.ceil(LOCK_MS / 60000)} minute.` };
        }
        return { success: false, error: data?.error || `Date incorecte. (${remaining} incercari ramase)` };
      }
      const u: AuthUser = {
        id: data.user.id, email: data.user.email, name: data.user.name,
        role: data.user.role, brokerId: data.user.brokerId, loginAt: now,
      };
      setUser(u); setToken(data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(u));
      localStorage.setItem(TOKEN_KEY, data.token);
      resetFails(); setFailedAttempts(0); setLockUntil(0);
      appendAudit({ ts: now, type: "login_success", email: emailNorm });
      return { success: true };
    } catch (err: any) {
      return { success: false, error: "Eroare de retea. Verifica conexiunea." };
    }
  };

  const logout = () => {
    if (user) appendAudit({ ts: Date.now(), type: "logout", email: user.email });
    setUser(null); setToken(null);
    localStorage.removeItem(USER_KEY); localStorage.removeItem(TOKEN_KEY);
    fetch(`${API_BASE}/api/auth/logout`, { method: "POST" }).catch(() => {});
  };

  return (
    <AuthContext.Provider value={{
      user, login, logout,
      isAdmin: user?.role === "super_admin" || user?.role === "broker",
      isSuperAdmin: user?.role === "super_admin",
      isBroker: user?.role === "broker",
      isLoggedIn: !!user,
      failedAttempts, isLocked, lockRemainingMin, token,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() { return useContext(AuthContext); }

// Helper for authenticated API calls
export function authHeaders(): Record<string, string> {
  const t = localStorage.getItem(TOKEN_KEY);
  return t ? { Authorization: `Bearer ${t}` } : {};
}
