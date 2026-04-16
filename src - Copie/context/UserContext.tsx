"use client";
// src/context/UserContext.tsx
import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { DashboardUser, UserRole } from "../types/dashboard";

type UserContextType = {
  user: DashboardUser | null;
  setUser: (user: DashboardUser | null) => void;
  loading: boolean;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

function parseUser(raw: string): DashboardUser | null {
  try {
    const data = JSON.parse(raw);

    // Debug — remove this after fixing
    console.log("[parseUser] raw data:", data);

    const userId = data.userId ?? data.id ?? "";
    const parsed: DashboardUser = {
      id:     String(userId),
      name:   data.fullName ?? data.name ?? "User",
      email:  data.email ?? "",
      // Case-insensitive role check — handles "TEACHER", "teacher", "Teacher"
      role:   String(data.role).toLowerCase() === "teacher"
                ? UserRole.TEACHER
                : UserRole.STUDENT,
      // Handle null profilePicture explicitly
      avatar: data.profilePicture
                ? data.profilePicture
                : `https://picsum.photos/seed/${userId}/200`,
      streak: data.streak ?? 0,
      points: data.points ?? 0,
      level:  data.level  ?? 1,
    };

    console.log("[parseUser] result:", parsed);
    return parsed;
  } catch (e) {
    console.error("[parseUser] failed:", e);
    return null;
  }
}

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<DashboardUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("user");
      console.log("[UserContext] localStorage raw:", raw);
      if (raw) {
        const parsed = parseUser(raw);
        console.log("[UserContext] parsed user:", parsed);
        if (parsed) setUser(parsed);
      }
    } catch (e) {
      console.error("[UserContext] useEffect error:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSetUser = (newUser: DashboardUser | null) => {
    setUser(newUser);
    if (newUser) {
      const existing = JSON.parse(localStorage.getItem("user") || "{}");
      localStorage.setItem("user", JSON.stringify({ ...existing, ...newUser }));
    } else {
      localStorage.removeItem("user");
    }
  };

  return (
    <UserContext.Provider value={{ user, setUser: handleSetUser, loading }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) throw new Error("useUser must be used inside UserProvider");
  return context;
}