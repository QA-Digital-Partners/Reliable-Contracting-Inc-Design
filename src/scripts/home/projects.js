import { still } from '../motion.js';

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
