// Sprout Valley's small game loop joins keyboard and pointer intent to the garden rules and painter.
import { CROPS, BOARD, advanceDay, buySeedPack, createGame, currentSeason, harvest, nearestPlot, plotPoint, selectSeed, tendPlot } from './model.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('garden');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);
const query = new URLSearchParams(window.location.search);
const shotName = query.get('shot');
let game = shotName ? stageShot(shotName) : createGame();
let input;
let lastFrame = performance.now();
let audio = null;

function announce(message) {
  if (status) status.textContent = message;
}

function showToast(message, color = '#fff7dd') {
  game.toast = { text: message, age: 3.5, color };
  announce(message);
}

function tone(kind) {
  if (game.muted) return;
  const AudioContextType = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextType) return;
  try {
    if (!audio) audio = new AudioContextType();
    if (audio.state === 'suspended') audio.resume();
    const frequencies = { plant: 440, water: 610, harvest: 740, coin: 880, day: 520 };
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    const now = audio.currentTime;
    oscillator.type = kind === 'water' ? 'sine' : 'triangle';
    oscillator.frequency.setValueAtTime(frequencies[kind] ?? 440, now);
    if (kind === 'harvest') oscillator.frequency.exponentialRampToValueAtTime(1050, now + 0.12);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.2);
  } catch {
    // Audio is a tiny flourish; the garden remains playable if a browser declines it.
  }
}

function enact(result) {
  showToast(result.message, result.ok ? '#fff7dd' : '#f1d7be');
  if (result.sound) tone(result.sound);
  if (result.reward) {
    game.popup = { text: `+${result.reward}`, x: game.player.x, y: game.player.y - 94, age: 1.5, duration: 1.5 };
  }
}

function startFreshGarden() {
  game = createGame();
  game.screen = 'playing';
  game.player.x = BOARD.x + BOARD.stepX * 2.5;
  game.player.y = 694;
  announce('Garden started. Pick a seed, plant, water, and turn the day when you are ready.');
}

function replayGarden() {
  startFreshGarden();
  showToast('A fresh little garden is ready for you.', '#e7efd5');
}

function actOnPlot(index, harvestOnly = false) {
  const result = harvestOnly ? harvest(game, index) : tendPlot(game, index);
  enact(result);
}

function moveToPlot(index) {
  const point = plotPoint(index);
  const distance = Math.hypot(point.x - game.player.x, point.y - game.player.y);
  if (distance <= 58) {
    game.player.goal = null;
    actOnPlot(index);
  } else {
    game.player.goal = { index, x: point.x, y: point.y };
    showToast(`Walking over to bed ${index + 1}.`, '#e9efd8');
  }
}

function doNearbyAction(harvestOnly = false) {
  const index = nearestPlot(game, 111, harvestOnly);
  if (index < 0) {
    showToast(harvestOnly ? 'Walk closer to a ripe crop to harvest it.' : 'Walk closer to a bed before tending it.', '#f1d7be');
    return;
  }
  actOnPlot(index, harvestOnly);
}

function advance() {
  const before = currentSeason(game);
  const result = advanceDay(game);
  tone('day');
  if (result.finished) {
    showToast(result.message, '#e7efd5');
    announce(`${result.message} ${game.totalHarvests} harvests and ${game.earned} coins earned.`);
    return;
  }
  game.player.goal = null;
  const after = currentSeason(game);
  const seasonText = after !== before ? ` A new ${['spring', 'summer', 'autumn', 'winter'][after]} palette arrives.` : '';
  showToast(`${result.message}${seasonText}`, '#e7efd5');
}

function togglePause() {
  if (game.screen === 'playing') {
    game.screen = 'paused';
    game.player.goal = null;
    showToast('Paused. Your garden is taking a little breather.', '#e7efd5');
  } else if (game.screen === 'paused') {
    game.screen = 'playing';
    showToast('Back to the garden.', '#e7efd5');
  }
}

