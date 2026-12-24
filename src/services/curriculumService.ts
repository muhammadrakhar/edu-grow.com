/**
 * curriculumService:
 * Menyediakan struktur 3 bagian standar untuk seluruh menu fitur EduGrow:
 *   1. RPP / Modul (identitas resmi, CP/ATP, rincian pertemuan, panduan guru/ortu, rubrik, refleksi diri, unduh RPP)
 *   2. Materi (penjelasan inti, visual/animasi, audio panduan)
 *   3. Latihan (praktik interaktif: kamera AI, mic, kuis/kanvas)
 *
 * RPP Salat Kids diselaraskan penuh dengan dokumen resmi:
 * "PERENCANAAN PEMBELAJARAN MENDALAM — Gerakan Salat"
 * SD Al-Azhar 1 Bandar Lampung · PAI dan BP · Fase B / Kelas III · TA 2026/2027 Semester Genap.
 */
import { API_CONFIG, API_ENDPOINTS } from '../config/api';
import { read, useStored, write } from '../lib/store';

export type CurriculumFeatureId = 'salat' | 'tahsin' | 'calistung' | 'ngaji' | 'modul';
export type CurriculumSectionKey = 'rpp' | 'materi' | 'latihan';
export type HabitChoice = 'selalu' | 'sering' | 'kadang' | 'tidak_pernah';

export interface RppIdentityMeta {
  school: string;
  subject: string;
  phaseClass: string;
  academicYear: string;
  semester: string;
  schedule: string;
  developer: string;
  developerId?: string;
  teacherSignatory?: string;
  teacherNip?: string;
  graduateProfiles?: { code: string; label: string }[];
  capaianPembelajaran?: string;
  pedagogySummary?: string;
}

export interface RppMeetingPlan {
  meeting: string;
  topic: string;
  goals: string[];
  method: string;
  triggerQuestion?: string;
}

export interface RppRubricRow {
  aspect: string;
  score4: string;
  score3: string;
  score2: string;
  score1: string;
}

export interface FeatureRppBlueprint {
  featureId: CurriculumFeatureId;
  code: string;
  title: string;
  subtitle: string;
  durationMinutes: number;
  targetAges: string;
  subjectLabel: string;
  accentColor: string;
  identity?: RppIdentityMeta;
  objectives: string[];
  competencies: string[];
  meetings?: RppMeetingPlan[];
  teacherGuide: string[];
  parentGuide: string[];
  assessmentRubric: { criteria: string; weight: string }[];
  detailedRubric?: RppRubricRow[];
  gradingFormula?: string;
  selfAssessmentHabits?: string[];
  competencyQuestions?: string[];
  documentTitle: string;
  documentUrl?: string;
  documentSummary: string;
}

export interface FeatureSectionProgress {
  rpp: boolean;
  materi: boolean;
  latihan: boolean;
  updatedAt: string;
}

export type CurriculumProgressMap = Record<string, FeatureSectionProgress>;
export type SelfHabitMap = Record<string, Record<number, HabitChoice>>;

export const CURRICULUM_PROGRESS_KEY = 'eg.curriculum.progress.v1';
export const SELF_HABIT_KEY = 'eg.curriculum.self_habits.v1';

