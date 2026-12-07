# EduGrow (`edu-grow.com`)

Aplikasi web edukasi anak interaktif dengan pemandu suara AI **Kak Tunas**, dirancang anti-monoton dengan pendekatan *storybook paper-cut* dan adaptasi ergonomis terpisah untuk **Desktop** dan **Mobile/Tablet**.

## Menjalankan Proyek

```bash
npm install
npm run dev      # Server pengembangan: http://localhost:5173
npm run build    # Build produksi ke folder dist/
npm run preview  # Pratinjau build produksi
```

## Peta Fitur Utama

- **Beranda (`/`)** — Peta petualangan berkelok (*Pohon Calistung*, *Masjid Kecil*, *Rumah Lentera*, *Tas Modul*), profil usia anak (`4–5`, `6–7`, `8–9` tahun), buku stiker pencapaian.
- **Modul Pembelajaran (`/modul`)** — Rak buku bertingkat berisi modul internal, link bahan ajar, dan pengalihan ke platform eksternal klien.
- **Jembatan Platform Eksternal (`/jelajah/:id`)** — Membuka platform eksternal/bahan ajar klien dengan bar **“Kembali ke EduGrow”** tetap di bagian atas.
- **Calistung (`/calistung`)** — Latihan Baca, Tulis, dan Hitung bertingkat sesuai usia dengan **3 mode jawaban** (*Bicara/Mic*, *Ketik* dengan papan ketik ramah layar sentuh tanpa menutupi soal, dan *Tulis di Kanvas* dengan tombol Mundur/Hapus).
- **Shalat Kids (`/shalat`)** — Alur berurutan (*seflow*) dari niat/takbiratul ihram hingga salam sesuai jumlah rakaat, animasi transisi gerakan shalat halus, hitung manik tasbih 3×, serta **Raport Anak** (visual stiker + rubrik orang tua/guru) yang langsung tersimpan di `localStorage` perangkat tanpa membebani server.
- **Ngaji Kids (`/ngaji`)** — Latihan Iqro bertahap 5 jilid (*Rumah Lentera Iqro*) dengan 3 stasiun interaktif: *Nyalakan Lentera & Irama*, *Tangkap Bunyi AI*, serta *Giliranku Mengaji (rekam suara) & Tebalkan Kaligrafi*.
- **Profil & Buku Raport (`/profil`)** — Rekap seluruh raport lokal di perangkat pengguna, cetak/simpan PDF (`window.print`), dan kirim ringkasan ke WhatsApp.
- **Portal Admin & Pendidik (`/admin`)** — Antarmuka khusus pendidik (terpisah dari dunia anak, mendukung kunci PIN): kelola modul + link bahan ajar, kelola platform eksternal klien, lihat/ekspor CSV data peserta & data pendukung, serta ekspor/impor cadangan JSON.

## Audio Suara AI Natural

Mesin suara (`src/lib/voice.ts`) otomatis memilih suara *Neural/Natural* terbaik yang tersedia di perangkat ( Bahasa Indonesia & Bahasa Arab dengan fallback pelafalan Latin otomatis), dilengkapi kontrol **Ulang (`R`)** dan **Suara/Senyap (`M`)**. Untuk menghasilkan klip audio statis dengan Gemini TTS secara opsional:

```bash
GEMINI_API_KEY=... npm run audio:generate
```
