// Decorative layers only. Text, controls and the original images remain in the DOM.
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = 'cubic-bezier(.18,.74,.24,1)';
export type Scene = { finished: Promise<unknown>; stop: () => void; paintDelay?: number };

function layer(parent: HTMLElement, name: string) {
  const overlay = document.createElement('span');
  overlay.className = 'ax-effect ' + name;
  overlay.setAttribute('aria-hidden', 'true');
  parent.appendChild(overlay);
  return overlay;
}

// Use actual glyph positions, including balanced Korean line breaks and mixed-width Latin text.
export function typeHeading(el: HTMLElement): Scene | undefined {
  if (reduced() || !el.offsetWidth) return;
  const box = el.getBoundingClientRect();
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const points: { x: number; y: number; h: number }[] = [];
  let node;
  while ((node = walker.nextNode())) {
    let start = 0;
    for (const glyph of node.textContent || '') {
      range.setStart(node, start);
      start += glyph.length;
      range.setEnd(node, start);
      const r = range.getBoundingClientRect();
      if (r.width && r.height) points.push({ x: r.right - box.left, y: r.top - box.top, h: r.height });
    }
  }
  if (points.length < 2 || points.length > 58) return;
  const first = points[0];
  const origin = { ...first, x: 0 };
  const steps = [origin, ...points];
  const clips = steps.map(({ x, y, h }) => {
    const top = Math.max(0, y - 1);
    const bottom = Math.min(box.height + 2, y + h + 1);
    const right = Math.min(box.width + 4, x + 1);
    return {
      clipPath:
        'polygon(-4px -3px,105% -3px,105% ' +
        top +
        'px,' +
        right +
        'px ' +
        top +
        'px,' +
        right +
        'px ' +
        bottom +
        'px,-4px ' +
        bottom +
        'px)',
      easing: 'steps(1,end)',
    };
  });
  const cursor = layer(el, 'ax-caret');
  const settings = {
    duration: Math.min(1100, Math.max(330, points.length * 39)),
    fill: 'backwards' as const,
  };
  const text = el.animate(clips, settings);
  const pen = cursor.animate(
    steps.map(({ x, y, h }) => ({
      transform: 'translate(' + Math.max(0, x - 1) + 'px,' + (y + h * 0.08) + 'px)',
      height: h * 0.84 + 'px',
      easing: 'steps(1,end)',
    })),
    settings,
  );
  const stop = () => {
    text.cancel();
    pen.cancel();
    cursor.remove();
  };
  return { finished: text.finished, stop };
}

// The real link is clipped. Keep the cursor outside that clip and drive both from one edge.
export function drawButton(host: HTMLElement): Scene | undefined {
  if (reduced() || !host.offsetWidth || !host.parentElement) return;
  const track = layer(host.parentElement, 'ax-button-track');
  const outline = layer(track, 'ax-button-outline');
  const pointer = layer(track, 'ax-pointer');
  const pulse = layer(track, 'ax-click');
  const radius = getComputedStyle(host).borderTopRightRadius;
  const originalClip = host.style.clipPath;
  const pressMs = 95, dragMs = 390, releaseMs = 145;
  const start = performance.now();
  outline.style.borderRadius = radius;
  let frame = 0;
  let finish: () => void;
  const finished = new Promise<void>((resolve) => { finish = resolve; });
  const ramp = (t: number) => Math.min(1, Math.max(0, t));
  const smooth = (t: number) => t * t * (3 - 2 * t);

  function paint(now: number) {
    // Re-read both boxes together so font swaps, scrolling and wrapping cannot move the tip off the link.
    const box = host.getBoundingClientRect();
    const origin = track.getBoundingClientRect();
    const x = box.left - origin.left;
    const y = box.top - origin.top + box.height / 2;
    const elapsed = now - start;
    const press = smooth(ramp(elapsed / pressMs));
    const drag = smooth(ramp((elapsed - pressMs) / dragMs));
    const release = ramp((elapsed - pressMs - dragMs) / releaseMs);
    const edge = box.width * drag;
    const height = Math.min(box.height, edge);
    const inset = (box.height - height) / 2;

    host.style.clipPath = `inset(${inset}px ${box.width - edge}px ${inset}px 0 round ${radius})`;
    outline.style.transform = `translate(${x}px, ${y - height / 2}px)`;
    outline.style.width = `${edge}px`;
    outline.style.height = `${height}px`;
    outline.style.opacity = String(1 - release);

    const lift = 1 - press;
    const scale = .82 - .14 * press + .14 * smooth(ramp(release * 3));
    pointer.style.transform = `translate(${x + edge + 14 * lift}px, ${y + 12 * lift}px) scale(${scale})`;
    pointer.style.opacity = String(press * (1 - release ** 2));
    pulse.style.transform = `translate(${x + box.width}px, ${y}px) scale(${.08 + release * .64})`;
    pulse.style.opacity = String(Math.sin(release * Math.PI) * .85);

    if (release < 1) frame = requestAnimationFrame(paint);
    else finish();
  }
  paint(start);
  return {
    finished,
    stop() {
      cancelAnimationFrame(frame);
      host.style.clipPath = originalClip;
      track.remove();
      finish();
    },
  };
}

