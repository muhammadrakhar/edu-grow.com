/**
 * tahsinService:
 * Kurikulum & penyimpanan progres fitur baru Tahsin (Makharijul Huruf, Sifat Huruf,
 * dan Mad Thabi'i / Ghunnah Juz 30) yang terhubung ke recitationAudioService,
 * Raport Anak (`area: 'tahsin'`), dan `gradeService` (`sub-tahsin`).
 */
import { API_CONFIG, API_ENDPOINTS } from '../config/api';
import { addRaport, read, uid, useStored, write, type RaportEntry } from '../lib/store';
import type { RecitationEvaluation } from './recitationAudioService';

export type TahsinCategory = 'makhraj' | 'sifat' | 'mad_ghunnah';

export interface TahsinDrillItem {
  id: string;
  letters: string;
  exampleAr: string;
  exampleLat: string;
  makhrajPlace: string;
  sifatTag: string;
  articulationTip: string;
  commonMistake: string;
  keywords: string[];
}

export interface TahsinLesson {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  category: TahsinCategory;
  categoryLabel: string;
  badge: string;
  accent: string;
  grad: string;
  introSpeech: string;
  anatomyHint: string;
  items: TahsinDrillItem[];
}

export interface TahsinPracticeLog {
  id: string;
  studentId: string;
  lessonId: string;
  lessonTitle: string;
  category: TahsinCategory;
  itemsCompleted: number;
  itemsTotal: number;
  averageScore: number;
  stars: number;
  evaluations: Pick<RecitationEvaluation, 'stepKey' | 'stepLabel' | 'score' | 'status' | 'fluency' | 'source'>[];
  createdAt: string;
}

export const TAHSIN_LOGS_KEY = 'eg.tahsin.logs.v1';

