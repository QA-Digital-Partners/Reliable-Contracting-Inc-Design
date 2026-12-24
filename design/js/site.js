{
  // Menu
  const menu = document.getElementById('menu');
  const nav = document.getElementById('nav');
  const bar = document.getElementById('bar');
  const marker = document.getElementById('marker');
  const services = document.getElementById('services-item');
  const servicesToggle = document.getElementById('services-toggle');
  const tops = [...bar.querySelectorAll('.top')];
  const wide = matchMedia('(min-width: 961px)');
  // The yellow block rests on the page being visited: each page marks its own item with aria-current="page"
  const current = tops.find(t => t.getAttribute('aria-current')) ?? tops[0];

  // Slide the yellow block to an item
  const light = item => {
    for (const t of tops) t.classList.toggle('lit', t === item);
    marker.style.setProperty('--x', `${item.offsetLeft}px`);
    marker.style.setProperty('--w', `${item.offsetWidth}px`);
  };
  // The item under the cursor wins, then the open drop-down, then the current page
  let pointed = null;
  const rest = () => light(wide.matches && pointed || (wide.matches && services.classList.contains('open') ? servicesToggle : current));
  // Wait a moment before moving, so sweeping across the menu doesn't send the block back and forth
  let moving;
  const point = item => {
    pointed = item;
    clearTimeout(moving);
    moving = setTimeout(rest, 90);
  };

  const openServices = open => {
    services.classList.toggle('open', open);
    servicesToggle.setAttribute('aria-expanded', open);
    rest();
  };
  const openMenu = open => {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (!open) openServices(false);
  };
  menu.addEventListener('click', () => openMenu(!nav.classList.contains('open')));

  for (const t of tops) {
    t.addEventListener('pointerenter', () => point(t));
    t.addEventListener('focus', () => { if (wide.matches && t.matches(':focus-visible')) point(t); });
  }
  bar.addEventListener('pointerleave', () => point(null));
  bar.addEventListener('focusout', () => { if (!bar.matches(':hover')) point(null); });

  // Services opens on hover with a mouse, and on click, tap or keyboard everywhere
  let opening, closing;
  services.addEventListener('pointerenter', e => {
    clearTimeout(closing);
    if (wide.matches && e.pointerType === 'mouse') opening = setTimeout(() => openServices(true), 140);
  });
  services.addEventListener('pointerleave', e => {
    clearTimeout(opening);
    if (wide.matches && e.pointerType === 'mouse') closing = setTimeout(() => openServices(false), 280);
  });
  servicesToggle.addEventListener('click', e => {
    const hovering = wide.matches && e.pointerType === 'mouse';
    openServices(hovering || !services.classList.contains('open'));
  });
  services.addEventListener('focusout', e => {
    if (wide.matches && e.relatedTarget && !services.contains(e.relatedTarget)) openServices(false);
  });
  document.addEventListener('click', e => { if (wide.matches && !services.contains(e.target)) openServices(false); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (services.classList.contains('open')) { openServices(false); servicesToggle.focus(); }
    else if (nav.classList.contains('open')) { openMenu(false); menu.focus(); }
  });
  nav.addEventListener('click', e => {
    if (!e.target.closest('a')) return;
    openMenu(false);
  });
  wide.addEventListener('change', () => openMenu(false));

  // The photo follows the service being pointed at
  const photos = document.querySelectorAll('.drop-photos img');
  for (const a of document.querySelectorAll('[data-photo]')) {
    const show = () => photos.forEach((p, i) => p.classList.toggle('on', i === +a.dataset.photo));
    a.addEventListener('pointerenter', show);
    a.addEventListener('focus', show);
  }

  const measure = new ResizeObserver(rest);
  measure.observe(bar);
  rest();

  // Split the marked headings into letters that rise and fade in one by one.
  // The full text stays in aria-label so screen readers read it whole.
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const splitLetters = (heading, rise, step = 20, easing = 'cubic-bezier(0, 0.55, 0.45, 1)') => {
    heading.setAttribute('aria-label', heading.textContent.trim().replace(/\s+/g, ' '));
    const texts = [];
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) texts.push(walker.currentNode);
    for (const text of texts) {
      const parts = text.data.split(/(\s+)/).filter(Boolean).map(part => {
        if (!part.trim()) return ' ';
        const w = document.createElement('span');
        w.className = 'word';
        w.setAttribute('aria-hidden', 'true');
        for (const letter of part) {
          const c = document.createElement('span');
          c.className = 'char';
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

  // The hero letters play at once, and leave in reverse once the title scrolls
  // towards the top of the screen. Other headings wait until they are on screen.
  const letters = [];
  for (const heading of still ? [] : document.querySelectorAll('[data-letters]')) {
    if (heading.closest('.card, .about')) continue; // these time their own titles, below
    const rising = splitLetters(heading, heading.tagName === 'H1' ? 110 : 44);
    if (heading.closest('.hero')) { letters.push(...rising); continue; }
    for (const a of rising) a.pause();
    new IntersectionObserver((entries, seen) => {
      if (!entries.some(e => e.isIntersecting)) return;
      seen.disconnect();
      for (const a of rising) a.play();
    }, { rootMargin: '0px 0px -18% 0px' }).observe(heading);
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

  // Raise the marked paragraphs from faint to full, word by word, as it moves up the screen
  for (const intro of still ? [] : document.querySelectorAll('[data-words]')) {
    const words = intro.textContent.trim().split(/\s+/).map(word => {
      const span = document.createElement('span');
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

  // Projects: each photo comes out of black once it is well on screen, and gets ready again once it is back below it
  if (!still) {
    document.getElementById('projects').classList.add('moving');
    const appear = new IntersectionObserver(entries => {
      for (const { target: t, isIntersecting, intersectionRatio: seen, boundingClientRect: box } of entries) {
        if (seen >= 0.18) t.classList.add('in');
        else if (!isIntersecting && box.top > 0) t.classList.remove('in');
      }
    }, { threshold: [0, 0.18] });
    for (const li of document.getElementById('projects-grid').children) appear.observe(li);
  }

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

  // Contact: the plate hangs from a rope and swings like a pendulum, with the plate itself loose at the eyelet.
  // It sways a little on its own; scrolling, the mouse passing by and dragging it push it further.
  const contact = document.getElementById('contact');
  if (!still) {
    const hang = document.getElementById('hang'), plate = document.getElementById('plate'), floor = document.getElementById('floor'), shaft = document.getElementById('shaft'), circle = document.getElementById('swing-cursor');
    contact.classList.add('moving');
    [...document.getElementById('contact-form').children].forEach((el, i) => el.style.setProperty('--wait', `${500 + i * 110}ms`));

    // Angles in radians and their speeds: a is the rope, b is the plate on top of it, turn is the plate facing sideways
    let a = 0, va = 0, b = 0, vb = 0, turn = 0, vturn = 0;
    let running = false, last = 0, time = 0, held = null, reach = 1, sway = 0.058, scrolled = scrollY;
    const ROPE = 2 * Math.PI / 3.6, PLATE = 2 * Math.PI / 1.7, limit = (v, m) => Math.max(-m, Math.min(m, v));
    const step = dt => {
      time += dt;
      const rest = sway * Math.sin(time * 2 * Math.PI / 5.4);
      const pull = held === null ? ROPE * ROPE * (rest - a) - 0.5 * va : 90 * (held - a) - 15 * va;
      va += pull * dt; a += va * dt;
      vb += (-PLATE * PLATE * b - 0.9 * vb - 0.55 * pull) * dt; b += vb * dt;
      vturn += (-14 * turn - 2.2 * vturn - 3.2 * va) * dt; turn += vturn * dt;
      a = limit(a, 0.6); b = limit(b, 0.45);
    };
    const draw = now => {
      if (!running) return;
      let left = Math.min(0.05, (now - last) / 1000);
      last = now;
      for (; left > 0; left -= 0.008) step(Math.min(left, 0.008));
      hang.style.transform = `rotate(${a}rad)`;
      plate.style.transform = `rotateY(${limit(turn, 0.6)}rad) rotate(${b}rad)`;
      plate.style.setProperty('--shine', (limit(turn, 0.6) * 90 + a * 60).toFixed(2));
      floor.style.transform = `translateX(${-Math.sin(a) * reach}px) scaleX(${1 - Math.abs(a) * 0.5})`;
      requestAnimationFrame(draw);
    };
    const measure = () => { reach = hang.offsetHeight + plate.offsetHeight * 0.6; sway = innerWidth < 380 ? 0.03 : innerWidth < 640 ? 0.044 : 0.058; };
    addEventListener('resize', measure);
    measure();
    new IntersectionObserver(([{ isIntersecting }]) => {
      if (isIntersecting && !running) { running = true; last = performance.now(); requestAnimationFrame(draw); }
      running = isIntersecting;
    }).observe(contact);

    // It comes in with a wide swing, and gets ready again once the section is back below the screen
    new IntersectionObserver(([{ intersectionRatio: seen, boundingClientRect: box, rootBounds }]) => {
      const high = rootBounds ? rootBounds.height : innerHeight;
      if (box.top < high * 0.62 && seen > 0) {
        if (!contact.classList.contains('in')) { contact.classList.add('in'); a = innerWidth < 640 ? -0.07 : innerWidth < 1180 ? -0.1 : 0.14; va = 0; b = a * 0.7; }
      } else if (box.top >= high) contact.classList.remove('in');
    }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) }).observe(contact);

    addEventListener('scroll', () => {
      const moved = limit(scrollY - scrolled, 90);
      scrolled = scrollY;
      if (running && held === null) va = limit(va + moved * 0.0007, 0.5);
    }, { passive: true });
    contact.addEventListener('pointermove', e => {
      if (held !== null || e.pointerType !== 'mouse') return;
      const box = plate.getBoundingClientRect();
      if (e.clientX > box.left && e.clientX < box.right && e.clientY > box.top && e.clientY < box.bottom) va = limit(va - e.movementX * 0.0025, 0.6);
    });
    const aim = e => {
      const box = shaft.getBoundingClientRect();
      held = limit(-Math.atan2(e.clientX - (box.left + box.width / 2), Math.max(120, e.clientY - box.top)), 0.45);
    };
    plate.addEventListener('pointerdown', e => { plate.setPointerCapture(e.pointerId); plate.classList.add('held'); circle.classList.add('held'); aim(e); });
    plate.addEventListener('pointermove', e => { if (held !== null) aim(e); });
    for (const end of ['pointerup', 'pointercancel']) plate.addEventListener(end, () => { held = null; plate.classList.remove('held'); circle.classList.remove('held'); });
  }

  // The form has no server yet, so it opens the visitor's email app with everything written
  document.getElementById('contact-form').addEventListener('submit', e => {
    e.preventDefault();
    const form = e.currentTarget, data = new FormData(form), to = form.dataset.to;
    const lines = [['Name', data.get('name')], ['Email', data.get('email')], ['Phone', data.get('phone')], ['Service needed', data.getAll('service').join(', ')]]
      .filter(([, value]) => value).map(([name, value]) => `${name}: ${value}`);
    const body = `${lines.join('\r\n')}\r\n\r\n${data.get('details')}`;
    document.getElementById('form-note').textContent = `Your email app will open with your message ready to send. If it does not, write to ${to}.`;
    location.href = `mailto:${to}?subject=${encodeURIComponent(`Project scope from ${data.get('name')}`)}&body=${encodeURIComponent(body)}`;
  });

  // A yellow circle trails the mouse softly while it is over certain things: "More info" on the cards (not on their
  // glass button) and "Give it a swing" on the hanging plate
  const trail = (circle, root, over, pace = 0.16) => {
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
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    trail(document.getElementById('more-cursor'), deck, under => !!under?.closest('.card') && !under.closest('.glass'));
    const plate = document.getElementById('plate');
    if (!still) trail(document.getElementById('swing-cursor'), contact, under => plate.classList.contains('held') || !!under?.closest('.plate'), 0.35);
  }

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

  // Repeat the photos once so the carousel loops without a jump
  const track = document.getElementById('reel-track');
  for (const img of [...track.children]) {
    const copy = img.cloneNode();
    copy.alt = '';
    track.append(copy);
  }
}
