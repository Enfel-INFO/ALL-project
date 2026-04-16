// src/app/api/courses/upload-image/route.ts
// Teacher uploads a course thumbnail image.
// Returns a public URL that can be stored in courses.thumbnail_url

import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
const MAX_SIZE_MB = 10;

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get('image') as File | null;
    const courseId = (form.get('courseId') as string | null) ?? 'general';

    if (!file) {
      return NextResponse.json({ success: false, message: 'No image file provided.' }, { status: 400 });
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { success: false, message: 'Invalid file type. Please use JPG, PNG, WebP, or GIF.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      return NextResponse.json(
        { success: false, message: `File too large. Maximum size is ${MAX_SIZE_MB}MB.` },
        { status: 400 }
      );
    }

    const ext = file.type.includes('jpeg') || file.type.includes('jpg') ? 'jpg'
              : file.type.includes('png')  ? 'png'
              : file.type.includes('webp') ? 'webp'
              : 'gif';

    const filename = `course-${courseId}-${Date.now()}.${ext}`;
    const dir = path.join(process.cwd(), 'public', 'uploads', 'courses');
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, filename), Buffer.from(await file.arrayBuffer()));

    const imageUrl = `/uploads/courses/${filename}`;

    return NextResponse.json({ success: true, imageUrl });
  } catch (err) {
    console.error('[Course Image Upload]', err);
    return NextResponse.json({ success: false, message: 'Upload failed. Please try again.' }, { status: 500 });
  }
}