/**
 * Shalat Kids content. Bacaan memakai versi ringkas yang umum diajarkan di TK/SD.
 * Mohon ditinjau ustadz/ustadzah pendamping sebelum dipakai di kelas.
 */
export type Pose = 'berdiri' | 'takbir' | 'sedekap' | 'rukuk' | 'sujud' | 'duduk' | 'salamKanan' | 'salamKiri';

export interface Reading {
  ar: string[];
  lat: string[];
  arti: string;
  repeat?: number;
}
export interface Step {
  key: string;
  pose: Pose;
  name: string;
  guide: string; // short instruction for the child
  reading?: Reading;
  rakaat: number;
}

const R = {
  takbir: { ar: ['اللّٰهُ أَكْبَرُ'], lat: ['Allāhu akbar'], arti: 'Allah Maha Besar.' },
  fatihah: {
    ar: ['بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ', 'اَلْحَمْدُ لِلّٰهِ رَبِّ الْعٰلَمِيْنَ', 'الرَّحْمٰنِ الرَّحِيْمِ', 'مٰلِكِ يَوْمِ الدِّيْنِ', 'اِيَّاكَ نَعْبُدُ وَاِيَّاكَ نَسْتَعِيْنُ', 'اِهْدِنَا الصِّرَاطَ الْمُسْتَقِيْمَ', 'صِرَاطَ الَّذِيْنَ اَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوْبِ عَلَيْهِمْ وَلَا الضَّاۤلِّيْنَ'],
    lat: ['Bismillāhir-raḥmānir-raḥīm', 'Al-ḥamdu lillāhi rabbil-‘ālamīn', 'Ar-raḥmānir-raḥīm', 'Māliki yaumid-dīn', 'Iyyāka na‘budu wa iyyāka nasta‘īn', 'Ihdinaṣ-ṣirāṭal-mustaqīm', 'Ṣirāṭal-lażīna an‘amta ‘alaihim, gairil-magḍūbi ‘alaihim wa laḍ-ḍāllīn'],
    arti: 'Surat Al-Fatihah: memuji Allah dan meminta ditunjukkan jalan yang lurus.',
  },
  ikhlas: {
    ar: ['قُلْ هُوَ اللّٰهُ اَحَدٌ', 'اَللّٰهُ الصَّمَدُ', 'لَمْ يَلِدْ وَلَمْ يُوْلَدْ', 'وَلَمْ يَكُنْ لَّهٗ كُفُوًا اَحَدٌ'],
    lat: ['Qul huwallāhu aḥad', 'Allāhuṣ-ṣamad', 'Lam yalid wa lam yūlad', 'Wa lam yakun lahū kufuwan aḥad'],
    arti: 'Surat Al-Ikhlas: Allah itu Esa, tidak ada yang menyamai-Nya.',
  },
  kautsar: {
    ar: ['اِنَّآ اَعْطَيْنٰكَ الْكَوْثَرَ', 'فَصَلِّ لِرَبِّكَ وَانْحَرْ', 'اِنَّ شَانِئَكَ هُوَ الْاَبْتَرُ'],
    lat: ['Innā a‘ṭainākal-kauṡar', 'Fa ṣalli lirabbika wanḥar', 'Inna syāni’aka huwal-abtar'],
    arti: 'Surat Al-Kautsar: Allah memberi nikmat yang banyak, maka dirikanlah salat.',
  },
  rukuk: { ar: ['سُبْحَانَ رَبِّيَ الْعَظِيْمِ'], lat: ['Subḥāna rabbiyal-‘aẓīm'], arti: 'Maha Suci Tuhanku Yang Maha Agung.', repeat: 3 },
  itidal: { ar: ['سَمِعَ اللّٰهُ لِمَنْ حَمِدَهُ', 'رَبَّنَا لَكَ الْحَمْدُ'], lat: ['Sami‘allāhu liman ḥamidah', 'Rabbanā lakal-ḥamd'], arti: 'Allah mendengar orang yang memuji-Nya. Ya Tuhan kami, segala puji untuk-Mu.' },
  sujud: { ar: ['سُبْحَانَ رَبِّيَ الْاَعْلٰى'], lat: ['Subḥāna rabbiyal-a‘lā'], arti: 'Maha Suci Tuhanku Yang Maha Tinggi.', repeat: 3 },
  duduk: { ar: ['رَبِّ اغْفِرْ لِيْ وَارْحَمْنِيْ وَاجْبُرْنِيْ وَارْفَعْنِيْ وَارْزُقْنِيْ وَاهْدِنِيْ وَعَافِنِيْ وَاعْفُ عَنِّيْ'], lat: ['Rabbigfir lī warḥamnī wajburnī warfa‘nī warzuqnī wahdinī wa ‘āfinī wa‘fu ‘annī'], arti: 'Ya Allah, ampuni aku, sayangi aku, cukupkan aku, angkat derajatku, beri aku rezeki, petunjuk, sehat, dan maafkan aku.' },
  tasyahud: {
    ar: ['اَلتَّحِيَّاتُ لِلّٰهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ', 'اَلسَّلَامُ عَلَيْكَ اَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ', 'اَلسَّلَامُ عَلَيْنَا وَعَلٰى عِبَادِ اللّٰهِ الصَّالِحِيْنَ', 'اَشْهَدُ اَنْ لَا اِلٰهَ اِلَّا اللّٰهُ وَاَشْهَدُ اَنَّ مُحَمَّدًا رَسُوْلُ اللّٰهِ'],
    lat: ['At-taḥiyyātu lillāhi waṣ-ṣalawātu waṭ-ṭayyibāt', 'As-salāmu ‘alaika ayyuhan-nabiyyu wa raḥmatullāhi wa barakātuh', 'As-salāmu ‘alainā wa ‘alā ‘ibādillāhiṣ-ṣāliḥīn', 'Asyhadu allā ilāha illallāh, wa asyhadu anna Muḥammadar rasūlullāh'],
    arti: 'Penghormatan untuk Allah, salam untuk Nabi dan orang saleh, serta dua kalimat syahadat.',
  },
  shalawat: { ar: ['اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ وَعَلٰى اٰلِ مُحَمَّدٍ'], lat: ['Allāhumma ṣalli ‘alā Muḥammad wa ‘alā āli Muḥammad'], arti: 'Ya Allah, limpahkan rahmat kepada Nabi Muhammad dan keluarganya.' },
  salam: { ar: ['اَلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ'], lat: ['As-salāmu ‘alaikum wa raḥmatullāh'], arti: 'Semoga keselamatan dan rahmat Allah untukmu.' },
} satisfies Record<string, Reading>;