// Drag out a frame, release it with a click and leave the real, interactive element in place.
export function drawFrame(host: HTMLElement): Scene | undefined {
  if (reduced() || !host.offsetWidth) return;
  const parent = host.parentElement;
  if (!parent || !host.querySelector('img')) return;

  // Some project links also own a caption outside the image frame.
  const label = host.matches('.offer-photo,.hospital-career-photo')
    ? host.nextElementSibling
    : host.querySelector(':scope > figcaption:not(.dots)');

  // Clip the whole card (paint, image, icon and overlays). Keep the drawing tools
  // on a sibling layer so the cursor can approach over an empty canvas.
  const anchor = getComputedStyle(parent).position === 'static';
  if (anchor) parent.dataset.axAnchor = '';
  const track = layer(parent, 'ax-frame-track');
  const rect = host.getBoundingClientRect();
  const origin = track.getBoundingClientRect();
  const dx = rect.width, dy = rect.height;
  Object.assign(track.style, {
    left: rect.left - origin.left + 'px', top: rect.top - origin.top + 'px',
    width: dx + 'px', height: dy + 'px',
  });
  const border = layer(track, 'ax-selection');
  const pointer = layer(track, 'ax-pointer');
  const from = [0, 0];
  const to = [dx, dy];
  const move = (x: number, y: number, scale = 1) =>
    'translate3d(' + x + 'px,' + y + 'px,0) scale(' + scale + ')';
  const settings = { duration: 790, fill: 'both' as const, easing: 'linear' };
  const drag = 'cubic-bezier(.32,0,.15,1)';
  const paintDelay = settings.duration * 0.3;
  const cursor = pointer.animate(
    [
      { transform: move(Math.min(dx * 0.82, 175), dy * 0.72 + 16), opacity: 0, offset: 0, easing: ease },
      { transform: move(from[0], from[1]), opacity: 1, offset: 0.23 },
      {
        transform: move(from[0], from[1], 0.74),
        opacity: 1,
        offset: 0.3,
        easing: drag,
      },
      { transform: move(to[0], to[1]), opacity: 1, offset: 0.7 },
      { transform: move(to[0], to[1], 0.76), opacity: 1, offset: 0.76 },
      { transform: move(to[0], to[1]), opacity: 1, offset: 0.82, easing: ease },
      { transform: move(to[0] - 16, to[1] + 18), opacity: 0, offset: 1 },
    ],
    settings,
  );
  const frame = border.animate(
    [
      { width: '0%', height: '0%', opacity: 0, offset: 0 },
      { width: '0%', height: '0%', opacity: 0, offset: 0.3, easing: drag },
      { width: '100%', height: '100%', opacity: 1, offset: 0.7 },
      { width: '100%', height: '100%', opacity: 1, offset: 0.81 },
      { width: '100%', height: '100%', opacity: 0, offset: 1 },
    ],
    settings,
  );
  const pulse = layer(track, 'ax-click');
  pulse.style.left = to[0] + 'px';
  pulse.style.top = to[1] + 'px';
  const click = pulse.animate(
    [
      { transform: 'scale(.12)', opacity: 0, offset: 0 },
      { transform: 'scale(.12)', opacity: 0, offset: 0.74 },
      { transform: 'scale(.18)', opacity: 1, offset: 0.76 },
      { transform: 'scale(1.18)', opacity: 0 },
    ],
    settings,
  );
  const reveal = host.animate(
    [{ clipPath: 'inset(0 100% 100% 0 round 6px)' }, { clipPath: 'inset(0 0 0 0 round 0px)' }],
    { duration: settings.duration * 0.4, delay: paintDelay, fill: 'backwards', easing: drag },
  );
  const screens = host.matches('.art.app') ? assembleScreens(host, paintDelay) : [];
  const caption = label?.animate(
    [
      { opacity: 0, translate: '0 8px' },
      { opacity: 1, translate: '0 0' },
    ],
    { duration: 175, delay: settings.duration, easing: ease, fill: 'backwards' },
  );
  const stop = () => {
    caption?.cancel();
    for (const effect of [frame, cursor, click, reveal, ...screens]) effect.cancel();
    track.remove();
    if (anchor) delete parent.dataset.axAnchor;
  };
  return { finished: (caption ?? cursor).finished, stop, paintDelay };
}

// Compose the two existing product screenshots, with independent depth and timing.
function assembleScreens(el: HTMLElement, delay: number) {
  return Array.from(el.querySelectorAll('img')).map((img, i) =>
    img.animate(
      [
        {
          transform: i ? 'translate3d(38%,42%,0) rotate(12deg)' : 'translate3d(-15%,18%,0) rotate(-6deg)',
          opacity: 0,
        },
        {
          transform: i ? 'translate3d(0,-3%,0) rotate(-2deg)' : 'translate3d(0,-1%,0)',
          opacity: 1,
          offset: 0.78,
        },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 300, delay: delay + i * 225, easing: ease, fill: 'backwards' },
    ),
  );
}
