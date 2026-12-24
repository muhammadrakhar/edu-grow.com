/**
 * useCharacterStateMachine.ts
 * Hook penghubung Finite State Machine karakter dengan:
 * - Status Kamera AI (Salat Kids / PoseStudio)
 * - Status Mic / RecitationAudioService (Salat Kids & Tahsin)
 * - Status Voice AI / Murottal (`useVoice().speaking`)
 * - Tab aktif (`rpp` | `materi` | `latihan`) & status penyelesaian sesi
 */
import { useMemo } from 'react';
import { useVoice } from '../lib/voice';
import type { Pose } from '../data/shalat';
import type { CurriculumSectionKey } from '../services/curriculumService';
import {
  useCharacterAnimation,
  type CharacterFrameValues,
  type TahsinArticulationCue,
} from '../services/characterAnimationService';
import type { AnimationId } from '../data/animationManifest';
import type { Mood } from '../components/Mascot';

export interface CharacterMachineOptions {
  cameraActive?: boolean;
  micActive?: boolean;
  pose?: Pose;
  motionStatus?: 'idle' | 'holding' | 'pass' | 'retry' | 'miss';
  recitationStatus?: 'idle' | 'listening' | 'evaluating' | 'pass' | 'retry';
  activeTab?: CurriculumSectionKey;
  tahsinCue?: TahsinArticulationCue;
  rhythmActive?: boolean;
  completed?: boolean;
  greeting?: boolean;
  /** Override speaking jika halaman sudah punya state voice */
  speaking?: boolean;
  /** Override manual dari CharacterDebugPanel */
  manualOverride?: AnimationId | null;
}

export interface CharacterMachineResult {
  frame: CharacterFrameValues;
  derivedMood: Mood;
  speaking: boolean;
}

export function useCharacterStateMachine(opts: CharacterMachineOptions = {}): CharacterMachineResult {
  const voice = useVoice();
  const speaking = opts.speaking ?? voice.speaking;

  const frame = useCharacterAnimation(
    {
      cameraActive: opts.cameraActive,
      micActive: opts.micActive,
      speaking,
      pose: opts.pose,
      motionStatus: opts.motionStatus,
      recitationStatus: opts.recitationStatus,
      activeTab: opts.activeTab,
      tahsinCue: opts.tahsinCue,
      rhythmActive: opts.rhythmActive,
      completed: opts.completed,
      greeting: opts.greeting,
    },
    opts.manualOverride ?? null,
  );

  const derivedMood = useMemo<Mood>(() => {
    if (frame.fsmState === 'COMPLETED' || frame.fsmState === 'FEEDBACK_PASS') return 'cheer';
    if (frame.fsmState === 'FEEDBACK_RETRY' || frame.fsmState === 'EVALUATING') return 'think';
    if (frame.fsmState === 'LISTENING' || opts.pose === 'berdiri' || opts.pose === 'duduk') return 'calm';
    return 'happy';
  }, [frame.fsmState, opts.pose]);

  return { frame, derivedMood, speaking };
}
