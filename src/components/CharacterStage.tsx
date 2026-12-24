/**
 * CharacterStage.tsx
 * Controller visual karakter EduGrow yang memisahkan rendering dari state machine.
 * Menggunakan artwork original Mascot (Santri putra berkopiah motif, baju koko,
 * sarung kotak & buku Iqro; serta Santriwati berhijab hangat, jepit bintang & gamis)
 * yang digerakkan oleh layered animation engine (breathing, weight shift, micro-saccade,
 * lip-sync viseme, say-halo angkat tangan & lompat, pose salat, tahsin, dan reaksi).
 */
import { useEffect, useId, useState, type CSSProperties, type ReactNode } from 'react';
import type { Mood } from './Mascot';
import type { CharacterFrameValues } from '../services/characterAnimationService';
import { useCharacterStateMachine, type CharacterMachineOptions } from '../hooks/useCharacterStateMachine';

export type CharacterPersona = 'santri' | 'aisyah' | 'zidan';

export interface CharacterRendererProps {
  persona: 'santri' | 'aisyah';
  mood: Mood;
  size: number;
  frame: CharacterFrameValues;
}

export type CharacterRendererAdapter = (props: CharacterRendererProps) => ReactNode;

export interface CharacterStageProps extends CharacterMachineOptions {
  /** 'santri' (atau 'zidan' untuk kompatibilitas) | 'aisyah' */
  character?: CharacterPersona;
  mood?: Mood;
  size?: number;
  className?: string;
  /** Opsional: ganti renderer procedural bawaan dengan Lottie / Rive / glTF */
  customRenderer?: CharacterRendererAdapter;
  /** Opsional: frame eksternal jika halaman sudah memanggil useCharacterStateMachine */
  externalFrame?: CharacterFrameValues;
  /** Tampilkan chip petunjuk makhraj saat Tahsin aktif */
  showTahsinChip?: boolean;
}

const TAHSIN_CUE_LABEL: Record<string, string> = {
  lips: 'Makhraj Bibir (Syafatan)',
  tongue: 'Makhraj Lidah (Lisan)',
  throat: 'Makhraj Tenggorokan (Halq)',
  mad: 'Tempo Mad (2–5 Harakat)',
};

const PARTICLES = [
  { left: '12%', top: '24%', px: '-20px', py: '-28px', bg: '#F59E0B', delay: '0s' },
  { left: '84%', top: '22%', px: '22px', py: '-26px', bg: '#10B981', delay: '0.2s' },
  { left: '22%', top: '10%', px: '-14px', py: '-34px', bg: '#38BDF8', delay: '0.4s' },
  { left: '74%', top: '12%', px: '16px', py: '-32px', bg: '#F43F5E', delay: '0.55s' },
  { left: '50%', top: '4%', px: '2px', py: '-38px', bg: '#A855F7', delay: '0.3s' },
];

