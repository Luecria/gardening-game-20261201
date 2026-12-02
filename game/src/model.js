// Garden rules and state: one day is one player-chosen tick, and only watered crops make progress.
export const SEASONS = [
  { name: 'Spring', mark: '✿', favorite: 'tomato', sky: '#dcefc7', lawn: '#a8ce83', path: '#ead9ac', leaf: '#5b9d59', accent: '#e88d78' },
  { name: 'Summer', mark: '☼', favorite: 'sunflower', sky: '#f5e7ae', lawn: '#b5ca70', path: '#edcf8e', leaf: '#4d8d48', accent: '#edaa48' },
  { name: 'Autumn', mark: '❧', favorite: 'pumpkin', sky: '#f5d3a1', lawn: '#c3a568', path: '#c9935a', leaf: '#697b43', accent: '#dc754b' },
  { name: 'Winter', mark: '❄', favorite: 'snowberry', sky: '#cfe0e7', lawn: '#a4bbc0', path: '#e9ece2', leaf: '#668e83', accent: '#83b5c8' },
];

export const CROPS = [
  { id: 'tomato', name: 'Tomato', season: 0, days: 4.4, seedCost: 2, sell: 10, unlockAt: 0, fruit: '#e75b46', leaf: '#39814f', flower: '#f2d26f', shape: 'round' },
  { id: 'carrot', name: 'Carrot', season: 0, days: 3.8, seedCost: 2, sell: 8, unlockAt: 0, fruit: '#ec9344', leaf: '#428550', flower: '#f4d277', shape: 'root' },
  { id: 'sunflower', name: 'Sunflower', season: 1, days: 5.8, seedCost: 3, sell: 16, unlockAt: 32, fruit: '#edb83f', leaf: '#43854b', flower: '#f8d65e', shape: 'sun' },
  { id: 'pumpkin', name: 'Pumpkin', season: 2, days: 6.2, seedCost: 4, sell: 20, unlockAt: 68, fruit: '#df7737', leaf: '#527d42', flower: '#eeba62', shape: 'round' },
  { id: 'snowberry', name: 'Snowberry', season: 3, days: 5.2, seedCost: 4, sell: 19, unlockAt: 104, fruit: '#f4f1e3', leaf: '#608477', flower: '#dce9e1', shape: 'berry' },
];

export const BOARD = { x: 300, y: 255, stepX: 140, stepY: 98, width: 128, height: 72, columns: 6, rows: 4 };
export const MAX_DAYS = 28;
export const PACK_SIZE = 3;

export function createGame() {
  const game = {
    screen: 'title',
    day: 1,
    coins: 22,
    earned: 0,
    totalHarvests: 0,
    harvests: CROPS.map(() => 0),
    seeds: [4, 4, 0, 0, 0],
    unlocked: [true, true, false, false, false],
    selected: 0,
    plots: Array.from({ length: BOARD.columns * BOARD.rows }, () => ({ crop: null, watered: false, moisture: 0 })),
    player: { x: 715, y: 695, facing: 1, goal: null },
    muted: false,
    toast: { text: 'Choose a seed, then give your garden a drink.', age: 0, color: '#fff7dd' },
    dayHarvests: 0,
  };
  return game;
}

export function currentSeason(game) {
  return Math.min(SEASONS.length - 1, Math.floor((game.day - 1) / 7));
}

export function dayInSeason(game) {
  return ((game.day - 1) % 7) + 1;
}

export function seasonLabel(game) {
  return `${SEASONS[currentSeason(game)].name} Day ${dayInSeason(game)}`;
}

export function cropStage(crop) {
  if (!crop) return -1;
  return Math.min(4, Math.floor((crop.progress / crop.days) * 4));
}

export function plotPoint(index) {
  const column = index % BOARD.columns;
  const row = Math.floor(index / BOARD.columns);
  return {
    x: BOARD.x + column * BOARD.stepX + BOARD.width / 2,
    y: BOARD.y + row * BOARD.stepY + BOARD.height + 18,
  };
}

export function plotIndexAt(x, y) {
  for (let index = 0; index < BOARD.columns * BOARD.rows; index += 1) {
    const column = index % BOARD.columns;
    const row = Math.floor(index / BOARD.columns);
    const left = BOARD.x + column * BOARD.stepX;
    const top = BOARD.y + row * BOARD.stepY;
    if (x >= left - 4 && x <= left + BOARD.width + 4 && y >= top - 8 && y <= top + BOARD.height + 16) return index;
  }
  return -1;
}

export function nearestPlot(game, maxDistance = 108, matureOnly = false) {
  let best = -1;
  let distance = maxDistance;
  for (let index = 0; index < game.plots.length; index += 1) {
    const plot = game.plots[index];
    if (matureOnly && cropStage(plot.crop) !== 4) continue;
    const point = plotPoint(index);
    const next = Math.hypot(point.x - game.player.x, point.y - game.player.y);
    if (next < distance) {
      best = index;
      distance = next;
    }
  }
  return best;
}

