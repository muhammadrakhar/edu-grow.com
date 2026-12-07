/**
 * Optional Gemini TTS offline audio pre-generator (`npm run audio:generate`).
 * When GEMINI_API_KEY is set, generates warm natural Indonesian voice clips into
 * `public/audio/` and updates `public/audio/manifest.json`. Without pre-generated
 * files, `src/lib/voice.ts` automatically picks the device's highest-quality
 * Neural/Natural Web Speech voice with full replay & mute controls.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const KEY = process.env.GEMINI_API_KEY;
if (!KEY) {
  console.log('Set GEMINI_API_KEY untuk membuat klip suara statis opsional. Tanpa ini, EduGrow memakai Neural Web Speech otomatis.');
  process.exit(0);
}

const PHRASES = [
  'Halo! Aku Kak Tunas. Kenalan dulu, yuk!',
  'Ini tas modulku. Pilih satu pelajaran, ya!',
  'Mau main apa di Pohon Calistung?',
  'Selamat datang di Masjid Kecil! Pilih waktu shalat, lalu kita praktik berurutan dari niat sampai salam.',
  'Selamat datang di Rumah Lentera Iqro! Nyalakan lentera bacaan bertahap dari huruf tunggal sampai bacaan panjang.',
  'Hebat sekali!',
  'Pintar! Kamu berhasil!',
  'Hampir! Coba sekali lagi, ya.',
];

const outDir = path.resolve('public/audio');
await fs.mkdir(outDir, { recursive: true });
const manifest = {};

for (let i = 0; i < PHRASES.length; i++) {
  const text = PHRASES[i];
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `Ucapkan dengan hangat, ceria, dan ramah untuk anak Indonesia: ${text}` }] }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
        },
      }),
    },
  );
  if (!res.ok) {
    console.warn(`Gagal membuat audio [${i}]:`, res.status);
    continue;
  }
  const json = await res.json();
  const b64 = json?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (b64) {
    const file = `clip-${i + 1}.wav`;
    await fs.writeFile(path.join(outDir, file), Buffer.from(b64, 'base64'));
    manifest[text] = `/audio/${file}`;
    console.log('Tersimpan:', file);
  }
}

await fs.writeFile(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log('manifest.json diperbarui.');
