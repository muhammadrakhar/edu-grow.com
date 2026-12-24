/**
 * Tahsin Kids: Fitur Baru Pembelajaran Tahsin (Makharijul Huruf, Sifat Huruf, Mad & Ghunnah Juz 30)
 * Menggunakan struktur 3 bagian standar: RPP / Modul, Materi, Latihan (Mic/Audio + Observasi Guru),
 * terhubung ke tahsinService, curriculumService, Raport Anak, dan gradeService (sub-tahsin).
 */
import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FeatureSectionShell } from '../components/FeatureSectionShell';
import { RecitationMicPanel } from '../components/RecitationMicPanel';
import { CharacterStage } from '../components/CharacterStage';
import { CharacterDebugPanel } from '../components/CharacterDebugPanel';
import { useCharacterStateMachine } from '../hooks/useCharacterStateMachine';
import type { AnimationId } from '../data/animationManifest';
import type { TahsinArticulationCue } from '../services/characterAnimationService';
import { FestiveGarland } from '../components/IslamicDecor';
import { PlaceArt } from '../components/PlaceArt';
import { StickerSeal } from '../components/ArtBadges';
import { Burst } from '../components/Tunas';
import { Icon } from '../components/Icon';
import { RaportCard } from '../components/RaportCard';
import {
  completeTahsinLesson,
  TAHSIN_LESSONS,
  useTahsinLogs,
  type TahsinLesson,
} from '../services/tahsinService';
import { markCurriculumSectionDone, type CurriculumSectionKey } from '../services/curriculumService';
import { recordFeaturePracticeGrade } from '../services/gradeService';
import type { RecitationEvaluation } from '../services/recitationAudioService';
import { useProfile, useRaport, type RaportEntry } from '../lib/store';
import { useUserSession } from '../lib/auth';
import { chime, speak, stop, useVoice } from '../lib/voice';

