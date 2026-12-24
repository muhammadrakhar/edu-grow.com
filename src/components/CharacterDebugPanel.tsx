/**
 * CharacterDebugPanel.tsx
 * Panel debug opsional (hanya tampil di mode DEV atau `?animdebug=1`)
 * untuk menguji seluruh 15 nama animasi & state FSM secara manual.
 */
import { ANIMATION_IDS, ANIMATION_MANIFEST, type AnimationId } from '../data/animationManifest';
import type { CharacterFsmState } from '../data/animationManifest';

interface Props {
  fsmState: CharacterFsmState;
  targetFps: number;
  reducedMotion: boolean;
  activeAnimations: AnimationId[];
  manualOverride: AnimationId | null;
  onSelectOverride: (id: AnimationId | null) => void;
}

export function isCharacterDebugEnabled(): boolean {
  if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('animdebug') === '1') {
    return true;
  }
  return Boolean(import.meta.env?.DEV);
}

export function CharacterDebugPanel({
  fsmState,
  targetFps,
  reducedMotion,
  activeAnimations,
  manualOverride,
  onSelectOverride,
}: Props) {
  if (!isCharacterDebugEnabled()) return null;

  return (
    <aside className="char-debug-panel" aria-label="Panel Debug Animasi Karakter">
      <div className="char-debug-head">
        <strong>🎬 Character Animation Debug (15 Catalog)</strong>
        <div className="char-debug-meta">
          <span className="char-debug-pill">FSM: {fsmState}</span>
          <span className="char-debug-pill">{targetFps} FPS</span>
          {reducedMotion && <span className="char-debug-pill">Reduced Motion</span>}
          <button
            type="button"
            className={`char-debug-btn ${manualOverride === null ? 'is-active' : ''}`}
            onClick={() => onSelectOverride(null)}
          >
            Auto FSM
          </button>
        </div>
      </div>

      <div className="char-debug-grid">
        {ANIMATION_IDS.map((id) => {
          const item = ANIMATION_MANIFEST[id];
          const isActive = manualOverride === id || (manualOverride === null && activeAnimations.includes(id));
          return (
            <button
              key={id}
              type="button"
              title={`${item.type} · ${item.durationMs}ms · ${item.description}`}
              className={`char-debug-btn ${isActive ? 'is-active' : ''}`}
              onClick={() => onSelectOverride(manualOverride === id ? null : id)}
            >
              {id}
            </button>
          );
        })}
      </div>
    </aside>
  );
}