export const CURRICULUM_BLUEPRINTS: Record<CurriculumFeatureId, FeatureRppBlueprint> = {
  salat: {
    featureId: 'salat',
    code: 'RPP-PAI-III-01',
    title: 'Perencanaan Pembelajaran Mendalam: Gerakan Salat',
    subtitle:
      'Pemantapan ketepatan, kelancaran, dan tumakninah gerakan serta bacaan salat (Niat hingga Salam) terintegrasi media EduGrow (Salat Kids).',
    durationMinutes: 70,
    targetAges: 'Fase B / Kelas III SD (Usia 8–9 Tahun)',
    subjectLabel: 'PAI & Budi Pekerti · Salat Kids (#1)',
    accentColor: '#0F766E',
    identity: {
      school: 'SD Al-Azhar 1 Bandar Lampung',
      subject: 'Pendidikan Agama Islam dan Budi Pekerti',
      phaseClass: 'Fase B / Kelas III (Tiga)',
      academicYear: '2026/2027',
      semester: 'Genap',
      schedule:
        '7 pekan (mulai pekan 11 Januari 2027), 2 pertemuan/pekan (Selasa 09.50 & Rabu 11.00 WIB: materi kelas + praktik salat Zuhur), didahului Pretest sebelum Pertemuan 1.',
      developer: 'Anindita Cahyani',
      developerId: 'NPM. 252301109',
      teacherSignatory: 'Zainal Arifin, S.Pd.I',
      teacherNip: 'NIP. 19870607201607 1 373',
      graduateProfiles: [
        { code: 'DPL1', label: 'Keimanan dan Ketakwaan terhadap Tuhan YME' },
        { code: 'DPL6', label: 'Kemandirian' },
      ],
      capaianPembelajaran:
        'Murid mempraktikkan gerakan salat (niat, takbiratul ihram, berdiri, rukuk, i’tidal, sujud, duduk di antara dua sujud, duduk tasyahud, dan salam) secara tertib dan tumakninah sesuai tuntunan syariat; membiasakan pelaksanaan salat sebagai wujud ketaatan kepada Allah Swt. dalam kehidupan sehari-hari. Memperkuat CP PAI & BP Fase A (Fikih: salat fardu) dan Fase B (azan, ikamah, salat Jumat, salat sunah; Al-Qur’an Hadis: hadis kewajiban salat) (BKPDM, 2026, hlm. 7).',
      pedagogySummary:
        'Model Pembiasaan (Habituasi) / Mastery Learning + Demonstrasi Terbimbing + refleksi berbasis PBL; Pendekatan Deep Learning (Mindful, Meaningful, Joyful Learning); Metode Talaqqi, drill terbimbing, tutor sebaya, permainan edukatif, serta praktik individual berbantuan EduGrow (MediaPipe Pose Landmarker).',
    },
    objectives: [
      'Mempraktikkan niat, takbiratul ihram, dan sikap berdiri (qiyam) sesuai tuntunan.',
      'Mempraktikkan gerakan rukuk dan i’tidal dengan tumakninah.',
      'Mempraktikkan gerakan sujud dengan tumakninah sesuai tujuh anggota sujud.',
      'Mempraktikkan duduk di antara dua sujud (iftirasy) dan duduk tasyahud awal beserta bacaannya.',
      'Mempraktikkan duduk tasyahud akhir (tawarruk), bacaan selawat, dan gerakan salam.',
      'Mempraktikkan rangkaian gerakan salat secara utuh dan berurutan didampingi media EduGrow (Salat Kids).',
      'Membiasakan pelaksanaan salat secara tertib, tumakninah, dan mandiri dalam kehidupan sehari-hari.',
    ],
    competencies: [
      'ATP 1: Mempraktikkan niat, takbiratul ihram, dan berdiri (qiyam) menghadap kiblat sesuai tuntunan.',
      'ATP 2: Mempraktikkan gerakan rukuk dan i’tidal beserta bacaannya dengan tumakninah.',
      'ATP 3: Mempraktikkan gerakan sujud (7 anggota sujud) dan duduk di antara dua sujud dengan tumakninah.',
      'ATP 4: Mempraktikkan duduk tasyahud (awal & akhir), bacaan selawat, dan gerakan salam.',
      'ATP 5: Mempraktikkan rangkaian gerakan salat secara utuh dan berurutan didampingi media EduGrow (Salat Kids).',
      'ATP 6: Membiasakan pelaksanaan salat secara tertib, tumakninah, dan mandiri dalam kehidupan sehari-hari.',
    ],
    meetings: [
      {
        meeting: 'Pretest',
        topic: 'Tes Awal Praktik Gerakan Salat (Sebelum Pertemuan 1)',
        goals: [
          'Salat 1 rakaat (takbir s.d. sujud kedua, duduk tasyahud akhir & salam) tanpa koreksi dan tanpa contoh memakai Instrumen Tes Praktik Gerakan Salat Versi 2 (18 butir, 4 indikator skor 1–4).',
          'Menjadi data awal dan dasar pengelompokan pendampingan (tidak memengaruhi nilai rapor).',
        ],
        method: 'Observasi individual oleh peneliti & guru PAI',
      },
      {
        meeting: 'Pertemuan 1',
        topic: 'Niat, Takbiratul Ihram, dan Berdiri (Qiyam)',
        goals: [
          'Mempraktikkan niat dalam hati & takbiratul ihram (kedua tangan sejajar telinga/bahu).',
          'Mempraktikkan sikap berdiri tegak menghadap kiblat dengan pandangan ke tempat sujud.',
        ],
        method: 'Talaqqi, Demonstrasi Terbimbing & praktik berpasangan dengan lembar amatan',
        triggerQuestion: '“Mengapa niat menjadi hal pertama yang harus ada sebelum kita salat?”',
      },
      {
        meeting: 'Pertemuan 2',
        topic: 'Rukuk dan I’tidal',
        goals: [
          'Mempraktikkan rukuk (punggung lurus, kedua tangan memegang lutut) beserta bacaannya.',
          'Mempraktikkan i’tidal (bangkit tegak dari rukuk) beserta bacaannya dengan tumakninah.',
        ],
        method: 'Permainan tebak gerakan & Drill Terbimbing berkelompok (4–5 siswa + pengamat ceklis)',
        triggerQuestion: '“Bagaimana posisi punggung yang benar saat rukuk?”',
      },
      {
        meeting: 'Pertemuan 3',
        topic: 'Sujud (Tujuh Anggota Sujud)',
        goals: [
          'Mempraktikkan sujud memastikan 7 anggota tubuh menyentuh lantai (dahi & hidung, 2 telapak tangan, 2 lutut, 2 ujung jari kaki).',
          'Melafalkan bacaan sujud dengan tumakninah dan memahami makna kerendahan hati.',
        ],
        method: 'Permainan edukatif “Tebak Anggota Sujud” (kartu urutan) & praktik ceklis',
        triggerQuestion: '“Anggota tubuh mana saja yang harus menyentuh lantai saat kita sujud?”',
      },
      {
        meeting: 'Pertemuan 4',
        topic: 'Duduk di Antara Dua Sujud & Duduk Tasyahud Awal',
        goals: [
          'Mempraktikkan duduk iftirasy di antara dua sujud beserta bacaannya.',
          'Mempraktikkan duduk tasyahud awal beserta bacaannya dengan tenang.',
        ],
        method: 'Model Keteladanan & Tutor Sebaya berpasangan',
        triggerQuestion: '“Bagaimana posisi duduk iftirasy yang benar di antara dua sujud?”',
      },
      {
        meeting: 'Pertemuan 5',
        topic: 'Tasyahud Akhir dan Salam',
        goals: [
          'Mempraktikkan duduk tawarruk dan bacaan tasyahud akhir (termasuk selawat Ibrahimiyah).',
          'Mempraktikkan gerakan salam menoleh ke kanan dan ke kiri sebagai penutup salat.',
        ],
        method: 'Drill Terbimbing Berjenjang (Diferensiasi Proses sesuai tingkat hafalan)',
        triggerQuestion: '“Apa perbedaan duduk tasyahud awal dan duduk tasyahud akhir?”',
      },
      {
        meeting: 'Pertemuan 6',
        topic: 'Praktik Rangkaian Gerakan Salat Utuh dengan Media EduGrow',
        goals: [
          'Mempraktikkan rangkaian gerakan salat secara utuh dan berurutan (niat s.d. salam).',
          'Memanfaatkan kamera AI EduGrow (MediaPipe Pose Landmarker) & Mic untuk umpan balik otomatis.',
        ],
        method: 'Praktik Mandiri Berbantuan Teknologi (EduGrow Salat Kids) & refleksi koreksi',
        triggerQuestion: '“Gerakan mana yang menurut umpan balik EduGrow masih perlu kamu perbaiki?”',
      },
      {
        meeting: 'Pertemuan 7',
        topic: 'Evaluasi & Pembiasaan Gerakan Salat (Unjuk Kerja Akhir / Posttest)',
        goals: [
          'Mendemonstrasikan rangkaian gerakan salat secara mandiri tanpa bantuan EduGrow (Posttest Versi 2).',
          'Mengisi Instrumen Penilaian Diri (Daftar Pembiasaan Salat) & rencana pembiasaan harian.',
        ],
        method: 'Unjuk Kerja Individual (Sumatif) & Refleksi Diri',
        triggerQuestion: '“Sudah siapkah kamu mempraktikkan salat secara mandiri dari awal hingga akhir?”',
      },
    ],
    teacherGuide: [
      'Laksanakan Pretest (Instrumen Versi 2, 18 butir) sebelum Pertemuan 1 tanpa koreksi untuk memetakan pendampingan (tidak memengaruhi rapor).',
      'Terapkan diferensiasi konten/proses/produk: tutor sebaya bagi siswa yang butuh bimbingan, dan latihan mandiri EduGrow bagi yang percaya diri.',
      'Gunakan media EduGrow (Kamera AI MediaPipe & Mic) secara intensif pada Pertemuan 6, dan nonaktifkan bantuan aplikasi saat Posttest Pertemuan 7.',
      'Pengayaan: siswa tuntas (≥80) menjadi tutor sebaya / duta pembiasaan salat; Remedial: siswa <80 berlatih ulang dengan guru/EduGrow di luar jam pelajaran.',
    ],
    parentGuide: [
      'Pantau dan bimbing pembiasaan salat harian anak di rumah menggunakan buku/catatan pemantauan ibadah harian.',
      'Dampingi anak berlatih mandiri dengan EduGrow Salat Kids di ruangan terang (jarak 1,5–2 meter dari kamera) sebagai persiapan unjuk kerja.',
      'Komunikasikan perkembangan pembiasaan salat melalui Grup WhatsApp Orang Tua bersama guru PAI & wali kelas.',
    ],
    assessmentRubric: [
      { criteria: 'Ketepatan gerakan & urutan (Niat s.d. Salam) — Skor 1–4', weight: '25%' },
      { criteria: 'Kelancaran dan ketepatan bacaan (Mic / Lisan) — Skor 1–4', weight: '25%' },
      { criteria: 'Tumakninah / ketenangan setiap gerakan — Skor 1–4', weight: '25%' },
      { criteria: 'Keserasian antara gerakan dan bacaan — Skor 1–4', weight: '25%' },
    ],
    detailedRubric: [
      {
        aspect: 'Ketepatan gerakan',
        score4: 'Seluruh gerakan tepat dan berurutan',
        score3: 'Gerakan tepat, urutan sesekali kurang tepat',
        score2: 'Sebagian gerakan kurang tepat',
        score1: 'Sebagian besar gerakan belum tepat',
      },
      {
        aspect: 'Kelancaran dan ketepatan bacaan',
        score4: 'Bacaan lancar dan tepat sesuai makhraj',
        score3: 'Bacaan lancar, sedikit kurang tepat',
        score2: 'Bacaan kurang lancar',
        score1: 'Bacaan belum lancar',
      },
      {
        aspect: 'Tumakninah (ketenangan gerakan)',
        score4: 'Selalu tumakninah di setiap gerakan',
        score3: 'Sebagian besar gerakan tumakninah',
        score2: 'Sebagian gerakan tergesa-gesa',
        score1: 'Sebagian besar gerakan tergesa-gesa',
      },
      {
        aspect: 'Keserasian gerakan dan bacaan',
        score4: 'Gerakan dan bacaan sangat serasi',
        score3: 'Gerakan dan bacaan serasi',
        score2: 'Gerakan dan bacaan kurang serasi',
        score1: 'Gerakan dan bacaan belum serasi',
      },
    ],
    gradingFormula:
      'Nilai = (∑ skor capaian / total skor maksimal) × 100 · Kriteria: A = 80–100 (Baik Sekali / Tuntas ≥80), B = 70–79 (Baik), C = 60–69 (Cukup), D = <60 (Kurang).',
    selfAssessmentHabits: [
      'Melaksanakan salat lima waktu tepat waktu',
      'Melafalkan niat sebelum melaksanakan salat',
      'Melakukan gerakan salat dengan tumakninah (tidak tergesa-gesa)',
      'Membaca bacaan salat dengan benar',
      'Melaksanakan salat berjemaah di sekolah/masjid',
      'Mengingatkan diri sendiri untuk salat tanpa disuruh',
      'Merapikan tempat salat setelah digunakan',
      'Bersyukur atas kemudahan menjalankan ibadah salat',
    ],
    competencyQuestions: [
      'Praktikkan niat dan takbiratul ihram salat Zuhur dengan benar!',
      'Sebutkan tujuh anggota tubuh yang menyentuh lantai saat sujud!',
      'Praktikkan gerakan rukuk dan i’tidal secara berurutan beserta bacaannya!',
      'Apa bacaan yang diucapkan saat duduk di antara dua sujud?',
      'Praktikkan rangkaian gerakan salat secara utuh dari niat hingga salam!',
      'Mengapa kita harus tumakninah (tidak tergesa-gesa) dalam melaksanakan setiap gerakan salat?',
    ],
    documentTitle: 'RPP_GERAKAN_SALAT.pdf',
    documentUrl: '/docs/RPP_GERAKAN_SALAT.pdf',
    documentSummary:
      'Dokumen PDF resmi 7 pertemuan PAI Kelas III SD Al-Azhar 1 Bandar Lampung, ATP, rubrik 4 aspek (skor 1–4), daftar pembiasaan diri, soal uji kompetensi & pengesahan.',
  },
  tahsin: {
    featureId: 'tahsin',
    code: 'RPP-EG-02',
    title: 'RPP & Modul Tahsin (Makhraj, Sifat Huruf & Mad)',
    subtitle: 'Perbaikan kualitas bacaan Al-Qur’an melalui pengenalan tempat keluar huruf, sifat huruf, dan kadar panjang mad.',
    durationMinutes: 30,
    targetAges: 'Usia 6–9 Tahun (SD Kelas 1–3)',
    subjectLabel: 'Tahsin Juz 30',
    accentColor: '#B45309',
    objectives: [
      'Membedakan tempat keluarnya huruf (Makharijul Huruf): Tenggorokan, Lidah, dan Bibir.',
      'Menerapkan sifat dasar huruf Qalqalah (pantulan) dan Hams (hembusan napas lembut).',
      'Menjaga konsistensi panjang bacaan Mad Thabi’i (2 harakat) dan dengung Ghunnah pada surat pendek.',
    ],
    competencies: [
      'KD 3.1: Mengenal klasifikasi makharijul huruf dan hukum mad/ghunnah dasar.',
      'KD 4.1: Melafalkan huruf hijaiyah & potongan ayat Juz 30 sesuai kaidah tahsin melalui latihan audio/mic.',
    ],
    teacherGuide: [
      'Gunakan kartu visual di tab Materi untuk memperlihatkan perbedaan huruf mirip (misal: ح vs ه, س vs ص).',
      'Minta siswa menirukan audio contoh 2–3 kali sebelum merekam di tab Latihan Tahsin.',
      'Skor latihan Tahsin otomatis tercatat ke Raport & layanan nilai mata pelajaran Tahsin.',
    ],
    parentGuide: [
      'Ajak anak melihat posisi bibir dan lidah di cermin saat melatih huruf Bibir (ف ب م و) dan Qalqalah.',
      'Putar kembali hasil rekaman suara anak agar ia bisa membandingkan dengan contoh bacaan.',
    ],
    assessmentRubric: [
      { criteria: 'Ketepatan makhraj & kejelasan pengucapan huruf', weight: '50%' },
      { criteria: 'Kestabilan irama Mad 2 harakat & Qalqalah/Ghunnah', weight: '50%' },
    ],
    documentTitle: 'RPP_Tahsin_Makhraj_EduGrow.html',
    documentSummary: 'Panduan ajar makharijul huruf, sifat qalqalah/hams, dan latihan tahsin berbasis audio/mic.',
  },
  calistung: {
    featureId: 'calistung',
    code: 'RPP-EG-03',
    title: 'RPP & Modul Calistung Ceria (Baca, Tulis, Hitung)',
    subtitle: 'Penguatan literasi & numerasi awal secara multisensori lewat suara, ketikan, dan kanvas tulis digital.',
    durationMinutes: 30,
    targetAges: 'Usia 4–9 Tahun (PAUD / TK / SD Kelas 1–3)',
    subjectLabel: 'Calistung',
    accentColor: '#15803D',
    objectives: [
      'Mengenal huruf awal, merangkai suku kata, dan membaca kata bergambar dengan lantang.',
      'Menulis bentuk huruf dan angka secara rapi mengikuti garis pandu kanvas digital.',
      'Menghitung jumlah benda konkret serta menyelesaikan operasi tambah dan kurang dasar.',
    ],
    competencies: [
      'Literasi Awal: Mengenali bunyi fonemik, suku kata terbuka, dan kosakata sehari-hari.',
      'Numerasi Awal: Membilang objek, memahami penjumlahan & pengurangan sederhana.',
    ],
    teacherGuide: [
      'Sesuaikan kelompok usia di profil siswa agar tingkat kesulitan soal otomatis beradaptasi.',
      'Dorong siswa mencoba tiga gaya jawab: Bicara (Mic), Ketik, dan Tulis di Kanvas.',
    ],
    parentGuide: [
      'Mulai dengan pemanasan balon bunyi di tab Materi sebelum masuk permainan soal.',
      'Beri apresiasi saat anak berani mencoba meski membutuhkan 2–3 kali percobaan.',
    ],
    assessmentRubric: [
      { criteria: 'Ketepatan jawaban pada percobaan pertama', weight: '70%' },
      { criteria: 'Kemandirian eksplorasi mode suara/ketik/kanvas', weight: '30%' },
    ],
    documentTitle: 'RPP_Calistung_Ceria_EduGrow.html',
    documentSummary: 'Modul literasi & numerasi ceria untuk PAUD hingga SD kelas awal lengkap dengan rubrik bintang.',
  },
  ngaji: {
    featureId: 'ngaji',
    code: 'RPP-EG-04',
    title: 'RPP & Modul Ngaji Kids (Lentera Iqro 5 Tahap)',
    subtitle: 'Pembelajaran membaca Iqro bertahap dari huruf tunggal fathah, huruf sambung, harakat lengkap, mad, hingga tanwin.',
    durationMinutes: 30,
    targetAges: 'Usia 4–9 Tahun (PAUD / TK / SD Kelas 1–3)',
    subjectLabel: 'Ngaji Kids (Iqro)',
    accentColor: '#6D28D9',
    objectives: [
      'Mengenal bentuk dan bunyi huruf hijaiyah tunggal serta perubahan bentuk saat disambung.',
      'Membedakan harakat Fathah, Kasrah, Dammah, tanda panjang Mad 2 ketukan, dan Tanwin.',
      'Menyalin bentuk kaligrafi dasar huruf hijaiyah dan membaca baris latihan secara berirama.',
    ],
    competencies: [
      'KD 3.2: Mengidentifikasi huruf hijaiyah bersambung dan tanda baca dasar.',
      'KD 4.2: Melafalkan rangkaian bacaan Iqro jilid 1–5 dengan irama ketukan yang tepat.',
    ],
    teacherGuide: [
      'Gunakan fitur Putar Irama Iqro di tab Latihan untuk melatih tempo bacaan kanan-ke-kiri.',
      'Pantau kemajuan jilid terbuka siswa pada profil atau panel Wali Kelas.',
    ],
    parentGuide: [
      'Luangkan 10–15 menit rutin setiap sore setelah Ashar atau Maghrib untuk menyalakan 1 tahap Lentera.',
      'Ajak anak merekam suaranya di stasiun Giliranku lalu dengarkan bersama.',
    ],
    assessmentRubric: [
      { criteria: 'Kelengkapan menyalakan lentera & tebak bunyi', weight: '60%' },
      { criteria: 'Praktik rekaman bacaan & menyalin kaligrafi huruf', weight: '40%' },
    ],
    documentTitle: 'RPP_Ngaji_Kids_Iqro_EduGrow.html',
    documentSummary: 'Silabus 5 tahap Lentera Iqro dengan panduan ketukan mad, tebak bunyi, dan lembar tulis hijaiyah.',
  },
  modul: {
    featureId: 'modul',
    code: 'RPP-EG-05',
    title: 'RPP & Katalog Modul Pembelajaran Terpadu',
    subtitle: 'Pusat perangkat ajar, bahan bacaan pendamping guru, dan tautan modul tematik Islami EduGrow.',
    durationMinutes: 25,
    targetAges: 'Semua Usia (4–9 Tahun) & Pendamping',
    subjectLabel: 'Modul Pembelajaran',
    accentColor: '#C2410C',
    objectives: [
      'Menemukan buku modul yang sesuai dengan kategori pelajaran dan kelompok usia siswa.',
      'Mengakses lampiran bahan ajar guru serta platform pendamping secara aman.',
      'Menghubungkan pembelajaran mandiri siswa dengan target evaluasi mingguan kelas.',
    ],
    competencies: [
      'Kemandirian Belajar: Siswa memilih dan menuntaskan bahan ajar sesuai urutan prioritas (Salat Kids #1).',
      'Kolaborasi Guru & Orang Tua: Bahan ajar terkurasi dapat diakses dan dipantau lintas perangkat.',
    ],
    teacherGuide: [
      'Admin/Guru dapat menambah atau memperbarui tautan bahan ajar di Portal Admin -> Modul.',
      'Gunakan filter kategori untuk mengarahkan siswa ke topik pekan ini.',
    ],
    parentGuide: [
      'Buka tab Materi untuk membaca panduan pemanfaatan katalog modul bersama ananda.',
      'Pastikan ananda menuntaskan modul prioritas Salat Kids & Tahsin sebelum modul pengayaan.',
    ],
    assessmentRubric: [
      { criteria: 'Ketercapaian eksplorasi modul sesuai usia', weight: '50%' },
      { criteria: 'Penyelesaian kuis pemahaman & praktik modul terkait', weight: '50%' },
    ],
    documentTitle: 'RPP_Katalog_Modul_EduGrow.html',
    documentSummary: 'Panduan penggunaan rak buku digital, struktur RPP 3 bagian, dan pemetaan kompetensi EduGrow.',
  },
};