export const TAHSIN_LESSONS: TahsinLesson[] = [
  {
    id: 'tahsin-halq',
    order: 1,
    title: 'Makhraj Tenggorokan (Al-Halq)',
    subtitle: 'Membedakan bunyi bersih & jernih dari pangkal, tengah, dan ujung tenggorokan',
    category: 'makhraj',
    categoryLabel: 'Makhraj Huruf',
    badge: 'Ahli Tenggorokan',
    accent: '#0F766E',
    grad: 'linear-gradient(135deg, #0D9488 0%, #34D399 100%)',
    introSpeech: 'Yuk kenali huruf tenggorokan! Rasakan aliran udara halus dari leher tanpa tergesa-gesa.',
    anatomyHint: 'Fokus area tenggorokan bawah (ء ه), tengah (ع ح), dan atas (غ خ).',
    items: [
      {
        id: 'halq-ha',
        letters: 'حَ · حِ · حُ',
        exampleAr: 'اَلْحَمْدُ لِلّٰهِ',
        exampleLat: 'Al-ḥamdu lillāh',
        makhrajPlace: 'Tengah Tenggorokan',
        sifatTag: 'Hams (Berdesis halus)',
        articulationTip: 'Keluarkan udara bersih dan pedas lembut dari tengah tenggorokan, bukan dari dada seperti “h” biasa.',
        commonMistake: 'Jangan tertukar dengan huruf Ha besar (هـ) yang lebih berat di pangkal tenggorokan.',
        keywords: ['alhamdu', 'hamdu', 'lillah', 'ha'],
      },
      {
        id: 'halq-ain',
        letters: 'عَ · عِ · عُ',
        exampleAr: 'رَبِّ الْعٰلَمِيْنَ',
        exampleLat: 'Rabbil-‘ālamīn',
        makhrajPlace: 'Tengah Tenggorokan',
        sifatTag: 'Tawassuth (Mengalir sedang)',
        articulationTip: 'Tekan lembut tengah tenggorokan sehingga terdengar jernih “ ‘a ”, bukan bunyi sengau hidung.',
        commonMistake: 'Hindari mengucapkan “a” biasa seperti Hamzah (أ) tanpa tekanan tenggorokan tengah.',
        keywords: ['rabbil', 'alamin', 'ain'],
      },
      {
        id: 'halq-kho',
        letters: 'خَ · خِ · خُ',
        exampleAr: 'خَيْرٌ لَّكَ',
        exampleLat: 'Khairul laka',
        makhrajPlace: 'Ujung Tenggorokan (Atas)',
        sifatTag: 'Isti’la (Tebal)',
        articulationTip: 'Angkat pangkal lidah dan bunyikan getaran halus di tenggorokan atas dengan suara tebal.',
        commonMistake: 'Jangan terlalu kasar mengorok, cukup lembut namun jelas tebalnya.',
        keywords: ['khairul', 'khair', 'laka', 'kho'],
      },
    ],
  },
  {
    id: 'tahsin-lisan',
    order: 2,
    title: 'Makhraj Lidah (Al-Lisan)',
    subtitle: 'Melatih ketepatan ujung & pangkal lidah agar huruf tidak tertukar',
    category: 'makhraj',
    categoryLabel: 'Makhraj Huruf',
    badge: 'Fasih Al-Lisan',
    accent: '#D97706',
    grad: 'linear-gradient(135deg, #D97706 0%, #FBBF24 100%)',
    introSpeech: 'Sekarang kita melatih ketepatan lidah pada huruf Qaf, Shad, dan Dzal!',
    anatomyHint: 'Perhatikan sentuhan pangkal lidah (ق) dan ujung lidah ke gigi seri (ذ ص).',
    items: [
      {
        id: 'lisan-qaf',
        letters: 'قَ · قِ · قُ',
        exampleAr: 'قُلْ هُوَ اللّٰهُ اَحَدٌ',
        exampleLat: 'Qul huwallāhu aḥad',
        makhrajPlace: 'Pangkal Lidah + Langit-langit Lunak',
        sifatTag: 'Isti’la & Syiddah',
        articulationTip: 'Tempelkan pangkal lidah ke bagian dalam langit-langit atas lalu lepaskan dengan bunyi tebal “Qo”.',
        commonMistake: 'Jangan diucapkan tipis seperti huruf Kaf (ك / K).',
        keywords: ['qul', 'huwallahu', 'ahad', 'qaf'],
      },
      {
        id: 'lisan-shod',
        letters: 'صَ · صِ · صُ',
        exampleAr: 'اِهْدِنَا الصِّرَاطَ',
        exampleLat: 'Ihdinaṣ-ṣirāṭa',
        makhrajPlace: 'Ujung Lidah + Gigi Seri Bawah',
        sifatTag: 'Shafir (Desis kuat) & Tebal',
        articulationTip: 'Rapatkan gigi sedikit sambil menebalkan pangkal lidah sehingga keluar desisan penuh “Sho”.',
        commonMistake: 'Jangan diucapkan tipis seperti huruf Sin (س / S).',
        keywords: ['ihdina', 'sirata', 'shirath', 'shod'],
      },
      {
        id: 'lisan-dzal',
        letters: 'ذَ · ذِ · ذُ',
        exampleAr: 'صِرَاطَ الَّذِيْنَ',
        exampleLat: 'Ṣirāṭal-lażīna',
        makhrajPlace: 'Ujung Lidah + Ujung Gigi Seri Atas',
        sifatTag: 'Rakhawah (Mengalir lembut)',
        articulationTip: 'Keluarkan sedikit ujung lidah menyentuh ujung gigi atas secara lembut tanpa memantul.',
        commonMistake: 'Jangan berdesis seperti huruf Zai (ز / Z).',
        keywords: ['siratal', 'ladzina', 'alladzina', 'dzal'],
      },
    ],
  },
  {
    id: 'tahsin-syafatan',
    order: 3,
    title: 'Makhraj Bibir (Asy-Syafatan)',
    subtitle: 'Gerakan bibir yang jelas & lincah untuk huruf Fa, Ba, Mim, dan Wawu',
    category: 'makhraj',
    categoryLabel: 'Makhraj Huruf',
    badge: 'Bibir Terlatih',
    accent: '#2563EB',
    grad: 'linear-gradient(135deg, #2563EB 0%, #38BDF8 100%)',
    introSpeech: 'Huruf bibir paling seru dilatih sambil melihat gerakan bibir kita sendiri!',
    anatomyHint: 'Libatkan pertemuan bibir atas & bawah (ب م و) serta gigi atas + bibir bawah (ف).',
    items: [
      {
        id: 'syaf-fa',
        letters: 'فَ · فِ · فُ',
        exampleAr: 'فَصَلِّ لِرَبِّكَ',
        exampleLat: 'Fa ṣalli lirabbika',
        makhrajPlace: 'Ujung Gigi Atas + Perut Bibir Bawah',
        sifatTag: 'Hams (Udara mengalir)',
        articulationTip: 'Sentuhkan ujung gigi seri atas ke bagian dalam bibir bawah lalu alirkan udara lembut “Fa”.',
        commonMistake: 'Jangan merapatkan kedua bibir seperti huruf “P”.',
        keywords: ['fasalli', 'fasholli', 'lirabbika', 'fa'],
      },
      {
        id: 'syaf-mim',
        letters: 'مَ · مِ · مُ',
        exampleAr: 'مٰلِكِ يَوْمِ الدِّيْنِ',
        exampleLat: 'Māliki yaumid-dīn',
        makhrajPlace: 'Dua Bibir Rapat Lembut',
        sifatTag: 'Ghunnah (Dengung hidung)',
        articulationTip: 'Rapatkan kedua bibir dengan santai tanpa menekan terlalu keras agar bunyi “Ma” jernih.',
        commonMistake: 'Hindari membuka bibir sebelum bunyi Mim selesai.',
        keywords: ['maliki', 'yaumiddin', 'mim'],
      },
      {
        id: 'syaf-wawu',
        letters: 'وَ · وِ · وُ',
        exampleAr: 'وَالْعَصْرِ',
        exampleLat: 'Wal-‘aṣr',
        makhrajPlace: 'Dua Bibir Memonyong Bulat',
        sifatTag: 'Jahr & Rakhawah',
        articulationTip: 'Bulatkan (monyongkan) kedua bibir dengan lubang kecil di tengah tanpa menyentuhkan gigi.',
        commonMistake: 'Jangan sampai gigi atas menyentuh bibir bawah seperti huruf “V”.',
        keywords: ['wal', 'asr', 'ashr', 'wawu'],
      },
    ],
  },
  {
    id: 'tahsin-sifat',
    order: 4,
    title: 'Sifat Huruf: Qalqalah & Hams',
    subtitle: 'Memantulkan huruf Qalqalah sukun dengan indah & menjaga hembusan Hams',
    category: 'sifat',
    categoryLabel: 'Sifat Huruf',
    badge: 'Bintang Qalqalah',
    accent: '#7C3AED',
    grad: 'linear-gradient(135deg, #7C3AED 0%, #A78BFA 100%)',
    introSpeech: 'Ingat lima huruf Qalqalah yang memantul saat sukun: Ba, Jim, Dal, Tho, dan Qaf!',
    anatomyHint: 'Rumus hafalan Qalqalah: بَ جُ دِ طَ قُ (BA-JU DI TO-QO).',
    items: [
      {
        id: 'sifat-qalqalah-dal',
        letters: 'قُلْ هُوَ اللّٰهُ اَحَدٌ',
        exampleAr: 'لَمْ يَلِدْ وَلَمْ يُوْلَدْ',
        exampleLat: 'Lam yalid wa lam yūlad',
        makhrajPlace: 'Ujung Lidah (Huruf Dal Sukun)',
        sifatTag: 'Qalqalah (Memantul)',
        articulationTip: 'Pantulkan huruf Dal sukun secara ringan dan bulat: “yalid(e) … yūlad(e)”, tanpa ditambah vokal panjang.',
        commonMistake: 'Jangan terlalu menyeret pantulan sehingga terdengar seperti “yalida”.',
        keywords: ['lam', 'yalid', 'walam', 'yulad'],
      },
      {
        id: 'sifat-qalqalah-qaf',
        letters: 'بِرَبِّ الْفَلَقِ',
        exampleAr: 'قُلْ اَعُوْذُ بِرَبِّ الْفَلَقِ',
        exampleLat: 'Qul a‘ūżu birabbil-falaq',
        makhrajPlace: 'Pangkal Lidah (Huruf Qaf Waqaf)',
        sifatTag: 'Qalqalah Kubra',
        articulationTip: 'Saat berhenti di akhir ayat “Al-Falaq”, pantulkan bunyi Qaf dengan mantap namun tetap lembut.',
        commonMistake: 'Jangan berhenti mematikan Qaf tanpa pantulan sama sekali.',
        keywords: ['qul', 'audzu', 'birabbil', 'falaq'],
      },
      {
        id: 'sifat-hams-kaf',
        letters: 'اَعْطَيْنٰكَ · لَكَ',
        exampleAr: 'اِنَّآ اَعْطَيْنٰكَ الْكَوْثَرَ',
        exampleLat: 'Innā a‘ṭainākal-kauṡar',
        makhrajPlace: 'Pangkal Lidah Depan (Kaf & Ta)',
        sifatTag: 'Hams (Hembusan lembut)',
        articulationTip: 'Berikan hembusan napas ringan dan bersih pada huruf Kaf/Ta tanpa berlebihan.',
        commonMistake: 'Jangan meniup terlalu keras hingga mengaburkan bunyi huruf berikutnya.',
        keywords: ['inna', 'atainakal', 'kautsar'],
      },
    ],
  },
  {
    id: 'tahsin-mad',
    order: 5,
    title: 'Mad Thabi’i & Ghunnah (Juz 30)',
    subtitle: 'Menjaga ayunan panjang 2 harakat dan dengung merdu pada surat pendek',
    category: 'mad_ghunnah',
    categoryLabel: 'Mad & Ghunnah',
    badge: 'Hafiz Tahsin',
    accent: '#059669',
    grad: 'linear-gradient(135deg, #059669 0%, #34D399 100%)',
    introSpeech: 'Ayo jaga ketukan Mad 2 harakat dan dengung Ghunnah agar bacaan Al-Qur’an terdengar merdu!',
    anatomyHint: 'Mad Thabi’i = 2 ketukan ayunan stabil; Ghunnah (نّ / مّ) = ditahan dengung di hidung 2 ketukan.',
    items: [
      {
        id: 'mad-bismillah',
        letters: 'مٰ · حِيْ',
        exampleAr: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',
        exampleLat: 'Bismillāhir-raḥmānir-raḥīm',
        makhrajPlace: 'Rongga Mulut (Al-Jauf)',
        sifatTag: 'Mad 2 Harakat',
        articulationTip: 'Ayunkan panjang “mā” tepat 2 ketukan stabil, lalu tutup “raḥīm” dengan tenang.',
        commonMistake: 'Jangan memendekkan “raḥmā” menjadi 1 ketukan karena terburu-buru.',
        keywords: ['bismillah', 'rahmanir', 'rahim'],
      },
      {
        id: 'ghunnah-annas',
        letters: 'اِنَّ · النَّاسِ',
        exampleAr: 'قُلْ اَعُوْذُ بِرَبِّ النَّاسِ',
        exampleLat: 'Qul a‘ūżu birabbin-nās',
        makhrajPlace: 'Pangkal Hidung (Al-Khaisyum)',
        sifatTag: 'Ghunnah Musyaddadah (2 ketuk)',
        articulationTip: 'Tahan dengung pada huruf Nun bertasydid (“bin-nās”) sekitar 2 ketukan lembut di hidung.',
        commonMistake: 'Jangan langsung melewati Nun bertasydid tanpa dengung.',
        keywords: ['qul', 'audzu', 'birabbin', 'nas', 'annas'],
      },
      {
        id: 'mad-kautsar',
        letters: 'اِنَّآ · نٰكَ',
        exampleAr: 'اِنَّ شَانِئَكَ هُوَ الْاَبْتَرُ',
        exampleLat: 'Inna syāni’aka huwal-abtar',
        makhrajPlace: 'Al-Khaisyum + Al-Jauf',
        sifatTag: 'Ghunnah + Mad Thabi’i',
        articulationTip: 'Dengungkan “Inna” 2 ketuk, panjangkan “syā” 2 ketuk, lalu pantulkan Ba sukun pada “abtar”.',
        commonMistake: 'Jaga tempo tetap konstan dari awal sampai akhir ayat.',
        keywords: ['inna', 'syaniaka', 'huwal', 'abtar'],
      },
    ],
  },
];

