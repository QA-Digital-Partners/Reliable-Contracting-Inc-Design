import { splitLetters, still, trail } from '../motion.js';

// Service cards
const deck = document.getElementById('cards');
const cards = [...deck.querySelectorAll('.card')];
if (!still) {
  deck.classList.add('moving');
  // A card arrives in three beats: its photo, then its name letter by letter, then its drawings and text.
  // It gets ready again once it is back below the screen, so it arrives every time it is scrolled to.
  const names = new Map(cards.map(c => [c, splitLetters(c.querySelector('h3'), 72, 30, 'cubic-bezier(0.2, 0.6, 0.2, 1)')]));
  const ready = c => {
    c.classList.remove('in', 'named', 'read', 'done');
    clearTimeout(c.whole);
    for (const a of names.get(c)) { a.pause(); a.currentTime = 0; }
  };
  const arrive = new IntersectionObserver(entries => {
    for (const { target: c, intersectionRatio: seen, boundingClientRect: box } of entries) {
      if (seen === 0 && box.top > 0) ready(c);
      if (seen >= 0.12 && !c.classList.contains('in')) {
        c.classList.add('in');
        c.whole = setTimeout(() => c.classList.add('done'), 2300); // drop the mask once the photo is whole
      }
      if (seen >= 0.45 && !c.classList.contains('named')) {
        c.classList.add('named');
        for (const a of names.get(c)) a.play();
      }
      if (seen >= 0.6) c.classList.add('read');
    }
  }, { threshold: [0, 0.12, 0.45, 0.6] });
  for (const c of cards) { ready(c); arrive.observe(c); }

  // Each card steps back and dims while the next one slides over it
  const stack = () => {
    const boxes = cards.map(c => c.getBoundingClientRect());
    cards.forEach((c, i) => {
      const next = boxes[i + 1];
      const covered = next ? Math.min(1, Math.max(0, (boxes[i].bottom - next.top) / boxes[i].height)) : 0;
      c.style.setProperty('--covered', covered.toFixed(4));
    });
  };
  addEventListener('scroll', stack, { passive: true });
  addEventListener('resize', stack);
  stack();
}

if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  trail(document.getElementById('more-cursor'), deck, under => !!under?.closest('.card') && !under.closest('.glass'));
}
