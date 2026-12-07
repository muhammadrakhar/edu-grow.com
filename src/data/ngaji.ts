export interface IqroTile {
  ar: string;
  lat: string;
  say: string; // phonetic fallback for Indonesian TTS when Arabic voice is absent
  tip: string;
  beats?: number; // 1 = pendek, 2 = panjang (mad)
}

export interface IqroStage {
  id: string;
  level: number;
  title: string;
  subtitle: string;
  story: string;
  badge: string;
  traceSample: string;
  tiles: IqroTile[];
  drills: { ar: string; lat: string; say: string }[];
}

export const IQRO_STAGES: IqroStage[] = [
  {
    id: 'iqro-1a',
    level: 1,
    title: 'Tahap 1 · Langkah Pertama Fathah',
    subtitle: 'Alif, Ba, Ta, Tsa pendek tegas',
    story: 'Buka mulut sedikit dan baca pendek satu ketukan saja, jangan dipanjangkan ya!',
    badge: 'Lentera Pertama',
    traceSample: 'بَ',
    tiles: [
      { ar: 'اَ', lat: 'A', say: 'a', tip: 'Suara bersih dari tenggorokan, mulut terbuka.' },
      { ar: 'بَ', lat: 'Ba', say: 'ba', tip: 'Satu titik di bawah seperti perahu. Dua bibir bertemu ringan.' },
      { ar: 'تَ', lat: 'Ta', say: 'ta', tip: 'Dua titik di atas seperti mata tersenyum.' },
      { ar: 'ثَ', lat: 'Tsa', say: 'tsa', tip: 'Tiga titik di atas. Ujung lidah sentuh ujung gigi atas.' },
    ],
    drills: [
      { ar: 'اَ بَ تَ', lat: 'A - Ba - Ta', say: 'a, ba, ta' },
      { ar: 'بَ تَ ثَ', lat: 'Ba - Ta - Tsa', say: 'ba, ta, tsa' },
      { ar: 'تَ اَ ثَ بَ', lat: 'Ta - A - Tsa - Ba', say: 'ta, a, tsa, ba' },
    ],
  },
  {
    id: 'iqro-1b',
    level: 2,
    title: 'Tahap 2 · Rahasia Titik Kembar',
    subtitle: 'Jim, Ha, Kha & Dal, Dzal, Ra, Zai',
    story: 'Bentuk hurufnya mirip! Yuk perhatikan letak titiknya supaya tidak tertukar.',
    badge: 'Penjaga Titik',
    traceSample: 'جَ',
    tiles: [
      { ar: 'جَ', lat: 'Ja', say: 'ja', tip: 'Ada satu titik di dalam perutnya.' },
      { ar: 'حَ', lat: 'Ḥa', say: 'ha bersih', tip: 'Polos tanpa titik, suara halus bersih dari tengah tenggorokan.' },
      { ar: 'خَ', lat: 'Kha', say: 'kho', tip: 'Satu titik di atas kepala, bunyi sedikit berdesir.' },
      { ar: 'دَ', lat: 'Da', say: 'da', tip: 'Punggung melengkung tanpa titik.' },
      { ar: 'ذَ', lat: 'Dza', say: 'dza', tip: 'Punya titik di atas, ujung lidah keluar sedikit.' },
      { ar: 'رَ', lat: 'Ra', say: 'ro', tip: 'Seperti perosotan, ujung lidah bergetar ringan.' },
      { ar: 'زَ', lat: 'Za', say: 'za', tip: 'Perosotan dengan bintang titik di atas, berdengung seperti lebah.' },
    ],
    drills: [
      { ar: 'جَ حَ خَ', lat: 'Ja - Ḥa - Kha', say: 'ja, ha, kho' },
      { ar: 'دَ ذَ رَ زَ', lat: 'Da - Dza - Ra - Za', say: 'da, dza, ro, za' },
      { ar: 'جَ رَ خَ زَ', lat: 'Ja - Ra - Kha - Za', say: 'ja, ro, kho, za' },
    ],
  },
  {
    id: 'iqro-2',
    level: 3,
    title: 'Tahap 3 · Kereta Huruf Sambung',
    subtitle: 'Membaca 2–3 huruf bergandengan dari kanan',
    story: 'Huruf hijaiyah suka bergandengan tangan! Ingat titiknya tetap sama walau tangannya menyambung.',
    badge: 'Nahkoda Sambung',
    traceSample: 'كَتَبَ',
    tiles: [
      { ar: 'بَتَ', lat: 'Ba-ta', say: 'ba ta', tip: 'Titik satu di bawah (Ba) gandeng titik dua di atas (Ta).' },
      { ar: 'تَبَ', lat: 'Ta-ba', say: 'ta ba', tip: 'Baca dari kanan: Ta dulu, baru Ba.' },
      { ar: 'كَتَبَ', lat: 'Ka-ta-ba', say: 'ka ta ba', tip: 'Tiga huruf pendek berurutan: Ka - Ta - Ba.' },
      { ar: 'فَتَحَ', lat: 'Fa-ta-ḥa', say: 'fa ta ha', tip: 'Fa satu titik, Ta dua titik, Ha polos di ujung.' },
      { ar: 'نَصَرَ', lat: 'Na-ṣa-ra', say: 'na sho ro', tip: 'Jaga tiap huruf tetap pendek satu ketukan.' },
    ],
    drills: [
      { ar: 'بَتَ تَبَ', lat: 'Bata - Taba', say: 'ba ta, ta ba' },
      { ar: 'كَتَبَ فَتَحَ', lat: 'Kataba - Fataḥa', say: 'ka ta ba, fa ta ha' },
    ],
  },
  {
    id: 'iqro-3',
    level: 4,
    title: 'Tahap 4 · Tiga Nada Harakat (A · I · U)',
    subtitle: 'Fathah di atas, Kasrah di bawah, Dhammah melengkung',
    story: 'Garis di atas bunyinya A, garis di bawah bunyinya I, tanda kecil seperti pita di atas bunyinya U!',
    badge: 'Pelantun Harakat',
    traceSample: 'كُتِبَ',
    tiles: [
      { ar: 'بَ بِ بُ', lat: 'Ba - Bi - Bu', say: 'ba, bi, bu', tip: 'Tersenyum saat Bi, monyongkan bibir saat Bu.' },
      { ar: 'تَ تِ تُ', lat: 'Ta - Ti - Tu', say: 'ta, ti, tu', tip: 'Ucapkan jelas tanpa memanjangkan ujungnya.' },
      { ar: 'كُتِبَ', lat: 'Ku-ti-ba', say: 'ku ti ba', tip: 'Mulai dengan bibir bulat Ku, senyum Ti, buka Ba.' },
      { ar: 'رُسُلُ', lat: 'Ru-su-lu', say: 'ru su lu', tip: 'Ketiganya memakai Dhammah (U)!' },
      { ar: 'حُمِدَ', lat: 'Ḥu-mi-da', say: 'hu mi da', tip: 'Perhatikan perubahan U → I → A.' },
    ],
    drills: [
      { ar: 'كُتِبَ حُمِدَ', lat: 'Kutiba - Ḥumida', say: 'ku ti ba, hu mi da' },
      { ar: 'سَمِعَ رُسُلُ', lat: 'Sami‘a - Rusulu', say: 'sa mi a, ru su lu' },
    ],
  },
  {
    id: 'iqro-4',
    level: 5,
    title: 'Tahap 5 · Ayunan Panjang & Tanwin',
    subtitle: 'Mad 2 ketukan & bunyi -an, -in, -un',
    story: 'Kalau ada Alif, Ya sukun, atau Wawu sukun menemani, ayunkan suaramu 2 ketukan. Garis kembar di ujung berbunyi N!',
    badge: 'Bintang Iqro',
    traceSample: 'سَلَامٌ',
    tiles: [
      { ar: 'بَا', lat: 'Bā (2 ketuk)', say: 'baa', tip: 'Ayun dua ketukan karena ditemani Alif.', beats: 2 },
      { ar: 'بِيْ', lat: 'Bī (2 ketuk)', say: 'bii', tip: 'Kasrah bertemu Ya sukun: ayun lembut dua ketukan.', beats: 2 },
      { ar: 'بُوْ', lat: 'Bū (2 ketuk)', say: 'buu', tip: 'Dhammah bertemu Wawu sukun: bibir bulat dua ketukan.', beats: 2 },
      { ar: 'كِتَابٌ', lat: 'Ki-tā-bun', say: 'ki taa bun', tip: 'Ki pendek, Tā panjang 2 ketuk, Bun berdengung jelas.', beats: 2 },
      { ar: 'سَلَامٌ', lat: 'Sa-lā-mun', say: 'sa laa mun', tip: 'Sa pendek, Lā panjang 2 ketuk, ditutup Mun.', beats: 2 },
      { ar: 'عَلِيْمٌ', lat: '‘A-lī-mun', say: 'a lii mun', tip: 'Lī diayun dua ketukan sebelum Mun.', beats: 2 },
    ],
    drills: [
      { ar: 'بَا بِيْ بُوْ', lat: 'Bā - Bī - Bū', say: 'baa, bii, buu' },
      { ar: 'كِتَابٌ سَلَامٌ', lat: 'Kitābun - Salāmun', say: 'ki taa bun, sa laa mun' },
    ],
  },
];
