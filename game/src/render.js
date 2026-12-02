// All garden art and interface marks are original canvas drawings, sized to a calm 1440 × 900 page.
import { BOARD, CROPS, SEASONS, cropStage, currentSeason, dayInSeason, plotIndexAt, plotPoint } from './model.js';

export const SIZE = { width: 1440, height: 900 };
const FONT = 'ui-rounded, "Trebuchet MS", system-ui, sans-serif';
const PAPER = '#fff7e6';
const INK = '#354b3b';
const MUTED = '#74836b';
const GREEN = '#477d51';
const BOARD_LEFT = 300;
const BOARD_TOP = 255;
const GROWTH_LABELS = ['SEED', 'SPROUT', 'LEAFY', 'BLOOM', 'READY'];

function roundRect(ctx, x, y, width, height, radius, fill, stroke, lineWidth = 1) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

function ellipse(ctx, x, y, rx, ry, fill, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function label(ctx, value, x, y, size, color = INK, align = 'left', weight = 600) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

function drawBackdrop(ctx, seasonIndex, time) {
  const season = SEASONS[seasonIndex];
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, SIZE.width, SIZE.height);
  ctx.globalAlpha = 0.18;
  for (let i = 0; i < 22; i += 1) {
    const x = (i * 137 + 49) % SIZE.width;
    const y = 112 + ((i * 83) % 110);
    ellipse(ctx, x, y, 27 + (i % 4) * 6, 12 + (i % 3) * 4, '#fffdf0', (i % 5) * 0.12);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = season.lawn;
  ctx.fillRect(0, 214, SIZE.width, SIZE.height - 214);
  ctx.globalAlpha = 0.11;
  for (let i = 0; i < 34; i += 1) {
    const x = (i * 97 + 15) % SIZE.width;
    const y = 229 + ((i * 61) % 640);
    ellipse(ctx, x, y, 15 + i % 7, 4 + i % 4, season.leaf, (i % 4) * 0.4);
  }
  ctx.globalAlpha = 1;

  if (seasonIndex === 3) {
    for (let i = 0; i < 28; i += 1) {
      const x = (i * 181 + 47) % SIZE.width;
      const drift = (time * (8 + i % 5) + i * 23) % 880;
      const y = (drift + 105) % 850;
      label(ctx, '✳', x, y, 10 + (i % 3) * 3, '#f8fcf4', 'center', 500);
    }
  } else if (seasonIndex === 0) {
    for (let i = 0; i < 18; i += 1) {
      const x = (i * 127 + 31) % SIZE.width;
      const y = 235 + ((i * 103) % 600);
      ellipse(ctx, x, y, 3, 3, i % 2 ? '#fff1c7' : '#f8c8aa');
    }
  }
}

function drawBadge(ctx, x, y, text, fill, color = INK, width = 52) {
  roundRect(ctx, x, y, width, 22, 11, fill);
  label(ctx, text, x + width / 2, y + 11, 11, color, 'center', 800);
}

function drawHeader(ctx, game, seasonIndex) {
  roundRect(ctx, 18, 14, 300, 78, 23, '#fff9ea', '#e3d7b7', 2);
  ellipse(ctx, 53, 52, 21, 21, '#80ae61');
  line(ctx, 53, 66, 53, 43, '#fff7d6', 3);
  ellipse(ctx, 47, 48, 7, 4, '#fff7d6', -0.5);
  ellipse(ctx, 59, 44, 7, 4, '#fff7d6', 0.5);
  label(ctx, 'SPROUT VALLEY', 84, 43, 22, '#42684b', 'left', 900);
  label(ctx, 'A LITTLE PATCH OF YOUR OWN', 85, 66, 10, '#87916f', 'left', 800);

  roundRect(ctx, 438, 14, 639, 78, 23, '#fff9ea', '#e3d7b7', 2);
  label(ctx, 'SEASONS', 458, 30, 9, '#92947c', 'left', 800);
  for (let index = 0; index < SEASONS.length; index += 1) {
    const x = 454 + index * 105;
    const season = SEASONS[index];
    const active = index === seasonIndex;
    roundRect(ctx, x, 40, 99, 39, 13, active ? '#e4edcf' : '#f5efd9', active ? '#99b87a' : null, active ? 1.5 : 1);
    label(ctx, season.mark, x + 17, 59, 17, active ? '#568354' : '#9b9b7e', 'center', 700);
    label(ctx, season.name, x + 33, 59, 11, active ? '#3d6947' : '#86856f', 'left', active ? 800 : 600);
  }
  roundRect(ctx, 879, 29, 180, 49, 17, '#f5ddb0');
  label(ctx, `${SEASONS[seasonIndex].name} · DAY ${String(dayInSeason(game)).padStart(2, '0')}`, 969, 45, 12, '#684f38', 'center', 850);
  label(ctx, `${game.day} / 28 days`, 969, 64, 10, '#947d5c', 'center', 700);

  roundRect(ctx, 1095, 14, 213, 78, 23, '#fff9ea', '#e3d7b7', 2);
  ellipse(ctx, 1127, 49, 13, 13, '#e4b54d');
  ellipse(ctx, 1127, 49, 7, 7, '#f9e39c');
  label(ctx, `${game.coins}`, 1152, 45, 25, '#5c6940', 'left', 900);
  label(ctx, 'COINS', 1154, 68, 9, '#92947c', 'left', 800);

  roundRect(ctx, 1320, 14, 99, 78, 23, '#fff9ea', '#e3d7b7', 2);
  label(ctx, 'M', 1345, 36, 11, '#6c795f', 'center', 900);
  label(ctx, game.muted ? 'OFF' : 'ON', 1345, 62, 11, game.muted ? '#b27760' : '#477d51', 'center', 850);
  line(ctx, 1368, 25, 1368, 81, '#e8ddc3', 1);
  label(ctx, 'P', 1394, 36, 11, '#6c795f', 'center', 900);
  label(ctx, 'PAUSE', 1394, 62, 9, '#477d51', 'center', 850);
}

function drawSeedSymbol(ctx, index, x, y, scale = 1) {
  const crop = CROPS[index];
  ellipse(ctx, x, y, 14 * scale, 14 * scale, index === 4 ? '#e7eee3' : '#e9dfbd');
  if (index === 0) {
    ellipse(ctx, x, y + 1 * scale, 7 * scale, 7 * scale, crop.fruit);
    line(ctx, x, y - 5 * scale, x + 1 * scale, y - 9 * scale, crop.leaf, 2 * scale);
    ellipse(ctx, x + 4 * scale, y - 6 * scale, 4 * scale, 2 * scale, crop.leaf, 0.4);
  } else if (index === 1) {
    ctx.beginPath();
    ctx.moveTo(x, y + 10 * scale);
    ctx.lineTo(x - 6 * scale, y - 4 * scale);
    ctx.quadraticCurveTo(x, y - 11 * scale, x + 6 * scale, y - 4 * scale);
    ctx.closePath();
    ctx.fillStyle = crop.fruit;
    ctx.fill();
    line(ctx, x - 2 * scale, y - 6 * scale, x - 3 * scale, y - 12 * scale, crop.leaf, 2 * scale);
  } else if (index === 2) {
    for (let petal = 0; petal < 8; petal += 1) {
      const angle = petal * Math.PI / 4;
      ellipse(ctx, x + Math.cos(angle) * 8 * scale, y + Math.sin(angle) * 8 * scale, 3 * scale, 5 * scale, crop.flower, angle);
    }
    ellipse(ctx, x, y, 4 * scale, 4 * scale, '#805734');
  } else if (index === 3) {
    ellipse(ctx, x, y + 1 * scale, 8 * scale, 7 * scale, crop.fruit);
    line(ctx, x, y - 5 * scale, x + 1 * scale, y - 10 * scale, crop.leaf, 2 * scale);
  } else {
    line(ctx, x - 7 * scale, y + 8 * scale, x + 6 * scale, y - 6 * scale, crop.leaf, 2 * scale);
    ellipse(ctx, x - 5 * scale, y + 4 * scale, 3.6 * scale, 4 * scale, crop.fruit);
    ellipse(ctx, x + 1 * scale, y, 3.6 * scale, 4 * scale, crop.fruit);
    ellipse(ctx, x + 7 * scale, y - 7 * scale, 3.6 * scale, 4 * scale, crop.fruit);
  }
}

function drawSeedPanel(ctx, game) {
  roundRect(ctx, 20, 119, 260, 610, 25, '#fff8e8', '#e6d9b9', 2);
  label(ctx, 'SEED POUCH', 39, 148, 15, '#506a4d', 'left', 900);
  label(ctx, 'Pick a little thing to grow', 39, 169, 10, '#898b73', 'left', 600);

  for (let index = 0; index < CROPS.length; index += 1) {
    const crop = CROPS[index];
    const y = 188 + index * 96;
    const selected = index === game.selected;
    const unlocked = game.unlocked[index];
    roundRect(ctx, 31, y, 238, 84, 17, selected ? '#edf2d8' : '#fbf4e2', selected ? '#95b36d' : '#eee3c9', selected ? 2 : 1);
    drawSeedSymbol(ctx, index, 56, y + 27, 1.05);
    label(ctx, `${index + 1}`, 56, y + 55, 9, '#758067', 'center', 800);
    label(ctx, crop.name, 79, y + 24, 13, unlocked ? '#425a43' : '#97947d', 'left', 850);
    label(ctx, unlocked ? `${game.seeds[index]} seeds · ${crop.seedCost}¢ each` : `Unlock at ${crop.unlockAt} earned`, 79, y + 45, 9, '#83886f', 'left', 600);
    if (unlocked) {
      roundRect(ctx, 207, y + 53, 49, 23, 11, '#e4c777');
      label(ctx, '+3', 231.5, y + 64.5, 11, '#685735', 'center', 900);
    } else {
      drawBadge(ctx, 204, y + 53, 'LOCK', '#e8e1cd', '#868470', 53);
    }
    if (selected) {
      ctx.beginPath();
      ctx.arc(247, y + 14, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#70a35c';
      ctx.fill();
    }
  }
  roundRect(ctx, 31, 674, 238, 40, 15, '#e6edda');
  drawCan(ctx, 54, 694, 0.44);
  label(ctx, 'WATERING CAN · IN HAND', 76, 694, 10, '#52704e', 'left', 850);
}

function drawHarvestPanel(ctx, game) {
  roundRect(ctx, 1170, 119, 250, 610, 25, '#fff8e8', '#e6d9b9', 2);
  label(ctx, 'HARVEST BASKET', 1190, 148, 14, '#506a4d', 'left', 900);
  label(ctx, `${game.totalHarvests} gathered this year`, 1190, 169, 10, '#898b73', 'left', 600);
  for (let index = 0; index < CROPS.length; index += 1) {
    const crop = CROPS[index];
    const y = 192 + index * 88;
    roundRect(ctx, 1182, y, 226, 75, 16, '#fbf4e2', '#eee4cc');
    drawSeedSymbol(ctx, index, 1207, y + 30, 1.05);
    label(ctx, crop.name, 1234, y + 23, 12, '#4b5c47', 'left', 800);
    label(ctx, `${game.harvests[index]} in basket`, 1234, y + 45, 9, '#898a72', 'left', 600);
    roundRect(ctx, 1362, y + 13, 37, 24, 12, '#f2dfb5');
    label(ctx, `+${crop.sell}`, 1380.5, y + 25, 10, '#80613d', 'center', 850);
  }
  roundRect(ctx, 1182, 645, 226, 69, 16, '#edf0dd');
  label(ctx, 'GARDEN SCORE', 1198, 665, 9, '#75836c', 'left', 850);
  label(ctx, `${game.earned + game.totalHarvests}`, 1198, 692, 23, '#426a4a', 'left', 900);
  label(ctx, 'coins earned + harvests', 1247, 693, 9, '#839078', 'left', 600);
}

function drawLawnBoard(ctx, seasonIndex) {
  const season = SEASONS[seasonIndex];
  roundRect(ctx, 287, 218, 868, 515, 28, season.path, '#a88e68', 2);
  ctx.globalAlpha = 0.12;
  for (let i = 0; i < 26; i += 1) {
    const x = 305 + (i * 113) % 826;
    const y = 231 + (i * 71) % 480;
    ellipse(ctx, x, y, 17, 5, '#fff8e9', i % 4 * 0.2);
  }
  ctx.globalAlpha = 1;
  roundRect(ctx, 299, 230, 844, 488, 23, season.lawn, '#ffffff40', 1);
  label(ctx, 'YOUR LITTLE GARDEN', 310, 239, 10, '#58734e', 'left', 900);
  label(ctx, '6 × 4 tilled beds', 1132, 239, 9, '#73815e', 'right', 700);
}

function drawSoilBed(ctx, plot, index, time) {
  const column = index % BOARD.columns;
  const row = Math.floor(index / BOARD.columns);
  const x = BOARD_LEFT + column * BOARD.stepX;
  const y = BOARD_TOP + row * BOARD.stepY;
  const wet = plot.moisture > 0 || plot.watered;

  roundRect(ctx, x + 2, y + 8, BOARD.width, BOARD.height, 13, '#806b47');
  roundRect(ctx, x, y, BOARD.width, BOARD.height, 13, '#c79259', '#946d45', 1.5);
  roundRect(ctx, x + 5, y + 4, BOARD.width - 10, BOARD.height - 8, 10, wet ? '#684d39' : '#75533a', '#b78a57', 1);
  ctx.globalAlpha = wet ? 0.42 : 0.25;
  for (let mark = 0; mark < 4; mark += 1) {
    const mx = x + 23 + mark * 28;
    const my = y + 18 + ((mark * 13 + row * 7 + column * 3) % 36);
    ellipse(ctx, mx, my, wet ? 3 : 2, wet ? 2 : 1.5, wet ? '#d1b39a' : '#c4a078', mark * 0.3);
  }
  ctx.globalAlpha = 1;
  if (wet) {
    ellipse(ctx, x + 17, y + BOARD.height - 11, 4, 2.5, '#a8d6dc');
    ellipse(ctx, x + BOARD.width - 22, y + 17, 3.5, 2.2, '#a8d6dc');
  }
  if (plot.crop) {
    const stage = cropStage(plot.crop);
    drawPlant(ctx, plot.crop, x + BOARD.width / 2, y + 43, time);
    drawBadge(ctx, x + 7, y + 5, GROWTH_LABELS[stage], stage === 4 ? '#f3d687' : '#f2e7ca', stage === 4 ? '#745d31' : '#70664c', 49);
    if (plot.watered || plot.moisture > 0) {
      drawBadge(ctx, x + 75, y + 5, plot.watered ? 'WET' : 'MOIST', plot.watered ? '#d8ecdb' : '#dce8e5', '#587b6b', 47);
    }
  }
}

function drawLeaf(ctx, x, y, size, color, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-size * 0.45, -size * 0.9, -size, -size * 0.68);
  ctx.quadraticCurveTo(-size * 0.9, size * 0.03, 0, 0);
  ctx.quadraticCurveTo(size * 0.55, -size * 0.85, size, -size * 0.46);
  ctx.quadraticCurveTo(size * 0.82, size * 0.12, 0, 0);
  ctx.fillStyle = color;
  ctx.fill();
  line(ctx, -size * 0.7, -size * 0.36, 0, 0, '#eff0bd', 0.8);
  ctx.restore();
}

function drawFlower(ctx, x, y, petals, color, center, radius = 6) {
  for (let i = 0; i < petals; i += 1) {
    const angle = (i / petals) * Math.PI * 2;
    ellipse(ctx, x + Math.cos(angle) * radius * 1.5, y + Math.sin(angle) * radius * 1.5, radius * 0.58, radius * 0.95, color, angle);
  }
  ellipse(ctx, x, y, radius * 0.74, radius * 0.74, center);
}

function drawFruit(ctx, crop, x, y, scale, index) {
  if (crop.shape === 'sun') {
    drawFlower(ctx, x, y, 12, crop.flower, '#795338', 7.2 * scale);
    for (let seed = 0; seed < 9; seed += 1) {
      const angle = seed * 2.4;
      ellipse(ctx, x + Math.cos(angle) * 3.4 * scale, y + Math.sin(angle) * 3.2 * scale, 0.8, 0.8, '#e6c15c');
    }
    return;
  }
  if (crop.shape === 'root') {
    ctx.beginPath();
    ctx.moveTo(x - 6 * scale, y - 5 * scale);
    ctx.quadraticCurveTo(x + 7 * scale, y - 9 * scale, x + 6 * scale, y + 3 * scale);
    ctx.lineTo(x + 1 * scale, y + 16 * scale);
    ctx.quadraticCurveTo(x - 2 * scale, y + 18 * scale, x - 3 * scale, y + 12 * scale);
    ctx.closePath();
    ctx.fillStyle = crop.fruit;
    ctx.fill();
    line(ctx, x - 3 * scale, y + 1 * scale, x + 3 * scale, y + 1 * scale, '#f9d58c', 1);
    line(ctx, x - 2 * scale, y + 6 * scale, x + 2 * scale, y + 6 * scale, '#f9d58c', 1);
    line(ctx, x, y - 5 * scale, x, y - 10 * scale, crop.leaf, 2 * scale);
    return;
  }
  if (crop.shape === 'berry') {
    line(ctx, x - 9 * scale, y + 8 * scale, x + 8 * scale, y - 8 * scale, crop.leaf, 2 * scale);
    const berries = [[-7, 2], [-2, -1], [4, -5], [8, -10], [3, 5]];
    for (const [dx, dy] of berries.slice(0, index >= 3 ? 5 : 3)) {
      ellipse(ctx, x + dx * scale, y + dy * scale, 4.2 * scale, 4.7 * scale, crop.fruit);
      ellipse(ctx, x + (dx - 1.2) * scale, y + (dy - 1.5) * scale, 1.1 * scale, 1.1 * scale, '#ffffff');
    }
    return;
  }
  const count = index >= 3 ? (crop.id === 'pumpkin' ? 1 : 3) : 1;
  for (let fruit = 0; fruit < count; fruit += 1) {
    const dx = (fruit - (count - 1) / 2) * 14 * scale;
    if (crop.id === 'pumpkin') {
      ellipse(ctx, x + dx, y, 12 * scale, 10 * scale, crop.fruit);
      ellipse(ctx, x + dx - 4 * scale, y, 4.4 * scale, 9 * scale, '#ec9650');
      ellipse(ctx, x + dx + 4 * scale, y, 4.4 * scale, 9 * scale, '#ca6335');
      line(ctx, x + dx, y - 9 * scale, x + dx + 1 * scale, y - 14 * scale, '#557b3e', 3 * scale);
    } else {
      ellipse(ctx, x + dx, y, 8.2 * scale, 8.2 * scale, crop.fruit);
      drawLeaf(ctx, x + dx, y - 7 * scale, 4 * scale, crop.leaf, 0.2);
    }
  }
}

function drawPlant(ctx, planted, x, soilY, time) {
  const crop = CROPS[planted.type];
  const stage = cropStage(planted);
  const height = [8, 18, 29, 39, 45][stage];
  const sway = Math.sin(time * 1.3 + planted.type * 1.8 + x * 0.025) * (stage > 0 ? 1.5 : 0.5);
  ellipse(ctx, x, soilY + 13, stage === 0 ? 8 : 17, 3.5, '#493d32', 0.04);

  if (stage === 0) {
    ellipse(ctx, x, soilY + 3, 4.5, 2.8, '#d7b471');
    line(ctx, x, soilY + 1, x + sway * 0.3, soilY - 5, crop.leaf, 2);
    drawLeaf(ctx, x + sway, soilY - 4, 5, crop.leaf, -0.45);
    return;
  }

  line(ctx, x, soilY + 4, x + sway, soilY - height, crop.leaf, stage >= 3 ? 4 : 3);
  if (stage >= 1) {
    const leafSize = stage === 1 ? 7 : 9;
    drawLeaf(ctx, x - 3, soilY - height * 0.34, leafSize, crop.leaf, -0.58);
    drawLeaf(ctx, x + 2, soilY - height * 0.55, leafSize * 0.92, crop.leaf, 0.56);
  }
  if (stage >= 2) {
    drawLeaf(ctx, x - 4, soilY - height * 0.73, 9, crop.leaf, -0.64);
    drawLeaf(ctx, x + 6, soilY - height * 0.23, 8, crop.leaf, 0.68);
  }

  if (stage === 1) {
    ellipse(ctx, x + sway, soilY - height, 4.5, 4.5, crop.flower);
    return;
  }
  if (stage === 2) {
    if (crop.id === 'carrot') {
      drawLeaf(ctx, x - 2, soilY - height - 1, 8, crop.leaf, -0.85);
      drawLeaf(ctx, x + 4, soilY - height + 1, 9, crop.leaf, 0.7);
    } else {
      ellipse(ctx, x + sway, soilY - height, 7, 6, crop.flower);
    }
    return;
  }
  if (stage === 3) {
    if (crop.id === 'carrot') drawFruit(ctx, crop, x, soilY - 4, 0.83, stage);
    else drawFlower(ctx, x + sway, soilY - height - 1, crop.id === 'sunflower' ? 10 : 6, crop.flower, crop.id === 'tomato' ? '#d4a749' : '#8a6044', 5.2);
    return;
  }

  if (crop.id === 'carrot') drawFruit(ctx, crop, x, soilY - 1, 1.04, stage);
  else if (crop.id === 'sunflower') drawFruit(ctx, crop, x + sway, soilY - height - 2, 1.02, stage);
  else if (crop.id === 'snowberry') drawFruit(ctx, crop, x + sway, soilY - height + 3, 1.12, stage);
  else if (crop.id === 'pumpkin') drawFruit(ctx, crop, x + sway, soilY - height + 4, 1.04, stage);
  else drawFruit(ctx, crop, x + sway, soilY - height + 1, 1.02, stage);
}

function drawCan(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  roundRect(ctx, -15, -11, 25, 19, 6, '#c5a45d', '#816c43', 1.5);
  roundRect(ctx, -8, -8, 12, 13, 4, '#ddc27e');
  ctx.beginPath();
  ctx.arc(-6, -11, 8, Math.PI, Math.PI * 2);
  ctx.strokeStyle = '#816c43';
  ctx.lineWidth = 3;
  ctx.stroke();
  line(ctx, 7, -7, 21, -13, '#816c43', 4);
  line(ctx, 21, -13, 25, -11, '#816c43', 3);
  ctx.beginPath();
  ctx.arc(26, -10, 1.5, 0, Math.PI * 2);
  ctx.fillStyle = '#8ec6d0';
  ctx.fill();
  ctx.restore();
}

function drawPlayer(ctx, player, time) {
  const x = player.x;
  const y = player.y;
  const bob = Math.sin(time * 4) * 1.4;
  ellipse(ctx, x, y - 1, 24, 7, '#42574050');
  line(ctx, x - 6, y - 20, x - 7, y - 7, '#70513d', 5);
  line(ctx, x + 5, y - 20, x + 6, y - 7, '#70513d', 5);
  ellipse(ctx, x - 8, y - 6, 8, 4, '#7a5840');
  ellipse(ctx, x + 7, y - 6, 8, 4, '#7a5840');
  roundRect(ctx, x - 18, y - 55 + bob, 36, 34, 13, '#dd8e69', '#a7604c', 1.5);
  roundRect(ctx, x - 13, y - 54 + bob, 26, 11, 5, '#f0c27c');
  ellipse(ctx, x, y - 66 + bob, 17, 16, '#e9b986');
  ellipse(ctx, x - 2, y - 76 + bob, 18, 10, '#795b45');
  ellipse(ctx, x - 12, y - 68 + bob, 5, 7, '#795b45', -0.4);
  ellipse(ctx, x + 5, y - 68 + bob, 5, 7, '#795b45', 0.4);
  ellipse(ctx, x + (player.facing < 0 ? -5 : 5), y - 66 + bob, 1.5, 1.8, '#4b4838');
  ellipse(ctx, x + (player.facing < 0 ? 5 : -5), y - 66 + bob, 1.5, 1.8, '#4b4838');
  line(ctx, x - 2, y - 59 + bob, x + 2, y - 59 + bob, '#bf7865', 1.2);
  line(ctx, x + 15, y - 47 + bob, x + 24, y - 39 + bob, '#e9b986', 6);
  drawCan(ctx, x + 30, y - 38 + bob, 0.86);
  roundRect(ctx, x - 16, y - 38 + bob, 7, 18, 4, '#d87459');
  if (player.goal) {
    ctx.globalAlpha = 0.55 + Math.sin(time * 5) * 0.2;
    ellipse(ctx, player.goal.x, player.goal.y - 3, 20, 7, '#fff7ce');
    ctx.globalAlpha = 1;
  }
}

function drawCoinPopup(ctx, popup) {
  if (!popup || popup.age <= 0) return;
  const duration = popup.duration || 1.5;
  const progress = Math.max(0, Math.min(1, popup.age / duration));
  const rise = (1 - progress) * 30;
  ctx.globalAlpha = Math.min(1, progress * 2.8);
  const x = popup.x - 44;
  const y = popup.y - rise;
  roundRect(ctx, x, y - 16, 88, 31, 15, '#fff8dc', '#d9b75d', 1.5);
  ellipse(ctx, x + 17, y, 7, 7, '#e4b54d');
  ellipse(ctx, x + 17, y, 3.5, 3.5, '#f8e7a9');
  label(ctx, popup.text, x + 58, y, 13, '#77592f', 'center', 900);
  ctx.globalAlpha = 1;
}

function drawGarden(ctx, game, time) {
  const seasonIndex = currentSeason(game);
  drawBackdrop(ctx, seasonIndex, time);
  drawLawnBoard(ctx, seasonIndex);
  for (let index = 0; index < game.plots.length; index += 1) drawSoilBed(ctx, game.plots[index], index, time);
  if (game.player.goal) {
    const point = plotPoint(game.player.goal.index);
    ctx.beginPath();
    ctx.setLineDash([5, 6]);
    ctx.moveTo(game.player.x, game.player.y - 4);
    ctx.lineTo(point.x, point.y);
    ctx.strokeStyle = '#fff8dfaa';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  drawPlayer(ctx, game.player, time);
  drawCoinPopup(ctx, game.popup);
}

function drawFooter(ctx, game) {
  roundRect(ctx, 20, 750, 260, 130, 23, '#fff8e8', '#e6d9b9', 2);
  label(ctx, 'YOUR LITTLE TOOLKIT', 39, 775, 10, '#7e896f', 'left', 850);
  drawCan(ctx, 54, 817, 1.1);
  label(ctx, 'Watering can', 81, 809, 14, '#476849', 'left', 850);
  label(ctx, 'Space waters · E harvests', 81, 832, 10, '#82866d', 'left', 650);
  label(ctx, 'WASD / arrows to wander', 39, 859, 9, '#8a8b76', 'left', 650);

  roundRect(ctx, 294, 750, 861, 130, 23, '#fff8e8', '#e6d9b9', 2);
  roundRect(ctx, 312, 769, 825, 44, 15, '#edf0dc');
  ellipse(ctx, 335, 791, 8, 8, game.toast.color || '#87a863');
  label(ctx, game.toast.text, 354, 791, 12, '#54674e', 'left', 750);
  const selected = CROPS[game.selected];
  drawSeedSymbol(ctx, game.selected, 330, 844, 0.78);
  label(ctx, `Selected: ${selected.name}`, 351, 844, 11, '#506a4d', 'left', 850);
  label(ctx, 'Click a bed to walk over and tend it', 754, 844, 10, '#858a74', 'center', 650);

  roundRect(ctx, 1170, 750, 250, 130, 23, '#fff8e8', '#e6d9b9', 2);
  roundRect(ctx, 1190, 771, 210, 86, 21, '#78a75c', '#5e8d4b', 2);
  ellipse(ctx, 1221, 814, 15, 15, '#f0d587');
  label(ctx, '›', 1221, 813, 24, '#688045', 'center', 900);
  label(ctx, 'END DAY', 1299, 802, 14, '#fff9e7', 'center', 900);
  label(ctx, `N  ·  ${dayInSeason(game)}/7`, 1299, 827, 10, '#eaf0d7', 'center', 750);
  label(ctx, 'P pause', 1195, 867, 9, '#899078', 'left', 700);
  label(ctx, 'M sound', 1395, 867, 9, '#899078', 'right', 700);
}

function drawTitleOverlay(ctx) {
  ctx.fillStyle = '#344c3a45';
  ctx.fillRect(0, 0, SIZE.width, SIZE.height);
  roundRect(ctx, 392, 162, 656, 588, 34, '#fff8e8', '#e8d7b1', 2);
  ellipse(ctx, 720, 241, 43, 43, '#e6efcf');
  line(ctx, 720, 263, 720, 231, '#699353', 5);
  ellipse(ctx, 709, 237, 12, 7, '#81a95e', -0.45);
  ellipse(ctx, 731, 232, 12, 7, '#81a95e', 0.45);
  label(ctx, 'Sprout Valley', 720, 316, 46, '#426849', 'center', 900);
  label(ctx, 'A gentle garden, one day at a time.', 720, 354, 17, '#78846a', 'center', 650);

  roundRect(ctx, 456, 392, 528, 125, 22, '#f1eedb');
  label(ctx, 'PLANT', 496, 421, 11, '#648052', 'left', 900);
  label(ctx, 'Choose 1–5, then Space on an empty bed.', 496, 447, 13, '#596b54', 'left', 650);
  label(ctx, 'WATER', 496, 477, 11, '#648052', 'left', 900);
  label(ctx, 'Give your plants a drink before the day turns.', 563, 477, 12, '#596b54', 'left', 650);
  label(ctx, 'HARVEST', 496, 502, 11, '#648052', 'left', 900);
  label(ctx, 'Press E beside a ripe crop. In-season picks pay extra.', 574, 502, 11, '#596b54', 'left', 650);

  roundRect(ctx, 526, 551, 388, 76, 22, '#7da461', '#63894f', 2);
  label(ctx, 'START GARDENING', 720, 579, 15, '#fffbea', 'center', 900);
  label(ctx, 'SPACE  /  ENTER  /  CLICK', 720, 605, 10, '#eef2d8', 'center', 800);
  label(ctx, 'WASD / arrows to move  ·  P pause  ·  M mute', 720, 674, 11, '#899077', 'center', 650);
  label(ctx, 'Your first tomato and carrot seeds are waiting.', 720, 706, 11, '#a17e52', 'center', 700);
}

function drawPauseOverlay(ctx) {
  ctx.fillStyle = '#344c3a44';
  ctx.fillRect(0, 0, SIZE.width, SIZE.height);
  roundRect(ctx, 486, 292, 468, 300, 32, '#fff8e8', '#e8d7b1', 2);
  label(ctx, 'A little breather', 720, 371, 34, '#426849', 'center', 900);
  label(ctx, 'Your plants are waiting patiently.', 720, 415, 15, '#78846a', 'center', 650);
  roundRect(ctx, 560, 472, 320, 65, 19, '#7da461');
  label(ctx, 'BACK TO THE GARDEN', 720, 495, 13, '#fffbea', 'center', 900);
  label(ctx, 'PRESS P OR CLICK', 720, 519, 9, '#eef2d8', 'center', 800);
}

function drawSummaryOverlay(ctx, game) {
  ctx.fillStyle = '#344c3a55';
  ctx.fillRect(0, 0, SIZE.width, SIZE.height);
  roundRect(ctx, 386, 143, 668, 628, 34, '#fff8e8', '#e8d7b1', 2);
  label(ctx, 'A year well grown', 720, 221, 39, '#426849', 'center', 900);
  label(ctx, 'Twenty-eight little days in your own patch.', 720, 260, 14, '#78846a', 'center', 650);
  const stats = [
    { icon: '✿', value: game.totalHarvests, title: 'HARVESTS' },
    { icon: '◉', value: game.earned, title: 'COINS EARNED' },
    { icon: '✧', value: game.earned + game.totalHarvests, title: 'GARDEN SCORE' },
  ];
  for (let i = 0; i < stats.length; i += 1) {
    const x = 430 + i * 202;
    roundRect(ctx, x, 311, 184, 126, 22, '#edf0dc');
    label(ctx, stats[i].icon, x + 92, 343, 21, '#73925c', 'center', 800);
    label(ctx, `${stats[i].value}`, x + 92, 377, 25, '#426849', 'center', 900);
    label(ctx, stats[i].title, x + 92, 411, 9, '#858b72', 'center', 850);
  }
  label(ctx, 'Your basket', 449, 480, 12, '#5d7554', 'left', 850);
  for (let index = 0; index < CROPS.length; index += 1) {
    const x = 463 + index * 103;
    drawSeedSymbol(ctx, index, x, 532, 0.82);
    label(ctx, `${game.harvests[index]}`, x, 561, 12, '#4b654b', 'center', 850);
    label(ctx, CROPS[index].name, x, 582, 9, '#848b73', 'center', 650);
  }
  roundRect(ctx, 526, 618, 388, 76, 22, '#7da461', '#63894f', 2);
  label(ctx, 'GROW ANOTHER GARDEN', 720, 646, 14, '#fffbea', 'center', 900);
  label(ctx, 'CLICK  /  ENTER', 720, 672, 10, '#eef2d8', 'center', 800);
  label(ctx, 'Four seasons, and every seed a new beginning.', 720, 731, 11, '#8b8d76', 'center', 650);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const view = { scale: 1, x: 0, y: 0, pixelRatio: 1 };
  function resize() {
    const cssWidth = window.innerWidth;
    const cssHeight = window.innerHeight;
    view.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(cssWidth * view.pixelRatio);
    canvas.height = Math.round(cssHeight * view.pixelRatio);
    view.scale = Math.min(cssWidth / SIZE.width, cssHeight / SIZE.height);
    view.x = (cssWidth - SIZE.width * view.scale) / 2;
    view.y = (cssHeight - SIZE.height * view.scale) / 2;
  }

  function draw(game, time) {
    const seasonIndex = currentSeason(game);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = SEASONS[seasonIndex].sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.pixelRatio * view.scale, 0, 0, view.pixelRatio * view.scale, view.pixelRatio * view.x, view.pixelRatio * view.y);
    drawGarden(ctx, game, time);
    drawHeader(ctx, game, seasonIndex);
    drawSeedPanel(ctx, game);
    drawHarvestPanel(ctx, game);
    drawFooter(ctx, game);
    if (game.screen === 'title') drawTitleOverlay(ctx);
    else if (game.screen === 'paused') drawPauseOverlay(ctx);
    else if (game.screen === 'summary') drawSummaryOverlay(ctx, game);
  }

  function pointFromEvent(event) {
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left - view.x) / view.scale, y: (event.clientY - rect.top - view.y) / view.scale };
  }

  function hitTest(point, game) {
    if (game.screen === 'title') return { type: 'start' };
    if (game.screen === 'summary') return { type: 'replay' };
    if (game.screen === 'paused') return { type: 'resume' };
    if (point.x >= 1320 && point.x < 1368 && point.y < 95) return { type: 'mute' };
    if (point.x >= 1368 && point.y < 95) return { type: 'pause' };
    if (point.x >= 1170 && point.y >= 750 && point.y <= 880) return { type: 'nextDay' };
    if (point.x >= 31 && point.x <= 269 && point.y >= 188 && point.y < 668) {
      const index = Math.floor((point.y - 188) / 96);
      if (index >= 0 && index < CROPS.length) {
        const rowX = point.x;
        return rowX >= 200 ? { type: 'buy', index } : { type: 'seed', index };
      }
    }
    return null;
  }

  resize();
  window.addEventListener('resize', resize);
  return {
    draw,
    pointFromEvent,
    hitTest,
    plotAt: (point) => plotIndexAt(point.x, point.y),
  };
}
