// Decorative layers only. Text, controls and the original images remain in the DOM.
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = 'cubic-bezier(.18,.74,.24,1)';
export type Scene = { finished: Promise<unknown>; stop: () => void };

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

// Drag out a frame, release it with a click and leave the real, interactive element in place.
export function drawFrame(host: HTMLElement, button = false): Scene | undefined {
  if (reduced() || !host.offsetWidth) return;
  const frameContent = button ? host : host.querySelector<HTMLElement>('.film, .ax-photo-stage, img');
  if (!frameContent) return;
  const border = layer(host, 'ax-selection');
  const pointer = layer(host, 'ax-pointer');
  const dx = host.offsetWidth,
    dy = host.offsetHeight;
  const from = button ? [dx * 0.1, dy * 0.38] : [5, 5];
  const to = button ? [dx * 0.88, dy * 0.7] : [dx - 25, dy - 30];
  const move = (x: number, y: number, scale = 1) =>
    'translate3d(' + x + 'px,' + y + 'px,0) scale(' + scale + ')';
  const settings = { duration: button ? 540 : 790, fill: 'both' as const, easing: 'linear' };
  const cursor = pointer.animate(
    [
      { transform: move(Math.min(dx * 0.82, 175), dy * 0.72 + 16), opacity: 0, offset: 0, easing: ease },
      { transform: move(from[0], from[1]), opacity: 1, offset: 0.23 },
      {
        transform: move(from[0], from[1], 0.74),
        opacity: 1,
        offset: 0.3,
        easing: 'cubic-bezier(.32,0,.15,1)',
      },
      { transform: move(to[0], to[1]), opacity: 1, offset: 0.7 },
      { transform: move(to[0], to[1], 0.76), opacity: 1, offset: 0.76 },
      { transform: move(to[0], to[1]), opacity: 1, offset: 0.82, easing: ease },
      { transform: move(to[0] + (button ? 15 : -16), to[1] + 18), opacity: 0, offset: 1 },
    ],
    settings,
  );
  const frame = border.animate(
    [
      { width: '0%', height: '0%', opacity: 0, offset: 0 },
      { width: '2%', height: '4%', opacity: 0, offset: 0.23 },
      { width: '2%', height: '4%', opacity: 1, offset: 0.3, easing: 'cubic-bezier(.32,0,.15,1)' },
      { width: '100%', height: '100%', opacity: 1, offset: 0.7 },
      { width: '100%', height: '100%', opacity: 1, offset: 0.81 },
      { width: '100%', height: '100%', opacity: 0, offset: 1 },
    ],
    settings,
  );
  const pulse = layer(host, 'ax-click');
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
  const reveal = frameContent.animate(
    button
      ? [
          { transform: 'scale(.76)', opacity: 0.6 },
          { transform: 'scale(1.05)', opacity: 1, offset: 0.73 },
          { transform: 'scale(1)', opacity: 1 },
        ]
      : [{ clipPath: 'inset(0 98% 96% 0 round 6px)' }, { clipPath: 'inset(0 0 0 0 round 20px)' }],
    {
      duration: settings.duration * (button ? 0.53 : 0.4),
      delay: settings.duration * (button ? 0.24 : 0.3),
      fill: 'backwards',
      easing: button ? ease : 'cubic-bezier(.32,0,.15,1)',
    },
  );
  // Some project links also own a caption outside the image frame.
  const label = host.matches('.offer-photo,.hospital-career-photo')
    ? host.nextElementSibling
    : host.querySelector(':scope > figcaption:not(.dots)');
  const caption = label?.animate(
    [
      { opacity: 0, translate: '0 8px' },
      { opacity: 1, translate: '0 0' },
    ],
    { duration: 175, delay: settings.duration, easing: ease, fill: 'backwards' },
  );
  const stop = () => {
    caption?.cancel();
    for (const effect of [frame, cursor, click, reveal]) effect.cancel();
    border.remove();
    pointer.remove();
    pulse.remove();
  };
  return { finished: (caption ?? cursor).finished, stop };
}

// Compose the two existing product screenshots, with independent depth and timing.
export function assembleScreens(el: HTMLElement): Scene {
  const layers = Array.from(el.querySelectorAll('img')).map((img, i) =>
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
      { duration: 330, delay: i * 330, easing: ease, fill: 'backwards' },
    ),
  );
  return {
    finished: Promise.allSettled(layers.map((anim) => anim.finished)),
    stop: () => layers.forEach((anim) => anim.cancel()),
  };
}
