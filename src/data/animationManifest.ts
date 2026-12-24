/**
 * animationManifest.ts
 * Registry lokal terpusat untuk seluruh 15 animasi karakter EduGrow.
 * Tidak ada URL eksternal yang rawan broken link — setiap entri memiliki
 * fallback procedural SVG/Canvas bawaan dan slot `asset` lokal opsional
 * untuk di-swap dengan Lottie / Rive / Sprite-sheet / glTF dari tim desain.
 */
import type { Pose } from './shalat';

export type AnimationId =
  | 'idle_breath_chest'
  | 'idle_weight_shift'
  | 'idle_head_micro_look'
  | 'talk_viseme_cycle'
  | 'listen_mic_pulse'
  | 'pose_takbir_raise'
  | 'pose_qiyam_calm'
  | 'pose_ruku_hinge'
  | 'pose_sujud_fold'
  | 'pose_tasyahud_settle'
  | 'tahsin_mouth_guide'
  | 'tahsin_rhythm_nod'
  | 'react_encouragement_nod'
  | 'react_gentle_retry'
  | 'react_celebrate_burst'
  | 'say_halo_wave_jump';

export type AnimationCategory =
  | 'idle'
  | 'speaking_mic'
  | 'salat_pose'
  | 'tahsin_cue'
  | 'feedback_reaction';

export type AnimationLayer = 'base' | 'secondary' | 'expression' | 'reaction';

export type AnimationRendererKind = 'svg-procedural' | 'lottie' | 'rive' | 'spritesheet' | 'gltf';

export interface LocalAssetSlot {
  /** Jenis aset jika sudah diganti dari placeholder procedural */
  format: AnimationRendererKind;
  /** Path lokal di `/public/assets/characters/...` (null = pakai fallback procedural) */
  path: string | null;
  /** Nama clip/state di file Rive/glTF jika ada */
  clipName?: string;
}

export interface AnimationEntry {
  id: AnimationId;
  label: string;
  category: AnimationCategory;
  type: string;
  layer: AnimationLayer;
  durationMs: number;
  easing: string;
  loop: boolean;
  blendWeightDefault: number;
  fallback: 'procedural_svg' | 'procedural_canvas_particles';
  description: string;
  asset: LocalAssetSlot;
}

export type CharacterFsmState =
  | 'IDLE'
  | 'LISTENING'
  | 'PERFORMING_POSE'
  | 'EVALUATING'
  | 'FEEDBACK_PASS'
  | 'FEEDBACK_RETRY'
  | 'COMPLETED';