export function getTahsinLogs(): TahsinPracticeLog[] {
  return read<TahsinPracticeLog[]>(TAHSIN_LOGS_KEY, []);
}

export const useTahsinLogs = () => useStored<TahsinPracticeLog[]>(TAHSIN_LOGS_KEY, []);

/** Simpan hasil latihan Tahsin ke log lokal, Raport Anak, dan placeholder API */
export async function completeTahsinLesson(input: {
  studentId: string;
  lesson: TahsinLesson;
  evaluations: RecitationEvaluation[];
  durationSec: number;
}): Promise<{ log: TahsinPracticeLog; raport: RaportEntry }> {
  const scores = input.evaluations.map((e) => e.score);
  const averageScore = scores.length
    ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    : 80;
  const stars = averageScore >= 86 ? 3 : averageScore >= 70 ? 2 : 1;

  const log: TahsinPracticeLog = {
    id: `ths-${uid()}`,
    studentId: input.studentId,
    lessonId: input.lesson.id,
    lessonTitle: input.lesson.title,
    category: input.lesson.category,
    itemsCompleted: input.evaluations.length,
    itemsTotal: input.lesson.items.length,
    averageScore,
    stars,
    evaluations: input.evaluations.map((e) => ({
      stepKey: e.stepKey,
      stepLabel: e.stepLabel,
      score: e.score,
      status: e.status,
      fluency: e.fluency,
      source: e.source,
    })),
    createdAt: new Date().toISOString(),
  };

  write(TAHSIN_LOGS_KEY, [log, ...getTahsinLogs()].slice(0, 80));

  const lancarCount = input.evaluations.filter((e) => e.fluency === 'lancar').length;
  const raport = addRaport({
    area: 'tahsin',
    title: `Tahsin · ${input.lesson.title}`,
    score: averageScore,
    stars,
    durationSec: Math.max(10, input.durationSec),
    details: [
      { label: 'Kategori Tahsin', value: input.lesson.categoryLabel },
      { label: 'Latihan Selesai', value: `${input.evaluations.length}/${input.lesson.items.length} baris bacaan` },
      { label: 'Kelancaran (Mic/Observasi)', value: `${lancarCount} lancar · skor rata-rata ${averageScore}` },
    ],
    badge: input.lesson.badge,
  });

  if (!API_CONFIG.useMockData) {
    void fetch(API_ENDPOINTS.tahsin.logs, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(log),
    }).catch(() => {
      /* offline-safe */
    });
  }

  return { log, raport };
}
