"""
EduGrow Studio Audio & Authentic Qari Murottal Generator
1) Downloads authentic Qari Mishary Rashid Alafasy Murottal MP3s for Quranic verses
   (Al-Fatihah 1-7, Al-Ikhlas 1-4, Al-Kautsar 1-3, Basmalah) into public/audio/murottal/.
2) Uses Microsoft Edge Neural studio voices (id-ID-GadisNeural for lively cheerful Indonesian
   & ar-SA-ZariyahNeural for non-Quranic Salat dhikr, Doa Belajar, and Iqro drills).
3) Retries gracefully with gentle concurrency and writes public/audio/manifest.json.
"""
import asyncio
import hashlib
import json
import re
import urllib.request
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "audio"
MUROTTAL_DIR = OUT / "murottal"
ID_CERIA_DIR = OUT / "id-ceria"
ID_HANGAT_DIR = OUT / "id-hangat"
AR_DIR = OUT / "ar"

for d in (MUROTTAL_DIR, ID_CERIA_DIR, ID_HANGAT_DIR, AR_DIR):
    d.mkdir(parents=True, exist_ok=True)


def slug_hash(text: str) -> str:
    return hashlib.sha1(text.encode("utf-8")).hexdigest()[:12]


QURAN_VERSES = [
    ("001001", "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ"),
    ("001002", "اَلْحَمْدُ لِلّٰهِ رَبِّ الْعٰلَمِيْنَ"),
    ("001003", "الرَّحْمٰنِ الرَّحِيْمِ"),
    ("001004", "مٰلِكِ يَوْمِ الدِّيْنِ"),
    ("001005", "اِيَّاكَ نَعْبُدُ وَاِيَّاكَ نَسْتَعِيْنُ"),
    ("001006", "اِهْدِنَا الصِّرَاطَ الْمُسْتَقِيْمَ"),
    ("001007", "صِرَاطَ الَّذِيْنَ اَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوْبِ عَلَيْهِمْ وَلَا الضَّاۤلِّيْنَ"),
    ("112001", "قُلْ هُوَ اللّٰهُ اَحَدٌ"),
    ("112002", "اَللّٰهُ الصَّمَدُ"),
    ("112003", "لَمْ يَلِدْ وَلَمْ يُوْلَدْ"),
    ("112004", "وَلَمْ يَكُنْ لَّهٗ كُفُوًا اَحَدٌ"),
    ("108001", "اِنَّآ اَعْطَيْنٰكَ الْكَوْثَرَ"),
    ("108002", "فَصَلِّ لِرَبِّكَ وَانْحَرْ"),
    ("108003", "اِنَّ شَانِئَكَ هُوَ الْاَبْتَرُ"),
]

SURAH_SEQUENCES = {
    " . ".join(v[1] for v in QURAN_VERSES[0:7]): [f"/audio/murottal/{v[0]}.mp3" for v in QURAN_VERSES[0:7]],
    " . ".join(v[1] for v in QURAN_VERSES[7:11]): [f"/audio/murottal/{v[0]}.mp3" for v in QURAN_VERSES[7:11]],
    " . ".join(v[1] for v in QURAN_VERSES[11:14]): [f"/audio/murottal/{v[0]}.mp3" for v in QURAN_VERSES[11:14]],
}


def download_murottal():
    for code, _ar in QURAN_VERSES:
        dest = MUROTTAL_DIR / f"{code}.mp3"
        if dest.exists() and dest.stat().st_size > 2000:
            continue
        url = f"https://everyayah.com/data/Alafasy_128kbps/{code}.mp3"
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=20) as resp:
            dest.write_bytes(resp.read())


ID_HANGAT_ONLY = [
    "Assalamu’alaikum, mode suara hangat dan lembut siap menemani belajar.",
]

