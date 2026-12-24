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
const photos = document.querySelectorAll('#services-photos img');
for (const a of document.querySelectorAll('[data-photo]')) {
  const show = () => photos.forEach((p, i) => p.classList.toggle('on', i === +a.dataset.photo));
  a.addEventListener('pointerenter', show);
  a.addEventListener('focus', show);
}

const measure = new ResizeObserver(rest);
measure.observe(bar);
rest();
