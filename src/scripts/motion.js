// Shared by the scripts of every page

export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Split the marked headings into letters that rise and fade in one by one.
// The full text stays in aria-label so screen readers read it whole.
export const splitLetters = (heading, rise, step = 20, easing = 'cubic-bezier(0, 0.55, 0.45, 1)') => {
  heading.setAttribute('aria-label', heading.textContent.trim().replace(/\s+/g, ' '));
  const texts = [];
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) texts.push(walker.currentNode);
  for (const text of texts) {
    const parts = text.data.split(/(\s+)/).filter(Boolean).map(part => {
      if (!part.trim()) return ' ';
      const w = document.createElement('span');
      w.className = 'word inline-block whitespace-nowrap';
      w.setAttribute('aria-hidden', 'true');
      for (const letter of part) {
        const c = document.createElement('span');
        c.className = 'char inline-block';
        c.textContent = letter;
        w.append(c);
      }
      return w;
    });
    text.replaceWith(...parts);
  }
  const chars = [...heading.querySelectorAll('.char')];
  return chars.map((c, i) => c.animate(
    [{ opacity: 0, transform: `translateY(${rise}px)` }, { opacity: 1, transform: 'none' }],
    // endDelay gives every letter the same total time, so the exit runs last to first
    { duration: 1600, delay: i * step, endDelay: (chars.length - 1 - i) * step, easing, fill: 'both' }
  ));
};

// A yellow circle trails the mouse softly while it is over certain things: "More info" on the cards (not on their
// glass button) and "Give it a swing" on the hanging plate
export const trail = (circle, root, over, pace = 0.16) => {
  root.classList.add('follow');
  let mouse = null, away = true, x = 0, y = 0, frame = 0;
  const step = () => {
    x += (mouse.x - x) * (still ? 1 : pace);
    y += (mouse.y - y) * (still ? 1 : pace);
    circle.style.transform = `translate(${x}px, ${y}px)`;
    frame = Math.abs(mouse.x - x) + Math.abs(mouse.y - y) > 0.2 ? requestAnimationFrame(step) : 0;
  };
  const place = () => {
    if (away) return;
    const on = over(document.elementFromPoint(mouse.x, mouse.y));
    if (on && !circle.classList.contains('on')) ({ x, y } = mouse);
    circle.classList.toggle('on', on);
    frame ||= requestAnimationFrame(step);
  };
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse = { x: e.clientX, y: e.clientY }; away = false; place(); } }, { passive: true });
  addEventListener('scroll', place, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { away = true; circle.classList.remove('on'); });
};
