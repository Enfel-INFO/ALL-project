import { NextRequest } from "next/server";
import { query } from "@/lib/db";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: "student" | "teacher" | "admin";
}

export async function getAuthUser(request: NextRequest): Promise<AuthUser | null> {
  try {
    const { searchParams } = new URL(request.url);

    const userId = searchParams.get("user_id") || searchParams.get("student_id") || searchParams.get("teacher_id");

    if (!userId) {
      const body = await request.clone().json().catch(() => ({}));
      const bodyUserId = body.user_id || body.student_id || body.teacher_id;
      if (!bodyUserId) return null;

      const users: any[] = await query(
        "SELECT id, full_name, email, role FROM users WHERE id = ?",
        [parseInt(bodyUserId, 10)]
      );
      if (users.length === 0) return null;
      const u = users[0];
      return { id: u.id, name: u.full_name || u.name, email: u.email, role: u.role };
    }

    const users: any[] = await query(
      "SELECT id, full_name, email, role FROM users WHERE id = ?",
      [parseInt(userId, 10)]
    );
    if (users.length === 0) return null;
    const u = users[0];
    return { id: u.id, name: u.full_name || u.name, email: u.email, role: u.role };
  } catch {
    return null;
  }
}

export async function requireAuth(request: NextRequest): Promise<AuthUser> {
  const user = await getAuthUser(request);
  if (!user) {
    throw new Error("Unauthorized");
  }
  return user;
}

export async function requireTeacher(request: NextRequest): Promise<AuthUser> {
  const user = await requireAuth(request);
  if (user.role !== "teacher" && user.role !== "admin") {
    throw new Error("Forbidden: Teacher or Admin access required");
  }
  return user;
}

export async function requireStudent(request: NextRequest): Promise<AuthUser> {
  const user = await requireAuth(request);
  if (user.role !== "student" && user.role !== "admin") {
    throw new Error("Forbidden: Student access required");
  }
  return user;
}