import { splitLetters, still } from './motion.js';

// Headings marked with data-letters rise letter by letter once they are on screen.
// The hero, the service cards and the about section time their own titles.
for (const heading of still ? [] : document.querySelectorAll('[data-letters]')) {
  if (heading.closest('.hero, .card, .about')) continue;
  const rising = splitLetters(heading, 44);
  for (const a of rising) a.pause();
  new IntersectionObserver((entries, seen) => {
    if (!entries.some(e => e.isIntersecting)) return;
    seen.disconnect();
    for (const a of rising) a.play();
  }, { rootMargin: '0px 0px -18% 0px' }).observe(heading);
}

// Raise the marked paragraphs from faint to full, word by word, as it moves up the screen
for (const intro of still ? [] : document.querySelectorAll('[data-words]')) {
  const words = intro.textContent.trim().split(/\s+/).map(word => {
    const span = document.createElement('span');
    span.className = 'whitespace-nowrap transition-opacity duration-600 ease-linear';
    span.textContent = word;
    return span;
  });
  intro.replaceChildren(...words.flatMap(w => [w, ' ']));
  const read = () => {
    const { top, height } = intro.getBoundingClientRect();
    // Starts when the first line is well on screen and ends with the paragraph around the middle
    const start = innerHeight * 0.82;
    const end = innerHeight * 0.5 - height / 2;
    const done = Math.min(1, Math.max(0, (start - top) / (start - end)));
    const soft = 5; // words in transition at a time
    const front = done * (words.length + soft);
    words.forEach((w, i) => { w.style.opacity = 0.14 + 0.86 * Math.min(1, Math.max(0, (front - i) / soft)); });
  };
  addEventListener('scroll', read, { passive: true });
  addEventListener('resize', read);
  read();
}