ID_PHRASES = [
    "Yeay! Mode suara ceria aktif! Ayo kita belajar dengan semangat!",
    "Assalamu’alaikum! Selamat datang di Taman Belajar Islami EduGrow! Masuk akun dulu yuk supaya kita bisa mulai bermain dan belajar!",
    "Calistung Ceria! Ayo membaca, menulis di kanvas, dan berhitung bersama!",
    "Salat Kids! Kita praktek gerakan salat langsung dari takbir sampai salam.",
    "Ngaji Kids! Nyalakan lentera bacaan hijaiyah bertahap.",
    "Modul Pembelajaran! Semua buku dan bahan ajar dari guru ada di sini.",
    "Mau latihan apa hari ini? Pilih salah satu permainan Calistung!",
    "Baca", "Tulis", "Hitung",
    "Huruf A, Apel!", "Huruf I, Ikan!", "Huruf U, Udang!",
    "Angka satu!", "Angka dua!", "Angka tiga!",
    "Mode bicara dengan mikrofon aktif!",
    "Mode papan ketik aktif!",
    "Mode tulis di kanvas aktif!",
    "Tulis dulu jawabanmu di kanvas, ya.",
    "Ayo tulis lagi pelan-pelan.",
    "Kak Zidan belum dengar. Coba bicara lebih dekat, ya.",
    "Mikrofonnya belum bisa dipakai. Coba mengetik atau menulis, ya.",
    "Ada berapa gambarnya? Ayo hitung bersama!",
    "Coba baca kata ini. Sentuh suku katanya kalau mau dengar.",
    "Ada suku kata yang hilang. Kata apa ini?",
    "MasyaAllah, hebat sekali!",
    "Alhamdulillah, pintar! Kamu berhasil!",
    "Yeay, betul sekali! Keren!",
    "Barakallah, jawabanmu tepat! Terus semangat ya!",
    "Hore, mantap sekali sahabat pintar!",
    "Hampir tepat! Yuk kita coba sekali lagi dengan semangat!",
    "Tidak apa-apa, ayo coba lagi pelan-pelan ya!",
    "Sedikit lagi berhasil! Dengarkan baik-baik yuk!",
    *[f"Ini {w}. Huruf depannya apa?" for w in ["bola","buku","sapi","topi","kuda","roti","susu","ikan","apel","kaki","gajah","pisang","kelinci","sepatu","jeruk"]],
    *[f"Dengarkan, lalu tulis: {w}." for w in ["bola","buku","sapi","topi","kuda","roti","susu","ikan","apel","kaki","gajah","pisang","kelinci","sepatu","jeruk"]],
    *[f"Ayo tulis angka {nw}." for nw in ["satu","dua","tiga","empat","lima","enam","tujuh","delapan","sembilan"]],
    *[f"Ayo tulis huruf {ch}." for ch in "abcdeikmostu"],
    "Selamat datang di Halaman Masjid Salat Kids! Pilih waktu salat di bawah, lalu kita praktik berurutan dari niat sampai salam.",
    "Salat Subuh, 2 rakaat.", "Salat Dzuhur, 4 rakaat.", "Salat Ashar, 4 rakaat.", "Salat Maghrib, 3 rakaat.", "Salat Isya, 4 rakaat.",
    # Rakaat 1 specific niat & takbir
    "Rakaat 1. Berdiri dan niat. Berdiri tegak menghadap kiblat. Ucapkan niat di dalam hati: Aku niat salat Subuh dua rakaat karena Allah.",
    "Rakaat 1. Berdiri dan niat. Berdiri tegak menghadap kiblat. Ucapkan niat di dalam hati: Aku niat salat Dzuhur empat rakaat karena Allah.",
    "Rakaat 1. Berdiri dan niat. Berdiri tegak menghadap kiblat. Ucapkan niat di dalam hati: Aku niat salat Ashar empat rakaat karena Allah.",
    "Rakaat 1. Berdiri dan niat. Berdiri tegak menghadap kiblat. Ucapkan niat di dalam hati: Aku niat salat Maghrib tiga rakaat karena Allah.",
    "Rakaat 1. Berdiri dan niat. Berdiri tegak menghadap kiblat. Ucapkan niat di dalam hati: Aku niat salat Isya empat rakaat karena Allah.",
    "Rakaat 1. Takbiratul ihram. Angkat kedua tangan sejajar telinga, lalu ucapkan:",
    # Core Salat steps across Rakaat 1..4
    *[
        f"Rakaat {rk}. {name}. {guide}"
        for rk in range(1, 5)
        for name, guide in [
            ("Membaca Al-Fatihah", "Tangan kanan di atas tangan kiri di depan dada. Baca Al-Fatihah:"),
            ("Rukuk", "Membungkuk, tangan memegang lutut, punggung lurus. Baca tiga kali:"),
            ("I’tidal", "Bangun dari rukuk sampai berdiri tegak, lalu baca:"),
            ("Sujud", "Dahi, hidung, kedua telapak tangan, lutut, dan ujung kaki menempel. Baca tiga kali:"),
            ("Duduk di antara dua sujud", "Duduk dengan tenang, lalu baca:"),
            ("Sujud kedua", "Sujud lagi dengan tenang. Baca tiga kali:"),
        ]
    ],
    *[f"Rakaat {rk}. Membaca surat pendek. Lanjutkan dengan surat pendek:" for rk in (1, 2)],
    *[f"Rakaat {rk}. Berdiri untuk rakaat ke-{rk}. Bangun sambil mengucapkan takbir." for rk in (2, 3, 4)],
    "Rakaat 2. Tasyahud awal. Duduk tasyahud dan baca:",
    *[
        f"Rakaat {rk}. {name}. {guide}"
        for rk in (2, 3, 4)
        for name, guide in [
            ("Tasyahud akhir", "Duduk tasyahud akhir. Baca tasyahud:"),
            ("Shalawat", "Lanjutkan dengan shalawat:"),
            ("Salam ke kanan", "Tengokkan kepala ke kanan sambil mengucapkan:"),
            ("Salam ke kiri", "Lalu tengokkan kepala ke kiri:"),
        ]
    ],
    *[f"Alhamdulillah, MasyaAllah hebat sekali! Salat {name} selesai tuntas dari niat sampai salam. Ini raport bintangmu!" for name in ["Subuh","Dzuhur","Ashar","Maghrib","Isya"]],
    "Selamat datang di Rumah Lentera Iqro! Sentuh batu permata huruf di atas atau pilih tahap lenteramu!",
    "Tahap 1 · Langkah Pertama Fathah. Buka mulut sedikit dan baca pendek satu ketukan saja, jangan dipanjangkan ya!",
    "Tahap 2 · Rahasia Titik Kembar. Bentuk hurufnya mirip! Yuk perhatikan letak titiknya supaya tidak tertukar.",
    "Tahap 3 · Kereta Huruf Sambung. Huruf hijaiyah suka bergandengan tangan! Ingat titiknya tetap sama walau tangannya menyambung.",
    "Tahap 4 · Tiga Nada Harakat (A · I · U). Garis di atas bunyinya A, garis di bawah bunyinya I, tanda kecil seperti pita di atas bunyinya U!",
    "Tahap 5 · Ayunan Panjang & Tanwin. Kalau ada Alif, Ya sukun, atau Wawu sukun menemani, ayunkan suaramu 2 ketukan. Garis kembar di ujung berbunyi N!",
    "Hebat! Sekarang giliranmu membaca dan menyalin hurufnya ya.",
    "Wah suaramu sudah terekam! Tekan putar untuk mendengarkan bacaanmu.",
    "Mikrofon belum diizinkan. Tidak apa-apa, kamu tetap bisa mengaji langsung bersama ayah atau bunda!",
    "Posisimu sudah siap! Sekarang klik Cek Gerakanku!",
]