export function CharacterStage({
  character = 'santri',
  mood,
  size = 122,
  className = '',
  customRenderer,
  externalFrame,
  showTahsinChip = true,
  greeting,
  ...machineOpts
}: CharacterStageProps) {
  const uid = useId().replace(/:/g, '');
  const persona: 'santri' | 'aisyah' = character === 'aisyah' ? 'aisyah' : 'santri';
  const isGirl = persona === 'aisyah';

  // Tap/klik karakter memicu say-halo (angkat tangan & melompat) sesaat
  const [tapGreet, setTapGreet] = useState(false);
  useEffect(() => {
    if (!tapGreet) return;
    const t = window.setTimeout(() => setTapGreet(false), 2400);
    return () => window.clearTimeout(t);
  }, [tapGreet]);

  const machine = useCharacterStateMachine({
    ...machineOpts,
    greeting: Boolean(greeting || tapGreet),
  });
  const frame = externalFrame ?? machine.frame;
  const activeMood = mood ?? machine.derivedMood;

  if (customRenderer) {
    return (
      <div className={`character-stage ${className}`} data-fsm={frame.fsmState}>
        {customRenderer({ persona, mood: activeMood, size, frame })}
      </div>
    );
  }

  // Transformasi berlapis dari CharacterAnimationController
  const foldY = frame.bodyFold * 20;
  const sitY = frame.sitSettle * 10;
  const bodyTranslateY = frame.breathOffsetY + frame.shrugOffsetY + frame.jumpOffsetY + foldY + sitY;
  const bodyRotate = frame.weightTiltDeg + frame.torsoHingeDeg * 0.45 + frame.bodyFold * 18;
  const bodyScaleY = frame.breathScaleY * frame.jumpSquashY * (1 - frame.bodyFold * 0.14);
  const shadowScale = Math.max(0.68, 1 + frame.jumpOffsetY * 0.018);

  const isGreeting = frame.activeAnimations.includes('say_halo_wave_jump');
  const isWavingOrCheer = activeMood === 'cheer' || isGreeting || frame.armRaise > 0.25;
  const waveRotate = isGreeting ? frame.waveArmDeg : activeMood === 'cheer' ? Math.sin(Date.now() / 220) * 6 : 0;

  const isSpeaking = frame.mouthOpen > 0.08 || machine.speaking;
  const eyeScaleL = Math.max(0.08, 1 - frame.blinkL * 0.92);
  const eyeScaleR = Math.max(0.08, 1 - frame.blinkR * 0.92);

  const eyes =
    activeMood === 'calm' ? (
      <g stroke="#2C221E" strokeWidth="2.8" fill="none" strokeLinecap="round">
        <path d="M51 66q5 4.5 10 0" />
        <path d="M75 66q5 4.5 10 0" />
      </g>
    ) : activeMood === 'cheer' ? (
      <g stroke="#2C221E" strokeWidth="3" fill="none" strokeLinecap="round">
        <path d="M50 65q5.5-6.5 11 0" />
        <path d="M75 65q5.5-6.5 11 0" />
      </g>
    ) : (
      <g className="mascot-eyes">
        {/* Expressive Storybook Double-Catchlight Eyes + Micro-Saccade & Asymmetric Blink */}
        <g transform={`translate(56, 65) scale(1, ${eyeScaleL.toFixed(3)}) translate(-56, -65)`}>
          <ellipse cx={56 + frame.gazeX * 0.55} cy={65 + frame.gazeY * 0.45} rx="5" ry="5.8" fill="#2A1E1A" />
          <ellipse cx={56 + frame.gazeX * 0.55} cy={66.5 + frame.gazeY * 0.45} rx="3.3" ry="2.2" fill="#5B3A29" opacity="0.55" />
          <circle cx={57.8 + frame.gazeX * 0.7} cy={62.8 + frame.gazeY * 0.5} r="2.1" fill="#FFFFFF" />
          <circle cx={54.3 + frame.gazeX * 0.7} cy={67.5 + frame.gazeY * 0.5} r="0.95" fill="#FFFFFF" opacity="0.85" />
        </g>
        <g transform={`translate(80, 65) scale(1, ${eyeScaleR.toFixed(3)}) translate(-80, -65)`}>
          <ellipse cx={80 + frame.gazeX * 0.55} cy={65 + frame.gazeY * 0.45} rx="5" ry="5.8" fill="#2A1E1A" />
          <ellipse cx={80 + frame.gazeX * 0.55} cy={66.5 + frame.gazeY * 0.45} rx="3.3" ry="2.2" fill="#5B3A29" opacity="0.55" />
          <circle cx={81.8 + frame.gazeX * 0.7} cy={62.8 + frame.gazeY * 0.5} r="2.1" fill="#FFFFFF" />
          <circle cx={78.3 + frame.gazeX * 0.7} cy={67.5 + frame.gazeY * 0.5} r="0.95" fill="#FFFFFF" opacity="0.85" />
        </g>
        <path d="M50 55.5q6-3.2 11.5 0M74.5 55.5q6-3.2 11.5 0" stroke="#4A3323" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      </g>
    );

  return (
    <div
      className={`character-stage ${className}`}
      data-fsm={frame.fsmState}
      data-reduced-motion={frame.reducedMotion}
      onClick={() => setTapGreet(true)}
      title="Ketuk untuk menyapa"
      style={{ cursor: 'pointer' }}
    >
      {/* Mic Listening Aura */}
      {frame.micAura > 0.05 && (
        <div
          className="character-mic-aura"
          style={{
            opacity: frame.micAura,
            transform: `scale(${(0.95 + frame.micAura * 0.16).toFixed(3)})`,
          }}
        />
      )}

      {/* Celebrate Micro-Particles */}
      {frame.celebrateWeight > 0.05 && (
        <div className="character-particles" style={{ opacity: frame.celebrateWeight }}>
          {PARTICLES.map((p, idx) => (
            <span
              key={idx}
              className="character-particle"
              style={
                {
                  left: p.left,
                  top: p.top,
                  background: p.bg,
                  '--px': p.px,
                  '--py': p.py,
                  animationDelay: p.delay,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Original Mascot SVG Artwork + Layered Transform Engine */}
      <svg
        className={`mascot ${isSpeaking ? 'is-talking' : ''} mood-${activeMood}`}
        width={size}
        height={Math.round(size * 1.18)}
        viewBox="-4 -14 144 170"
        role="img"
        aria-label={isGirl ? 'Karakter Santriwati EduGrow' : 'Karakter Santri EduGrow'}
      >
        <defs>
          <radialGradient id={`cheek-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF6B81" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#FF6B81" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`skin-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFE5CF" />
            <stop offset="100%" stopColor="#F5C09A" />
          </linearGradient>
          <linearGradient id={`koko-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#EEF4FA" />
          </linearGradient>
          <linearGradient id={`hijab-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C8A292" />
            <stop offset="100%" stopColor="#9C7364" />
          </linearGradient>
          <linearGradient id={`gamis-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#855E52" />
            <stop offset="100%" stopColor="#65453B" />
          </linearGradient>
          <pattern id={`sarung-${uid}`} width="10" height="10" patternUnits="userSpaceOnUse">
            <rect width="10" height="10" fill="#5D923B" />
            <path d="M0 5h10M5 0v10" stroke="#355B1E" strokeWidth="1.6" />
            <path d="M0 2h10M2 0v10" stroke="#B6E289" strokeWidth="0.95" opacity="0.78" />
          </pattern>
        </defs>

        {/* Ground Shadow reacting to Jump height */}
        <ellipse
          cx="68"
          cy="148"
          rx={33 * shadowScale}
          ry={5.5 * shadowScale}
          fill="#1E3A2F"
          opacity={Math.max(0.06, 0.16 + frame.jumpOffsetY * 0.005)}
        />

        {/* Whole Character Layered Rig */}
        <g
          transform={`translate(${frame.weightShiftX.toFixed(2)}, ${bodyTranslateY.toFixed(2)}) rotate(${bodyRotate.toFixed(2)} 68 140) translate(68 142) scale(1, ${bodyScaleY.toFixed(4)}) translate(-68 -142)`}
        >
          {!isGirl ? (
            /* ========== CHIBI MUSLIM BOY (Kopiah Motif, Baju Koko, Sarung Kotak & Iqro) ========== */
            <g>
              {/* White trousers & leather strap sandals */}
              <rect x="50" y="128" width="13" height="14" rx="5" fill="#F1F5F9" />
              <rect x="73" y="128" width="13" height="14" rx="5" fill="#F1F5F9" />
              <ellipse cx="56" cy="143" rx="9.2" ry="4.6" fill="#C4824E" />
              <path d="M51 141q5-3 10 0" stroke="#8C5226" strokeWidth="1.8" fill="none" />
              <ellipse cx="80" cy="143" rx="9.2" ry="4.6" fill="#C4824E" />
              <path d="M75 141q5-3 10 0" stroke="#8C5226" strokeWidth="1.8" fill="none" />

              {/* Plaid Green Sarung with Waist Fold */}
              <rect x="46" y="107" width="44" height="25" rx="6" fill={`url(#sarung-${uid})`} stroke="#33531E" strokeWidth="1.5" />
              <rect x="46" y="106" width="44" height="4.5" rx="2" fill="#3E6B24" />

              {/* Crisp White Baju Koko Torso */}
              <g transform={`translate(0, ${frame.shoulderLiftY.toFixed(2)})`}>
                <path d="M44 86c0-6.5 10-10.5 24-10.5s24 4 24 10.5v23H44z" fill={`url(#koko-${uid})`} stroke="#D8E3EE" strokeWidth="1.5" />
                <path d="M60 77l8 7 8-7" fill="none" stroke="#2F855A" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                <line x1="68" y1="84" x2="68" y2="108" stroke="#38A169" strokeWidth="2.4" />
                <circle cx="68" cy="90" r="1.4" fill="#F6AD55" />
                <circle cx="68" cy="97" r="1.4" fill="#F6AD55" />

                {/* Left & Right Chibi Arms */}
                {activeMood === 'calm' && !isGreeting ? (
                  <g>
                    <path d="M45 88c-6 8-2 18 12 14" fill="none" stroke="#CBD5E1" strokeWidth="13" strokeLinecap="round" />
                    <path d="M45 88c-6 8-2 18 12 14" fill="none" stroke="#FFFFFF" strokeWidth="10.5" strokeLinecap="round" />
                    <path d="M91 88c6 8 2 18-12 14" fill="none" stroke="#CBD5E1" strokeWidth="13" strokeLinecap="round" />
                    <path d="M91 88c6 8 2 18-12 14" fill="none" stroke="#FFFFFF" strokeWidth="10.5" strokeLinecap="round" />
                    <circle cx="60" cy="99" r="6" fill={`url(#skin-${uid})`} stroke="#E6A982" strokeWidth="1" />
                    <circle cx="76" cy="99" r="6" fill={`url(#skin-${uid})`} stroke="#E6A982" strokeWidth="1" />
                  </g>
                ) : (
                  <g>
                    {/* Left arm hugging golden-embossed green Iqro / Mushaf book (or raised on Takbir) */}
                    <g transform={`rotate(${(-frame.armRaise * 52).toFixed(2)} 45 88)`}>
                      <path d="M44 88c-9 6-9 18 4 20" fill="none" stroke="#CBD5E1" strokeWidth="13" strokeLinecap="round" />
                      <path d="M44 88c-9 6-9 18 4 20" fill="none" stroke="#FFFFFF" strokeWidth="10.5" strokeLinecap="round" />
                      <rect x="47" y="89" width="19" height="23" rx="3.8" fill="#2F855A" stroke="#1E563B" strokeWidth="1.5" />
                      <rect x="50" y="92" width="13" height="17" rx="2" fill="none" stroke="#FACC15" strokeWidth="1.1" opacity="0.9" />
                      <circle cx="56.5" cy="100.5" r="3" fill="#FDE047" />
                      <circle cx="50" cy="104" r="5.6" fill={`url(#skin-${uid})`} stroke="#E6A982" strokeWidth="1" />
                    </g>

                    {/* Right arm: waving cheerfully when greeting/cheer/takbir */}
                    <g transform={`rotate(${(waveRotate - frame.armRaise * 20).toFixed(2)} 89 84)`}>
                      <path
                        d={isWavingOrCheer ? 'M89 84c13-5 21-14 23-24' : 'M91 86c11 4 16 11 18 18'}
                        fill="none"
                        stroke="#CBD5E1"
                        strokeWidth="12.5"
                        strokeLinecap="round"
                      />
                      <path
                        d={isWavingOrCheer ? 'M89 84c13-5 21-14 23-24' : 'M91 86c11 4 16 11 18 18'}
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="10"
                        strokeLinecap="round"
                      />
                      <circle
                        cx={isWavingOrCheer ? 112 : 109}
                        cy={isWavingOrCheer ? 58 : 105}
                        r="5.8"
                        fill={`url(#skin-${uid})`}
                        stroke="#E6A982"
                        strokeWidth="1"
                      />
                    </g>
                  </g>
                )}
              </g>

              {/* Head & Face Group with Micro-Look / Tilt / Nod */}
              <g transform={`rotate(${(frame.headTiltDeg * 0.65).toFixed(2)} 68 82)`}>
                {/* Ears & Chibi Head */}
                <circle cx="38" cy="66" r="6" fill="#F3BA95" />
                <circle cx="98" cy="66" r="6" fill="#F3BA95" />
                <ellipse cx="68" cy="63" rx="30" ry="27" fill={`url(#skin-${uid})`} />

                {/* Soft Dark Brown Hair Bangs */}
                <path
                  d="M38 56c2-14 14-22 30-22s28 8 30 22c-5-5-10-4-14-1-4-5-11-5-16 0-5-5-12-5-16 0-4-3-9-4-14 1z"
                  fill="#3B261A"
                />
                <path d="M48 49q10-4 20-1" stroke="#6B4835" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.65" />

                {/* White Embroidered Kopiah / Peci */}
                <path d="M39 49c2-17 14-26 29-26s27 9 29 26c-10-4-20-6-29-6s-19 2-29 6z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
                <path d="M41 47q27-5 54 0" fill="none" stroke="#EAB308" strokeWidth="1.5" opacity="0.85" />
                <path
                  d="M42 44l4-4 4 4 4-4 4 4 4-4 5 4 5-4 4 4 4-4 4 4 4-4 4 4"
                  fill="none"
                  stroke="#389E54"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            </g>
          ) : (
            /* ========== CHIBI MUSLIM GIRL (Hijab Hangat, Jepit Bintang & Gamis) ========== */
            <g>
              <ellipse cx="58" cy="143" rx="8.2" ry="4.2" fill="#8D5B4C" />
              <ellipse cx="78" cy="143" rx="8.2" ry="4.2" fill="#8D5B4C" />

              {/* Warm Mocha/Rose Overall Gamis Dress */}
              <path d="M46 88h44l8.5 52H37.5z" fill={`url(#gamis-${uid})`} />
              <path d="M55 92h26l4.5 48h-35z" fill="#9A7265" opacity="0.38" />

              {/* Crisp White Long Sleeves + Waving Arm */}
              <g transform={`translate(0, ${frame.shoulderLiftY.toFixed(2)})`}>
                <g transform={`rotate(${(-waveRotate - frame.armRaise * 18).toFixed(2)} 46 85)`}>
                  <path d="M46 85c-13-5-21-14-23-23" fill="none" stroke="#CBD5E1" strokeWidth="12" strokeLinecap="round" />
                  <path d="M46 85c-13-5-21-14-23-23" fill="none" stroke="#FFFFFF" strokeWidth="9.6" strokeLinecap="round" />
                  <circle cx="23" cy="60" r="5.6" fill={`url(#skin-${uid})`} stroke="#E6A982" strokeWidth="1" />
                </g>
                <g transform={`rotate(${(frame.armRaise * -55).toFixed(2)} 91 86)`}>
                  <path d="M91 86c10 5 14 13 15 21" fill="none" stroke="#CBD5E1" strokeWidth="12" strokeLinecap="round" />
                  <path d="M91 86c10 5 14 13 15 21" fill="none" stroke="#FFFFFF" strokeWidth="9.6" strokeLinecap="round" />
                  <circle cx="106" cy="108" r="5.6" fill={`url(#skin-${uid})`} stroke="#E6A982" strokeWidth="1" />
                </g>
              </g>

              {/* Head & Hijab Group with Micro-Look / Tilt / Nod */}
              <g transform={`rotate(${(frame.headTiltDeg * 0.65).toFixed(2)} 68 82)`}>
                <path d="M33.5 62c0-24.5 15-38.5 34.5-38.5S102.5 37.5 102.5 62c0 22.5-10 35.5-34.5 35.5S33.5 84.5 33.5 62z" fill={`url(#hijab-${uid})`} />
                <path d="M40 90c8 10.5 18 14.5 28 14.5S88 100.5 96 90" fill="#8F6758" />
                <path d="M48 93q20 9 40 0" fill="none" stroke="#D8B8A9" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
                <rect x="89" y="53" width="9.5" height="3.4" rx="1.7" fill="#5D4037" transform="rotate(-12 93 55)" />
                <circle cx="90" cy="55" r="2.2" fill="#FACC15" />
                <path d="M43 53c6-11 15-16 25-16s19 5 25 16" fill="#FFFFFF" />
                <ellipse cx="68" cy="65" rx="25" ry="23" fill={`url(#skin-${uid})`} />
              </g>
            </g>
          )}

          {/* Facial Expression Layer (follows Head Tilt) */}
          <g transform={`rotate(${(frame.headTiltDeg * 0.65).toFixed(2)} 68 82)`}>
            {/* Warm Rosy Watercolor Cheeks */}
            <circle cx="46" cy="72" r="7.8" fill={`url(#cheek-${uid})`} />
            <circle cx="90" cy="72" r="7.8" fill={`url(#cheek-${uid})`} />

            {eyes}

            {/* Tiny Nose & Expressive Mouth / Lip-Sync Viseme */}
            <path d="M66.8 69q1.5 2 3 0" fill="none" stroke="#D08E6B" strokeWidth="1.8" strokeLinecap="round" />
            {isSpeaking ? (
              <g
                className="mascot-mouth"
                transform={`translate(68, 76) scale(${frame.visemeWidth.toFixed(3)}, ${(0.45 + frame.mouthOpen * 0.95).toFixed(3)}) translate(-68, -76)`}
              >
                <path d="M58.5 73.5q9.5 13.5 19 0z" fill="#C93B4E" />
                <path d="M61 74h14" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
                <ellipse cx="68" cy="79" rx="5" ry="2.5" fill="#FF8FA3" />
              </g>
            ) : activeMood === 'think' ? (
              <path className="mascot-mouth" d="M63 77q5-2 10 1" fill="none" stroke="#5A3327" strokeWidth="2.6" strokeLinecap="round" />
            ) : activeMood === 'calm' ? (
              <ellipse className="mascot-mouth" cx="68" cy="77" rx="3.2" ry="3.8" fill="#B83B48" />
            ) : activeMood === 'cheer' ? (
              <g className="mascot-mouth">
                <path d="M58.5 73.5q9.5 13.5 19 0z" fill="#C93B4E" />
                <path d="M61 74h14" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
                <ellipse cx="68" cy="79" rx="5" ry="2.5" fill="#FF8FA3" />
              </g>
            ) : (
              <path className="mascot-mouth" d="M60 75q8 7.5 16 0" fill="none" stroke="#5A3327" strokeWidth="2.7" strokeLinecap="round" />
            )}

            {/* Tahsin Makhraj Highlight */}
            {frame.tahsinGuideWeight > 0.08 && (
              <g opacity={frame.tahsinGuideWeight}>
                <circle
                  cx="68"
                  cy={frame.tahsinCue === 'throat' ? 88 : 76}
                  r={frame.tahsinCue === 'mad' ? 11 : 7.5}
                  fill="none"
                  stroke="#0EA5E9"
                  strokeWidth="2"
                  strokeDasharray="3 2"
                />
              </g>
            )}

            {/* Islamic Golden 8-Point Star Sparkle */}
            <g className="art-twinkle" transform="translate(106 18)">
              <path d="M8 0l2.2 5.8L16 8l-5.8 2.2L8 16l-2.2-5.8L0 8l5.8-2.2z" fill="#FFD43B" />
            </g>

            {/* Cheerful Speaking Soundwave & Musical Note Aura when talking */}
            {isSpeaking && (
              <g className="mascot-voice-aura">
                <path d="M108 54a12 12 0 0 1 0 16" fill="none" stroke="#38BDF8" strokeWidth="2.6" strokeLinecap="round" />
                <path d="M114 49a19 19 0 0 1 0 26" fill="none" stroke="#60A5FA" strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
                <circle cx="22" cy="34" r="4" fill="#FACC15" />
                <path d="M25 34V22l7-2v4l-7 2" fill="none" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
          </g>
        </g>
      </svg>

      {/* Chip Petunjuk Makhraj untuk Tahsin */}
      {showTahsinChip && frame.tahsinGuideWeight > 0.2 && frame.tahsinCue && (
        <span className="character-tahsin-chip">{TAHSIN_CUE_LABEL[frame.tahsinCue] ?? 'Makhraj'}</span>
      )}
    </div>
  );
}
