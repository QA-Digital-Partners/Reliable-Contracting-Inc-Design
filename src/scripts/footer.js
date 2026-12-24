import { still } from './motion.js';

// Footer: the phrase slides in as the footer comes up. Then the footer stays on screen while the phrase fades
// and the columns write themselves letter by letter: contact, navigation, services. It all follows the scroll.
if (!still) {
  const end = document.getElementById('end'), stage = document.getElementById('end-stage'), info = document.getElementById('end-info');
  end.classList.add('moving');
  const seams = document.getElementById('seams');
  for (let i = 0; i < 22; i++) {
    const line = document.createElement('i'), side = Math.abs(i - 10.5) / 10.5;
    line.style.setProperty('--long', (58 + 42 * (1 - side) - (i % 3) * 7).toFixed(1));
    line.style.setProperty('--late', (side * 0.6).toFixed(2));
    seams.append(line);
  }
  // Every line of text gets its letters and the stretch of the way in which they appear
  const columns = [...end.querySelectorAll('.end-column')], stretches = [[0.04, 0.34], [0.32, 0.64], [0.58, 1]];
  const lines = columns.flatMap((column, c) => {
    const texts = [...column.querySelectorAll('[data-type]')], [from, to] = stretches[c];
    return texts.map((text, i) => {
      const word = text.textContent;
      const whole = document.createElement('span');
      whole.className = 'visually-hidden';
      whole.textContent = word;
      const drawn = document.createElement('span');
      drawn.setAttribute('aria-hidden', 'true');
      const letters = [...word].map(letter => {
        const s = document.createElement('span');
        s.className = 'letter';
        s.textContent = letter;
        return s;
      });
      drawn.append(...letters);
      text.replaceChildren(whole, drawn);
      const size = (to - from) / texts.length;
      return { letters, from: from + size * i, size, on: 0, mark: text.closest('li')?.querySelector('svg') };
    });
  });
  const heads = columns.map(c => c.querySelector('h3')), base = end.querySelector('.end-base');
  // The column titles decode: every letter turns through a few others and settles, from left to right.
  // Then, every few seconds, the wave crosses the title again, three letters at a time, so it can still be read.
  const TURN = 105, TURNS = 3, REST = 3500, pool = 'ABCDEFGHJKLMNOPRSTUVXYZ';
  const titles = heads.map(h => {
    const word = h.textContent;
    h.setAttribute('aria-label', word);
    const flips = [...word].map(letter => {
      const flip = document.createElement('span'), real = document.createElement('b'), passing = document.createElement('i');
      flip.className = 'flip';
      flip.setAttribute('aria-hidden', 'true');
      real.textContent = letter;
      flip.append(real, passing);
      return flip;
    });
    h.replaceChildren(...flips);
    const any = flip => {
      const from = /i/i.test(flip.firstChild.textContent) ? 'IJ1' : pool; // a wide letter would not fit in the place of an I
      flip.lastChild.textContent = from[Math.floor(Math.random() * from.length)];
      flip.classList.add('turning');
    };
    let timer = 0, playing = false;
    const turn = (i, n) => {
      const flip = flips[i], done = n === TURNS;
      if (done) flip.classList.remove('turning'); else flips.slice(i, i + 3).forEach(any);
      flip.lastChild.getAnimations().forEach(a => a.cancel());
      flip[done ? 'firstChild' : 'lastChild'].animate(
        [{ transform: 'rotateX(-65deg)', opacity: 0.6 }, { transform: 'none', opacity: 1, offset: done ? 1 : 0.5 }, ...(done ? [] : [{ transform: 'rotateX(65deg)', opacity: 0.6 }])],
        { duration: done ? 420 : TURN, easing: done ? 'cubic-bezier(0.2, 0.6, 0.2, 1)' : 'linear' });
      if (!done) timer = setTimeout(turn, TURN, i, n + 1);
      else if (i + 1 < flips.length) turn(i + 1, 0);
      else timer = setTimeout(turn, REST, 0, 0);
    };
    return show => {
      if (show === playing) return;
      playing = show;
      clearTimeout(timer);
      if (show) { flips.forEach(any); turn(0, 0); } else flips.forEach(f => f.classList.remove('turning'));
    };
  });
  const part = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a))), soft = t => t * t * (3 - 2 * t);
  let high = 1, over = 0, now = null, frame = 0;
  // On small screens the columns are taller than the screen, so they also travel up while they appear
  const size = () => {
    high = stage.offsetHeight;
    over = Math.max(0, info.offsetHeight - high);
    end.style.setProperty('--over', `${over}px`);
    draw();
  };
  // where: -1 when the footer is about to enter, 0 when it fills the screen, 1 at the end of the page
  const draw = () => {
    frame = 0;
    const { top, height } = end.getBoundingClientRect();
    // Measured to the real end of the scroll: with the browser bars hidden the window is taller than the stage
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
    const goal = top > 0 ? -Math.min(1, top / high) : atEnd ? 1 : Math.min(1, -top / Math.max(1, height - Math.max(high, innerHeight)));
    now ??= goal;
    now += (goal - now) * 0.13;
    if (Math.abs(goal - now) < 0.0004) now = goal;
    const come = part(now, -0.9, -0.05), write = part(now, 0.41, 0.88);
    end.style.setProperty('--in', (1 - (1 - come) ** 2.4).toFixed(4));
    end.style.setProperty('--out', soft(part(now, 0.2, 0.4)).toFixed(4));
    end.style.setProperty('--info', soft(part(now, 0.36, 0.72)).toFixed(4));
    heads.forEach((h, i) => {
      const head = part(write, Math.max(0.005, stretches[i][0] - 0.06), stretches[i][0] + 0.12);
      h.style.setProperty('--head', soft(head).toFixed(3));
      titles[i](head > 0.25 && goal > -1);
    });
    base.style.setProperty('--base', soft(part(write, over ? 0.6 : 0.2, over ? 0.9 : 0.55)).toFixed(3));
    info.style.setProperty('--up', (over * soft(part(write, 0.34, 0.96))).toFixed(1));
    end.classList.toggle('ready', write > 0.3);
    for (const line of lines) {
      const on = Math.round(part(write, line.from, line.from + line.size) * line.letters.length);
      if (line.mark) line.mark.style.setProperty('--mark', on ? 1 : 0);
      for (; line.on < on; line.on++) line.letters[line.on].classList.add('on');
      for (; line.on > on; line.on--) line.letters[line.on - 1].classList.remove('on');
    }
    if (now !== goal) frame = requestAnimationFrame(draw);
  };
  addEventListener('scroll', () => { frame ||= requestAnimationFrame(draw); }, { passive: true });
  new ResizeObserver(size).observe(info);
  addEventListener('resize', size);
  size();
  // Reaching a footer link with the keyboard shows the whole footer
  info.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }); });
}
