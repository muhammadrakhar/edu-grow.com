/**
 * characterAnimationService.ts
 * Mesin animasi karakter berlapis (layering & blending) dengan:
 * - Finite State Machine: IDLE -> LISTENING -> PERFORMING_POSE -> EVALUATING -> FEEDBACK_PASS | FEEDBACK_RETRY -> COMPLETED
 * - Crossfade & exponential damping antar-state (tanpa hard cut)
 * - FPS cap adaptif (30fps default, 18fps otomatis saat Kamera AI & Mic aktif bersamaan)
 * - Dukungan `prefers-reduced-motion` dan pause otomatis saat tab tidak terlihat
 * - Bridge amplitudo audio real-time untuk `talk_viseme_cycle`
 */
import { useEffect, useState } from 'react';
import {
  ANIMATION_MANIFEST,
  POSE_TO_ANIMATION,
  type AnimationId,
  type CharacterFsmState,
} from '../data/animationManifest';
import type { Pose } from '../data/shalat';

export type TahsinArticulationCue = 'lips' | 'tongue' | 'throat' | 'mad' | null;

export interface CharacterContextInput {
  cameraActive?: boolean;
  micActive?: boolean;
  speaking?: boolean;
  pose?: Pose;
  motionStatus?: 'idle' | 'holding' | 'pass' | 'retry' | 'miss';
  recitationStatus?: 'idle' | 'listening' | 'evaluating' | 'pass' | 'retry';
  activeTab?: 'rpp' | 'materi' | 'latihan';
  tahsinCue?: TahsinArticulationCue;
  rhythmActive?: boolean;
  completed?: boolean;
  greeting?: boolean;
}

