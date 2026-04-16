"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export enum UserRole {
  TEACHER = "TEACHER",
  STUDENT = "STUDENT",
}

export interface DashboardUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  streak?: number;
  points?: number;
  level?: number;
}

interface UserContextType {
  user: DashboardUser | null;
  loading: boolean;
  setUser: (user: DashboardUser | null) => void;
}

const UserContext = createContext<UserContextType>({
  user: null,
  loading: true,
  setUser: () => {},
});

function parseUser(data: any): DashboardUser | null {
  if (!data) return null;
  const userId = data.id || data.userId || data._id;
  if (!userId) return null;
  return {
    id: String(userId),
    name: data.name || data.username || data.fullName || "User",
    email: data.email || "",
    role: String(data.role).toLowerCase() === "teacher" ? UserRole.TEACHER : UserRole.STUDENT,
    avatar: data.avatar || data.profileImage || undefined,
    streak: data.streak ?? 0,
    points: data.points ?? 0,
    level: data.level ?? 1,
  };
}

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<DashboardUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("user");
      if (raw) {
        const data = JSON.parse(raw);
        const parsed = parseUser(data);
        if (parsed) {
          setUserState(parsed);
        }
      }
    } catch (err) {
      console.error("Error reading session:", err);
    }
    setLoading(false);
  }, []);

  const setUser = (newUser: DashboardUser | null) => {
    setUserState(newUser);
    if (newUser) {
      sessionStorage.setItem("user", JSON.stringify({
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        avatar: newUser.avatar,
        streak: newUser.streak,
        points: newUser.points,
        level: newUser.level,
      }));
    } else {
      sessionStorage.removeItem("user");
    }
  };

  return (
    <UserContext.Provider value={{ user, loading, setUser }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}