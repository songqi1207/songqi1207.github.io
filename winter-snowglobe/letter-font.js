/* Load the licensed full-coverage handwriting face during the story, not on reveal. */
(() => {
  const root = document.documentElement;
  const family = '20px "Greeting Handwriting"';
  root.dataset.letterFont = 'loading';
  let settled = false;
  function settle(ok) {
    if (settled) return root.dataset.letterFont === 'ready';
    settled = true;
    root.dataset.letterFont = ok ? 'ready' : 'fallback';
    return ok;
  }
  const pending = document.fonts?.load
    ? document.fonts.load(family, '圣诞快乐 Dear 123').then(
        faces => settle(faces.length > 0 && faces.every(face => face.status === 'loaded')),
        () => settle(false)
      )
    : Promise.resolve(settle(false));
  window.LetterFont = {
    get settled() { return settled; },
    async beforeReveal() {
      if (settled) return root.dataset.letterFont === 'ready';
      // A failed or extremely slow request must never strand the reader.
      // Once fallback is chosen, keep it for the whole session to avoid a late swap.
      let timer;
      const result = await Promise.race([
        pending,
        new Promise(resolve => { timer = setTimeout(() => resolve(settle(false)), 5000); })
      ]);
      clearTimeout(timer);
      return result;
    }
  };
})();
