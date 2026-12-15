import { useEffect, useRef } from 'react';

const tau = 2 * Math.PI;
const cycleMs = 4800;

// Each band twists between two travelling waves. The phases meet again every cycle.
function draw(ctx: CanvasRenderingContext2D, phase: number) {
  const { width, height } = ctx.canvas;
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.scale(width / 480, height / 160);
  const ink = ctx.createLinearGradient(0, 0, 480, 0);
  ink.addColorStop(0, '#12cdec00');
  ink.addColorStop(.18, '#03bfdc');
  ink.addColorStop(.41, '#1470ff');
  ink.addColorStop(.61, '#6243f9');
  ink.addColorStop(.82, '#aa62f6');
  ink.addColorStop(1, '#b466fc00');
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.15;

  for (let band = 0; band < 3; band++) {
    const strands = band === 2 ? 42 : 24;
    const samples = 120;
    const paths = Array.from({length: strands}, () => new Path2D());
    for (let i = 0; i <= samples; i++) {
      const x = i / samples;
      const envelope = Math.sin(Math.PI * x);
      const amplitude = (10 + 50 * envelope ** 2) * (.62 + .18 * band);
      const angle = tau * (1.58 + .24 * band) * x - phase * 2 + 2.6 * band;
      const center = 80 + 8 * envelope * Math.sin(tau * x - phase);
      const front = amplitude * (.84 * Math.sin(angle) + .13 * Math.cos(1.6 * tau * x - 3 * phase));
      const back = amplitude * .78 * Math.sin(angle - 1.42 + .74 * Math.cos(tau * x - phase + band));
      const bend = amplitude * .4 * Math.cos(angle + Math.sin(phase));
      for (let j = 0; j < strands; j++) {
        const f = j / (strands - 1);
        paths[j].lineTo(x * 480, center + front * (1 - f) + back * f + bend * 4 * f * (1 - f));
      }
    }
    paths.forEach((path, j) => {
      ctx.globalAlpha = (band === 2 ? .39 : .2) * (j === 0 || j === strands - 1 ? 1.8 : 1);
      ctx.stroke(path);
    });
  }
  ctx.restore();
}

export function ConsultWave() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const node = canvas.current!;
    const ctx = node.getContext('2d');
    if (!ctx) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const start = performance.now();
    let lastDraw = -Infinity;
    function tick(now: number) {
      // Limit decorative drawing on high refresh rate displays.
      if (now - lastDraw >= 16) {
        draw(ctx!, (now - start) * tau / cycleMs);
        lastDraw = now;
      }
      frame = requestAnimationFrame(tick);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      if (document.hidden) return;
      lastDraw = -Infinity;
      if (reduced.matches) draw(ctx!, 0);
      else tick(performance.now());
    }
    const size = new ResizeObserver(() => {
      const scale = Math.min(window.devicePixelRatio, 2);
      node.width = Math.round(node.clientWidth * scale);
      node.height = Math.round(node.clientHeight * scale);
      refresh();
    });
    size.observe(node);
    reduced.addEventListener('change', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      reduced.removeEventListener('change', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  return <canvas ref={canvas} className="aic-wave" aria-hidden="true" />;
}
