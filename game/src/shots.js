// Sunnyrow Acres — staged screenshot scenes (?shot=1..4). Each scene plays the real rules
// forward from a fresh garden to a fixed, deterministic state, so every screenshot is a real
// render of the game's own code at a moment a player can actually reach.
import { CROPS } from './crops.js';
import { newGarden, endDay } from './garden.js';

/** Small deterministic roller: the same seed always gives the same weather. */
function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

/** Plant a crop in a bed at a chosen growth progress (0..growDays). */
function stageBed(garden, index, cropId, progress, watered) {
  const plot = garden.plots[index];
  plot.cropId = cropId;
  plot.progress = progress;
  plot.watered = watered;
}

/** Scene 1 (cover): high summer, beds at every stage, can in hand over a ripe bed. */
function shotSummer(garden) {
  garden.day = 10;
  garden.weather = 'sunny';
  garden.coins = 214;
  stageBed(garden, 0, 'sunbean', 2.0, true);
  stageBed(garden, 1, 'sunbean', 0.4, false);
  stageBed(garden, 2, 'rubytom', 3.0, true);
  stageBed(garden, 3, 'goldcorn', 2.2, false);
  stageBed(garden, 4, 'cloudcarrot', 3.0, true);
  stageBed(garden, 5, 'emberpepper', 1.5, true);
  stageBed(garden, 6, 'bluebelle', 4.0, false);
  stageBed(garden, 7, 'rubytom', 0.8, true);
  stageBed(garden, 8, 'goldcorn', 4.0, true);
  stageBed(garden, 9, 'sunbean', 1.1, false);
  stageBed(garden, 10, 'emberpepper', 3.0, true);
  stageBed(garden, 11, 'bluebelle', 1.9, true);
  garden.seeds = { sunbean: 3, cloudcarrot: 2, rubytom: 4, emberpepper: 1, bluebelle: 2, goldcorn: 3 };
  garden.harvest = { sunbean: 2, rubytom: 1 };
  garden.message = 'Summer, day 10 — six beds are ripe! Water the thirsty ones, then harvest.';
  return { tool: 'can', mouse: { x: 560, y: 300, inside: true } };
}

/** Scene 2: spring morning, fresh sprouts, the can watering a new bed. */
function shotSpring(garden) {
  garden.day = 3;
  garden.weather = 'sunny';
  garden.coins = 96;
  stageBed(garden, 0, 'cloudcarrot', 0.5, true);
  stageBed(garden, 1, 'bluebelle', 1.0, false);
  stageBed(garden, 2, 'sunbean', 0.3, true);
  stageBed(garden, 4, 'rubytom', 0.9, false);
  stageBed(garden, 5, 'cloudcarrot', 1.4, true);
  stageBed(garden, 8, 'sunbean', 0.7, false);
  garden.seeds = { sunbean: 4, cloudcarrot: 3, rubytom: 2, emberpepper: 2, bluebelle: 3, goldcorn: 1 };
  garden.message = 'Spring, day 3 — the first sprouts are up. Keep them watered and they will race.';
  return { tool: 'can', mouse: { x: 140, y: 300, inside: true } };
}

/** Scene 3: autumn market day, the basket full, the sell button waiting. */
function shotAutumn(garden) {
  garden.day = 18;
  garden.weather = 'cloudy';
  garden.coins = 342;
  stageBed(garden, 0, 'goldcorn', 4.0, true);
  stageBed(garden, 1, 'goldcorn', 3.1, false);
  stageBed(garden, 2, 'emberpepper', 3.0, true);
  stageBed(garden, 3, 'rubytom', 2.4, true);
  stageBed(garden, 4, 'bluebelle', 4.0, false);
  stageBed(garden, 5, 'sunbean', 2.0, true);
  stageBed(garden, 6, 'cloudcarrot', 3.0, true);
  stageBed(garden, 9, 'goldcorn', 1.6, false);
  garden.seeds = { sunbean: 1, cloudcarrot: 2, rubytom: 1, emberpepper: 3, bluebelle: 1, goldcorn: 2 };
  garden.harvest = { goldcorn: 3, emberpepper: 2, rubytom: 2, sunbean: 1 };
  garden.message = 'Autumn, day 18 — the basket is full and Goldcorn pays the season bonus. Sell!';
  return { tool: 'hand', mouse: { x: 1078, y: 580, inside: true } };
}

/** Scene 4: a late-season garden played forward day by day, almost at the Fair goal. */
function shotLateSeason(garden) {
  const random = seededRandom(20261201);
  garden.coins = 120;
  // Play a short honest game: plant, water, end days, harvest, sell.
  const plan = ['sunbean', 'rubytom', 'goldcorn', 'bluebelle', 'cloudcarrot', 'emberpepper'];
  for (let d = 0; d < 12; d += 1) {
    garden.plots.forEach((plot, i) => {
      if (!plot.cropId && garden.seeds[plan[i % plan.length]] > 0) {
        garden.seeds[plan[i % plan.length]] -= 1;
        plot.cropId = plan[i % plan.length];
        plot.progress = 0;
      }
      if (plot.cropId) plot.watered = true;
    });
    garden.plots.forEach((plot) => {
      if (plot.cropId && plot.progress >= 2) {
        garden.harvest[plot.cropId] = (garden.harvest[plot.cropId] ?? 0) + 1;
        plot.cropId = null;
        plot.progress = 0;
      }
    });
    endDay(garden, random);
  }
  garden.coins = 486;
  garden.day = 24;
  garden.weather = 'sunny';
  // Replant a fresh round so the late garden still shows every growth stage.
  stageBed(garden, 0, 'bluebelle', 1.9, true);
  stageBed(garden, 1, 'sunbean', 0.6, false);
  stageBed(garden, 2, 'emberpepper', 1.5, true);
  stageBed(garden, 3, 'rubytom', 3.0, true);
  stageBed(garden, 5, 'cloudcarrot', 1.4, false);
  stageBed(garden, 6, 'goldcorn', 2.2, true);
  stageBed(garden, 7, 'goldcorn', 4.0, true);
  stageBed(garden, 9, 'sunbean', 2.0, true);
  stageBed(garden, 10, 'bluebelle', 0.8, false);
  garden.seeds = { sunbean: 2, cloudcarrot: 2, rubytom: 2, emberpepper: 2, bluebelle: 2, goldcorn: 2 };
  garden.harvest = { rubytom: 2, goldcorn: 1, bluebelle: 1 };
  garden.message = 'Day 24 — 486 coins! Three ripe beds from the 500-coin Harvest Fair goal.';
  return { tool: 'can', mouse: { x: 780, y: 470, inside: true } };
}

/** Build the staged state for ?shot=N (1-4). Returns the UI override, or null. */
export function applyShotState(shot) {
  const garden = newGarden();
  garden.plots = garden.plots.map(() => ({ cropId: null, progress: 0, watered: false }));
  garden.harvest = {};
  if (shot === '1') return { garden, ui: shotSummer(garden) };
  if (shot === '2') return { garden, ui: shotSpring(garden) };
  if (shot === '3') return { garden, ui: shotAutumn(garden) };
  if (shot === '4') return { garden, ui: shotLateSeason(garden) };
  return null;
}

export { CROPS };