export default function Tahsin() {
  const user = useUserSession();
  const profile = useProfile();
  const allRaports = useRaport();
  const tahsinLogs = useTahsinLogs();
  const v = useVoice();

  const studentId = user?.id ?? profile?.id ?? 'tamu';
  const [sectionTab, setSectionTab] = useState<CurriculumSectionKey>('materi');
  const [selectedLesson, setSelectedLesson] = useState<TahsinLesson>(TAHSIN_LESSONS[0]);

  // State sesi latihan aktif
  const [practiceLesson, setPracticeLesson] = useState<TahsinLesson | null>(null);
  const [itemIdx, setItemIdx] = useState(0);
  const [evalMap, setEvalMap] = useState<Record<string, RecitationEvaluation>>({});
  const [doneRaport, setDoneRaport] = useState<RaportEntry | null>(null);
  const [animOverride, setAnimOverride] = useState<AnimationId | null>(null);
  const startedAtRef = useRef(0);

  const activeItem = practiceLesson?.items[itemIdx] ?? selectedLesson.items[0];
  const tahsinCue: TahsinArticulationCue = useMemo(() => {
    const place = (activeItem?.makhrajPlace ?? '').toLowerCase();
    if (place.includes('bibir') || place.includes('syafatan')) return 'lips';
    if (place.includes('tenggorokan') || place.includes('halq')) return 'throat';
    if (selectedLesson.id.includes('mad') || place.includes('mad')) return 'mad';
    return 'tongue';
  }, [activeItem?.makhrajPlace, selectedLesson.id]);

  const currentItemEval = practiceLesson ? evalMap[practiceLesson.items[itemIdx]?.id ?? ''] : undefined;
  const charMachine = useCharacterStateMachine({
    activeTab: sectionTab,
    tahsinCue,
    rhythmActive: tahsinCue === 'mad' && v.speaking,
    recitationStatus:
      currentItemEval?.status === 'match' || currentItemEval?.status === 'manual_pass'
        ? 'pass'
        : currentItemEval?.status === 'retry' || currentItemEval?.status === 'partial'
          ? 'retry'
          : undefined,
    completed: Boolean(doneRaport),
    speaking: v.speaking,
    manualOverride: animOverride,
  });

  const myTahsinRaports = useMemo(
    () => allRaports.filter((r) => r.area === 'tahsin' && (!studentId || r.profileId === studentId)),
    [allRaports, studentId],
  );

  const startPractice = (lesson: TahsinLesson) => {
    stop();
    setPracticeLesson(lesson);
    setSelectedLesson(lesson);
    setSectionTab('latihan');
    setItemIdx(0);
    setEvalMap({});
    setDoneRaport(null);
    startedAtRef.current = Date.now();
    speak(`${lesson.title}. ${lesson.introSpeech}`);
  };

  const sayArabic = (ar: string, lat: string) => {
    speak(ar, { lang: 'ar-SA', rate: 0.76, fallback: lat });
  };

  const handleFinishLesson = async () => {
    if (!practiceLesson) return;
    stop();
    const evaluations = Object.values(evalMap);
    const dur = Math.max(10, Math.round((Date.now() - startedAtRef.current) / 1000));
    const { log, raport } = await completeTahsinLesson({
      studentId,
      lesson: practiceLesson,
      evaluations,
      durationSec: dur,
    });

    markCurriculumSectionDone(studentId, 'tahsin', 'latihan');
    await recordFeaturePracticeGrade({
      studentId,
      classId: user?.classId,
      subjectId: 'sub-tahsin',
      score: log.averageScore,
      note: `Tahsin (${practiceLesson.title}): ${log.itemsCompleted}/${log.itemsTotal} baris, rata-rata ${log.averageScore}.`,
    });

    setDoneRaport(raport);
    chime('fanfare');
    speak(`Alhamdulillah, Barakallah! Latihan ${practiceLesson.title} selesai dengan nilai ${log.averageScore}!`);
  };

  /* -------------------- BAGIAN 2: MATERI (Makhraj & Sifat Huruf) -------------------- */
  const materiNode = (
    <div className="tahsin-materi">
      <section className="tahsin-hero has-garland">
        <FestiveGarland />
        <div className="tahsin-hero-main">
          <CharacterStage
            character="aisyah"
            mood="happy"
            speaking={v.speaking}
            size={98}
            externalFrame={charMachine.frame}
            tahsinCue={tahsinCue}
          />
          <div className="tahsin-hero-copy">
            <span className="world-kicker is-amber">۞ Madrasah Tahsin EduGrow · Makhraj & Tajwid</span>
            <h1>Belajar Tahsin & Makharijul Huruf</h1>
            <p>
              Pelajari tempat keluarnya huruf hijaiyah (Makhraj), sifat Qalqalah & Hams, serta irama panjang Mad 2
              harakat dengan contoh audio jernih sebelum berlatih dengan mikrofon.
            </p>
          </div>
          <div className="hero-side-art hide-sm" aria-hidden="true">
            <PlaceArt kind="tahsin" size={118} />
          </div>
        </div>
      </section>

      {/* Pilih Bab Materi Tahsin */}
      <div className="tahsin-lesson-tabs" role="tablist" aria-label="Pilih topik materi Tahsin">
        {TAHSIN_LESSONS.map((lesson) => {
          const active = selectedLesson.id === lesson.id;
          return (
            <button
              key={lesson.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`pocket ${active ? 'is-on' : ''}`}
              onClick={() => {
                setSelectedLesson(lesson);
                speak(lesson.title);
              }}
            >
              {lesson.order}. {lesson.title.split(' (')[0]}
            </button>
          );
        })}
      </div>

      {/* Panel Penjelasan Inti + Kartu Makhraj Interaktif */}
      <section className="tahsin-concept-box clean-card">
        <div className="tahsin-concept-head" style={{ background: selectedLesson.grad }}>
          <div>
            <span className="tahsin-cat-pill">{selectedLesson.categoryLabel}</span>
            <h2>{selectedLesson.title}</h2>
            <p>{selectedLesson.subtitle}</p>
          </div>
          <button
            type="button"
            className="btn btn-white btn-sm"
            onClick={() => speak(`${selectedLesson.title}. ${selectedLesson.anatomyHint}`)}
          >
            <Icon name="sound" size={16} /> Dengar Penjelasan
          </button>
        </div>

        <div className="tahsin-anatomy-banner">
          <strong>🧭 Peta Posisi Makhraj:</strong>
          <span>{selectedLesson.anatomyHint}</span>
        </div>

        <div className="tahsin-makhraj-grid">
          {selectedLesson.items.map((item) => (
            <article key={item.id} className="makhraj-card">
              <div className="mc-top">
                <span className="mc-sifat-pill">{item.sifatTag}</span>
                <button
                  type="button"
                  className="icon-round"
                  onClick={() => sayArabic(item.exampleAr, item.exampleLat)}
                  aria-label={`Dengarkan contoh ${item.exampleLat}`}
                >
                  <Icon name="sound" size={17} />
                </button>
              </div>
              <div className="mc-letters" lang="ar" dir="rtl">{item.letters}</div>
              <button
                type="button"
                className="mc-example-btn"
                onClick={() => sayArabic(item.exampleAr, item.exampleLat)}
              >
                <span className="ar" lang="ar" dir="rtl">{item.exampleAr}</span>
                <small>{item.exampleLat}</small>
              </button>
              <div className="mc-details">
                <p><strong>Tempat keluar:</strong> {item.makhrajPlace}</p>
                <p><strong>Cara melafalkan:</strong> {item.articulationTip}</p>
                <p className="mc-warn">⚠️ {item.commonMistake}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="tahsin-materi-cta">
          <button type="button" className="btn btn-sun" onClick={() => startPractice(selectedLesson)}>
            <Icon name="mic" size={17} /> Langsung Latihan Mic Bab Ini
          </button>
        </div>
      </section>
    </div>
  );

  /* -------------------- BAGIAN 3: LATIHAN (Mic/Audio + Skor Raport) -------------------- */
  let latihanNode: JSX.Element;

  if (doneRaport && practiceLesson) {
    latihanNode = (
      <section className="shalat-finish">
        <Burst show />
        <div className="shalat-finish-hero sticker">
          <CharacterStage
            character="aisyah"
            mood="cheer"
            speaking={v.speaking}
            size={112}
            externalFrame={charMachine.frame}
            completed
          />
          <div className="shalat-finish-copy">
            <span className="finish-eyebrow">Alhamdulillah, Latihan Tahsin Tuntas!</span>
            <h1>{practiceLesson.title} Selesai</h1>
            <p>
              Skor bacaan Tahsin sudah tersimpan otomatis di Raport Anak dan layanan nilai mata pelajaran{' '}
              <strong>Tahsin Juz 30</strong>.
            </p>
          </div>
        </div>

        <RaportCard entry={doneRaport} profile={profile} highlight />

        <div className="finish-actions no-print">
          <button type="button" className="btn btn-leaf btn-big" onClick={() => startPractice(practiceLesson)}>
            <Icon name="replay" /> Ulangi Latihan Ini
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-big"
            onClick={() => {
              setPracticeLesson(null);
              setDoneRaport(null);
            }}
          >
            Pilih Bab Tahsin Lain
          </button>
          <Link to="/profil" className="btn btn-ghost btn-big">
            Lihat Buku Raport
          </Link>
        </div>
      </section>
    );
  } else if (practiceLesson) {
    const item = practiceLesson.items[itemIdx];
    const currentEval = evalMap[item.id] ?? null;
    const completedCount = Object.keys(evalMap).length;
    const isLast = itemIdx + 1 >= practiceLesson.items.length;

    latihanNode = (
      <div className="tahsin-practice-flow">
        <div className="play-top">
          <button
            type="button"
            className="btn btn-back"
            onClick={() => {
              stop();
              setPracticeLesson(null);
            }}
          >
            <Icon name="back" /> Daftar Bab Tahsin
          </button>
          <div className="rakaat-ribbon">
            {practiceLesson.items.map((it, idx) => (
              <button
                key={it.id}
                type="button"
                className={`rk-pill ${idx === itemIdx ? 'is-now' : evalMap[it.id] ? 'is-done' : ''}`}
                onClick={() => setItemIdx(idx)}
              >
                Latihan {idx + 1}
              </button>
            ))}
          </div>
          <span className="pill-tag">
            Dinilai: {completedCount}/{practiceLesson.items.length}
          </span>
        </div>

        <section className="tahsin-drill-card clean-card">
          <div className="tdc-head">
            <div>
              <span className="mc-sifat-pill">{item.sifatTag}</span>
              <h2>{practiceLesson.title} · Baris {itemIdx + 1}</h2>
              <p><strong>Makhraj:</strong> {item.makhrajPlace}</p>
            </div>
            <button
              type="button"
              className="btn btn-leaf btn-sm"
              onClick={() => sayArabic(item.exampleAr, item.exampleLat)}
            >
              <Icon name="sound" size={17} /> Dengarkan Contoh
            </button>
          </div>

          <div className="tdc-showcase">
            <div className="tdc-letters" lang="ar" dir="rtl">{item.letters}</div>
            <div className="tdc-verse" lang="ar" dir="rtl">{item.exampleAr}</div>
            <p className="tdc-latin">{item.exampleLat}</p>
          </div>

          <div className="tdc-tips-row">
            <div className="tdc-tip">
              <strong>💡 Tips Pelafalan:</strong> {item.articulationTip}
            </div>
            <div className="tdc-tip is-warn">
              <strong>⚠️ Perhatikan:</strong> {item.commonMistake}
            </div>
          </div>

          <RecitationMicPanel
            studentId={studentId}
            target={{
              stepKey: `${practiceLesson.id}-${item.id}`,
              stepLabel: `${practiceLesson.title} (${itemIdx + 1}/${practiceLesson.items.length})`,
              featureCode: 'tahsin',
              arabicText: item.exampleAr,
              latinText: item.exampleLat,
              keywords: item.keywords,
              lang: 'ar-SA',
            }}
            existingEval={currentEval}
            onEvaluated={(ev) => {
              setEvalMap((prev) => ({ ...prev, [item.id]: ev }));
            }}
            onSkip={() => {
              if (!isLast) setItemIdx((i) => i + 1);
              else void handleFinishLesson();
            }}
          />

          <div className="tdc-nav-footer">
            <button
              type="button"
              className="btn btn-ghost"
              disabled={itemIdx === 0}
              onClick={() => setItemIdx((i) => Math.max(0, i - 1))}
            >
              <Icon name="back" /> Sebelumnya
            </button>
            {isLast ? (
              <button
                type="button"
                className="btn btn-leaf"
                onClick={() => void handleFinishLesson()}
              >
                <Icon name="check" /> Selesai & Simpan Nilai Tahsin
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-leaf"
                onClick={() => setItemIdx((i) => i + 1)}
              >
                Latihan Berikutnya <Icon name="next" />
              </button>
            )}
          </div>
        </section>
      </div>
    );
  } else {
    latihanNode = (
      <div className="tahsin-practice-hub">
        <section className="tahsin-cards-grid" aria-label="Pilih bab latihan Tahsin">
          {TAHSIN_LESSONS.map((lesson) => {
            const doneLogs = tahsinLogs.filter((l) => l.lessonId === lesson.id && l.studentId === studentId);
            const bestScore = doneLogs.reduce((m, l) => Math.max(m, l.averageScore), 0);
            return (
              <article key={lesson.id} className="tahsin-lesson-card">
                <div className="tlc-banner" style={{ background: lesson.grad }} onClick={() => startPractice(lesson)}>
                  <div className="tlc-banner-top">
                    <span className="tlc-badge">{lesson.categoryLabel}</span>
                    {bestScore > 0 && <span className="tlc-score">⭐ {bestScore}/100</span>}
                  </div>
                  <h2>{lesson.title}</h2>
                  <small>{lesson.items.length} baris latihan mic & audio</small>
                </div>

                <div className="tlc-body">
                  <p>{lesson.subtitle}</p>
                  <div className="tlc-preview" dir="rtl">
                    {lesson.items.map((it) => (
                      <button
                        key={it.id}
                        type="button"
                        className="mini-ar-chip"
                        onClick={() => sayArabic(it.exampleAr, it.exampleLat)}
                      >
                        <span lang="ar">{it.exampleAr}</span>
                      </button>
                    ))}
                  </div>
                  <div className="tlc-foot">
                    <StickerSeal label={lesson.badge} area="tahsin" size={26} />
                    <button type="button" className="btn btn-sun btn-sm" onClick={() => startPractice(lesson)}>
                      <Icon name="mic" size={15} /> Mulai Latihan
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        {myTahsinRaports.length > 0 && (
          <section className="shalat-history">
            <div className="sec-head">
              <h2>Raport Tahsin Terakhir</h2>
              <Link to="/profil" className="btn btn-ghost">Semua Raport</Link>
            </div>
            <RaportCard entry={myTahsinRaports[0]} profile={profile} />
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="page page-tahsin">
      <FeatureSectionShell
        featureId="tahsin"
        activeTab={sectionTab}
        onTabChange={setSectionTab}
        hideHeader={Boolean(practiceLesson && !doneRaport)}
        materiContent={materiNode}
        latihanContent={latihanNode}
      />
      <CharacterDebugPanel
        fsmState={charMachine.frame.fsmState}
        targetFps={charMachine.frame.targetFps}
        reducedMotion={charMachine.frame.reducedMotion}
        activeAnimations={charMachine.frame.activeAnimations}
        manualOverride={animOverride}
        onSelectOverride={setAnimOverride}
      />
    </div>
  );
}
