// Sunnyrow Acres — everything the player sees: beds, crops, watering can, inventories,
// season calendar. All art is drawn in code; there are no image files.
import { CROPS, cropById, sellPrice, STAGE_NAMES } from './crops.js';
import { SEASONS, DAYS_PER_YEAR, seasonOfDay, dayInSeason, dayLabel } from './seasons.js';
import { PLOT_COLS, PLOT_ROWS, GOAL_COINS, plotStage } from './garden.js';

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

/** Fixed layout rectangles, shared by the renderer and the click handler. */
export function computeLayout() {
  const plots = [];
  const plotW = 200;
  const plotH = 156;
  for (let row = 0; row < PLOT_ROWS; row += 1) {
    for (let col = 0; col < PLOT_COLS; col += 1) {
      plots.push({ x: 24 + col * (plotW + 12), y: 132 + row * (plotH + 12), w: plotW, h: plotH });
    }
  }
  return {
    plots,
    endDay: { x: 1120, y: 12, w: 136, h: 40 },
    sell: { x: 916, y: 584, w: 324, h: 40 },
    tools: [
      { id: 'hand', label: 'Hand — harvest', x: 916, y: 176, w: 156, h: 44 },
      { id: 'can', label: 'Watering Can', x: 1084, y: 176, w: 156, h: 44 },
    ],
    seedRows: CROPS.map((crop, i) => ({
      cropId: crop.id,
      row: { x: 916, y: 268 + i * 40, w: 324, h: 36 },
      buy: { x: 1172, y: 272 + i * 40, w: 68, h: 28 },
    })),
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function inRect(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

/** Draw the whole frame for one garden state. */
export function render(ctx, garden, ui) {
  const layout = computeLayout();
  drawBackground(ctx);
  drawTopBar(ctx, garden, layout);
  drawCalendar(ctx, garden);
  drawGardenBeds(ctx, garden, layout, ui);
  drawSidebar(ctx, garden, layout, ui);
  drawBottomBar(ctx, garden);
  drawCursorTool(ctx, ui);
}

/** Grass field with a soft path and a fence line along the top of the beds. */
function drawBackground(ctx) {
  ctx.fillStyle = '#79b264';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#8cc473';
  for (let x = 0; x < CANVAS_W; x += 64) {
    for (let y = 120; y < CANVAS_H; y += 64) {
      if (((x + y) / 64) % 2 === 0) ctx.fillRect(x, y, 64, 64);
    }
  }
  ctx.fillStyle = '#c9a06a';
  ctx.fillRect(0, 120, CANVAS_W, 6);
}

function drawTopBar(ctx, garden, layout) {
  ctx.fillStyle = '#2f6b33';
  ctx.fillRect(0, 0, CANVAS_W, 64);
  ctx.fillStyle = '#fff8e1';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('🌻 SUNNYROW ACRES', 24, 33);
  const season = seasonOfDay(garden.day);
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(`🪙 ${garden.coins} coins`, 380, 33);
  ctx.fillText(`Day ${garden.day} · ${season.name} ${dayInSeason(garden.day)}`, 560, 33);
  ctx.fillText(garden.weather === 'rain' ? '🌧 Rain' : garden.weather === 'cloudy' ? '☁ Cloudy' : '☀ Sunny', 820, 33);
  const btn = layout.endDay;
  ctx.fillStyle = '#ffb703';
  roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 10);
  ctx.fill();
  ctx.fillStyle = '#5b3a00';
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('END DAY ⏎', btn.x + btn.w / 2, btn.y + btn.h / 2 + 1);
  ctx.textAlign = 'left';
}

/** The 28-day season calendar: every day a cell, today ringed in gold. */
function drawCalendar(ctx, garden) {
  const x0 = 24;
  const y0 = 80;
  const cellW = 44;
  const cellH = 34;
  ctx.fillStyle = '#1d3d1e';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SEASON CALENDAR — plant what the season loves: favourite-season crops grow faster and sell for +25%', 24, 71);
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (let d = 1; d <= DAYS_PER_YEAR; d += 1) {
    const season = seasonOfDay(d);
    const x = x0 + (d - 1) * cellW;
    ctx.fillStyle = season.color;
    roundRect(ctx, x + 1, y0, cellW - 2, cellH, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(dayLabel(d), x + cellW / 2, y0 + cellH / 2);
    if (d === garden.day) {
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = 4;
      roundRect(ctx, x, y0 - 2, cellW, cellH + 4, 8);
      ctx.stroke();
    }
  }
  ctx.textAlign = 'left';
}

/** The twelve beds, each with its crop at its true growth stage. */
function drawGardenBeds(ctx, garden, layout, ui) {
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  garden.plots.forEach((plot, i) => {
    const r = layout.plots[i];
    const hovered = ui.mouse.inside && inRect(r, ui.mouse.x, ui.mouse.y);
    ctx.fillStyle = plot.watered ? '#5d4037' : '#7a5230';
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.fillStyle = plot.watered ? '#4e342e' : '#6d4525';
    for (let f = 0; f < 3; f += 1) {
      ctx.fillRect(r.x + 14, r.y + 30 + f * 44, r.w - 28, 8);
    }
    ctx.fillStyle = '#fff8e1';
    ctx.fillText(`Bed ${i + 1}`, r.x + 12, r.y + 20);
    if (plot.cropId) {
      const crop = cropById(plot.cropId);
      const stage = plotStage(plot);
      drawCrop(ctx, crop, stage, r.x + r.w / 2, r.y + 92, 1);
      ctx.fillStyle = '#fff8e1';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${crop.name} — ${STAGE_NAMES[stage]}`, r.x + r.w / 2, r.y + r.h - 10);
      ctx.textAlign = 'left';
      ctx.font = 'bold 15px system-ui, sans-serif';
      if (stage === 3) {
        ctx.fillStyle = '#ffd23f';
        roundRect(ctx, r.x + r.w - 66, r.y + 8, 56, 22, 8);
        ctx.fill();
        ctx.fillStyle = '#5b3a00';
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('★ READY', r.x + r.w - 38, r.y + 23);
        ctx.textAlign = 'left';
        ctx.font = 'bold 15px system-ui, sans-serif';
      }
      if (plot.watered) {
        ctx.fillStyle = '#4fc3f7';
        ctx.font = '16px system-ui, sans-serif';
        ctx.fillText('💧', r.x + r.w - 30, r.y + r.h - 26);
      }
    } else {
      ctx.fillStyle = '#d7ccc8';
      ctx.font = '13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('empty — plant a seed', r.x + r.w / 2, r.y + r.h / 2 + 20);
      ctx.textAlign = 'left';
    }
    if (hovered) {
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 14);
      ctx.stroke();
    }
  });
}

/** One crop plant at one growth stage, drawn from its shape: pod, root, round, cone, berry, stalk. */
function drawCrop(ctx, crop, stage, cx, cy, scale) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  const leaf = crop.leaf;
  const fruit = crop.fruit;
  if (stage === 0) {
    ctx.fillStyle = '#3e2723';
    ctx.beginPath(); ctx.arc(-8, 4, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(8, 4, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }
  if (stage === 1) {
    ctx.strokeStyle = leaf;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, -12); ctx.stroke();
    ctx.fillStyle = leaf;
    ctx.beginPath(); ctx.ellipse(-9, -8, 10, 5, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(9, -8, 10, 5, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }
  // Stages 2 and 3 share a plant body; stage 3 is taller and bears fruit.
  const tall = stage === 3;
  const h = tall ? 52 : 34;
  ctx.strokeStyle = leaf;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(0, -h + 10); ctx.stroke();
  ctx.fillStyle = leaf;
  ctx.beginPath(); ctx.ellipse(-14, -h + 22, 14, 7, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(14, -h + 22, 14, 7, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -h + 8, 12, 7, 0, 0, Math.PI * 2); ctx.fill();
  if (crop.shape === 'stalk') {
    ctx.strokeStyle = '#8d6e63';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(0, -h - 6); ctx.stroke();
    ctx.fillStyle = fruit;
    ctx.beginPath(); ctx.ellipse(10, -h + 2, 7, 16, 0.25, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-10, -h + 6, 7, 16, -0.25, 0, Math.PI * 2); ctx.fill();
  } else if (crop.shape === 'root') {
    ctx.fillStyle = fruit;
    ctx.beginPath(); ctx.moveTo(-7, 2); ctx.lineTo(7, 2); ctx.lineTo(0, 14); ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = fruit;
    const spots = crop.shape === 'berry'
      ? [[-12, -h + 14], [10, -h + 10], [0, -h + 24], [-4, -h + 2]]
      : crop.shape === 'cone'
        ? [[-10, -h + 16], [10, -h + 14], [0, -h + 26]]
        : [[-13, -h + 14], [12, -h + 12], [0, -h + 26]];
    for (const [fx, fy] of spots) {
      ctx.beginPath();
      if (crop.shape === 'cone') { ctx.moveTo(fx, fy - 8); ctx.lineTo(fx + 6, fy + 6); ctx.lineTo(fx - 6, fy + 6); ctx.closePath(); }
      else ctx.arc(fx, fy, tall ? 9 : 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (tall) {
    ctx.fillStyle = '#fff176';
    for (const [sx, sy] of [[-26, -h - 2], [26, -h - 6], [0, -h - 12]]) {
      ctx.beginPath(); ctx.arc(sx, sy, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

/** Right sidebar: tools (hand / watering can), seed shop, harvest basket. */
function drawSidebar(ctx, garden, layout, ui) {
  const x = 900;
  ctx.fillStyle = '#fff8e1';
  roundRect(ctx, x, 132, 356, 516, 14);
  ctx.fill();
  ctx.fillStyle = '#2f6b33';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🧰 TOOLS — in hand', x + 16, 156);
  for (const tool of layout.tools) {
    const active = ui.tool === tool.id;
    ctx.fillStyle = active ? '#ffd23f' : '#e8e0c8';
    roundRect(ctx, tool.x, tool.y, tool.w, tool.h, 10);
    ctx.fill();
    if (active) { ctx.strokeStyle = '#2f6b33'; ctx.lineWidth = 3; roundRect(ctx, tool.x, tool.y, tool.w, tool.h, 10); ctx.stroke(); }
    ctx.fillStyle = '#3e2723';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(tool.id === 'can' ? '🚰 Watering Can' : '✋ Hand', tool.x + tool.w / 2, tool.y + tool.h / 2 + 5);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = '#2f6b33';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('🌱 SEED INVENTORY — click to plant', x + 16, 252);
  ctx.font = '14px system-ui, sans-serif';
  for (const row of layout.seedRows) {
    const crop = cropById(row.cropId);
    const selected = ui.tool === `seed:${crop.id}`;
    ctx.fillStyle = selected ? '#c8e6c9' : '#f5efdc';
    roundRect(ctx, row.row.x, row.row.y, row.row.w, row.row.h, 8);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(row.row.x + 18, row.row.y + 18, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3e2723';
    ctx.textAlign = 'left';
    ctx.fillText(`${crop.name}  ×${garden.seeds[crop.id] ?? 0}  ·  ${crop.season}`, row.row.x + 34, row.row.y + 23);
    ctx.fillStyle = '#2f6b33';
    roundRect(ctx, row.buy.x, row.buy.y, row.buy.w, row.buy.h, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`+${crop.seedCost}c`, row.buy.x + row.buy.w / 2, row.buy.y + 19);
    ctx.textAlign = 'left';
    ctx.font = '14px system-ui, sans-serif';
  }
  const season = seasonOfDay(garden.day).name;
  ctx.fillStyle = '#2f6b33';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('🧺 HARVEST BASKET', x + 16, 524);
  const entries = Object.entries(garden.harvest).filter(([, qty]) => qty > 0);
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = '#3e2723';
  if (entries.length === 0) {
    ctx.fillText('Empty — harvest a ripe crop.', x + 16, 548);
  } else {
    let total = 0;
    const parts = entries.map(([cropId, qty]) => {
      const crop = cropById(cropId);
      total += sellPrice(crop, season) * qty;
      return `${crop.name} ×${qty}`;
    });
    const half = Math.ceil(parts.length / 2);
    ctx.fillText(parts.slice(0, half).join('  ·  '), x + 16, 548);
    const second = parts.slice(half).join('  ·  ');
    ctx.fillText(second ? `${second}  —  ${total}c total` : `${total} coins total`, x + 16, 568);
  }
  const sell = layout.sell;
  ctx.fillStyle = entries.length > 0 ? '#43a047' : '#9e9e9e';
  roundRect(ctx, sell.x, sell.y, sell.w, sell.h, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SELL HARVEST  (S)', sell.x + sell.w / 2, sell.y + sell.h / 2 + 6);
  ctx.textAlign = 'left';
}

/** Bottom bar: the game's message and the controls. */
function drawBottomBar(ctx, garden) {
  ctx.fillStyle = '#2f6b33';
  ctx.fillRect(0, 664, CANVAS_W, 136);
  ctx.fillStyle = '#fff8e1';
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(garden.message, 24, 700);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#c8e6c9';
  ctx.fillText('Click a bed to plant / water / harvest · 1–6 pick a seed · W watering can · H hand · S sell · Enter end day', 24, 734);
  ctx.fillText('Watered beds grow a full day; dry beds crawl. Favourite-season crops grow faster and sell for +25%. Rain waters every bed for free.', 24, 760);
  if (garden.won) {
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText('★ HARVEST FAIR CHAMPION — you reached 500 coins! ★', 24, 784);
  } else {
    ctx.fillStyle = '#fff8e1';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(`Goal: ${garden.coins}/${GOAL_COINS} coins for the Harvest Fair`, 24, 784);
    ctx.fillStyle = '#1d4d22';
    roundRect(ctx, 420, 776, 300, 12, 6);
    ctx.fill();
    ctx.fillStyle = '#ffb703';
    roundRect(ctx, 420, 776, Math.max(6, 300 * Math.min(1, garden.coins / GOAL_COINS)), 12, 6);
    ctx.fill();
  }
}

/** The tool in the player's hand, drawn at the mouse: a watering can, a seed packet, or a hand. */
function drawCursorTool(ctx, ui) {
  if (!ui.mouse.inside) return;
  const { x, y } = ui.mouse;
  ctx.save();
  if (ui.tool === 'can') {
    ctx.fillStyle = '#78909c';
    ctx.beginPath(); ctx.ellipse(x, y - 6, 16, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#546e7a';
    ctx.fillRect(x - 16, y - 20, 32, 8);
    ctx.strokeStyle = '#78909c';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x - 14, y - 4); ctx.lineTo(x - 26, y + 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 14, y - 12); ctx.arc(x + 20, y - 12, 7, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    ctx.fillStyle = '#4fc3f7';
    for (const [dx, dy] of [[-26, 14], [-20, 20], [-30, 20]]) {
      ctx.beginPath(); ctx.arc(x + dx, y + dy, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#fff8e1';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText('WATERING CAN', x + 8, y + 26);
  } else if (ui.tool.startsWith('seed:')) {
    const crop = cropById(ui.tool.slice(5));
    ctx.fillStyle = '#fff8e1';
    roundRect(ctx, x - 12, y - 18, 26, 34, 4);
    ctx.fill();
    ctx.fillStyle = crop ? crop.fruit : '#9e9e9e';
    ctx.beginPath(); ctx.arc(x + 1, y - 6, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3e2723';
    ctx.font = 'bold 9px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(crop ? crop.name.slice(0, 6).toUpperCase() : 'SEED', x + 1, y + 10);
    ctx.textAlign = 'left';
  } else {
    ctx.font = '26px system-ui, sans-serif';
    ctx.fillText('✋', x - 12, y + 8);
  }
  ctx.restore();
}