AR_PHRASES = [
    "رَبِّ زِدْنِي عِلْمًا وَارْزُقْنِي فَهْمًا",
    "اللّٰهُ أَكْبَرُ",
    "سُبْحَانَ رَبِّيَ الْعَظِيْمِ",
    "سَمِعَ اللّٰهُ لِمَنْ حَمِدَهُ",
    "رَبَّنَا لَكَ الْحَمْدُ",
    "سَمِعَ اللّٰهُ لِمَنْ حَمِدَهُ . رَبَّنَا لَكَ الْحَمْدُ",
    "سُبْحَانَ رَبِّيَ الْاَعْلٰى",
    "رَبِّ اغْفِرْ لِيْ وَارْحَمْنِيْ وَاجْبُرْنِيْ وَارْفَعْنِيْ وَارْزُقْنِيْ وَاهْدِنِيْ وَعَافِنِيْ وَاعْفُ عَنِّيْ",
    "اَلتَّحِيَّاتُ لِلّٰهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ",
    "اَلسَّلَامُ عَلَيْكَ اَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ",
    "اَلسَّلَامُ عَلَيْنَا وَعَلٰى عِبَادِ اللّٰهِ الصَّالِحِيْنَ",
    "اَشْهَدُ اَنْ لَا اِلٰهَ اِلَّا اللّٰهُ وَاَشْهَدُ اَنَّ مُحَمَّدًا رَسُوْلُ اللّٰهِ",
    "اَلتَّحِيَّاتُ لِلّٰهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ . اَلسَّلَامُ عَلَيْكَ اَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ . اَلسَّلَامُ عَلَيْنَا وَعَلٰى عِبَادِ اللّٰهِ الصَّالِحِيْنَ . اَشْهَدُ اَنْ لَا اِلٰهَ اِلَّا اللّٰهُ وَاَشْهَدُ اَنَّ مُحَمَّدًا رَسُوْلُ اللّٰهِ",
    "اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ وَعَلٰى اٰلِ مُحَمَّدٍ",
    "اَلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ",
    # Iqro tiles & drills
    "اَ", "بَ", "تَ", "ثَ", "جَ", "حَ", "خَ", "دَ", "ذَ", "رَ", "زَ", "سَ",
    "بَتَ", "تَبَ", "كَتَبَ", "فَتَحَ", "نَصَرَ",
    "بَ بِ بُ", "تَ تِ تُ", "كُتِبَ", "رُسُلُ", "حُمِدَ",
    "بَا", "بِيْ", "بُوْ", "كِتَابٌ", "سَلَامٌ", "عَلِيْمٌ",
    "اَ بَ تَ", "بَ تَ ثَ", "تَ اَ ثَ بَ",
    "جَ حَ خَ", "دَ ذَ رَ زَ", "جَ رَ خَ زَ",
    "بَتَ تَبَ", "كَتَبَ فَتَحَ",
    "كُتِبَ حُمِدَ", "سَمِعَ رُسُلُ",
    "بَا بِيْ بُوْ", "كِتَابٌ سَلَامٌ",
]