export function selectSeed(game, index) {
  if (!Number.isInteger(index) || index < 0 || index >= CROPS.length) return { ok: false, message: 'That seed packet is not in the garden.' };
  const crop = CROPS[index];
  if (!game.unlocked[index]) return { ok: false, message: `${crop.name} seeds unlock at ${crop.unlockAt} coins earned.` };
  game.selected = index;
  return { ok: true, message: `${crop.name} selected. Space plants an empty bed.` };
}

export function buySeedPack(game, index = game.selected) {
  const crop = CROPS[index];
  if (!game.unlocked[index]) return { ok: false, message: `${crop.name} seeds are still locked.` };
  const cost = crop.seedCost * PACK_SIZE;
  if (game.coins < cost) return { ok: false, message: `A ${crop.name} packet costs ${cost} coins.` };
  game.coins -= cost;
  game.seeds[index] += PACK_SIZE;
  return { ok: true, message: `Three ${crop.name} seeds tucked into your pouch.`, sound: 'coin' };
}

export function plant(game, index) {
  const plot = game.plots[index];
  const crop = CROPS[game.selected];
  if (!plot || plot.crop) return { ok: false, message: 'That bed already has a little plant in it.' };
  if (!game.unlocked[game.selected]) return { ok: false, message: `${crop.name} seeds are not unlocked yet.` };
  if (game.seeds[game.selected] < 1) return { ok: false, message: `No ${crop.name} seeds left. Tap +3 on its seed card.` };
  if (game.coins < crop.seedCost) return { ok: false, message: `You need ${crop.seedCost} coins to plant ${crop.name}.` };
  game.seeds[game.selected] -= 1;
  game.coins -= crop.seedCost;
  plot.crop = { type: game.selected, progress: 0, days: crop.days, streak: 0 };
  plot.watered = false;
  plot.moisture = 0;
  return { ok: true, message: `${crop.name} seed nestled in the soil. Give it a drink!`, sound: 'plant' };
}

export function water(game, index) {
  const plot = game.plots[index];
  if (!plot?.crop) return { ok: false, message: 'Plant a seed here before watering this bed.' };
  if (cropStage(plot.crop) === 4) return { ok: false, message: 'That one is ripe and ready for your basket.' };
  if (plot.watered) return { ok: false, message: 'This little plant has had its drink for today.' };
  plot.watered = true;
  plot.moisture = Math.min(3, plot.moisture + 2);
  return { ok: true, message: `${CROPS[plot.crop.type].name} watered. The soil keeps a little drink for tomorrow.`, sound: 'water' };
}

export function harvest(game, index) {
  const plot = game.plots[index];
  if (!plot?.crop || cropStage(plot.crop) < 4) return { ok: false, message: 'That crop needs a little more growing time.' };
  const crop = CROPS[plot.crop.type];
  const inSeason = currentSeason(game) === crop.season;
  const rhythmBonus = plot.crop.streak >= 3 ? 2 : 0;
  const reward = crop.sell + (inSeason ? 3 : 0) + rhythmBonus;
  game.coins += reward;
  game.earned += reward;
  game.totalHarvests += 1;
  game.harvests[plot.crop.type] += 1;
  game.dayHarvests += 1;
  plot.crop = null;
  plot.watered = false;
  plot.moisture = 0;
  for (let type = 0; type < CROPS.length; type += 1) {
    if (game.coins >= CROPS[type].unlockAt) game.unlocked[type] = true;
  }
  const bonus = inSeason ? ' In-season bonus!' : '';
  const rhythm = rhythmBonus ? ' A steady watering rhythm adds 2.' : '';
  return { ok: true, reward, message: `${crop.name} harvest! +${reward} coins.${bonus}${rhythm}`, sound: 'harvest' };
}

export function tendPlot(game, index) {
  const plot = game.plots[index];
  if (!plot) return { ok: false, message: 'There is no bed there.' };
  if (!plot.crop) return plant(game, index);
  if (cropStage(plot.crop) === 4) return harvest(game, index);
  return water(game, index);
}

export function advanceDay(game) {
  for (const plot of game.plots) {
    if (plot.crop && cropStage(plot.crop) < 4) {
      if (plot.watered || plot.moisture > 0) {
        const crop = CROPS[plot.crop.type];
        const inSeason = currentSeason(game) === crop.season;
        plot.crop.progress = Math.min(plot.crop.days, plot.crop.progress + (inSeason ? 1.15 : 0.58));
        plot.crop.streak += 1;
      } else {
        plot.crop.streak = 0;
      }
    }
    plot.watered = false;
    plot.moisture = Math.max(0, plot.moisture - 1);
  }
  if (game.day >= MAX_DAYS) {
    game.screen = 'summary';
    game.player.goal = null;
    return { finished: true, message: 'Your four-season garden is ready for its little year-end celebration.' };
  }
  game.day += 1;
  game.dayHarvests = 0;
  return { finished: false, message: `${seasonLabel(game)} begins. Damp soil carries growth through a dry day.` };
}
