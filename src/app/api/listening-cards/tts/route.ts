// src/app/api/listening-cards/tts/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { writeFile, mkdir, rename, readFile } from 'fs/promises';
import path from 'path';
// @ts-ignore
import { MsEdgeTTs, OUTPUT_FORMAT } from 'msedge-tts';

export async function POST(req: NextRequest) {
  try {
    const { text, cardId, voice = 'en-US-GuyNeural' } = await req.json();

    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { success: false, message: 'text is required' },
        { status: 400 }
      );
    }

    // ── Option A: ElevenLabs (if key exists) ───────────────────────────────
    if (process.env.ELEVENLABS_API_KEY) {
      const voiceId = process.env.ELEVENLABS_DEFAULT_VOICE ?? 'EXAVITQu4vr4xnSDxMaL';
      const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
        method: 'POST',
        headers: {
          'xi-api-key': process.env.ELEVENLABS_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          model_id: 'eleven_multilingual_v2',
          voice_settings: { stability: 0.5, similarity_boost: 0.75 },
        }),
      });

      if (res.ok) {
        const audioBuffer = Buffer.from(await res.arrayBuffer());
        const filename = `${cardId ?? Date.now()}.mp3`;
        const dir = path.join(process.cwd(), 'public', 'audio', 'listening-cards');
        await mkdir(dir, { recursive: true });
        await writeFile(path.join(dir, filename), audioBuffer);
        const audioUrl = `/audio/listening-cards/${filename}`;
        if (cardId) {
          await query(
            'UPDATE listening_cards SET audio_url = ? WHERE id = ?',
            [audioUrl, cardId]
          );
        }
        return NextResponse.json({ success: true, audioUrl, provider: 'elevenlabs' });
      }
    }

    // ── Option B: msedge-tts (FREE) ────────────────────────────────────────
    try {
      const tts = new MsEdgeTTS();
      await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);

      const dir = path.join(process.cwd(), 'public', 'audio', 'listening-cards');
      await mkdir(dir, { recursive: true });

      // ✅ FIX: toFile() saves as "audio.mp3" inside a subfolder named after your filename.
      // So we give it a temp folder, then read the file it creates and save it ourselves.
      const tempFolderName = `tmp_${Date.now()}`;
      const tempDir = path.join(dir, tempFolderName);
      await mkdir(tempDir, { recursive: true });

      await tts.toFile(tempDir, text);

      // It always saves as "audio.mp3" inside the folder we gave it
      const tempFilePath = path.join(tempDir, 'audio.mp3');

      // Read and move to our final filename
      const finalFilename = `${cardId ?? Date.now()}.mp3`;
      const finalPath = path.join(dir, finalFilename);
      await rename(tempFilePath, finalPath);

      // Clean up the temp folder
      const { rmdir } = await import('fs/promises');
      await rmdir(tempDir).catch(() => {}); // ignore if not empty

      const audioUrl = `/audio/listening-cards/${finalFilename}`;
      if (cardId) {
        await query(
          'UPDATE listening_cards SET audio_url = ? WHERE id = ?',
          [audioUrl, cardId]
        );
      }

      return NextResponse.json({ success: true, audioUrl, provider: 'edge-tts' });

    } catch (edgeErr) {
      console.warn('[TTS] msedge-tts failed, falling back to Web Speech:', edgeErr);
      return NextResponse.json({ success: true, provider: 'webspeech', text });
    }

  } catch (err) {
    console.error('[TTS API]', err);
    return NextResponse.json(
      { success: false, message: 'TTS failed' },
      { status: 500 }
    );
  }
}