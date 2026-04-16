// src/app/api/listening-cards/upload/route.ts
// Teacher uploads their own audio file (mp3/wav/ogg/webm).

import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

const ALLOWED_TYPES = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/webm', 'audio/mp4'];
const MAX_SIZE_MB = 50;

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get('audio') as File | null;
    const cardId = form.get('cardId') as string | null;
    const courseId = form.get('courseId') as string | null;

    if (!file) return NextResponse.json({ success: false, message: 'No file' }, { status: 400 });
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({ success: false, message: 'Invalid file type. Use mp3, wav, ogg, or webm.' }, { status: 400 });
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      return NextResponse.json({ success: false, message: `File too large. Max ${MAX_SIZE_MB}MB.` }, { status: 400 });
    }

    const ext = file.type.includes('mpeg') ? 'mp3'
              : file.type.includes('wav')  ? 'wav'
              : file.type.includes('ogg')  ? 'ogg'
              : 'webm';

    const filename = `${cardId ?? Date.now()}.${ext}`;
    const folder = courseId ?? 'general';
    const dir = path.join(process.cwd(), 'public', 'audio', 'listening-cards', folder);
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, filename), Buffer.from(await file.arrayBuffer()));

    const audioUrl = `/audio/listening-cards/${folder}/${filename}`;

    if (cardId) {
      await query(
        'UPDATE listening_cards SET audio_url = ?, audio_source = ? WHERE id = ?',
        [audioUrl, 'upload', cardId]
      );
    }

    return NextResponse.json({ success: true, audioUrl });
  } catch (err) {
    console.error('[Upload API]', err);
    return NextResponse.json({ success: false, message: 'Upload failed' }, { status: 500 });
  }
}