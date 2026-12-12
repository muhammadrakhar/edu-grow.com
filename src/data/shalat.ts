/**
 * Salat Kids curriculum data — mengikuti bacaan & urutan salat standar TK/SD di Indonesia.
 * Lengkap dari Niat, Takbiratul Ihram, Doa Iftitah, Al-Fatihah, Surat Pendek, Rukuk, I'tidal,
 * Sujud, Duduk di antara dua sujud, Tasyahud Awal & Akhir, Shalawat Ibrahimiyah, hingga Salam.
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
  guide: string;
  reading?: Reading;
  rakaat: number;
}

const NIAT_MAP: Record<string, Reading> = {
  subuh: {
    ar: ['اُصَلِّيْ فَرْضَ الصُّبْحِ رَكْعَتَيْنِ مُسْتَقْبِلَ الْقِبْلَةِ اَدَاءً لِلّٰهِ تَعَالٰى'],
    lat: ['Uṣallī farḍaṣ-ṣubḥi rak‘ataini mustaqbilal-qiblati adā’an lillāhi ta‘ālā'],
    arti: 'Aku berniat salat fardu Subuh dua rakaat menghadap kiblat karena Allah Ta’ala.',
  },
  dzuhur: {
    ar: ['اُصَلِّيْ فَرْضَ الظُّهْرِ اَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ اَدَاءً لِلّٰهِ تَعَالٰى'],
    lat: ['Uṣallī farḍaẓ-ẓuhri arba‘a raka‘ātin mustaqbilal-qiblati adā’an lillāhi ta‘ālā'],
    arti: 'Aku berniat salat fardu Dzuhur empat rakaat menghadap kiblat karena Allah Ta’ala.',
  },
  ashar: {
    ar: ['اُصَلِّيْ فَرْضَ الْعَصْرِ اَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ اَدَاءً لِلّٰهِ تَعَالٰى'],
    lat: ['Uṣallī farḍal-‘aṣri arba‘a raka‘ātin mustaqbilal-qiblati adā’an lillāhi ta‘ālā'],
    arti: 'Aku berniat salat fardu Ashar empat rakaat menghadap kiblat karena Allah Ta’ala.',
  },
  maghrib: {
    ar: ['اُصَلِّيْ فَرْضَ الْمَغْرِبِ ثَلَاثَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ اَدَاءً لِلّٰهِ تَعَالٰى'],
    lat: ['Uṣallī farḍal-magribi ṡalāṡa raka‘ātin mustaqbilal-qiblati adā’an lillāhi ta‘ālā'],
    arti: 'Aku berniat salat fardu Maghrib tiga rakaat menghadap kiblat karena Allah Ta’ala.',
  },
  isya: {
    ar: ['اُصَلِّيْ فَرْضَ الْعِشَاءِ اَرْبَعَ رَكَعَاتٍ مُسْتَقْبِلَ الْقِبْلَةِ اَدَاءً لِلّٰهِ تَعَالٰى'],
    lat: ['Uṣallī farḍal-‘isyā’i arba‘a raka‘ātin mustaqbilal-qiblati adā’an lillāhi ta‘ālā'],
    arti: 'Aku berniat salat fardu Isya empat rakaat menghadap kiblat karena Allah Ta’ala.',
  },
};

const R = {
  takbir: {
    ar: ['اللّٰهُ أَكْبَرُ'],
    lat: ['Allāhu akbar'],
    arti: 'Allah Mahabesar.',
  },
  iftitah: {
    ar: [
      'اَللّٰهُ اَكْبَرُ كَبِيْرًا وَالْحَمْدُ لِلّٰهِ كَثِيْرًا وَسُبْحَانَ اللّٰهِ بُكْرَةً وَاَصِيْلًا',
      'اِنِّيْ وَجَّهْتُ وَجْهِيَ لِلَّذِيْ فَطَرَ السَّمٰوٰتِ وَالْاَرْضَ حَنِيْفًا مُسْلِمًا وَمَا اَنَا مِنَ الْمُشْرِكِيْنَ',
      'اِنَّ صَلَاتِيْ وَنُسُكِيْ وَمَحْيَايَ وَمَمَاتِيْ لِلّٰهِ رَبِّ الْعٰلَمِيْنَ لَا شَرِيْكَ لَهُ وَبِذٰلِكَ اُمِرْتُ وَاَنَا مِنَ الْمُسْلِمِيْنَ',
    ],
    lat: [
      'Allāhu akbar kabīrā, wal-ḥamdu lillāhi kaṡīrā, wa subḥānallāhi bukrataw wa aṣīlā',
      'Innī wajjahtu wajhiya lillażī faṭaras-samāwāti wal-arḍa ḥanīfam muslimaw wa mā ana minal-musyrikīn',
      'Inna ṣalātī wa nusukī wa maḥyāya wa mamātī lillāhi rabbil-‘ālamīn, lā syarīka lahū wa biżālika umirtu wa ana minal-muslimīn',
    ],
    arti: 'Allah Mahabesar dengan segala kebesaran, segala puji yang banyak bagi Allah. Aku hadapkan wajahku kepada Tuhan pencipta langit dan bumi dengan tulus dan berserah diri.',
  },
  fatihah: {
    ar: [
      'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',
      'اَلْحَمْدُ لِلّٰهِ رَبِّ الْعٰلَمِيْنَ',
      'الرَّحْمٰنِ الرَّحِيْمِ',
      'مٰلِكِ يَوْمِ الدِّيْنِ',
      'اِيَّاكَ نَعْبُدُ وَاِيَّاكَ نَسْتَعِيْنُ',
      'اِهْدِنَا الصِّرَاطَ الْمُسْتَقِيْمَ',
      'صِرَاطَ الَّذِيْنَ اَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوْبِ عَلَيْهِمْ وَلَا الضَّاۤلِّيْنَ',
    ],
    lat: [
      'Bismillāhir-raḥmānir-raḥīm',
      'Al-ḥamdu lillāhi rabbil-‘ālamīn',
      'Ar-raḥmānir-raḥīm',
      'Māliki yaumid-dīn',
      'Iyyāka na‘budu wa iyyāka nasta‘īn',
      'Ihdinaṣ-ṣirāṭal-mustaqīm',
      'Ṣirāṭal-lażīna an‘amta ‘alaihim, gairil-magḍūbi ‘alaihim wa laḍ-ḍāllīn (Āmīn)',
    ],
    arti: 'Surat Al-Fatihah: memuji Allah Yang Maha Pengasih lagi Maha Penyayang dan memohon petunjuk jalan yang lurus.',
  },
  ikhlas: {
    ar: ['قُلْ هُوَ اللّٰهُ اَحَدٌ', 'اَللّٰهُ الصَّمَدُ', 'لَمْ يَلِدْ وَلَمْ يُوْلَدْ', 'وَلَمْ يَكُنْ لَّهٗ كُفُوًا اَحَدٌ'],
    lat: ['Qul huwallāhu aḥad', 'Allāhuṣ-ṣamad', 'Lam yalid wa lam yūlad', 'Wa lam yakul-lahū kufuwan aḥad'],
    arti: 'Surat Al-Ikhlas: Katakanlah bahwa Allah itu Maha Esa, tempat bergantung segala sesuatu, dan tidak ada yang setara dengan-Nya.',
  },
  kautsar: {
    ar: ['اِنَّآ اَعْطَيْنٰكَ الْكَوْثَرَ', 'فَصَلِّ لِرَبِّكَ وَانْحَرْ', 'اِنَّ شَانِئَكَ هُوَ الْاَبْتَرُ'],
    lat: ['Innā a‘ṭainākal-kauṡar', 'Fa ṣalli lirabbika wanḥar', 'Inna syāni’aka huwal-abtar'],
    arti: 'Surat Al-Kautsar: Sungguh Allah telah memberimu nikmat yang banyak, maka dirikanlah salat karena Tuhanmu dan berkurbanlah.',
  },
  rukuk: {
    ar: ['سُبْحَانَ رَبِّيَ الْعَظِيْمِ وَبِحَمْدِهِ'],
    lat: ['Subḥāna rabbiyal-‘aẓīmi wa biḥamdih'],
    arti: 'Mahasuci Tuhanku Yang Maha Agung dan dengan memuji-Nya.',
    repeat: 3,
  },
  itidal: {
    ar: [
      'سَمِعَ اللّٰهُ لِمَنْ حَمِدَهُ',
      'رَبَّنَا وَلَكَ الْحَمْدُ مِلْءَ السَّمٰوٰتِ وَمِلْءَ الْاَرْضِ وَمِلْءَ مَا شِئْتَ مِنْ شَيْءٍ بَعْدُ',
    ],
    lat: [
      'Sami‘allāhu liman ḥamidah',
      'Rabbanā wa lakal-ḥamdu mil’as-samāwāti wa mil’al-arḍi wa mil’a mā syi’ta min syai’in ba‘d',
    ],
    arti: 'Allah mendengar orang yang memuji-Nya. Ya Tuhan kami, bagi-Mu segala puji sepenuh langit dan bumi serta sepenuh apa pun yang Engkau kehendaki.',
  },
  sujud: {
    ar: ['سُبْحَانَ رَبِّيَ الْاَعْلٰى وَبِحَمْدِهِ'],
    lat: ['Subḥāna rabbiyal-a‘lā wa biḥamdih'],
    arti: 'Mahasuci Tuhanku Yang Maha Tinggi dan dengan memuji-Nya.',
    repeat: 3,
  },
  duduk: {
    ar: ['رَبِّ اغْفِرْ لِيْ وَارْحَمْنِيْ وَاجْبُرْنِيْ وَارْفَعْنِيْ وَارْزُقْنِيْ وَاهْدِنِيْ وَعَافِنِيْ وَاعْفُ عَنِّيْ'],
    lat: ['Rabbigfir lī warḥamnī wajburnī warfa‘nī warzuqnī wahdinī wa ‘āfinī wa‘fu ‘annī'],
    arti: 'Ya Allah, ampunilah aku, sayangilah aku, cukupkanlah kekuranganku, angkatlah derajatku, berilah aku rezeki, berilah aku petunjuk, sehatkanlah aku, dan maafkanlah aku.',
  },
  tasyahudAwal: {
    ar: [
      'اَلتَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلّٰهِ',
      'اَلسَّلَامُ عَلَيْكَ اَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ',
      'اَلسَّلَامُ عَلَيْنَا وَعَلٰى عِبَادِ اللّٰهِ الصَّالِحِيْنَ',
      'اَشْهَدُ اَنْ لَا اِلٰهَ اِلَّا اللّٰهُ وَاَشْهَدُ اَنَّ مُحَمَّدًا رَسُوْلُ اللّٰهِ',
      'اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ وَعَلٰى اٰلِ مُحَمَّدٍ',
    ],
    lat: [
      'At-taḥiyyātul-mubārakātuṣ-ṣalawātuṭ-ṭayyibātu lillāh',
      'As-salāmu ‘alaika ayyuhan-nabiyyu wa raḥmatullāhi wa barakātuh',
      'As-salāmu ‘alainā wa ‘alā ‘ibādillāhiṣ-ṣāliḥīn',
      'Asyhadu allā ilāha illallāh, wa asyhadu anna Muḥammadar-rasūlullāh',
      'Allāhumma ṣalli ‘alā Muḥammadin wa ‘alā āli Muḥammad',
    ],
    arti: 'Segala kehormatan, keberkahan, rahmat, dan kebaikan adalah milik Allah. Salam untuk Nabi, untuk kita dan hamba saleh, syahadat tauhid, serta shalawat kepada Nabi Muhammad.',
  },
  tasyahudAkhir: {
    ar: [
      'اَلتَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلّٰهِ',
      'اَلسَّلَامُ عَلَيْكَ اَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ',
      'اَلسَّلَامُ عَلَيْنَا وَعَلٰى عِبَادِ اللّٰهِ الصَّالِحِيْنَ',
      'اَشْهَدُ اَنْ لَا اِلٰهَ اِلَّا اللّٰهُ وَاَشْهَدُ اَنَّ مُحَمَّدًا رَسُوْلُ اللّٰهِ',
    ],
    lat: [
      'At-taḥiyyātul-mubārakātuṣ-ṣalawātuṭ-ṭayyibātu lillāh',
      'As-salāmu ‘alaika ayyuhan-nabiyyu wa raḥmatullāhi wa barakātuh',
      'As-salāmu ‘alainā wa ‘alā ‘ibādillāhiṣ-ṣāliḥīn',
      'Asyhadu allā ilāha illallāh, wa asyhadu anna Muḥammadar-rasūlullāh',
    ],
    arti: 'Segala kehormatan, keberkahan, salat, dan kebaikan hanya milik Allah, salam atas Nabi dan hamba-hamba yang saleh, serta persaksian dua kalimat syahadat.',
  },
  shalawat: {
    ar: [
      'اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ وَعَلٰى اٰلِ مُحَمَّدٍ',
      'كَمَا صَلَّيْتَ عَلٰى اِبْرَاهِيْمَ وَعَلٰى اٰلِ اِبْرَاهِيْمَ',
      'وَبَارِكْ عَلٰى مُحَمَّدٍ وَعَلٰى اٰلِ مُحَمَّدٍ',
      'كَمَا بَارَكْتَ عَلٰى اِبْرَاهِيْمَ وَعَلٰى اٰلِ اِبْرَاهِيْمَ فِي الْعٰلَمِيْنَ اِنَّكَ حَمِيْدٌ مَجِيْدٌ',
    ],
    lat: [
      'Allāhumma ṣalli ‘alā Muḥammadin wa ‘alā āli Muḥammad',
      'Kamā ṣallaita ‘alā Ibrāhīma wa ‘alā āli Ibrāhīm',
      'Wa bārik ‘alā Muḥammadin wa ‘alā āli Muḥammad',
      'Kamā bārakta ‘alā Ibrāhīma wa ‘alā āli Ibrāhīma fil-‘ālamīna innaka ḥamīdum majīd',
    ],
    arti: 'Ya Allah, limpahkanlah rahmat dan keberkahan kepada Nabi Muhammad beserta keluarganya sebagaimana Engkau limpahkan kepada Nabi Ibrahim beserta keluarganya. Sungguh Engkau Maha Terpuji lagi Maha Mulia.',
  },
  salam: {
    ar: ['اَلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ'],
    lat: ['As-salāmu ‘alaikum wa raḥmatullāh'],
    arti: 'Semoga keselamatan dan rahmat Allah tercurah kepada kalian.',
  },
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
  const add = (rk: number, key: string, pose: Pose, name: string, guide: string, reading?: Reading) =>
    out.push({ key: `${rk}-${key}`, pose, name, guide, reading, rakaat: rk });

  for (let rk = 1; rk <= s.rakaat; rk++) {
    if (rk === 1) {
      add(
        rk,
        'niat',
        'berdiri',
        'Berdiri dan niat',
        `Berdiri tegak menghadap kiblat. Ucapkan niat di dalam hati: ${s.niat}`,
        NIAT_MAP[s.id],
      );
      add(rk, 'takbir', 'takbir', 'Takbiratul ihram', 'Angkat kedua tangan sejajar telinga, lalu ucapkan:', R.takbir);
      add(
        rk,
        'iftitah',
        'sedekap',
        'Doa Iftitah',
        'Letakkan tangan kanan di atas tangan kiri di dada, lalu baca Doa Iftitah:',
        R.iftitah,
      );
    } else {
      add(rk, 'bangun', 'takbir', `Berdiri untuk rakaat ke-${rk}`, 'Bangun sambil mengucapkan takbir.', R.takbir);
    }
    add(rk, 'fatihah', 'sedekap', 'Membaca Al-Fatihah', 'Tetap bersedekap dengan tenang, lalu baca Surat Al-Fatihah:', R.fatihah);
    if (rk <= 2) {
      add(rk, 'surat', 'sedekap', 'Membaca surat pendek', 'Lanjutkan dengan surat pendek:', rk === 1 ? R.ikhlas : R.kautsar);
    }
    add(rk, 'rukuk', 'rukuk', 'Rukuk', 'Membungkuk, tangan memegang lutut, punggung lurus. Baca tiga kali:', R.rukuk);
    add(rk, 'itidal', 'berdiri', 'I’tidal', 'Bangun dari rukuk sampai berdiri tegak, lalu baca:', R.itidal);
    add(rk, 'sujud1', 'sujud', 'Sujud', 'Dahi, hidung, kedua telapak tangan, lutut, dan ujung kaki menempel. Baca tiga kali:', R.sujud);
    add(rk, 'duduk', 'duduk', 'Duduk di antara dua sujud', 'Duduk dengan tenang, lalu baca:', R.duduk);
    add(rk, 'sujud2', 'sujud', 'Sujud kedua', 'Sujud lagi dengan tenang. Baca tiga kali:', R.sujud);
    const last = rk === s.rakaat;
    if (rk === 2 && !last) {
      add(rk, 'tasyahudAwal', 'duduk', 'Tasyahud awal', 'Duduk tasyahud awal dengan jari telunjuk kanan menunjuk saat syahadat:', R.tasyahudAwal);
    }
    if (last) {
      add(rk, 'tasyahudAkhir', 'duduk', 'Tasyahud akhir', 'Duduk tasyahud akhir. Baca bacaan tasyahud:', R.tasyahudAkhir);
      add(rk, 'shalawat', 'duduk', 'Shalawat Ibrahimiyah', 'Lanjutkan dengan membaca Shalawat Ibrahimiyah:', R.shalawat);
      add(rk, 'salamKanan', 'salamKanan', 'Salam ke kanan', 'Tengokkan kepala ke kanan sambil mengucapkan salam:', R.salam);
      add(rk, 'salamKiri', 'salamKiri', 'Salam ke kiri', 'Lalu tengokkan kepala ke kiri sambil mengucapkan salam:', R.salam);
    }
  }
  return out;
}

export const POSE_LABEL: Record<Pose, string> = {
  berdiri: 'Berdiri',
  takbir: 'Takbir',
  sedekap: 'Bersedekap',
  rukuk: 'Rukuk',
  sujud: 'Sujud',
  duduk: 'Duduk',
  salamKanan: 'Salam',
  salamKiri: 'Salam',
};