function handleTap(code) {
  if (game.screen === 'title') {
    if (code === 'Space' || code === 'Enter') startFreshGarden();
    else if (code === 'KeyM') game.muted = !game.muted;
    return;
  }
  if (game.screen === 'summary') {
    if (code === 'Space' || code === 'Enter') replayGarden();
    return;
  }
  if (code === 'KeyM') {
    game.muted = !game.muted;
    showToast(game.muted ? 'Garden sounds muted.' : 'Garden sounds are on.', '#e7efd5');
    return;
  }
  if (game.screen === 'paused') {
    if (code === 'KeyP' || code === 'Escape' || code === 'Space' || code === 'Enter') togglePause();
    return;
  }
  if (code === 'KeyP' || code === 'Escape') {
    togglePause();
    return;
  }
  if (code === 'KeyN') {
    advance();
    return;
  }
  if (code === 'Space') {
    doNearbyAction(false);
    return;
  }
  if (code === 'KeyE') {
    doNearbyAction(true);
    return;
  }
  if (code === 'KeyR') {
    enact(buySeedPack(game));
    return;
  }
  if (/^Digit[1-5]$/.test(code) || /^Numpad[1-5]$/.test(code)) {
    const index = Number(code.slice(-1)) - 1;
    const result = selectSeed(game, index);
    showToast(result.message, result.ok ? '#e7efd5' : '#f1d7be');
  }
}

function handleClick(event) {
  const point = renderer.pointFromEvent(event);
  if (game.screen === 'title') {
    startFreshGarden();
    return;
  }
  if (game.screen === 'summary') {
    replayGarden();
    return;
  }
  if (game.screen === 'paused') {
    togglePause();
    return;
  }
  const action = renderer.hitTest(point, game);
  if (action?.type === 'mute') {
    game.muted = !game.muted;
    showToast(game.muted ? 'Garden sounds muted.' : 'Garden sounds are on.', '#e7efd5');
  } else if (action?.type === 'pause') {
    togglePause();
  } else if (action?.type === 'nextDay') {
    advance();
  } else if (action?.type === 'seed') {
    const result = selectSeed(game, action.index);
    showToast(result.message, result.ok ? '#e7efd5' : '#f1d7be');
  } else if (action?.type === 'buy') {
    enact(buySeedPack(game, action.index));
  } else {
    const index = renderer.plotAt(point);
    if (index >= 0) moveToPlot(index);
  }
}

function updateMovement(held, elapsed) {
  if (game.screen !== 'playing') return;
  const horizontal = Number(held.has('ArrowRight') || held.has('KeyD')) - Number(held.has('ArrowLeft') || held.has('KeyA'));
  const vertical = Number(held.has('ArrowDown') || held.has('KeyS')) - Number(held.has('ArrowUp') || held.has('KeyW'));
  if (horizontal || vertical) {
    game.player.goal = null;
    const length = Math.hypot(horizontal, vertical) || 1;
    const speed = 230 * elapsed;
    game.player.x = Math.max(282, Math.min(1158, game.player.x + horizontal / length * speed));
    game.player.y = Math.max(206, Math.min(716, game.player.y + vertical / length * speed));
    if (horizontal) game.player.facing = horizontal > 0 ? 1 : -1;
    return;
  }
  const goal = game.player.goal;
  if (!goal) return;
  const dx = goal.x - game.player.x;
  const dy = goal.y - game.player.y;
  const distance = Math.hypot(dx, dy);
  if (distance < 18) {
    game.player.x = goal.x;
    game.player.y = goal.y;
    game.player.goal = null;
    actOnPlot(goal.index);
    return;
  }
  const step = Math.min(distance, 230 * elapsed);
  game.player.x += dx / distance * step;
  game.player.y += dy / distance * step;
  if (Math.abs(dx) > 1) game.player.facing = dx > 0 ? 1 : -1;
}

function runCapture(name) {
  game = stageShot(name);
  let paintCount = 0;
  function paint() {
    renderer.draw(game, 2.4);
    paintCount += 1;
    if (paintCount < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  window.__shotReady = false;
  requestAnimationFrame(paint);
}

function runGame() {
  input = createInput(canvas);
  announce('Sprout Valley. Press Space, Enter, or click to start your garden.');
  function frame(now) {
    const elapsed = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;
    const actions = input.read();
    for (const code of actions.taps) handleTap(code);
    for (const click of actions.clicks) handleClick(click);
    updateMovement(actions.held, elapsed);
    if (game.toast.age > 0) {
      game.toast.age -= elapsed;
      if (game.toast.age <= 0) {
        game.toast = { text: 'Choose a seed, then give your garden a drink.', age: 0, color: '#fff7dd' };
      }
    }
    if (game.popup?.age > 0) game.popup.age -= elapsed;
    renderer.draw(game, now / 1000);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shotName) runCapture(shotName);
else runGame();
