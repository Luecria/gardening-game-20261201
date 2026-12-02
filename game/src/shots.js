// Hand-set garden states make the four browser capture links stable and useful to inspect.
import { CROPS, MAX_DAYS, createGame } from './model.js';

const scenes = {
  start: {
    day: 1,
    screen: 'title',
    player: [724, 690],
    layout: [
      ['tomato', 0], ['carrot', 1], ['tomato', 2], ['carrot', 3], ['tomato', 4], ['sunflower', 1],
      ['carrot', 0], ['tomato', 1], ['carrot', 2], ['tomato', 3], ['tomato', 2], ['carrot', 4],
      ['sunflower', 0], ['tomato', 2], ['carrot', 1], ['sunflower', 3], ['pumpkin', 1], ['carrot', 2],
      ['tomato', 3], ['carrot', 2], ['sunflower', 4], ['tomato', 1], ['snowberry', 1], null,
    ],
  },
  mid: {
    day: 5,
    screen: 'playing',
    player: [793, 604],
    layout: [
      ['tomato', 0], ['carrot', 1], ['tomato', 2], ['carrot', 3], ['tomato', 4], ['sunflower', 1],
      ['carrot', 0], ['tomato', 1], ['carrot', 2], ['tomato', 3], ['tomato', 2], ['carrot', 4],
      ['sunflower', 0], ['tomato', 2], ['carrot', 1], ['sunflower', 3], ['pumpkin', 1], ['carrot', 2],
      ['tomato', 3], ['carrot', 2], ['sunflower', 4], ['tomato', 1], null, null,
    ],
  },
  harvest: {
    day: 11,
    screen: 'playing',
    player: [1015, 590],
    layout: [
      ['sunflower', 4], ['tomato', 3], ['carrot', 4], ['sunflower', 2], ['pumpkin', 1], ['tomato', 4],
      ['carrot', 2], ['sunflower', 4], ['tomato', 1], ['carrot', 3], ['sunflower', 4], ['pumpkin', 2],
      ['tomato', 4], ['carrot', 2], ['pumpkin', 4], ['sunflower', 3], ['tomato', 4], ['carrot', 1],
      ['sunflower', 1], ['pumpkin', 3], ['tomato', 2], null, ['carrot', 3], null,
    ],
  },
  winter: {
    day: 25,
    screen: 'playing',
    player: [900, 690],
    layout: [
      ['snowberry', 1], ['snowberry', 2], ['carrot', 3], ['snowberry', 4], ['tomato', 2], ['snowberry', 3],
      ['snowberry', 0], ['sunflower', 3], ['snowberry', 2], ['snowberry', 4], ['pumpkin', 2], ['snowberry', 1],
      ['carrot', 4], ['snowberry', 3], ['snowberry', 1], ['tomato', 2], ['snowberry', 4], ['snowberry', 2],
      ['snowberry', 3], ['pumpkin', 3], ['snowberry', 0], ['snowberry', 4], null, ['snowberry', 2],
    ],
  },
};

function sceneGame(name) {
  const scene = scenes[name] ?? scenes.mid;
  const game = createGame();
  game.day = scene.day;
  game.screen = scene.screen;
  game.coins = name === 'mid' ? 73 : name === 'harvest' ? 146 : name === 'winter' ? 238 : 42;
  game.earned = name === 'mid' ? 93 : name === 'harvest' ? 289 : name === 'winter' ? 476 : 31;
  game.totalHarvests = name === 'mid' ? 8 : name === 'harvest' ? 21 : name === 'winter' ? 38 : 3;
  game.harvests = name === 'mid' ? [3, 2, 1, 0, 0] : name === 'harvest' ? [6, 5, 7, 3, 0] : name === 'winter' ? [7, 5, 8, 6, 12] : [2, 1, 0, 0, 0];
  game.seeds = name === 'winter' ? [2, 3, 2, 2, 4] : [4, 3, 2, name === 'harvest' ? 2 : 1, name === 'winter' ? 4 : 1];
  game.unlocked = name === 'winter' || name === 'harvest' ? [true, true, true, true, true] : [true, true, true, true, name === 'start'];
  game.selected = name === 'winter' ? 4 : name === 'harvest' ? 2 : 0;
  game.toast = { text: name === 'harvest' ? 'Sunflower is ripe! A summer harvest brings a bright bonus.' : name === 'winter' ? 'Snowberries grow gently under a winter sky.' : 'Watered plants grow when you turn the day.' , age: 0, color: '#8caf67' };
  game.player.x = scene.player[0];
  game.player.y = scene.player[1];
  game.dayHarvests = name === 'harvest' ? 2 : 0;
  game.plots = scene.layout.map((entry, index) => {
    if (!entry) return { crop: null, watered: false, moisture: 0 };
    const type = CROPS.findIndex((crop) => crop.id === entry[0]);
    const crop = CROPS[type];
    const stage = entry[1];
    const progress = stage === 4 ? crop.days : crop.days * (stage + 0.14) / 4;
    const watered = index % 5 === 1 || index % 7 === 3;
    return {
      crop: { type, progress, days: crop.days, streak: index % 4 === 0 ? 3 : 1 },
      watered,
      moisture: watered ? 2 : index % 3 === 0 ? 1 : 0,
    };
  });
  if (name === 'harvest') {
    game.toast = { text: 'Sunflower harvested! +19 coins · E harvests nearby ripe crops.', age: 0, color: '#e4b54d' };
    game.popup = { text: '+19', x: scene.player[0], y: scene.player[1] - 94, age: 1.4, duration: 1.5 };
  }
  if (name === 'start') game.toast = { text: 'Start with tomato and carrot; harvests unlock three more seed packets.', age: 0, color: '#82a865' };
  if (game.day > MAX_DAYS) game.day = MAX_DAYS;
  return game;
}

export function stageShot(name) {
  return sceneGame(name);
}
