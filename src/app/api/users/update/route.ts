import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, fullName, avatar } = body;

    if (!userId) {
      return NextResponse.json({ success: false, message: "Missing userId" }, { status: 400 });
    }

    // تحديث الاسم والصورة
    await query(
      `UPDATE users 
       SET full_name = COALESCE(?, full_name), 
           profile_picture = COALESCE(?, profile_picture) 
       WHERE id = ?`,
      [fullName || null, avatar || null, userId]
    );

    return NextResponse.json({ 
      success: true, 
      message: "Profile updated successfully",
      // نرجعو الصورة باش الـ Frontend يتأكد
      profilePicture: avatar 
    });

  } catch (error) {
    console.error("Update error:", error);
    return NextResponse.json({ 
      success: false, 
      message: "Server error" 
    }, { status: 500 });
  }
}