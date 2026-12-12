import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { DEMO_USER } from "../lib/constants";
import { readStore, writeStore, removeStore } from "../lib/storage";
import { uid } from "../lib/utils";

const AuthContext = createContext(null);
const PROFILES_KEY = "profiles";

function ensureProfiles() {
  const profiles = readStore(PROFILES_KEY, []);
  const list = Array.isArray(profiles) ? profiles : [];
  if (!list.some((p) => p.email.toLowerCase() === DEMO_USER.email.toLowerCase())) {
    const next = [DEMO_USER, ...list];
    writeStore(PROFILES_KEY, next);
    return next;
  }
  return list;
}

function normalize(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role || "Member",
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    ensureProfiles();
    const session = readStore("session", null);
    return session ? normalize(session) : null;
  });

  const persistSession = useCallback((profile) => {
    const safe = normalize(profile);
    writeStore("session", safe);
    setUser(safe);
    return safe;
  }, []);

  const login = useCallback(
    ({ email }) => {
      const profiles = ensureProfiles();
      const match = profiles.find(
        (p) => p.email.toLowerCase() === email.trim().toLowerCase()
      );
      if (!match) {
        return {
          ok: false,
          error: "We couldn't find an account with that email.",
        };
      }
      persistSession(match);
      return { ok: true, user: normalize(match) };
    },
    [persistSession]
  );

  const signup = useCallback(
    ({ name, email, role }) => {
      const profiles = ensureProfiles();
      const exists = profiles.some(
        (p) => p.email.toLowerCase() === email.trim().toLowerCase()
      );
      if (exists) {
        return {
          ok: false,
          error: "An account with this email already exists.",
        };
      }
      const profile = normalize({
        id: uid("user"),
        name: name.trim(),
        email: email.trim(),
        role: role?.trim() || "Member",
      });
      writeStore(PROFILES_KEY, [profile, ...profiles]);
      persistSession(profile);
      return { ok: true, user: profile };
    },
    [persistSession]
  );

  const loginDemo = useCallback(() => {
    ensureProfiles();
    persistSession(DEMO_USER);
    return { ok: true, user: normalize(DEMO_USER) };
  }, [persistSession]);

  const logout = useCallback(() => {
    removeStore("session");
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    (patch) => {
      if (!user) return;
      const updated = normalize({ ...user, ...patch });
      const profiles = ensureProfiles().map((p) =>
        p.id === user.id ? { ...p, ...updated } : p
      );
      writeStore(PROFILES_KEY, profiles);
      persistSession(updated);
    },
    [user, persistSession]
  );

  const value = useMemo(
    () => ({ user, login, signup, loginDemo, logout, updateProfile }),
    [user, login, signup, loginDemo, logout, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
