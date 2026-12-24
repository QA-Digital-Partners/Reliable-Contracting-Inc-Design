import { still, trail } from '../motion.js';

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

if (!still && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const plate = document.getElementById('plate');
  trail(document.getElementById('swing-cursor'), contact, under => plate.classList.contains('held') || !!under?.closest('.plate'), 0.35);
}