function progressKey(studentId: string, featureId: CurriculumFeatureId) {
  return `${studentId || 'tamu'}::${featureId}`;
}

export function getAllCurriculumProgress(): CurriculumProgressMap {
  return read<CurriculumProgressMap>(CURRICULUM_PROGRESS_KEY, {});
}

export function useCurriculumProgress(studentId: string, featureId: CurriculumFeatureId): FeatureSectionProgress {
  const all = useStored<CurriculumProgressMap>(CURRICULUM_PROGRESS_KEY, {});
  return (
    all[progressKey(studentId, featureId)] ?? {
      rpp: false,
      materi: false,
      latihan: false,
      updatedAt: '',
    }
  );
}

export function markCurriculumSectionDone(
  studentId: string,
  featureId: CurriculumFeatureId,
  section: CurriculumSectionKey,
): FeatureSectionProgress {
  const key = progressKey(studentId, featureId);
  const all = getAllCurriculumProgress();
  const prev = all[key] ?? { rpp: false, materi: false, latihan: false, updatedAt: '' };
  const nextItem: FeatureSectionProgress = {
    ...prev,
    [section]: true,
    updatedAt: new Date().toISOString(),
  };
  write(CURRICULUM_PROGRESS_KEY, { ...all, [key]: nextItem });

  if (!API_CONFIG.useMockData) {
    const completed = [nextItem.rpp, nextItem.materi, nextItem.latihan].filter(Boolean).length;
    void fetch(API_ENDPOINTS.curriculum.progress, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentId,
        featureId,
        ...nextItem,
        completionPct: Math.round((completed / 3) * 100),
      }),
    }).catch(() => {
      /* offline-safe */
    });
  }
  return nextItem;
}

