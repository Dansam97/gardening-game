// Sunnyrow Acres — garden state and rules: planting, watering, growth, harvest, market.
// Pure state logic; rendering lives in render.js, input in main.js.
import { CROPS, cropById, sellPrice } from './crops.js';
import { DAYS_PER_YEAR, seasonOfDay } from './seasons.js';

export const PLOT_COLS = 4;
export const PLOT_ROWS = 3;
export const PLOT_COUNT = PLOT_COLS * PLOT_ROWS;
export const GOAL_COINS = 500;
export const START_COINS = 60;

/** A fresh garden: a few beds already sprouting so day one looks alive. */
export function newGarden() {
  const plots = Array.from({ length: PLOT_COUNT }, () => ({ cropId: null, progress: 0, watered: false }));
  plots[0] = { cropId: 'sunbean', progress: 1.2, watered: true };
  plots[1] = { cropId: 'cloudcarrot', progress: 0.6, watered: false };
  plots[5] = { cropId: 'rubytom', progress: 2.1, watered: true };
  const seeds = {};
  for (const crop of CROPS) seeds[crop.id] = 2;
  return {
    day: 1,
    coins: START_COINS,
    weather: 'sunny',
    plots,
    seeds,
    harvest: {},
    harvestedCount: 0,
    earnedTotal: 0,
    message: 'Welcome to Sunnyrow Acres! Pick a seed, plant it, water it with the can.',
    won: false,
  };
}

/** Growth stage of a plot: 0 seed, 1 sprout, 2 growing, 3 ripe. Empty plots are -1. */
export function plotStage(plot) {
  if (!plot.cropId) return -1;
  const crop = cropById(plot.cropId);
  if (plot.progress >= crop.growDays) return 3;
  return Math.min(2, Math.floor((plot.progress / crop.growDays) * 3));
}

/** Plant the selected seed in an empty plot. Returns false with a message when refused. */
export function plantSeed(garden, plotIndex, cropId) {
  const plot = garden.plots[plotIndex];
  const crop = cropById(cropId);
  if (!crop) return fail(garden, 'Pick a seed from the inventory first.');
  if (plot.cropId) return fail(garden, 'That bed is already planted.');
  if ((garden.seeds[cropId] ?? 0) <= 0) return fail(garden, `No ${crop.name} seeds left — buy more in the shop.`);
  garden.seeds[cropId] -= 1;
  plot.cropId = cropId;
  plot.progress = 0;
  plot.watered = false;
  garden.message = `Planted ${crop.name}. Water it with the can so it grows!`;
  return true;
}

/** Water a planted plot. A watered plot grows a full day; a dry one only a third. */
export function waterPlot(garden, plotIndex) {
  const plot = garden.plots[plotIndex];
  if (!plot.cropId) return fail(garden, 'Nothing to water here — plant a seed first.');
  if (plot.watered) return fail(garden, 'Already watered today. It will drink overnight.');
  plot.watered = true;
  const crop = cropById(plot.cropId);
  garden.message = `Watered the ${crop.name}. Splish! It will grow by morning.`;
  return true;
}

/** Harvest a ripe plot into the basket. */
export function harvestPlot(garden, plotIndex) {
  const plot = garden.plots[plotIndex];
  if (!plot.cropId) return fail(garden, 'An empty bed — nothing to harvest.');
  if (plotStage(plot) < 3) {
    const crop = cropById(plot.cropId);
    return fail(garden, `The ${crop.name} is not ripe yet. Water it and wait a day.`);
  }
  const crop = cropById(plot.cropId);
  garden.harvest[crop.id] = (garden.harvest[crop.id] ?? 0) + 1;
  garden.harvestedCount += 1;
  plot.cropId = null;
  plot.progress = 0;
  plot.watered = false;
  garden.message = `Harvested a ${crop.name}! Sell it at the market for coins.`;
  return true;
}

/** Buy one seed of a crop with coins. */
export function buySeed(garden, cropId) {
  const crop = cropById(cropId);
  if (!crop) return false;
  if (garden.coins < crop.seedCost) {
    garden.message = `Not enough coins for ${crop.name} seeds (${crop.seedCost}c). Sell a harvest first.`;
    return false;
  }
  garden.coins -= crop.seedCost;
  garden.seeds[cropId] = (garden.seeds[cropId] ?? 0) + 1;
  garden.message = `Bought a ${crop.name} seed for ${crop.seedCost} coins.`;
  return true;
}

/** Sell the whole harvest basket at the market. Favourite-season crops pay +25%. */
export function sellHarvest(garden) {
  const season = seasonOfDay(garden.day).name;
  let total = 0;
  let count = 0;
  for (const [cropId, qty] of Object.entries(garden.harvest)) {
    const crop = cropById(cropId);
    if (!crop || qty <= 0) continue;
    total += sellPrice(crop, season) * qty;
    count += qty;
  }
  if (count === 0) {
    garden.message = 'The basket is empty — harvest a ripe crop first.';
    return 0;
  }
  garden.coins += total;
  garden.earnedTotal += total;
  garden.harvest = {};
  garden.message = `Sold ${count} harvest for ${total} coins at the market!`;
  if (garden.coins >= GOAL_COINS && !garden.won) {
    garden.won = true;
    garden.message = `Harvest Fair champion! ${GOAL_COINS} coins — Sunnyrow Acres is yours. Keep growing!`;
  }
  return total;
}

/** Pick tomorrow's weather from a small seeded roll (sunny, rain, cloudy). */
export function rollWeather(random) {
  const roll = random();
  if (roll < 0.25) return 'rain';
  if (roll < 0.45) return 'cloudy';
  return 'sunny';
}

/** End the day: crops grow, rain waters every bed, the calendar advances. */
export function endDay(garden, random = Math.random) {
  const season = seasonOfDay(garden.day).name;
  let grew = 0;
  let ripened = 0;
  for (const plot of garden.plots) {
    if (!plot.cropId) continue;
    const crop = cropById(plot.cropId);
    const before = plotStage(plot);
    let gain = plot.watered ? 1 : 0.35;
    if (crop.season === season) gain += 0.5; // favourite season grows faster
    plot.progress += gain;
    plot.watered = false;
    grew += 1;
    if (before < 3 && plotStage(plot) === 3) ripened += 1;
  }
  garden.day = garden.day >= DAYS_PER_YEAR ? 1 : garden.day + 1;
  garden.weather = rollWeather(random);
  if (garden.weather === 'rain') {
    for (const plot of garden.plots) if (plot.cropId) plot.watered = true;
  }
  const seasonNow = seasonOfDay(garden.day).name;
  garden.message = ripened > 0
    ? `Day ${garden.day} — ${seasonNow}. ${ripened} crop${ripened > 1 ? 's' : ''} ripened! ${garden.weather === 'rain' ? 'Rain watered every bed.' : ''}`
    : `Day ${garden.day} — ${seasonNow}. ${grew} crop${grew === 1 ? '' : 's'} growing. ${garden.weather === 'rain' ? 'Rain watered every bed.' : garden.weather === 'cloudy' ? 'Cloudy skies — a calm day.' : 'Sunny skies — water thirsty beds.'}`;
  return garden;
}

function fail(garden, message) {
  garden.message = message;
  return false;
}
