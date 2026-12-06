// Screen effects: bloom, dynamic lights and colour grading.
// They work on whatever was drawn, painted artwork or code-drawn, so they stay when artwork arrives.

const H = 540;
let s1 = null, s2 = null, lightCanvas = null;

function canvas(w, h, existing) {
  const c = existing || document.createElement('canvas');
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  return c;
}

// Soft bloom: bright areas bleed light. The scene is shrunk, its darks are pushed down
// by multiplying it with itself, and the result is added back blurred by the upscale.
export function bloom(ctx, strength) {
  const main = ctx.canvas;
  const w = Math.max(1, Math.round(main.width / 8)), h = Math.max(1, Math.round(main.height / 8));
  s1 = canvas(w, h, s1);
  s2 = canvas(w, h, s2);
  const a = s1.getContext('2d'), b = s2.getContext('2d');
  a.globalCompositeOperation = 'copy';
  a.drawImage(main, 0, 0, w, h);
  b.globalCompositeOperation = 'copy';
  b.filter = 'blur(1.5px)';
  b.drawImage(s1, 0, 0);
  b.filter = 'none';
  b.globalCompositeOperation = 'multiply';
  b.drawImage(s1, 0, 0);
  b.drawImage(s1, 0, 0);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = strength;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(s2, 0, 0, main.width, main.height);
  ctx.restore();
}

// Darkness with holes where there is light, plus a coloured glow for each light.
// lights: [{ x, y, r, color }] in screen-space world units (camera already applied).
export function lighting(ctx, viewW, darkness, tint, lights) {
  // No darkness: skip the off-screen pass, only the coloured glows are needed.
  if (darkness <= 0) return glows(ctx, lights);
  const w = Math.max(1, Math.ceil(viewW / 2)), h = H / 2;
  lightCanvas = canvas(w, h, lightCanvas);
  const g = lightCanvas.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'copy';
  g.fillStyle = tint;
  g.globalAlpha = darkness;
  g.fillRect(0, 0, w, h);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'destination-out';
  g.setTransform(0.5, 0, 0, 0.5, 0, 0);
  for (const l of lights) {
    const gr = g.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
    gr.addColorStop(0, 'rgba(0,0,0,1)');
    gr.addColorStop(0.5, 'rgba(0,0,0,0.6)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
  }
  ctx.drawImage(lightCanvas, 0, 0, viewW, H);

  glows(ctx, lights);
}

function glows(ctx, lights) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const l of lights) {
    if (!l.color) continue;
    const gr = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r * 0.6);
    gr.addColorStop(0, l.color);
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr;
    ctx.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
  }
  ctx.restore();
}

const GRADES = {
  forest: ['rgba(255, 196, 110, 0.55)', 'rgba(40, 110, 120, 0.45)'],
  clouds: ['rgba(255, 190, 150, 0.5)', 'rgba(120, 90, 200, 0.4)'],
  lair: ['rgba(170, 110, 255, 0.45)', 'rgba(30, 160, 170, 0.4)'],
};

// Warm light from the top right, cooler shadows at the bottom left.
export function grade(ctx, theme, viewW) {
  const [warm, cool] = GRADES[theme];
  const gr = ctx.createLinearGradient(viewW, 0, 0, H);
  gr.addColorStop(0, warm);
  gr.addColorStop(1, cool);
  ctx.save();
  ctx.globalCompositeOperation = 'soft-light';
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, viewW, H);
  ctx.restore();
}
