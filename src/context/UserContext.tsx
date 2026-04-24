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
  assessmentDone?: boolean;
}

interface UserContextType {
  user: DashboardUser | null;
  loading: boolean;
  setUser: (user: DashboardUser | null) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

function parseUser(data: any): DashboardUser | null {
  if (!data) return null;
  const userId = data.id || data.userId || data._id;
  if (!userId) return null;

  // كنحاولو نجيبو الصورة من 3 أماكن باش نضمنو
  let avatarUrl = data.profilePicture || data.avatar || data.profile_picture || null;

  // الإصلاح: لو الصورة null أو فارغة، كنحطو الصورة الافتراضية
  if (!avatarUrl || avatarUrl.trim() === "") {
    avatarUrl = `https://picsum.photos/seed/${userId}/200`;
  }

  return {
    id: String(userId),
    name: data.fullName ?? data.name ?? "User",
    email: data.email ?? "",
    role: String(data.role).toLowerCase() === "teacher"
      ? UserRole.TEACHER
      : UserRole.STUDENT,
    avatar: String(avatarUrl),
    streak: data.streak ?? 0,
    points: data.points ?? 0,
    level: data.level ?? 1,
    assessmentDone: data.assessmentDone === true || data.assessmentDone === 1,
  };
}

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<DashboardUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("user");
      if (raw) {
        const data = JSON.parse(raw);
        const parsed = parseUser(data);
        if (parsed) setUserState(parsed);
      }
    } catch (err) {
      console.error("Error reading session:", err);
    }
    setLoading(false);
  }, []);

  const setUser = (newUser: DashboardUser | null) => {
    setUserState(newUser);
    if (newUser) {
      const existing = JSON.parse(localStorage.getItem("user") || "{}");
      
      // كنسيفطو للـ Storage تحت اسم profilePicture (التوافق مع API)
      const toStore = {
        ...existing,
        ...newUser,
        profilePicture: newUser.avatar || existing.profilePicture || null,
      };
      localStorage.setItem("user", JSON.stringify(toStore));
    } else {
      localStorage.removeItem("user");
    }
  };

  return (
    <UserContext.Provider value={{ user, loading, setUser }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) throw new Error("useUser must be used inside UserProvider");
  return context;
}