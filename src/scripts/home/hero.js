import { splitLetters, still } from '../motion.js';

// The hero letters play at once, and leave in reverse once the title scrolls towards the top of the screen
const letters = [];
for (const heading of still ? [] : document.querySelectorAll('.hero [data-letters]')) {
  letters.push(...splitLetters(heading, heading.tagName === 'H1' ? 110 : 44));
}

const title = document.querySelector('.hero h1');
let shown = true;
const checkTitle = () => {
  const { bottom } = title.getBoundingClientRect();
  // On very tall windows the title starts above that line, so always allow 120px of scroll first
  const show = bottom > Math.min(innerHeight * 0.4, bottom + scrollY - 120);
  if (show === shown) return;
  shown = show;
  for (const a of letters) {
    a.playbackRate = show ? 1 : -1.3;
    a.play();
  }
};
addEventListener('scroll', checkTitle, { passive: true });
checkTitle();

// Repeat the photos once so the carousel loops without a jump
const track = document.getElementById('reel-track');
for (const img of [...track.children]) {
  const copy = img.cloneNode();
  copy.alt = '';
  track.append(copy);
}