export function computeCompletionPct(p: FeatureSectionProgress): number {
  const done = [p.rpp, p.materi, p.latihan].filter(Boolean).length;
  return Math.round((done / 3) * 100);
}

/* ==================== Instrumen Penilaian Diri (Daftar Pembiasaan Salat) ==================== */
export function useSelfHabits(studentId: string, featureId: CurriculumFeatureId): Record<number, HabitChoice> {
  const all = useStored<SelfHabitMap>(SELF_HABIT_KEY, {});
  return all[progressKey(studentId, featureId)] ?? {};
}

export function saveSelfHabitChoice(
  studentId: string,
  featureId: CurriculumFeatureId,
  index: number,
  choice: HabitChoice,
) {
  const key = progressKey(studentId, featureId);
  const all = read<SelfHabitMap>(SELF_HABIT_KEY, {});
  const prev = all[key] ?? {};
  write(SELF_HABIT_KEY, { ...all, [key]: { ...prev, [index]: choice } });
}

/** Mengunduh file PDF RPP resmi bila tersedia, atau menghasilkan dokumen RPP HTML siap cetak */
export function downloadRppDocument(rpp: FeatureRppBlueprint) {
  if (rpp.documentUrl) {
    const a = document.createElement('a');
    a.href = rpp.documentUrl;
    a.download = rpp.documentTitle;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
    return;
  }

  const idBlock = rpp.identity
    ? `<table class="meta-table">
        <tr><th>Satuan Pendidikan</th><td>${rpp.identity.school}</td></tr>
        <tr><th>Mata Pelajaran</th><td>${rpp.identity.subject}</td></tr>
        <tr><th>Fase / Kelas</th><td>${rpp.identity.phaseClass}</td></tr>
        <tr><th>Tahun Pelajaran / Semester</th><td>${rpp.identity.academicYear} · Semester ${rpp.identity.semester}</td></tr>
        <tr><th>Alokasi Waktu</th><td>${rpp.identity.schedule}</td></tr>
        <tr><th>Pengembang</th><td>${rpp.identity.developer}${rpp.identity.developerId ? ` (${rpp.identity.developerId})` : ''}</td></tr>
      </table>`
    : `<div class="meta"><strong>Mata Pelajaran:</strong> ${rpp.subjectLabel} · <strong>Durasi:</strong> ${rpp.durationMinutes} Menit · <strong>Sasaran:</strong> ${rpp.targetAges}</div>`;

  const meetingsBlock = rpp.meetings?.length
    ? `<h2>Rincian Rencana Pertemuan</h2>
       <table><thead><tr><th>Tahap</th><th>Topik</th><th>Tujuan & Metode</th></tr></thead>
       <tbody>${rpp.meetings
         .map(
           (m) =>
             `<tr><td><strong>${m.meeting}</strong></td><td>${m.topic}</td><td><ul>${m.goals.map((g) => `<li>${g}</li>`).join('')}</ul><small><em>Metode: ${m.method}</em></small></td></tr>`,
         )
         .join('')}</tbody></table>`
    : '';

  const rubricBlock = rpp.detailedRubric?.length
    ? `<h2>Rubrik Penilaian Praktik (Skor 1–4)</h2>
       ${rpp.gradingFormula ? `<p><em>${rpp.gradingFormula}</em></p>` : ''}
       <table><thead><tr><th>Aspek</th><th>Skor 4 (Sangat Baik)</th><th>Skor 3 (Baik)</th><th>Skor 2 (Cukup)</th><th>Skor 1 (Perlu Bimbingan)</th></tr></thead>
       <tbody>${rpp.detailedRubric
         .map((r) => `<tr><td><strong>${r.aspect}</strong></td><td>${r.score4}</td><td>${r.score3}</td><td>${r.score2}</td><td>${r.score1}</td></tr>`)
         .join('')}</tbody></table>`
    : `<h2>Rubrik Penilaian</h2><table><thead><tr><th>Aspek</th><th>Bobot</th></tr></thead><tbody>${rpp.assessmentRubric
        .map((r) => `<tr><td>${r.criteria}</td><td>${r.weight}</td></tr>`)
        .join('')}</tbody></table>`;

  const habitsBlock = rpp.selfAssessmentHabits?.length
    ? `<h2>Instrumen Penilaian Diri: Daftar Pembiasaan Salat</h2>
       <table><thead><tr><th>Perilaku</th><th>Selalu</th><th>Sering</th><th>Kadang</th><th>Tidak Pernah</th></tr></thead>
       <tbody>${rpp.selfAssessmentHabits.map((h) => `<tr><td>${h}</td><td></td><td></td><td></td><td></td></tr>`).join('')}</tbody></table>`
    : '';

  const questionsBlock = rpp.competencyQuestions?.length
    ? `<h2>Contoh Soal / Unjuk Kerja Uji Kompetensi Akhir</h2><ul>${rpp.competencyQuestions.map((q) => `<li>${q}</li>`).join('')}</ul>`
    : '';

  const signBlock = rpp.identity?.teacherSignatory
    ? `<div class="sign-grid">
         <div>Mengetahui,<br/>Guru Pendidikan Agama Islam dan BP,<br/><br/><br/><strong>(${rpp.identity.teacherSignatory})</strong><br/>${rpp.identity.teacherNip ?? ''}</div>
         <div>Bandar Lampung, 2026<br/>Peneliti / Pengembang,<br/><br/><br/><strong>${rpp.identity.developer}</strong><br/>${rpp.identity.developerId ?? ''}</div>
       </div>`
    : '';

  const html = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<title>${rpp.title}</title>
<style>
  body { font-family: 'Segoe UI', Arial, sans-serif; color: #1e293b; max-width: 860px; margin: 28px auto; padding: 0 20px; line-height: 1.55; }
  h1 { color: ${rpp.accentColor}; margin-bottom: 4px; }
  h2 { color: #0f172a; border-bottom: 2px solid #e2e8f0; padding-bottom: 4px; margin-top: 22px; font-size: 1.1rem; }
  table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 0.92rem; }
  th, td { border: 1px solid #cbd5e1; padding: 7px 10px; text-align: left; vertical-align: top; }
  th { background: #f1f5f9; }
  .meta-table th { width: 28%; }
  .sign-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; margin-top: 32px; page-break-inside: avoid; }
</style>
</head>
<body>
  <small>${rpp.code} · EduGrow</small>
  <h1>${rpp.title}</h1>
  <p>${rpp.subtitle}</p>
  ${idBlock}
  ${rpp.identity?.capaianPembelajaran ? `<h2>Capaian Pembelajaran</h2><p>${rpp.identity.capaianPembelajaran}</p>` : ''}
  <h2>Tujuan Pembelajaran</h2>
  <ul>${rpp.objectives.map((o) => `<li>${o}</li>`).join('')}</ul>
  <h2>Alur Tujuan Pembelajaran / Kompetensi</h2>
  <ul>${rpp.competencies.map((c) => `<li>${c}</li>`).join('')}</ul>
  ${meetingsBlock}
  ${rubricBlock}
  ${habitsBlock}
  ${questionsBlock}
  ${signBlock}
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = rpp.documentTitle;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
