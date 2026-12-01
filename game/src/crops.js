// Sunnyrow Acres — crop catalogue: every crop's price, pace, payout and favourite season.
// Original names, art and values; nothing copied from a commercial game.
export const CROPS = [
  { id: 'sunbean',    name: 'Sunbean',      seedCost: 5,  growDays: 2, sell: 12, season: 'Summer', leaf: '#3f9e4d', fruit: '#ffd23f', shape: 'pod' },
  { id: 'cloudcarrot',name: 'Cloudcarrot',  seedCost: 7,  growDays: 3, sell: 16, season: 'Spring', leaf: '#57b25e', fruit: '#ff8c42', shape: 'root' },
  { id: 'rubytom',    name: 'Rubytom',      seedCost: 8,  growDays: 3, sell: 20, season: 'Summer', leaf: '#2f8f3a', fruit: '#e63946', shape: 'round' },
  { id: 'emberpepper',name: 'Ember Pepper', seedCost: 10, growDays: 3, sell: 24, season: 'Summer', leaf: '#2e7d32', fruit: '#ff6b35', shape: 'cone' },
  { id: 'bluebelle',  name: 'Bluebelle',    seedCost: 12, growDays: 4, sell: 30, season: 'Spring', leaf: '#4c9a6b', fruit: '#4361ee', shape: 'berry' },
  { id: 'goldcorn',   name: 'Goldcorn',     seedCost: 15, growDays: 4, sell: 34, season: 'Autumn', leaf: '#6aa84f', fruit: '#ffb703', shape: 'stalk' },
];

/** Look a crop up by id; returns undefined for an unknown id. */
export function cropById(id) {
  return CROPS.find((crop) => crop.id === id);
}

/** Growth stages a crop passes through, by name, for the HUD and the log. */
export const STAGE_NAMES = ['seed', 'sprout', 'growing', 'ripe'];

/** Sell price of one crop, with the +25% favourite-season bonus applied. */
export function sellPrice(crop, seasonName) {
  return crop.season === seasonName ? Math.round(crop.sell * 1.25) : crop.sell;
}
