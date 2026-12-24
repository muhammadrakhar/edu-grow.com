/**
 * Optional Gemini TTS offline studio audio pre-generator (`npm run audio:generate`).
 * When GEMINI_API_KEY is set, generates cheerful, natural Indonesian studio voice clips
 * into `public/audio/` (with a valid 44-byte 24kHz 16-bit mono RIFF/WAV header) and updates
 * `public/audio/manifest.json`.
 *
 * Without pre-generated files, `src/lib/voice.ts` automatically selects the highest-ranked
 * Neural/Natural Web Speech voice with expressive cheerful prosody, replay & mute controls.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const KEY = process.env.GEMINI_API_KEY;
const VOICE = process.env.GEMINI_TTS_VOICE || 'Aoede'; // Cheerful, bright, natural voice ('Aoede' | 'Leda' | 'Puck')

if (!KEY) {
  console.log(
    'Set GEMINI_API_KEY untuk membuat klip suara studio Gemini TTS opsional. Tanpa ini, EduGrow memakai Neural Web Speech Ceria otomatis.',
  );
  process.exit(0);
}

/** Wrap raw 24kHz 16-bit signed mono PCM returned by Gemini TTS into a playable RIFF/WAV buffer. */
function pcmToWav(pcmBuffer, sampleRate = 24000, numChannels = 1, bitsPerSample = 16) {
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcmBuffer.length;
  const header = Buffer.alloc(44);

  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20); // AudioFormat = 1 (Linear PCM)
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmBuffer]);
}

function normalizeForTts(raw) {
  return raw
    .replace(/[’‘`]/g, "'")
    .replace(/Assalamu'?alaikum[!.,]?/gi, 'Assalaamu alaikum,')
    .replace(/\bBismilla+h\b/gi, 'Bismillaah')
    .replace(/\bAlhamdulilla+h\b/gi, 'Alhamdulillaah')
    .replace(/\bMa+syaa?\s*Allah\b/gi, 'Masya Awloh')
    .replace(/\bIn\s*syaa?\s*Allah\b/gi, 'Insya Awloh')
    .replace(/\bSubha+nallah\b/gi, 'Subhanawloh')
    .replace(/\bBa+rakallah\b/gi, 'Barokawloh')
    .replace(/\bAllahu\s*Akbar\b/gi, 'Awlohu Akbar')
    .replace(/\bAllah\b/gi, 'Awloh')
    .replace(/\bShalat\b|\bSalat\b/gi, 'Solat')
    .replace(/\bRakaat\b/gi, 'Rokaat')
    .replace(/\bEduGrow\b/gi, 'Edu Grou')
    .replace(/\bpraktek\b/gi, 'praktik')
    .replace(/\s+/g, ' ')
    .trim();
}

const PHRASES = [
  'Assalamu’alaikum! Selamat datang di Taman Belajar Islami EduGrow. Masuk akun dulu yuk untuk mulai berlatih!',
  'Salat Kids! Kita praktek gerakan salat langsung dari takbir sampai salam.',
  'Tahsin! Latihan makhraj dan sifat huruf hijaiyah agar bacaan makin fasih.',
  'Calistung Ceria! Ayo membaca, menulis di kanvas, dan berhitung bersama!',
  'Ngaji Kids! Nyalakan lentera bacaan hijaiyah bertahap.',
  'Modul Pembelajaran! Semua buku dan bahan ajar dari guru ada di sini.',
  'Selamat datang di Halaman Masjid Salat Kids! Pilih waktu salat, lalu kita praktik berurutan dari niat sampai salam.',
  'Selamat datang di Rumah Lentera Iqro! Nyalakan lentera bacaan bertahap dari huruf tunggal sampai bacaan panjang.',
  'MasyaAllah, hebat sekali!',
  'Alhamdulillah, pintar! Kamu berhasil!',
  'Yeay, betul! Terus semangat ya!',
  'Hampir tepat! Tidak apa-apa, ayo kita coba sekali lagi dengan semangat!',
];

const outDir = path.resolve('public/audio');
await fs.mkdir(outDir, { recursive: true });
const manifest = {};

for (let i = 0; i < PHRASES.length; i++) {
  const text = PHRASES[i];
  const spoken = normalizeForTts(text);
  const prompt = `Bacakan kalimat berikut dengan gaya kakak pendamping anak Muslim Indonesia yang ceria, hangat, natural, dan pelafalan Islami fasih (lafadz Allah/Awloh dibaca tebal tafkhim, salat dibaca solat, Assalamu alaikum lembut dan tidak terburu-buru): "${spoken}"`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: VOICE },
            },
          },
        },
      }),
    },
  );

  if (!res.ok) {
    console.warn(`Gagal membuat audio [${i + 1}/${PHRASES.length}]: HTTP ${res.status}`);
    continue;
  }

  const json = await res.json();
  const part = json?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
  if (part?.data) {
    const raw = Buffer.from(part.data, 'base64');
    const isAlreadyWav = raw.length > 4 && raw.subarray(0, 4).toString('ascii') === 'RIFF';
    const wav = isAlreadyWav ? raw : pcmToWav(raw, 24000);
    const file = `clip-${i + 1}.wav`;
    await fs.writeFile(path.join(outDir, file), wav);
    manifest[text] = `/audio/${file}`;
    console.log(`Tersimpan (${VOICE}): ${file} — "${text.slice(0, 42)}..."`);
  }
}

await fs.writeFile(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log('public/audio/manifest.json berhasil diperbarui!');
