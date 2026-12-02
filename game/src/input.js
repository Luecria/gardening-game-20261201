// Keyboard holds are sampled every frame; taps and mouse clicks are queued once for crisp actions.
export function createInput(target) {
  const held = new Set();
  const taps = [];
  const clicks = [];

  window.addEventListener('keydown', (event) => {
    held.add(event.code);
    if (event.code.startsWith('Arrow') || event.code === 'Space') event.preventDefault();
    if (!event.repeat) taps.push(event.code);
  });
  window.addEventListener('keyup', (event) => held.delete(event.code));
  window.addEventListener('blur', () => held.clear());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) held.clear();
  });
  target.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    target.focus({ preventScroll: true });
    clicks.push({ clientX: event.clientX, clientY: event.clientY });
  });

  return {
    read() {
      const result = { held: new Set(held), taps: taps.splice(0), clicks: clicks.splice(0) };
      return result;
    },
  };
}