def prep_id_text(text: str) -> str:
    t = re.sub(r"[۞✦✧★☆→←↔·•]", " ", text)
    # Natural Indonesian orthography so id-ID-GadisNeural says Assalamualaikum smoothly without robotic syllable breaks
    t = re.sub(r"Assalamu[’'`]?alaikum", "Assalamualaikum", t, flags=re.I)
    t = re.sub(r"Masya\s*Allah", "Masya Allah", t, flags=re.I)
    t = re.sub(r"\bBarakallah\b", "Barokalloh", t, flags=re.I)
    t = re.sub(r"\s+", " ", t).strip()
    return t


async def gen_clip(sem: asyncio.Semaphore, spoken: str, voice: str, rate: str, pitch: str, dest: Path):
    if dest.exists() and dest.stat().st_size > 800:
        return True
    for attempt in range(3):
        try:
            async with sem:
                comm = edge_tts.Communicate(spoken, voice, rate=rate, pitch=pitch)
                await comm.save(str(dest))
                await asyncio.sleep(0.15)
            return dest.exists() and dest.stat().st_size > 800
        except Exception as err:
            await asyncio.sleep(0.8 * (attempt + 1))
            if attempt == 2:
                print(f"Lewati [{dest.name}]: {err}", flush=True)
    return False


