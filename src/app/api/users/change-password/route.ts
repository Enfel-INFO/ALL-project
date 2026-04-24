// src/app/api/users/change-password/route.ts
import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import bcrypt from "bcrypt";

export async function PATCH(req: NextRequest) {
  try {
    const { userId, currentPass, newPass } = await req.json();
    if (!userId || !currentPass || !newPass)
      return NextResponse.json({ success: false, message: "Missing fields" }, { status: 400 });

    const rows = await query<any[]>(`SELECT password FROM users WHERE id = ?`, [userId]);
    if (!rows.length)
      return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });

    const valid = await bcrypt.compare(currentPass, rows[0].password);
    if (!valid)
      return NextResponse.json({ success: false, message: "Current password is incorrect" }, { status: 401 });

    const hashed = await bcrypt.hash(newPass, 10);
    await query(`UPDATE users SET password = ? WHERE id = ?`, [hashed, userId]);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}