export const ANIMATION_MANIFEST: Record<AnimationId, AnimationEntry> = {
  idle_breath_chest: {
    id: 'idle_breath_chest',
    label: 'Napas Dada Halus',
    category: 'idle',
    type: 'Secondary / Procedural Loop',
    layer: 'secondary',
    durationMs: 3600,
    easing: 'cubic-bezier(0.45, 0.05, 0.55, 0.95)',
    loop: true,
    blendWeightDefault: 1,
    fallback: 'procedural_svg',
    description: 'Ekspansi dada & bahu halus dengan fase acak agar tidak kaku.',
    asset: { format: 'svg-procedural', path: null },
  },
  idle_weight_shift: {
    id: 'idle_weight_shift',
    label: 'Ayunan Berat Badan',
    category: 'idle',
    type: 'Secondary / Procedural Loop',
    layer: 'secondary',
    durationMs: 5200,
    easing: 'cubic-bezier(0.42, 0, 0.58, 1)',
    loop: true,
    blendWeightDefault: 0.85,
    fallback: 'procedural_svg',
    description: 'Perpindahan berat badan kiri-kanan pelan secara alami.',
    asset: { format: 'svg-procedural', path: null },
  },
  idle_head_micro_look: {
    id: 'idle_head_micro_look',
    label: 'Pandangan & Kedip Asimetris',
    category: 'idle',
    type: 'Secondary / Procedural Loop',
    layer: 'expression',
    durationMs: 4400,
    easing: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
    loop: true,
    blendWeightDefault: 1,
    fallback: 'procedural_svg',
    description: 'Micro-saccade arah pandang + jeda kedip asimetris natural.',
    asset: { format: 'svg-procedural', path: null },
  },
  talk_viseme_cycle: {
    id: 'talk_viseme_cycle',
    label: 'Sinkron Bibir & Suara',
    category: 'speaking_mic',
    type: 'Lip-Sync / Viseme & Audio-Reactive',
    layer: 'expression',
    durationMs: 280,
    easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)',
    loop: true,
    blendWeightDefault: 1,
    fallback: 'procedural_svg',
    description: 'Buka-tutup mulut & rahang sinkron dengan amplitudo audio / AI voice.',
    asset: { format: 'svg-procedural', path: null },
  },
  listen_mic_pulse: {
    id: 'listen_mic_pulse',
    label: 'Aura Mendengarkan Mic',
    category: 'speaking_mic',
    type: 'Lip-Sync / Viseme & Audio-Reactive',
    layer: 'secondary',
    durationMs: 1400,
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
    loop: true,
    blendWeightDefault: 0.9,
    fallback: 'procedural_svg',
    description: 'Aura reaktif + condong telinga halus saat mic aktif di Salat Kids & Tahsin.',
    asset: { format: 'svg-procedural', path: null },
  },
  pose_takbir_raise: {
    id: 'pose_takbir_raise',
    label: 'Angkat Tangan Takbir',
    category: 'salat_pose',
    type: 'Skeletal / Keyframed Pose + Transition Blend',
    layer: 'base',
    durationMs: 650,
    easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
    loop: false,
    blendWeightDefault: 1,
    fallback: 'procedural_svg',
    description: 'Upper-body lift mengangkat tangan sejajar telinga dengan ease-out.',
    asset: { format: 'svg-procedural', path: null },
  },
  pose_qiyam_calm: {
    id: 'pose_qiyam_calm',
    label: 'Berdiri Qiyam Tenang',
    category: 'salat_pose',
    type: 'Skeletal / Keyframed Pose + Transition Blend',
    layer: 'base',
    durationMs: 600,
    easing: 'cubic-bezier(0.25, 0.8, 0.25, 1)',
    loop: true,
    blendWeightDefault: 1,
    fallback: 'procedural_svg',
    description: 'Postur berdiri tenang dengan napas sinkron.',
    asset: { format: 'svg-procedural', path: null },
  },
  pose_ruku_hinge: {
    id: 'pose_ruku_hinge',
    label: 'Membungkuk Rukuk',
    category: 'salat_pose',
    type: 'Skeletal / Keyframed Pose + Transition Blend',
    layer: 'base',
    durationMs: 780,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    loop: false,
    blendWeightDefault: 1,
    fallback: 'procedural_svg',
    description: 'Hip-hinge transition membungkuk bertahap dengan anticipation & follow-through.',
    asset: { format: 'svg-procedural', path: null },
  },
  pose_sujud_fold: {
    id: 'pose_sujud_fold',
    label: 'Lipat Tubuh Sujud',
    category: 'salat_pose',
    type: 'Skeletal / Keyframed Pose + Transition Blend',
    layer: 'base',
    durationMs: 850,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    loop: false,
    blendWeightDefault: 1,
    fallback: 'procedural_svg',
    description: 'Full-body fold transisi mulus ke sujud dan pemulihan duduk.',
    asset: { format: 'svg-procedural', path: null },
  },
  pose_tasyahud_settle: {
    id: 'pose_tasyahud_settle',
    label: 'Duduk Tasyahud Tenang',
    category: 'salat_pose',
    type: 'Skeletal / Keyframed Pose + Transition Blend',
    layer: 'base',
    durationMs: 700,
    easing: 'cubic-bezier(0.25, 0.8, 0.25, 1)',
    loop: true,
    blendWeightDefault: 1,
    fallback: 'procedural_svg',
    description: 'Postur duduk tenang dengan gerak jari & pandangan lembut.',
    asset: { format: 'svg-procedural', path: null },
  },
  tahsin_mouth_guide: {
    id: 'tahsin_mouth_guide',
    label: 'Penanda Makhraj Bibir/Lidah',
    category: 'tahsin_cue',
    type: 'Anatomical Highlight / Micro-Gesture',
    layer: 'expression',
    durationMs: 1200,
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
    loop: true,
    blendWeightDefault: 0.95,
    fallback: 'procedural_svg',
    description: 'Penanda visual bibir/lidah/tenggorokan untuk makhraj dan panjang mad.',
    asset: { format: 'svg-procedural', path: null },
  },
  tahsin_rhythm_nod: {
    id: 'tahsin_rhythm_nod',
    label: 'Anggukan Tempo Ketukan',
    category: 'tahsin_cue',
    type: 'Anatomical Highlight / Micro-Gesture',
    layer: 'secondary',
    durationMs: 900,
    easing: 'cubic-bezier(0.45, 0.05, 0.55, 0.95)',
    loop: true,
    blendWeightDefault: 0.85,
    fallback: 'procedural_svg',
    description: 'Anggukan halus mengikuti tempo & ketukan bacaan mad.',
    asset: { format: 'svg-procedural', path: null },
  },
  react_encouragement_nod: {
    id: 'react_encouragement_nod',
    label: 'Anggukan Semangat & Senyum',
    category: 'feedback_reaction',
    type: 'Reaction / State-Driven Overlay',
    layer: 'reaction',
    durationMs: 950,
    easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    loop: false,
    blendWeightDefault: 1,
    fallback: 'procedural_svg',
    description: 'Anggukan afirmatif + senyum hangat saat skor gerakan/bacaan bagus atau pass.',
    asset: { format: 'svg-procedural', path: null },
  },
  react_gentle_retry: {
    id: 'react_gentle_retry',
    label: 'Semangat Coba Lagi',
    category: 'feedback_reaction',
    type: 'Reaction / State-Driven Overlay',
    layer: 'reaction',
    durationMs: 1100,
    easing: 'cubic-bezier(0.25, 0.8, 0.25, 1)',
    loop: false,
    blendWeightDefault: 0.9,
    fallback: 'procedural_svg',
    description: 'Miring kepala ramah agar anak tidak merasa disalahkan saat retry.',
    asset: { format: 'svg-procedural', path: null },
  },
  react_celebrate_burst: {
    id: 'react_celebrate_burst',
    label: 'Selebrasi Tuntas Sesi',
    category: 'feedback_reaction',
    type: 'Reaction / State-Driven Overlay',
    layer: 'reaction',
    durationMs: 1600,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    loop: false,
    blendWeightDefault: 1,
    fallback: 'procedural_canvas_particles',
    description: 'Pose selebrasi + micro-particles saat menyelesaikan 1 sesi RPP -> Materi -> Latihan.',
    asset: { format: 'svg-procedural', path: null },
  },
  say_halo_wave_jump: {
    id: 'say_halo_wave_jump',
    label: 'Say Halo (Angkat Tangan & Lompat)',
    category: 'feedback_reaction',
    type: 'Greeting / Wave & Hop Overlay',
    layer: 'reaction',
    durationMs: 1400,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    loop: true,
    blendWeightDefault: 1,
    fallback: 'procedural_svg',
    description: 'Karakter menyapa ramah sambil mengangkat & melambaikan tangan serta melompat ceria.',
    asset: { format: 'svg-procedural', path: null },
  },
};

export const ANIMATION_IDS = Object.keys(ANIMATION_MANIFEST) as AnimationId[];

export const POSE_TO_ANIMATION: Record<Pose, AnimationId> = {
  berdiri: 'pose_qiyam_calm',
  takbir: 'pose_takbir_raise',
  sedekap: 'pose_qiyam_calm',
  rukuk: 'pose_ruku_hinge',
  sujud: 'pose_sujud_fold',
  duduk: 'pose_tasyahud_settle',
  salamKanan: 'pose_tasyahud_settle',
  salamKiri: 'pose_tasyahud_settle',
};
