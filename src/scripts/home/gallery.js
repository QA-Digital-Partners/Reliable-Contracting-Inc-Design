import { splitLetters, still } from '../motion.js';

// Gallery: a short line grows with the scroll. Once it is whole the page turns black, then the title comes in, then the photos.
// Scrolling back up closes it again.
const gallery = document.getElementById('gallery');
if (still) gallery.classList.add('open');
else {
  const grid = document.getElementById('gallery-grid'), more = document.querySelector('.projects-more');
  gallery.classList.add('moving');
  const title = gallery.querySelector('h2');
  const letters = splitLetters(title, 44, 34);
  const rewind = () => { for (const a of letters) { a.pause(); a.currentTime = 0; } };
  rewind();
  let open = false, timers = [];

  // While that plays the page glides to the title and stays there, so nobody scrolls past it.
  // Only when the visitor is scrolling down by hand: links that jump over the gallery are left alone,
  // and scrolling up lets go at once.
  const HOLD = 3900, GLIDE = 1900;
  let pushed = 0, holding = false, touchY = 0;
  const push = ms => { pushed = performance.now() + ms; };
  const release = () => { holding = false; pushed = 0; };
  addEventListener('wheel', e => {
    if (e.ctrlKey) return; // zooming
    if (e.deltaY < 0) release();
    else if (holding) e.preventDefault();
    else if (e.deltaY > 0) push(500);
  }, { passive: false });
  addEventListener('touchstart', e => { touchY = e.touches[0].clientY; }, { passive: true });
  addEventListener('touchmove', e => {
    const y = e.touches[0].clientY, down = y < touchY;
    if (y > touchY + 6) release();
    else if (holding && e.cancelable) e.preventDefault();
    else if (down) push(2500); // a flick keeps scrolling after the finger lifts
    touchY = y;
  }, { passive: false });
  addEventListener('keydown', e => {
    if (['ArrowUp', 'PageUp', 'Home', 'End', 'Escape'].includes(e.key)) release();
    else if (['ArrowDown', 'PageDown', ' '].includes(e.key) && !e.target.closest('a, button, input, textarea, select')) {
      if (holding) e.preventDefault(); else push(700);
    }
  });
  addEventListener('click', release);
  const hold = () => {
    const from = scrollY, start = performance.now();
    const to = from + title.getBoundingClientRect().top - document.querySelector('.header').offsetHeight - innerHeight * 0.07;
    holding = true;
    const stay = () => {
      const time = performance.now() - start;
      if (!holding || time > HOLD) { release(); return; }
      const t = Math.min(1, time / GLIDE);
      scrollTo({ top: from + (to - from) * t * t * (3 - 2 * t), behavior: 'instant' });
      requestAnimationFrame(stay);
    };
    stay();
  };

  // The photos on screen come out one by one, the ones further down as they are scrolled to
  const photos = [...grid.querySelectorAll('li')];
  const light = () => {
    const place = li => li.getBoundingClientRect();
    photos.filter(li => place(li).top < innerHeight && place(li).bottom > 0)
      .sort((a, b) => place(a).top - place(b).top || place(a).left - place(b).left)
      .forEach((li, i) => { li.style.transitionDelay = `${i * 280}ms`; });
    grid.classList.add('lit');
  };

  const turn = top => {
    if (!open && top < innerHeight * 0.66) {
      open = true;
      timers.forEach(clearTimeout);
      gallery.style.setProperty('--down', `${Math.max(innerHeight * 0.8, innerHeight * 1.1 - top)}px`);
      gallery.classList.add('open');
      more.classList.add('away');
      if (performance.now() < pushed && top > -innerHeight) hold();
      timers = [
        setTimeout(() => { for (const a of letters) a.play(); }, 1700),
        setTimeout(light, 2450),
        setTimeout(() => gallery.classList.add('whole'), 2300),
        setTimeout(() => { for (const li of photos) li.style.transitionDelay = ''; }, 5100),
      ];
    } else if (open && top > innerHeight * 0.76) {
      open = false;
      timers.forEach(clearTimeout);
      gallery.classList.remove('open', 'whole');
      more.classList.remove('away');
      grid.classList.remove('lit');
      for (const li of photos) li.style.transitionDelay = '';
      timers = [setTimeout(rewind, 400)]; // once it has faded
    }
  };

  // The line, and the columns that drift at their own speed, ease towards the scroll position
  let now = null, line = null, frame = 0;
  const draw = () => {
    frame = 0;
    const { top } = gallery.getBoundingClientRect();
    turn(top);
    const drawn = Math.min(1, Math.max(0, (innerHeight * 0.96 - top) / (innerHeight * 0.26)));
    line ??= drawn;
    line += (drawn - line) * 0.14;
    if (Math.abs(drawn - line) < 0.001) line = drawn;
    gallery.style.setProperty('--line', line.toFixed(3));
    const box = grid.getBoundingClientRect();
    const goal = Math.min(1, Math.max(0, (innerHeight - box.top) / (innerHeight * 0.4 + box.height)));
    now ??= goal;
    now += (goal - now) * 0.12;
    if (Math.abs(goal - now) < 0.0004) now = goal;
    grid.style.setProperty('--p', now.toFixed(4));
    if (now !== goal || line !== drawn) frame = requestAnimationFrame(draw);
  };
  const update = () => { frame ||= requestAnimationFrame(draw); };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  draw();

  const appear = new IntersectionObserver(entries => {
    for (const { target: t, isIntersecting, intersectionRatio: seen, boundingClientRect: at } of entries) {
      if (seen >= 0.1) t.classList.add('in');
      else if (!isIntersecting && at.top > 0) t.classList.remove('in');
    }
  }, { threshold: [0, 0.1] });
  for (const li of photos) appear.observe(li);
}