async def main():
    download_murottal()
    sem = asyncio.Semaphore(3)

    unique_id = list(dict.fromkeys(ID_PHRASES))
    unique_ar = list(dict.fromkeys(AR_PHRASES))

    tasks = []
    id_jobs = []
    for txt in unique_id:
        h = slug_hash(txt)
        dest = ID_CERIA_DIR / f"{h}.mp3"
        id_jobs.append((txt, dest))
        tasks.append(gen_clip(sem, prep_id_text(txt), "id-ID-GadisNeural", "+7%", "+5Hz", dest))

    hangat_jobs = []
    for txt in ID_HANGAT_ONLY:
        h = slug_hash(txt)
        dest = ID_HANGAT_DIR / f"{h}.mp3"
        hangat_jobs.append((txt, dest))
        tasks.append(gen_clip(sem, prep_id_text(txt), "id-ID-GadisNeural", "-3%", "+0Hz", dest))

    ar_jobs = []
    # First 15 AR items are Salat dhikr & Doa Belajar -> warm dignified Ustadz voice (ar-SA-HamedNeural)
    # Remaining items are Iqro letters/drills -> clear, steady pronunciation (ar-SA-ZariyahNeural)
    for idx, txt in enumerate(unique_ar):
        h = slug_hash(txt)
        dest = AR_DIR / f"{h}.mp3"
        ar_jobs.append((txt, dest))
        ar_voice = "ar-SA-HamedNeural" if idx < 15 else "ar-SA-ZariyahNeural"
        tasks.append(gen_clip(sem, txt, ar_voice, "-15%", "+0Hz", dest))

    print(f"Memproses {len(tasks)} klip studio (cache dilewati otomatis)...", flush=True)
    await asyncio.gather(*tasks)

    manifest_murottal = {}
    for code, ar in QURAN_VERSES:
        if (MUROTTAL_DIR / f"{code}.mp3").exists():
            manifest_murottal[ar] = f"/audio/murottal/{code}.mp3"
    for seq_key, files in SURAH_SEQUENCES.items():
        manifest_murottal[seq_key] = files

    manifest_ceria = {txt: f"/audio/id-ceria/{dest.name}" for txt, dest in id_jobs if dest.exists() and dest.stat().st_size > 800}
    manifest_hangat = {txt: f"/audio/id-hangat/{dest.name}" for txt, dest in hangat_jobs if dest.exists() and dest.stat().st_size > 800}
    manifest_ar = {txt: f"/audio/ar/{dest.name}" for txt, dest in ar_jobs if dest.exists() and dest.stat().st_size > 800}

    manifest = {
        "murottal": manifest_murottal,
        "ceria": manifest_ceria,
        "hangat": manifest_hangat,
        "ar": manifest_ar,
    }
    manifest_json = json.dumps(manifest, ensure_ascii=False, indent=2)
    (OUT / "manifest.json").write_text(manifest_json, encoding="utf-8")
    src_data = ROOT / "src" / "data"
    src_data.mkdir(parents=True, exist_ok=True)
    (src_data / "audioManifest.json").write_text(manifest_json, encoding="utf-8")
    print(f"Selesai! Murottal: {len(manifest_murottal)}, ID Ceria: {len(manifest_ceria)}, Hangat: {len(manifest_hangat)}, Doa/Iqro: {len(manifest_ar)}", flush=True)


if __name__ == "__main__":
    asyncio.run(main())
