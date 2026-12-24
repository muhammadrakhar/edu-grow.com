"""
EduGrow Studio Audio & Authentic Qari Murottal Generator
1) Downloads authentic Qari Mishary Rashid Alafasy Murottal MP3s for Quranic verses
   (Al-Fatihah 1-7, Al-Ikhlas 1-4, Al-Kautsar 1-3, Basmalah) into public/audio/murottal/.
2) Uses ar-SA-HamedNeural with Tajwid/Waqf-corrected Arabic endings for Salat dhikr & prayers,
   ar-SA-ZariyahNeural for Iqro letters/drills, and id-ID-GadisNeural for cheerful Indonesian.
3) Writes public/audio/manifest.json and src/data/audioManifest.json.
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
    "Suaramu belum terdengar jelas. Coba bicara lebih dekat, ya.",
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
    # Rakaat 1 Niat, Takbir & Doa Iftitah
    "Rakaat 1. Berdiri dan niat. Berdiri tegak menghadap kiblat. Ucapkan niat di dalam hati: Aku niat salat Subuh dua rakaat karena Allah.",
    "Rakaat 1. Berdiri dan niat. Berdiri tegak menghadap kiblat. Ucapkan niat di dalam hati: Aku niat salat Dzuhur empat rakaat karena Allah.",
    "Rakaat 1. Berdiri dan niat. Berdiri tegak menghadap kiblat. Ucapkan niat di dalam hati: Aku niat salat Ashar empat rakaat karena Allah.",
    "Rakaat 1. Berdiri dan niat. Berdiri tegak menghadap kiblat. Ucapkan niat di dalam hati: Aku niat salat Maghrib tiga rakaat karena Allah.",
    "Rakaat 1. Berdiri dan niat. Berdiri tegak menghadap kiblat. Ucapkan niat di dalam hati: Aku niat salat Isya empat rakaat karena Allah.",
    "Rakaat 1. Takbiratul ihram. Angkat kedua tangan sejajar telinga, lalu ucapkan:",
    "Rakaat 1. Doa Iftitah. Letakkan tangan kanan di atas tangan kiri di dada, lalu baca Doa Iftitah:",
    # Core Salat steps across Rakaat 1..4
    *[
        f"Rakaat {rk}. {name}. {guide}"
        for rk in range(1, 5)
        for name, guide in [
            ("Membaca Al-Fatihah", "Tetap bersedekap dengan tenang, lalu baca Surat Al-Fatihah:"),
            ("Rukuk", "Membungkuk, tangan memegang lutut, punggung lurus. Baca tiga kali:"),
            ("I’tidal", "Bangun dari rukuk sampai berdiri tegak, lalu baca:"),
            ("Sujud", "Dahi, hidung, kedua telapak tangan, lutut, dan ujung kaki menempel. Baca tiga kali:"),
            ("Duduk di antara dua sujud", "Duduk dengan tenang, lalu baca:"),
            ("Sujud kedua", "Sujud lagi dengan tenang. Baca tiga kali:"),
        ]
    ],
    *[f"Rakaat {rk}. Membaca surat pendek. Lanjutkan dengan surat pendek:" for rk in (1, 2)],
    *[f"Rakaat {rk}. Berdiri untuk rakaat ke-{rk}. Bangun sambil mengucapkan takbir." for rk in (2, 3, 4)],
    "Rakaat 2. Tasyahud awal. Duduk tasyahud awal dengan jari telunjuk kanan menunjuk saat syahadat:",
    *[
        f"Rakaat {rk}. {name}. {guide}"
        for rk in (2, 3, 4)
        for name, guide in [
            ("Tasyahud akhir", "Duduk tasyahud akhir. Baca bacaan tasyahud:"),
            ("Shalawat Ibrahimiyah", "Lanjutkan dengan membaca Shalawat Ibrahimiyah:"),
            ("Salam ke kanan", "Tengokkan kepala ke kanan sambil mengucapkan salam:"),
            ("Salam ke kiri", "Lalu tengokkan kepala ke kiri sambil mengucapkan salam:"),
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
    # Tahsin lesson intros & titles
    "Makhraj Tenggorokan (Al-Halq). Yuk kenali huruf tenggorokan! Rasakan aliran udara halus dari leher tanpa tergesa-gesa.",
    "Makhraj Lidah (Al-Lisan). Sekarang kita melatih ketepatan lidah pada huruf Qaf, Shad, dan Dzal!",
    "Makhraj Bibir (Asy-Syafatan). Huruf bibir paling seru dilatih sambil melihat gerakan bibir kita sendiri!",
    "Sifat Huruf: Qalqalah & Hams. Ingat lima huruf Qalqalah yang memantul saat sukun: Ba, Jim, Dal, Tho, dan Qaf!",
]

# Arabic prayer readings: (display_key_matching_shalat_ts, waqf_tts_text_for_correct_tajwid)
PRAYER_AR_PAIRS = [
    # Doa Belajar
    ("رَبِّ زِدْنِي عِلْمًا وَارْزُقْنِي فَهْمًا", "رَبِّ زِدْنِي عِلْمًا وَارْزُقْنِي فَهْمَا"),
    # Niat 5 waktu
    ("اُصَلِّيْ فَرْضَ الصُّبْحِ رَكْعَتَيْنِ مُسْتَقْبِلَ الْقِبْلَةِ اَدَاءً لِلّٰهِ تَعَالٰى", "أُصَلِّي فَرْضَ الصُّبْحِ رَكْعَتَيْنِ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلّٰهِ تَعَالٰى"),
    ("اُصَلِّيْ فَرْضَ الظُّهْرِ اَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ اَدَاءً لِلّٰهِ تَعَالٰى", "أُصَلِّي فَرْضَ الظُّهْرِ أَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلّٰهِ تَعَالٰى"),
    ("اُصَلِّيْ فَرْضَ الْعَصْرِ اَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ اَدَاءً لِلّٰهِ تَعَالٰى", "أُصَلِّي فَرْضَ الْعَصْرِ أَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلّٰهِ تَعَالٰى"),
    ("اُصَلِّيْ فَرْضَ الْمَغْرِبِ ثَلَاثَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ اَدَاءً لِلّٰهِ تَعَالٰى", "أُصَلِّي فَرْضَ الْمَغْرِبِ ثَلَاثَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلّٰهِ تَعَالٰى"),
    ("اُصَلِّيْ فَرْضَ الْعِشَاءِ اَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ اَدَاءً لِلّٰهِ تَعَالٰى", "أُصَلِّي فَرْضَ الْعِشَاءِ أَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ أَدَاءً لِلّٰهِ تَعَالٰى"),
    # Takbir
    ("اللّٰهُ أَكْبَرُ", "اللّٰهُ أَكْبَرْ"),
    # Doa Iftitah lines & full sequence
    ("اَللّٰهُ اَكْبَرُ كَبِيْرًا وَالْحَمْدُ لِلّٰهِ كَثِيْرًا وَسُبْحَانَ اللّٰهِ بُكْرَةً وَاَصِيْلًا", "اَللّٰهُ أَكْبَرُ كَبِيرًا، وَالْحَمْدُ لِلّٰهِ كَثِيرًا، وَسُبْحَانَ اللّٰهِ بُكْرَةً وَأَصِيلَا"),
    ("اِنِّيْ وَجَّهْتُ وَجْهِيَ لِلَّذِيْ فَطَرَ السَّمٰوٰتِ وَالْاَرْضَ حَنِيْفًا مُسْلِمًا وَمَا اَنَا مِنَ الْمُشْرِكِيْنَ", "إِنِّي وَجَّهْتُ وَجْهِيَ لِلَّذِي فَطَرَ السَّمَاوَاتِ وَالْأَرْضَ حَنِيفًا مُسْلِمًا وَمَا أَنَا مِنَ الْمُشْرِكِينْ"),
    ("اِنَّ صَلَاتِيْ وَنُسُكِيْ وَمَحْيَايَ وَمَمَاتِيْ لِلّٰهِ رَبِّ الْعٰلَمِيْنَ لَا شَرِيْكَ لَهُ وَبِذٰلِكَ اُمِرْتُ وَاَنَا مِنَ الْمُسْلِمِيْنَ", "إِنَّ صَلَاتِي وَنُسُكِي وَمَحْيَايَ وَمَمَاتِي لِلّٰهِ رَبِّ الْعَالَمِينْ، لَا شَرِيكَ لَهُ وَبِذٰلِكَ أُمِرْتُ وَأَنَا مِنَ الْمُسْلِمِينْ"),
    (
        "اَللّٰهُ اَكْبَرُ كَبِيْرًا وَالْحَمْدُ لِلّٰهِ كَثِيْرًا وَسُبْحَانَ اللّٰهِ بُكْرَةً وَاَصِيْلًا . اِنِّيْ وَجَّهْتُ وَجْهِيَ لِلَّذِيْ فَطَرَ السَّمٰوٰتِ وَالْاَرْضَ حَنِيْفًا مُسْلِمًا وَمَا اَنَا مِنَ الْمُشْرِكِيْنَ . اِنَّ صَلَاتِيْ وَنُسُكِيْ وَمَحْيَايَ وَمَمَاتِيْ لِلّٰهِ رَبِّ الْعٰلَمِيْنَ لَا شَرِيْكَ لَهُ وَبِذٰلِكَ اُمِرْتُ وَاَنَا مِنَ الْمُسْلِمِيْنَ",
        "اَللّٰهُ أَكْبَرُ كَبِيرًا، وَالْحَمْدُ لِلّٰهِ كَثِيرًا، وَسُبْحَانَ اللّٰهِ بُكْرَةً وَأَصِيلَا. إِنِّي وَجَّهْتُ وَجْهِيَ لِلَّذِي فَطَرَ السَّمَاوَاتِ وَالْأَرْضَ حَنِيفًا مُسْلِمًا وَمَا أَنَا مِنَ الْمُشْرِكِينْ. إِنَّ صَلَاتِي وَنُسُكِي وَمَحْيَايَ وَمَمَاتِي لِلّٰهِ رَبِّ الْعَالَمِينْ، لَا شَرِيكَ لَهُ وَبِذٰلِكَ أُمِرْتُ وَأَنَا مِنَ الْمُسْلِمِينْ",
    ),
    # Rukuk & Sujud (dengan waqf sukun)
    ("سُبْحَانَ رَبِّيَ الْعَظِيْمِ وَبِحَمْدِهِ", "سُبْحَانَ رَبِّيَ الْعَظِيمِ وَبِحَمْدِهْ"),
    ("سُبْحَانَ رَبِّيَ الْاَعْلٰى وَبِحَمْدِهِ", "سُبْحَانَ رَبِّيَ الْأَعْلَى وَبِحَمْدِهْ"),
    # I'tidal
    ("سَمِعَ اللّٰهُ لِمَنْ حَمِدَهُ", "سَمِعَ اللّٰهُ لِمَنْ حَمِدَهْ"),
    ("رَبَّنَا وَلَكَ الْحَمْدُ مِلْءَ السَّمٰوٰتِ وَمِلْءَ الْاَرْضِ وَمِلْءَ مَا شِئْتَ مِنْ شَيْءٍ بَعْدُ", "رَبَّنَا وَلَكَ الْحَمْدْ، مِلْءَ السَّمَاوَاتِ وَمِلْءَ الْأَرْضِ وَمِلْءَ مَا شِئْتَ مِنْ شَيْءٍ بَعْدْ"),
    (
        "سَمِعَ اللّٰهُ لِمَنْ حَمِدَهُ . رَبَّنَا وَلَكَ الْحَمْدُ مِلْءَ السَّمٰوٰتِ وَمِلْءَ الْاَرْضِ وَمِلْءَ مَا شِئْتَ مِنْ شَيْءٍ بَعْدُ",
        "سَمِعَ اللّٰهُ لِمَنْ حَمِدَهْ. رَبَّنَا وَلَكَ الْحَمْدْ، مِلْءَ السَّمَاوَاتِ وَمِلْءَ الْأَرْضِ وَمِلْءَ مَا شِئْتَ مِنْ شَيْءٍ بَعْدْ",
    ),
    # Duduk di antara dua sujud
    ("رَبِّ اغْفِرْ لِيْ وَارْحَمْنِيْ وَاجْبُرْنِيْ وَارْفَعْنِيْ وَارْزُقْنِيْ وَاهْدِنِيْ وَعَافِنِيْ وَاعْفُ عَنِّيْ", "رَبِّ اغْفِرْ لِي، وَارْحَمْنِي، وَاجْبُرْنِي، وَارْفَعْنِي، وَارْزُقْنِي، وَاهْدِنِي، وَعَافِنِي، وَاعْفُ عَنِّي"),
    # Tasyahud Awal & Akhir + Shalawat Ibrahimiyah
    ("اَلتَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلّٰهِ", "اَلتَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلّٰهْ"),
    ("اَلسَّلَامُ عَلَيْكَ اَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ", "اَلسَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهْ"),
    ("اَلسَّلَامُ عَلَيْنَا وَعَلٰى عِبَادِ اللّٰهِ الصَّالِحِيْنَ", "اَلسَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللّٰهِ الصَّالِحِينْ"),
    ("اَشْهَدُ اَنْ لَا اِلٰهَ اِلَّا اللّٰهُ وَاَشْهَدُ اَنَّ مُحَمَّدًا رَسُوْلُ اللّٰهِ", "أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللّٰهْ"),
    ("اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ وَعَلٰى اٰلِ مُحَمَّدٍ", "اَللّٰهُمَّ صَلِّ عَلَى مُحَمَّدٍ، وَعَلَى آلِ مُحَمَّدْ"),
    (
        "اَلتَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلّٰهِ . اَلسَّلَامُ عَلَيْكَ اَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ . اَلسَّلَامُ عَلَيْنَا وَعَلٰى عِبَادِ اللّٰهِ الصَّالِحِيْنَ . اَشْهَدُ اَنْ لَا اِلٰهَ اِلَّا اللّٰهُ وَاَشْهَدُ اَنَّ مُحَمَّدًا رَسُوْلُ اللّٰهِ . اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ وَعَلٰى اٰلِ مُحَمَّدٍ",
        "اَلتَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلّٰهْ. اَلسَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهْ. اَلسَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللّٰهِ الصَّالِحِينْ. أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللّٰهْ. اَللّٰهُمَّ صَلِّ عَلَى مُحَمَّدٍ، وَعَلَى آلِ مُحَمَّدْ",
    ),
    (
        "اَلتَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلّٰهِ . اَلسَّلَامُ عَلَيْكَ اَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ . اَلسَّلَامُ عَلَيْنَا وَعَلٰى عِبَادِ اللّٰهِ الصَّالِحِيْنَ . اَشْهَدُ اَنْ لَا اِلٰهَ اِلَّا اللّٰهُ وَاَشْهَدُ اَنَّ مُحَمَّدًا رَسُوْلُ اللّٰهِ",
        "اَلتَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلّٰهْ. اَلسَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهْ. اَلسَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللّٰهِ الصَّالِحِينْ. أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللّٰهْ",
    ),
    ("كَمَا صَلَّيْتَ عَلٰى اِبْرَاهِيْمَ وَعَلٰى اٰلِ اِبْرَاهِيْمَ", "كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمْ"),
    ("وَبَارِكْ عَلٰى مُحَمَّدٍ وَعَلٰى اٰلِ مُحَمَّدٍ", "وَبَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدْ"),
    ("كَمَا بَارَكْتَ عَلٰى اِبْرَاهِيْمَ وَعَلٰى اٰلِ اِبْرَاهِيْمَ فِي الْعٰلَمِيْنَ اِنَّكَ حَمِيْدٌ مَجِيْدٌ", "كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ فِي الْعَالَمِينَ إِنَّكَ حَمِيدٌ مَجِيدْ"),
    (
        "اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ وَعَلٰى اٰلِ مُحَمَّدٍ . كَمَا صَلَّيْتَ عَلٰى اِبْرَاهِيْمَ وَعَلٰى اٰلِ اِبْرَاهِيْمَ . وَبَارِكْ عَلٰى مُحَمَّدٍ وَعَلٰى اٰلِ مُحَمَّدٍ . كَمَا بَارَكْتَ عَلٰى اِبْرَاهِيْمَ وَعَلٰى اٰلِ اِبْرَاهِيْمَ فِي الْعٰلَمِيْنَ اِنَّكَ حَمِيْدٌ مَجِيْدٌ",
        "اَللّٰهُمَّ صَلِّ عَلَى مُحَمَّدٍ، وَعَلَى آلِ مُحَمَّدْ. كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمْ. وَبَارِكْ عَلَى مُحَمَّدٍ، وَعَلَى آلِ مُحَمَّدْ. كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ فِي الْعَالَمِينَ إِنَّكَ حَمِيدٌ مَجِيدْ",
    ),
    # Salam
    ("اَلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ", "اَلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهْ"),
]

IQRO_AR_LIST = [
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
    """
    Natural Indonesian + Islamic phonetic normalizer for Edge Neural TTS (id-ID-GadisNeural).
    Mirrors `naturalizeIndonesian()` in `src/lib/voice.ts` so static & dynamic voices stay consistent.
    Visible UI text is never modified; manifest keys remain the original Indonesian display strings.
    """
    t = re.sub(r"[۞✦✧★☆→←↔•]", " ", text)
    t = re.sub(r"\s*·\s*", ", ", t)
    t = re.sub(r"\(\s*[\u0600-\u06FF\s]+\s*\)", "", t)
    t = re.sub(r"[\u0600-\u06FF]+", " ", t)
    t = re.sub(r"[’‘`]", "'", t)

    # 1) Salam & ungkapan Islami (majemuk & tarqiq sebelum tafkhim Allah -> Awloh)
    rules = [
        (r"Assalamu'?alaikum[!.,]?", "Assalaamu alaikum,"),
        (r"Wa'?alaikumussala+m[!.,]?", "Wa alaikumussalaam,"),
        (r"\bBismilla+h\b", "Bismillaah"),
        (r"\bAlhamdulilla+h\b", "Alhamdulillaah"),
        (r"\bLilla+hi\s+ta'?a+la\b", "Lillaahi Taala"),
        (r"\bLilla+hi\b", "Lillaahi"),
        (r"\bLilla+h\b", "Lillaah"),
        (r"\bMa+syaa?\s*Allah\b", "Masya Awloh"),
        (r"\bIn\s*syaa?\s*Allah\b", "Insya Awloh"),
        (r"\bSubha+nallah\b", "Subhanawloh"),
        (r"\bBa+rakallah\b", "Barokawloh"),
        (r"\bAstaghfirullah\b", "Astaghfiruwloh"),
        (r"\bJaza+kallah\b", "Jazakawloh"),
        (r"\bAllahu\s*Akbar\b", "Awlohu Akbar"),
        (r"\bAllahumma\b", "Awlohumma"),
        (r"\bAllah\s+Ta'?ala\b", "Awloh Taala"),
        (r"\bYa+\s+Allah\b", "Yaa Awloh"),
        (r"\bAllah\b", "Awloh"),
        (r"\bMahabesar\b", "Maha Besar"),
        (r"\bMahasuci\b", "Maha Suci"),
        # 2) Salat, doa & waktu salat
        (r"\bRakaat\s*1\.", "Rokaat pertama,"),
        (r"\bRakaat\s*2\.", "Rokaat kedua,"),
        (r"\bRakaat\s*3\.", "Rokaat ketiga,"),
        (r"\bRakaat\s*4\.", "Rokaat keempat,"),
        (r"\bke-2\b", "kedua"),
        (r"\bke-3\b", "ketiga"),
        (r"\bke-4\b", "keempat"),
        (r"\b2\s+rakaat\b", "dua rokaat"),
        (r"\b3\s+rakaat\b", "tiga rokaat"),
        (r"\b4\s+rakaat\b", "empat rokaat"),
        (r"\b1\s+rakaat\b", "satu rokaat"),
        (r"\bShalat\b|\bSalat\b", "Solat"),
        (r"\bShalawat\b|\bSalawat\b", "Solawat"),
        (r"\bIbrahimiyah\b", "Ibrohimiyah"),
        (r"\bTakbiratul\s+ihram\b", "Takbirotul ihrom"),
        (r"\bIftitah\b", "Iftitaah"),
        (r"\bRakaat\b", "Rokaat"),
        (r"\bDzuhur\b", "Zuhur"),
        (r"\bAshar\b", "Asar"),
        (r"\bMaghrib\b", "Magrib"),
        (r"\bRukuk\b", "Ruku"),
        (r"\bI'?tidal\b", "Itidal"),
        (r"\bTasyahud\b", "Tasyahhud"),
        (r"\bAl-Fatihah\b", "Al Fatihah"),
        (r"\bAl-Ikhlas\b", "Al Ikhlas"),
        (r"\bAl-Kautsar\b", "Al Kausar"),
        (r"\bAl-Falaq\b", "Al Falaq"),
        (r"\bAn-Nas\b", "An Nas"),
        # 3) Ngaji, Iqro & Tahsin
        (r"\bAl-Halq\b", "Al Halq"),
        (r"\bAl-Lisan\b", "Al Lisan"),
        (r"\bAsy-Syafatan\b", "Asy Syafatan"),
        (r"\bMakharijul\b", "Makhorijul"),
        (r"\bMakhraj\b", "Makhroj"),
        (r"\bHarakat\b", "Harokat"),
        (r"\bKasrah\b", "Kasroh"),
        (r"\bDhammah\b|\bDhommah\b", "Dommah"),
        (r"\bQalqalah\b", "Qolqolah"),
        (r"\bGhunnah\b", "Gunnah"),
        (r"\bThabi'?i\b", "Tobii"),
        (r"\bTawassuth\b", "Tawasut"),
        (r"\bIsti'?la\b", "Istila"),
        (r"\bHijaiyah\b", "Hijaiyyah"),
        (r"\bQaf\b", "Qof"),
        (r"\bShad\b", "Sod"),
        (r"\bDzal\b", "Zal"),
        (r"\bTho\b", "To"),
        (r"\bWawu\b", "Wau"),
        # 4) Bahasa Indonesia natural & singkatan
        (r"\bEduGrow\b", "Edu Grou"),
        (r"\braport\b", "rapor"),
        (r"\bpraktek\b", "praktik"),
        (r"\bTahap\s*1\b", "Tahap satu"),
        (r"\bTahap\s*2\b", "Tahap dua"),
        (r"\bTahap\s*3\b", "Tahap tiga"),
        (r"\bTahap\s*4\b", "Tahap empat"),
        (r"\bTahap\s*5\b", "Tahap lima"),
        (r"\b2\s+ketukan\b", "dua ketukan"),
        (r"\b1\s+ketukan\b", "satu ketukan"),
        (r"\b(Yeay|Hore|Wah|Nah|Yuk|Ayo)\b(?!,)", r"\1,"),
        (r"(\d+)\s*[×x]\b", r"\1 kali"),
        (r"(\d+)\s*[–-]\s*(\d+)", r"\1 sampai \2"),
        (r"/100\b", " dari seratus"),
        (r"\bthn\b", "tahun"),
    ]
    for pat, repl in rules:
        t = re.sub(pat, repl, t, flags=re.I)

    t = re.sub(r"\bRPP\b", "R P P", t)
    t = re.sub(r"\bXP\b", "poin semangat", t)
    t = re.sub(r"\bAI\b", "pintar", t)
    t = re.sub(r":\s*$", ".", t)
    t = re.sub(r":\s+", ", ", t)
    t = re.sub(r"\s+,", ",", t)
    t = re.sub(r",+", ",", t)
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

    tasks = []
    id_jobs = []
    for txt in unique_id:
        spoken = prep_id_text(txt)
        h = slug_hash(f"v3|{spoken}")
        dest = ID_CERIA_DIR / f"{h}.mp3"
        id_jobs.append((txt, dest))
        tasks.append(gen_clip(sem, spoken, "id-ID-GadisNeural", "+2%", "+2Hz", dest))

    hangat_jobs = []
    for txt in ID_HANGAT_ONLY:
        spoken = prep_id_text(txt)
        h = slug_hash(f"v3|{spoken}")
        dest = ID_HANGAT_DIR / f"{h}.mp3"
        hangat_jobs.append((txt, dest))
        tasks.append(gen_clip(sem, spoken, "id-ID-GadisNeural", "-3%", "+0Hz", dest))

    ar_jobs = []
    for disp_key, spoken_waqf in PRAYER_AR_PAIRS:
        h = slug_hash(f"v2|{disp_key}")
        dest = AR_DIR / f"{h}.mp3"
        ar_jobs.append((disp_key, dest))
        tasks.append(gen_clip(sem, spoken_waqf, "ar-SA-HamedNeural", "-16%", "+0Hz", dest))

    for txt in IQRO_AR_LIST:
        h = slug_hash(txt)
        dest = AR_DIR / f"{h}.mp3"
        ar_jobs.append((txt, dest))
        tasks.append(gen_clip(sem, txt, "ar-SA-ZariyahNeural", "-15%", "+0Hz", dest))

    print(f"Memproses {len(tasks)} klip studio (cache lama dilewati)...", flush=True)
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

    # Bersihkan file MP3 lama yang tidak lagi dipakai di id-ceria / id-hangat
    keep_ceria = {dest.name for _, dest in id_jobs}
    for old in ID_CERIA_DIR.glob("*.mp3"):
        if old.name not in keep_ceria:
            old.unlink(missing_ok=True)
    keep_hangat = {dest.name for _, dest in hangat_jobs}
    for old in ID_HANGAT_DIR.glob("*.mp3"):
        if old.name not in keep_hangat:
            old.unlink(missing_ok=True)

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
    print(f"Selesai! Murottal: {len(manifest_murottal)}, ID Ceria: {len(manifest_ceria)}, Doa/Salat/Iqro: {len(manifest_ar)}", flush=True)


if __name__ == "__main__":
    asyncio.run(main())
