// Sunnyrow Acres — entry point: game loop, mouse and keyboard input, tool switching.
// State rules live in garden.js, drawing in render.js, scenes in shots.js.
import { CROPS, cropById } from './crops.js';
import { newGarden, plantSeed, waterPlot, harvestPlot, buySeed, sellHarvest, endDay, plotStage } from './garden.js';
import { render, computeLayout, CANVAS_W, CANVAS_H } from './render.js';
import { soundPlant, soundWater, soundHarvest, soundCoin, soundError, soundDay } from './audio.js';
import { applyShotState } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const staged = params.get('shot') ? applyShotState(params.get('shot')) : null;

let garden = staged ? staged.garden : newGarden();
const ui = staged
  ? { tool: staged.ui.tool, selectedSeed: null, mouse: staged.ui.mouse }
  : { tool: 'can', selectedSeed: null, mouse: { x: 0, y: 0, inside: false } };

function inRect(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_W,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_H,
  };
}

function selectSeed(cropId) {
  const crop = cropById(cropId);
  if (!crop) return;
  ui.tool = `seed:${cropId}`;
  ui.selectedSeed = cropId;
  garden.message = `${crop.name} seeds in hand — click an empty bed to plant. ${crop.season} is its favourite season.`;
}

function useToolOnPlot(index) {
  const plot = garden.plots[index];
  let ok;
  if (ui.tool === 'can') {
    ok = waterPlot(garden, index);
    if (ok) soundWater(); else soundError();
  } else if (ui.tool === 'hand') {
    if (!plot.cropId) {
      garden.message = 'An empty bed — pick a seed and plant something first.';
      soundError();
      return;
    }
    ok = harvestPlot(garden, index);
    if (ok) soundHarvest(); else soundError();
  } else if (ui.tool.startsWith('seed:')) {
    ok = plantSeed(garden, index, ui.tool.slice(5));
    if (ok) soundPlant(); else soundError();
  }
}

function endDayAction() {
  endDay(garden);
  soundDay();
}

canvas.addEventListener('mousemove', (event) => {
  const point = canvasPoint(event);
  ui.mouse.x = point.x;
  ui.mouse.y = point.y;
  ui.mouse.inside = true;
});

canvas.addEventListener('mouseleave', () => {
  ui.mouse.inside = false;
});

canvas.addEventListener('click', (event) => {
  const point = canvasPoint(event);
  const layout = computeLayout();
  if (inRect(layout.endDay, point.x, point.y)) {
    endDayAction();
    return;
  }
  if (inRect(layout.sell, point.x, point.y)) {
    const total = sellHarvest(garden);
    if (total > 0) soundCoin(); else soundError();
    return;
  }
  for (const tool of layout.tools) {
    if (inRect(tool, point.x, point.y)) {
      ui.tool = tool.id;
      garden.message = tool.id === 'can'
        ? 'Watering can in hand — click a planted bed to water it.'
        : 'Hand ready — click a ripe crop to harvest it.';
      return;
    }
  }
  for (const row of layout.seedRows) {
    if (inRect(row.buy, point.x, point.y)) {
      if (buySeed(garden, row.cropId)) soundCoin(); else soundError();
      return;
    }
    if (inRect(row.row, point.x, point.y)) {
      selectSeed(row.cropId);
      return;
    }
  }
  for (let i = 0; i < layout.plots.length; i += 1) {
    if (inRect(layout.plots[i], point.x, point.y)) {
      useToolOnPlot(i);
      return;
    }
  }
});

window.addEventListener('keydown', (event) => {
  if (event.key >= '1' && event.key <= '6') {
    selectSeed(CROPS[Number(event.key) - 1].id);
  } else if (event.key === 'w' || event.key === 'W') {
    ui.tool = 'can';
    garden.message = 'Watering can in hand — click a planted bed to water it.';
  } else if (event.key === 'h' || event.key === 'H') {
    ui.tool = 'hand';
    garden.message = 'Hand ready — click a ripe crop to harvest it.';
  } else if (event.key === 's' || event.key === 'S') {
    const total = sellHarvest(garden);
    if (total > 0) soundCoin(); else soundError();
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    endDayAction();
  }
});

function frame() {
  render(ctx, garden, ui);
  requestAnimationFrame(frame);
}

// Expose the live state for play-testing from the console.
window.sunnyrow = { garden, ui, plotStage };
frame();
