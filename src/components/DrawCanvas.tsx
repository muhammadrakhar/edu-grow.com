import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Icon } from './Icon';

type Pt = [number, number];
export interface DrawHandle {
  hasInk: () => boolean;
  clear: () => void;
}

/** Finger / stylus / mouse writing pad with a faint trace guide, undo and clear. */
export const DrawCanvas = forwardRef<DrawHandle, { guide?: string; arabic?: boolean; label?: string }>(function DrawCanvas({ guide, arabic, label = 'Kanvas tulis' }, ref) {
  const cv = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Pt[][]>([]);
  const drawing = useRef(false);
  const [count, setCount] = useState(0);

  const redraw = () => {
    const c = cv.current;
    if (!c) return;
    const ctx = c.getContext('2d')!;
    const { width: w, height: h } = c;
    ctx.clearRect(0, 0, w, h);
    // ruled lines like a kid's notebook
    ctx.strokeStyle = 'rgba(31,42,68,.12)';
    ctx.lineWidth = 2 * devicePixelRatio;
    [0.3, 0.75].forEach((y) => {
      ctx.beginPath();
      ctx.setLineDash(y === 0.3 ? [10, 10] : []);
      ctx.moveTo(0, h * y);
      ctx.lineTo(w, h * y);
      ctx.stroke();
    });
    ctx.setLineDash([]);
    if (guide) {
      const size = Math.min(h * 0.62, (w * 0.9) / Math.max(1, guide.length * 0.62));
      ctx.font = `600 ${size}px ${arabic ? '"Scheherazade New"' : 'Fredoka, sans-serif'}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = 'rgba(108,92,231,.14)';
      ctx.fillText(guide, w / 2, h * 0.75);
    }
    ctx.strokeStyle = '#1F2A44';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 9 * devicePixelRatio;
    strokes.current.forEach((s) => {
      ctx.beginPath();
      s.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      if (s.length === 1) ctx.lineTo(s[0][0] + 0.1, s[0][1]);
      ctx.stroke();
    });
  };

  useEffect(() => {
    const c = cv.current!;
    const fit = () => {
      const r = c.getBoundingClientRect();
      c.width = r.width * devicePixelRatio;
      c.height = r.height * devicePixelRatio;
      redraw();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(c);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guide]);

  useImperativeHandle(ref, () => ({
    hasInk: () => strokes.current.length > 0,
    clear: () => {
      strokes.current = [];
      setCount(0);
      redraw();
    },
  }));

  const pos = (e: React.PointerEvent): Pt => {
    const r = cv.current!.getBoundingClientRect();
    return [(e.clientX - r.left) * devicePixelRatio, (e.clientY - r.top) * devicePixelRatio];
  };

  return (
    <div className="draw">
      <canvas
        ref={cv}
        className="draw-canvas"
        aria-label={label}
        role="img"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drawing.current = true;
          strokes.current.push([pos(e)]);
          redraw();
        }}
        onPointerMove={(e) => {
          if (!drawing.current) return;
          strokes.current[strokes.current.length - 1].push(pos(e));
          redraw();
        }}
        onPointerUp={() => {
          drawing.current = false;
          setCount(strokes.current.length);
        }}
        onPointerCancel={() => (drawing.current = false)}
      />
      <div className="draw-tools">
        <button type="button" className="tool-btn" disabled={!count} onClick={() => { strokes.current.pop(); setCount(strokes.current.length); redraw(); }}>
          <Icon name="undo" /> Mundur
        </button>
        <button type="button" className="tool-btn" disabled={!count} onClick={() => { strokes.current = []; setCount(0); redraw(); }}>
          <Icon name="eraser" /> Hapus semua
        </button>
      </div>
    </div>
  );
});
