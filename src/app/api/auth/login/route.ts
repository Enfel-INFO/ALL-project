import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export async function POST(request: NextRequest) {
  try {
    const body: any = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json({ success: false, message: "Email and password required" }, { status: 400 });
    }

    // 1. كنبحثو على المستخدم
    const users: any[] = await query("SELECT * FROM users WHERE email = ?", [email]);

    if (users.length === 0) {
      return NextResponse.json({ success: false, message: "User not found" }, { status: 401 });
    }

    const user: any = users[0];

    // 2. نتأكدو من الباسوورد
    // الإصلاح هنا: بدلنا user.password بـ user.password_hash
    if (!user.password_hash) {
        return NextResponse.json({ success: false, message: "Password not set in DB" }, { status: 500 });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    
    if (!isMatch) {
      return NextResponse.json({ success: false, message: "Invalid password" }, { status: 401 });
    }

    // 3. نصاوبو الـ Token
    const secret = process.env.JWT_SECRET || "secret";
    const token = jwt.sign({ userId: user.id, role: user.role }, secret, { expiresIn: "7d" });

    // 4. نرجعو البيانات
    return NextResponse.json({
      success: true,
      user: {
        userId: String(user.id),
        fullName: String(user.full_name || ""),
        email: String(user.email),
        role: String(user.role),
        profilePicture: String(user.profile_picture || ""),
      },
      token,
    });

  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}