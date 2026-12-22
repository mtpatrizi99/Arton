import { useEffect, useRef, useState } from 'react';
import type { PortraitFrame } from './playerFields';

const centered = { x: 50, y: 50, zoom: 1 };

export function PlayerThumbnail({ src, frame = centered }: { src: string; frame?: PortraitFrame }) {
  const position = frame.x + '% ' + frame.y + '%';
  return <img src={src} alt="" draggable={false} style={{
    objectPosition: position, transformOrigin: position, transform: 'scale(' + frame.zoom + ')',
  }} />;
}

type Drag = { x: number; y: number; frame: PortraitFrame };

export function PortraitEditor({ image, frame = centered, change }: {
  image: Blob;
  frame?: PortraitFrame;
  change: (frame: PortraitFrame) => void;
}) {
  const [src, setSrc] = useState('');
  const drag = useRef<Drag | null>(null);
  useEffect(() => {
    const url = URL.createObjectURL(image);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  function move(origin: number, delta: number, overflow: number) {
    if (overflow <= 0) return origin;
    return Math.max(0, Math.min(100, origin - delta * 100 / overflow));
  }

  return <section className="portrait-editor card">
    <b>Miniatura em Jogar</b>
    <p>Arraste a foto para enquadrar o personagem. Aumente o zoom para aproximar.</p>
    <div className="portrait-preview"
      onPointerDown={event => {
        if (!event.isPrimary) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { x: event.clientX, y: event.clientY, frame };
      }}
      onLostPointerCapture={() => { drag.current = null; }}
      onPointerMove={event => {
        const start = drag.current;
        const box = event.currentTarget;
        const img = box.querySelector('img');
        if (!start || !box.hasPointerCapture(event.pointerId) || !img?.naturalWidth) return;
        const side = box.clientWidth;
        const scale = side * start.frame.zoom / Math.min(img.naturalWidth, img.naturalHeight);
        change({
          zoom: start.frame.zoom,
          x: move(start.frame.x, event.clientX - start.x, img.naturalWidth * scale - side),
          y: move(start.frame.y, event.clientY - start.y, img.naturalHeight * scale - side),
        });
      }}>
      {src && <PlayerThumbnail src={src} frame={frame} />}
    </div>
    <label>Zoom<input type="range" min="1" max="4" step="0.05" value={frame.zoom}
      onChange={e => change({ ...frame, zoom: e.target.valueAsNumber })} /></label>
    <details><summary>Ajustar posição</summary>
      {(['x', 'y'] as const).map(axis => <label key={axis}>{axis === 'x' ? 'Horizontal' : 'Vertical'}
        <input type="range" min="0" max="100" step="0.1" value={frame[axis]}
          onChange={e => change({ ...frame, [axis]: e.target.valueAsNumber })} />
      </label>)}
    </details>
    <button type="button" onClick={() => change(centered)}>Redefinir enquadramento</button>
  </section>;
}
