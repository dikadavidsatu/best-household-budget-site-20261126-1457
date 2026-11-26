// charts.js — two small canvas charts drawn by hand (no library):
// a doughnut of spending by category and a grouped bar chart of the
// last six months' income vs spending. Both respect devicePixelRatio
// so they stay crisp, and both redraw from live state every render.

function setup(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.round(rect.width * dpr));
  canvas.height = Math.max(1, Math.round(rect.height * dpr));
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: rect.width, h: rect.height };
}

export function drawDoughnut(canvas, slices, centreLabel, centreValue) {
  const { ctx, w, h } = setup(canvas);
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.min(w, h) / 2 - 6;
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  let angle = -Math.PI / 2;
  for (const slice of slices) {
    if (slice.value <= 0) continue;
    const sweep = (slice.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    angle += sweep;
  }
  // Punch the hole and write the centre figures.
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 2);
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--card') || '#fffdf8';
  ctx.fill();
  ctx.fillStyle = '#5a4632';
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(centreLabel, cx, cy - 8);
  ctx.fillStyle = '#2f2118';
  ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillText(centreValue, cx, cy + 16);
}

export function drawTrend(canvas, rows) {
  const { ctx, w, h } = setup(canvas);
  const padL = 8;
  const padB = 22;
  const padT = 10;
  const plotW = w - padL * 2;
  const plotH = h - padB - padT;
  const max = Math.max(...rows.flatMap((r) => [r.income, r.spent])) * 1.12;
  const groupW = plotW / rows.length;
  const barW = Math.min(26, groupW / 3.4);

  // baseline
  ctx.strokeStyle = '#e3d5c0';
  ctx.beginPath();
  ctx.moveTo(padL, padT + plotH);
  ctx.lineTo(padL + plotW, padT + plotH);
  ctx.stroke();

  rows.forEach((row, i) => {
    const gx = padL + i * groupW + groupW / 2;
    const ih = (row.income / max) * plotH;
    const sh = (row.spent / max) * plotH;
    ctx.fillStyle = '#b9c8a9';
    ctx.fillRect(gx - barW - 2, padT + plotH - ih, barW, ih);
    ctx.fillStyle = '#b4552d';
    ctx.fillRect(gx + 2, padT + plotH - sh, barW, sh);
    ctx.fillStyle = '#7a6753';
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(row.month, gx, padT + plotH + 15);
  });
}