export interface CharacterFrameValues {
  fsmState: CharacterFsmState;
  activeAnimations: AnimationId[];
  /** Secondary motion */
  breathScaleY: number;
  breathOffsetY: number;
  shoulderLiftY: number;
  weightShiftX: number;
  weightTiltDeg: number;
  /** Head & Gaze */
  headTiltDeg: number;
  gazeX: number;
  gazeY: number;
  blinkL: number; // 0 = open, 1 = closed
  blinkR: number;
  /** Lip-sync & Mic */
  mouthOpen: number; // 0..1
  visemeWidth: number; // 0.7..1.25
  micAura: number; // 0..1
  earTiltDeg: number;
  /** Salat pose blend (0..1) */
  armRaise: number; // 0 = rest, 1 = takbir
  torsoHingeDeg: number; // 0 = upright, 75 = ruku
  bodyFold: number; // 0 = standing, 1 = sujud
  sitSettle: number; // 0 = standing, 1 = seated
  /** Tahsin */
  tahsinGuideWeight: number;
  tahsinCue: TahsinArticulationCue;
  rhythmNodDeg: number;
  /** Reactions & Greeting */
  nodOffsetDeg: number;
  shrugOffsetY: number;
  celebrateWeight: number;
  jumpOffsetY: number;
  jumpSquashY: number;
  waveArmDeg: number;
  /** Diagnostics */
  reducedMotion: boolean;
  targetFps: number;
  manualOverride: AnimationId | null;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const damp = (current: number, target: number, lambda: number, dtSec: number) =>
  current + (target - current) * (1 - Math.exp(-lambda * dtSec));

// Shared audio amplitude bridge (updated by voice.ts or mic analyser)
let sharedSpeechAmplitude = 0;
let lastAmplitudeAt = 0;

export function pushSpeechAmplitude(amp: number) {
  sharedSpeechAmplitude = clamp(amp, 0, 1);
  lastAmplitudeAt = performance.now();
}

export function getSpeechAmplitude(): number {
  if (performance.now() - lastAmplitudeAt > 250) {
    sharedSpeechAmplitude *= 0.85;
  }
  return sharedSpeechAmplitude;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function resolveFsmState(input: CharacterContextInput): CharacterFsmState {
  if (input.completed) return 'COMPLETED';
  if (input.motionStatus === 'pass' || input.recitationStatus === 'pass') return 'FEEDBACK_PASS';
  if (input.motionStatus === 'retry' || input.recitationStatus === 'retry') return 'FEEDBACK_RETRY';
  if (input.recitationStatus === 'evaluating' || input.motionStatus === 'holding') return 'EVALUATING';
  if (input.micActive || input.recitationStatus === 'listening') return 'LISTENING';
  if (input.cameraActive || input.pose) return 'PERFORMING_POSE';
  return 'IDLE';
}

export function resolveActiveAnimations(
  fsm: CharacterFsmState,
  input: CharacterContextInput,
  manualOverride: AnimationId | null,
): AnimationId[] {
  if (manualOverride) return [manualOverride];

  const list: AnimationId[] = ['idle_breath_chest', 'idle_weight_shift', 'idle_head_micro_look'];

  if (input.speaking) list.push('talk_viseme_cycle');
  if (fsm === 'LISTENING' || input.micActive) list.push('listen_mic_pulse');

  if (input.pose) {
    const poseAnim = POSE_TO_ANIMATION[input.pose];
    if (poseAnim && !list.includes(poseAnim)) list.push(poseAnim);
  }

  if (input.tahsinCue) list.push('tahsin_mouth_guide');
  if (input.rhythmActive) list.push('tahsin_rhythm_nod');

  if (fsm === 'FEEDBACK_PASS') list.push('react_encouragement_nod');
  else if (fsm === 'FEEDBACK_RETRY') list.push('react_gentle_retry');
  else if (fsm === 'COMPLETED') list.push('react_celebrate_burst');

  if (input.greeting && !list.includes('say_halo_wave_jump')) {
    list.push('say_halo_wave_jump');
  }

  return list;
}

/**
 * Controller instance per CharacterStage (keeps isolated smooth blend state
 * and throttled RAF loop).
 */
export class CharacterAnimationController {
  private input: CharacterContextInput = {};
  private manualOverride: AnimationId | null = null;
  private phaseSeed = Math.random() * Math.PI * 2;
  private nextBlinkAt = performance.now() + 2200 + Math.random() * 2400;
  private blinkPhase = 0; // >0 while blinking
  private asymmetricDelay = 0;
  private listeners = new Set<(frame: CharacterFrameValues) => void>();
  private rafId: number | null = null;
  private lastTick = 0;
  private frame: CharacterFrameValues;

  constructor(initialInput: CharacterContextInput = {}) {
    this.input = initialInput;
    this.frame = this.createInitialFrame();
  }

  private createInitialFrame(): CharacterFrameValues {
    const fsmState = resolveFsmState(this.input);
    const reducedMotion = prefersReducedMotion();
    return {
      fsmState,
      activeAnimations: resolveActiveAnimations(fsmState, this.input, this.manualOverride),
      breathScaleY: 1,
      breathOffsetY: 0,
      shoulderLiftY: 0,
      weightShiftX: 0,
      weightTiltDeg: 0,
      headTiltDeg: 0,
      gazeX: 0,
      gazeY: 0,
      blinkL: 0,
      blinkR: 0,
      mouthOpen: 0,
      visemeWidth: 1,
      micAura: 0,
      earTiltDeg: 0,
      armRaise: 0,
      torsoHingeDeg: 0,
      bodyFold: 0,
      sitSettle: 0,
      tahsinGuideWeight: 0,
      tahsinCue: null,
      rhythmNodDeg: 0,
      nodOffsetDeg: 0,
      shrugOffsetY: 0,
      celebrateWeight: 0,
      jumpOffsetY: 0,
      jumpSquashY: 1,
      waveArmDeg: 0,
      reducedMotion,
      targetFps: 30,
      manualOverride: null,
    };
  }

  updateContext(next: CharacterContextInput) {
    this.input = { ...this.input, ...next };
  }

  setManualOverride(animId: AnimationId | null) {
    this.manualOverride = animId;
  }

  subscribe(fn: (frame: CharacterFrameValues) => void): () => void {
    this.listeners.add(fn);
    fn(this.frame);
    if (this.listeners.size === 1) this.start();
    return () => {
      this.listeners.delete(fn);
      if (this.listeners.size === 0) this.stop();
    };
  }

  private start() {
    if (this.rafId !== null || typeof window === 'undefined') return;
    this.lastTick = performance.now();
    const loop = (now: number) => {
      this.rafId = window.requestAnimationFrame(loop);
      if (typeof document !== 'undefined' && document.hidden) return;

      const heavySensors = Boolean(this.input.cameraActive && this.input.micActive);
      const targetFps = this.frame.reducedMotion ? 10 : heavySensors ? 18 : 30;
      const minInterval = 1000 / targetFps;
      const elapsed = now - this.lastTick;
      if (elapsed < minInterval) return;

      const dtSec = clamp(elapsed / 1000, 0.008, 0.1);
      this.lastTick = now;
      this.step(now, dtSec, targetFps);
      this.listeners.forEach((fn) => fn(this.frame));
    };
    this.rafId = window.requestAnimationFrame(loop);
  }

  private stop() {
    if (this.rafId !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private step(now: number, dtSec: number, targetFps: number) {
    const reducedMotion = prefersReducedMotion();
    const fsm = resolveFsmState(this.input);
    const activeAnimations = resolveActiveAnimations(fsm, this.input, this.manualOverride);
    const has = (id: AnimationId) => activeAnimations.includes(id);
    const t = now / 1000 + this.phaseSeed;

    // 1. Secondary idle motion (zeroed smoothly if reducedMotion)
    const idleGain = reducedMotion ? 0.15 : 1;
    const breathWave = Math.sin((t * Math.PI * 2) / (ANIMATION_MANIFEST.idle_breath_chest.durationMs / 1000));
    const swayWave = Math.sin((t * Math.PI * 2) / (ANIMATION_MANIFEST.idle_weight_shift.durationMs / 1000));
    const lookXWave = Math.sin(t * 0.9) * 0.65 + Math.sin(t * 2.1) * 0.35;
    const lookYWave = Math.cos(t * 0.7) * 0.6;

    const targetBreathScale = has('idle_breath_chest') ? 1 + breathWave * 0.022 * idleGain : 1;
    const targetBreathY = has('idle_breath_chest') ? -breathWave * 1.4 * idleGain : 0;
    const targetShoulderY = has('idle_breath_chest') ? -breathWave * 1.1 * idleGain : 0;
    const targetShiftX = has('idle_weight_shift') ? swayWave * 2.6 * idleGain : 0;
    const targetTilt = has('idle_weight_shift') ? swayWave * 1.8 * idleGain : 0;

    // Asymmetric natural blink scheduler (random 2.6s–5.4s interval, not robotic)
    let blinkL = 0;
    let blinkR = 0;
    if (!reducedMotion && has('idle_head_micro_look')) {
      if (now >= this.nextBlinkAt) {
        this.blinkPhase = 0.001;
        this.asymmetricDelay = (Math.random() - 0.5) * 0.12;
        this.nextBlinkAt = now + 2600 + Math.random() * 2800;
      }
      if (this.blinkPhase > 0) {
        this.blinkPhase += dtSec * 6.5;
        const bL = Math.sin(clamp(this.blinkPhase, 0, 1) * Math.PI);
        const bR = Math.sin(clamp(this.blinkPhase + this.asymmetricDelay, 0, 1) * Math.PI);
        blinkL = bL;
        blinkR = bR;
        if (this.blinkPhase >= 1.15) this.blinkPhase = 0;
      }
    }

    // 2. Lip-sync (`talk_viseme_cycle`) & Mic (`listen_mic_pulse`)
    let targetMouth = 0;
    let targetVisemeW = 1;
    if (has('talk_viseme_cycle') || this.input.speaking) {
      const liveAmp = getSpeechAmplitude();
      const proceduralWave = 0.42 + 0.38 * Math.abs(Math.sin(t * 14.5)) + 0.2 * Math.sin(t * 23);
      targetMouth = clamp(liveAmp > 0.04 ? liveAmp : proceduralWave, 0.12, 1);
      targetVisemeW = 0.84 + 0.34 * Math.sin(t * 11.2);
    }
    const listeningOn = has('listen_mic_pulse') || fsm === 'LISTENING';
    const targetMicAura = listeningOn ? (reducedMotion ? 0.6 : 0.65 + 0.35 * Math.sin(t * 4.5)) : 0;
    const targetEarTilt = listeningOn ? 5.5 : 0;

    // 3. Salat Kids Pose targets (smoothly damped)
    let targetArmRaise = 0;
    let targetHinge = 0;
    let targetFold = 0;
    let targetSit = 0;
    if (has('pose_takbir_raise')) targetArmRaise = 1;
    if (has('pose_ruku_hinge')) targetHinge = 42;
    if (has('pose_sujud_fold')) targetFold = 1;
    if (has('pose_tasyahud_settle')) targetSit = 1;

    // 4. Tahsin cues
    const targetTahsinWeight = has('tahsin_mouth_guide') ? 1 : 0;
    const targetRhythmNod = has('tahsin_rhythm_nod') ? Math.sin(t * 6.9) * 5.2 * idleGain : 0;

    // 5. Feedback & Reactions
    const targetNod =
      has('react_encouragement_nod') || fsm === 'FEEDBACK_PASS'
        ? Math.sin(t * 9) * 6.5 * idleGain
        : 0;
    const targetShrug =
      has('react_gentle_retry') || fsm === 'FEEDBACK_RETRY'
        ? Math.sin(t * 4) * 3.2 * idleGain
        : 0;
    const targetCelebrate = has('react_celebrate_burst') || fsm === 'COMPLETED' ? 1 : 0;
    const isGreeting = has('say_halo_wave_jump');
    let targetJumpY = 0;
    let targetJumpSquashY = 1;
    let targetWaveDeg = 0;
    if (isGreeting) {
      const cycle = (t * 0.85) % 2.2;
      if (cycle < 0.85) {
        const hop = Math.sin((cycle / 0.85) * Math.PI);
        targetJumpY = -hop * 14 * idleGain;
        targetJumpSquashY = 1 + hop * 0.05 * idleGain;
      } else if (cycle < 1.05) {
        targetJumpSquashY = 1 - 0.045 * idleGain;
      }
      targetWaveDeg = Math.sin(t * 9.5) * 16 * idleGain;
    }
    const targetHeadTilt =
      (has('react_gentle_retry') ? -6 : 0) +
      targetEarTilt +
      targetNod +
      targetRhythmNod +
      (isGreeting ? Math.sin(t * 4.75) * 3.5 * idleGain : 0) +
      (has('idle_head_micro_look') ? lookXWave * 2.1 * idleGain : 0);

    // Apply exponential damping (smooth crossfade, zero hard cuts)
    const f = this.frame;
    const speed = reducedMotion ? 18 : 9.5;
    this.frame = {
      fsmState: fsm,
      activeAnimations,
      breathScaleY: damp(f.breathScaleY, targetBreathScale, 6, dtSec),
      breathOffsetY: damp(f.breathOffsetY, targetBreathY, 6, dtSec),
      shoulderLiftY: damp(f.shoulderLiftY, targetShoulderY, 6, dtSec),
      weightShiftX: damp(f.weightShiftX, targetShiftX, 4.5, dtSec),
      weightTiltDeg: damp(f.weightTiltDeg, targetTilt, 4.5, dtSec),
      headTiltDeg: damp(f.headTiltDeg, targetHeadTilt, speed, dtSec),
      gazeX: damp(f.gazeX, has('idle_head_micro_look') ? lookXWave * 1.9 * idleGain : 0, 7, dtSec),
      gazeY: damp(f.gazeY, has('idle_head_micro_look') ? lookYWave * 1.2 * idleGain : 0, 7, dtSec),
      blinkL,
      blinkR,
      mouthOpen: damp(f.mouthOpen, targetMouth, 18, dtSec),
      visemeWidth: damp(f.visemeWidth, targetVisemeW, 16, dtSec),
      micAura: damp(f.micAura, targetMicAura, 10, dtSec),
      earTiltDeg: damp(f.earTiltDeg, targetEarTilt, 8, dtSec),
      armRaise: damp(f.armRaise, targetArmRaise, 8, dtSec),
      torsoHingeDeg: damp(f.torsoHingeDeg, targetHinge, 7.5, dtSec),
      bodyFold: damp(f.bodyFold, targetFold, 7, dtSec),
      sitSettle: damp(f.sitSettle, targetSit, 7.5, dtSec),
      tahsinGuideWeight: damp(f.tahsinGuideWeight, targetTahsinWeight, 9, dtSec),
      tahsinCue: this.input.tahsinCue ?? (has('tahsin_mouth_guide') ? 'lips' : null),
      rhythmNodDeg: damp(f.rhythmNodDeg, targetRhythmNod, 10, dtSec),
      nodOffsetDeg: damp(f.nodOffsetDeg, targetNod, 10, dtSec),
      shrugOffsetY: damp(f.shrugOffsetY, targetShrug, 8, dtSec),
      celebrateWeight: damp(f.celebrateWeight, targetCelebrate, 6.5, dtSec),
      jumpOffsetY: damp(f.jumpOffsetY, targetJumpY, 14, dtSec),
      jumpSquashY: damp(f.jumpSquashY, targetJumpSquashY, 14, dtSec),
      waveArmDeg: damp(f.waveArmDeg, targetWaveDeg, 15, dtSec),
      reducedMotion,
      targetFps,
      manualOverride: this.manualOverride,
    };
  }
}

export function useCharacterAnimation(
  input: CharacterContextInput,
  manualOverride: AnimationId | null = null,
): CharacterFrameValues {
  const [controller] = useState(() => new CharacterAnimationController(input));
  const [frame, setFrame] = useState<CharacterFrameValues>(() => controller['createInitialFrame']());

  useEffect(() => {
    controller.updateContext(input);
  }, [
    controller,
    input.cameraActive,
    input.micActive,
    input.speaking,
    input.pose,
    input.motionStatus,
    input.recitationStatus,
    input.activeTab,
    input.tahsinCue,
    input.rhythmActive,
    input.completed,
    input.greeting,
  ]);

  useEffect(() => {
    controller.setManualOverride(manualOverride);
  }, [controller, manualOverride]);

  useEffect(() => controller.subscribe(setFrame), [controller]);

  return frame;
}
