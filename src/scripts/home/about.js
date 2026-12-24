import { splitLetters, still } from '../motion.js';

// About: the text blocks sharpen into place as they come up, and get ready again once they are back below the screen
const about = document.getElementById('about');
if (!still) {
  about.classList.add('moving');
  const closing = document.getElementById('about-end');
  const title = about.querySelector('h2');
  const letters = splitLetters(title, 44);
  const seen = new Set();
  let timers = [];
  const show = t => {
    if (!about.classList.contains('ready') || !seen.has(t)) return;
    if (t !== title) t.classList.add('in');
    else for (const a of letters) a.play();
  };
  const hide = t => {
    if (t !== title) t.classList.remove('in');
    else for (const a of letters) { a.pause(); a.currentTime = 0; }
  };
  const blocks = [title, ...about.querySelectorAll('[data-rise]')];
  const rise = new IntersectionObserver(entries => {
    for (const { target: t, isIntersecting, boundingClientRect: box } of entries) {
      if (t === closing) continue; // timed by the photo, below
      if (isIntersecting) { seen.add(t); show(t); }
      else if (box.top > innerHeight * 0.5) { seen.delete(t); hide(t); }
    }
  }, { rootMargin: '0px 0px -12% 0px' });
  for (const t of blocks) { hide(t); rise.observe(t); }

  // The photo opens first, once the section is well on screen, and the title and text wait for it
  const enter = () => {
    const { top } = about.getBoundingClientRect();
    if (top < innerHeight * 0.55 && !about.classList.contains('open')) {
      about.classList.add('open');
      timers = [
        setTimeout(() => { about.classList.add('ready'); blocks.forEach(show); }, 1100),
        setTimeout(() => about.classList.add('whole'), 2900), // drop the mask
      ];
    } else if (top > innerHeight && about.classList.contains('open')) {
      timers.forEach(clearTimeout);
      about.classList.remove('open', 'ready', 'whole');
      blocks.forEach(hide);
    }
  };
  addEventListener('scroll', enter, { passive: true });
  addEventListener('resize', enter);
  enter();

  // The pinned photo shrinks from the full screen to a portrait in the center once the text has gone by.
  // It eases towards the scroll position, so a mouse wheel moves it as smoothly as a trackpad.
  const photo = document.getElementById('about-photo');
  const head = about.querySelector('.about-head');
  const text = document.getElementById('about-text');
  const last = text.lastElementChild;
  const mix = (a, b, t) => a + (b - a) * t;
  let now = null, frame = 0;
  const draw = () => {
    frame = 0;
    const vw = document.documentElement.clientWidth, vh = photo.parentElement.offsetHeight;
    const line = vh * 0.1; // the photo starts to shrink once the text has passed this height
    photo.style.setProperty('--cover', Math.min(1, Math.max(0, -about.getBoundingClientRect().top / (vh * 0.22))));
    const goal = Math.min(1, Math.max(0, (line - last.getBoundingClientRect().bottom) / (vh * 0.9)));
    now ??= goal;
    now += (goal - now) * 0.14;
    if (Math.abs(goal - now) < 0.0005) now = goal;
    const t = now * now * (3 - 2 * now);
    const h = mix(vh, vh * 0.46, t), w = mix(vw, vh * 0.46 * 0.83, t);
    photo.style.width = `${w}px`;
    photo.style.height = `${h}px`;
    photo.style.transform = `translate(${(vw - w) / 2}px, ${mix(0, vh * 0.17, t)}px)`;
    const at = +getComputedStyle(about).getPropertyValue('--at');
    photo.style.setProperty('--from', `${mix(at, 0, t) * (w - Math.max(w, h * 1672 / 941))}px`);
    const gone = Math.min(1, now / 0.3);
    photo.style.setProperty('--veil', 1 - gone);
    head.style.opacity = 1 - gone;
    head.style.filter = gone ? `blur(${gone * 14}px)` : '';
    closing.classList.toggle('in', now > 0.86);
    if (now !== goal) frame = requestAnimationFrame(draw);
  };
  const update = () => { frame ||= requestAnimationFrame(draw); };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  draw();
}