export interface ShalatKind {
  id: string;
  name: string;
  rakaat: number;
  niat: string;
}
export const SHALAT: ShalatKind[] = [
  { id: 'subuh', name: 'Subuh', rakaat: 2, niat: 'Aku niat salat Subuh dua rakaat karena Allah.' },
  { id: 'dzuhur', name: 'Dzuhur', rakaat: 4, niat: 'Aku niat salat Dzuhur empat rakaat karena Allah.' },
  { id: 'ashar', name: 'Ashar', rakaat: 4, niat: 'Aku niat salat Ashar empat rakaat karena Allah.' },
  { id: 'maghrib', name: 'Maghrib', rakaat: 3, niat: 'Aku niat salat Maghrib tiga rakaat karena Allah.' },
  { id: 'isya', name: 'Isya', rakaat: 4, niat: 'Aku niat salat Isya empat rakaat karena Allah.' },
];

/** Builds the full, ordered flow from niat to salam for a given shalat. */
export function buildFlow(s: ShalatKind): Step[] {
  const out: Step[] = [];
  const add = (rk: number, key: string, pose: Pose, name: string, guide: string, reading?: Reading) => out.push({ key: `${rk}-${key}`, pose, name, guide, reading, rakaat: rk });
  for (let rk = 1; rk <= s.rakaat; rk++) {
    if (rk === 1) {
      add(rk, 'niat', 'berdiri', 'Berdiri dan niat', `Berdiri tegak menghadap kiblat. Ucapkan niat di dalam hati: ${s.niat}`);
      add(rk, 'takbir', 'takbir', 'Takbiratul ihram', 'Angkat kedua tangan sejajar telinga, lalu ucapkan:', R.takbir);
    } else {
      add(rk, 'bangun', 'takbir', `Berdiri untuk rakaat ke-${rk}`, 'Bangun sambil mengucapkan takbir.', R.takbir);
    }
    add(rk, 'fatihah', 'sedekap', 'Membaca Al-Fatihah', 'Tangan kanan di atas tangan kiri di depan dada. Baca Al-Fatihah:', R.fatihah);
    if (rk <= 2) add(rk, 'surat', 'sedekap', 'Membaca surat pendek', 'Lanjutkan dengan surat pendek:', rk === 1 ? R.ikhlas : R.kautsar);
    add(rk, 'rukuk', 'rukuk', 'Rukuk', 'Membungkuk, tangan memegang lutut, punggung lurus. Baca tiga kali:', R.rukuk);
    add(rk, 'itidal', 'berdiri', 'I’tidal', 'Bangun dari rukuk sampai berdiri tegak, lalu baca:', R.itidal);
    add(rk, 'sujud1', 'sujud', 'Sujud', 'Dahi, hidung, kedua telapak tangan, lutut, dan ujung kaki menempel. Baca tiga kali:', R.sujud);
    add(rk, 'duduk', 'duduk', 'Duduk di antara dua sujud', 'Duduk dengan tenang, lalu baca:', R.duduk);
    add(rk, 'sujud2', 'sujud', 'Sujud kedua', 'Sujud lagi dengan tenang. Baca tiga kali:', R.sujud);
    const last = rk === s.rakaat;
    if (rk === 2 && !last) add(rk, 'tasyahudAwal', 'duduk', 'Tasyahud awal', 'Duduk tasyahud dan baca:', R.tasyahud);
    if (last) {
      add(rk, 'tasyahudAkhir', 'duduk', 'Tasyahud akhir', 'Duduk tasyahud akhir. Baca tasyahud:', R.tasyahud);
      add(rk, 'shalawat', 'duduk', 'Shalawat', 'Lanjutkan dengan shalawat:', R.shalawat);
      add(rk, 'salamKanan', 'salamKanan', 'Salam ke kanan', 'Tengokkan kepala ke kanan sambil mengucapkan:', R.salam);
      add(rk, 'salamKiri', 'salamKiri', 'Salam ke kiri', 'Lalu tengokkan kepala ke kiri:', R.salam);
    }
  }
  return out;
}

export const POSE_LABEL: Record<Pose, string> = {
  berdiri: 'Berdiri', takbir: 'Takbir', sedekap: 'Bersedekap', rukuk: 'Rukuk', sujud: 'Sujud', duduk: 'Duduk', salamKanan: 'Salam', salamKiri: 'Salam',
};
