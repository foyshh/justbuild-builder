/* Project photos open larger on click. Portfolio opens on one type with portfolio#commercial. */
document.addEventListener('DOMContentLoaded', () => {
  const shots = [...document.querySelectorAll('.shot')];
  if (shots.length) {
    const box = document.createElement('dialog'); box.className = 'm-box'; box.setAttribute('aria-label', 'Project photo');
    box.innerHTML = '<button type="button" class="m-box-x">Close</button><button type="button" class="m-box-b" data-d="-1" aria-label="Previous photo"></button><img alt=""/><button type="button" class="m-box-b m-box-n" data-d="1" aria-label="Next photo"></button><span class="m-box-c"></span>';
    document.body.append(box);
    const img = box.querySelector('img'), count = box.querySelector('.m-box-c'); let at = 0; img.src = shots[0].href;
    const show = (i) => { at = (i + shots.length) % shots.length; const s = shots[at]; img.src = s.href; img.alt = s.querySelector('img').alt; count.textContent = (at + 1) + ' / ' + shots.length; };
    shots.forEach((s, i) => s.addEventListener('click', (e) => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); show(i); box.showModal(); }));
    box.addEventListener('click', (e) => { const b = e.target.closest('.m-box-b'); if (b) show(at + Number(b.dataset.d)); else if (e.target !== img) box.close(); });
    box.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); });
  }
  // Home: the page holds still while the row of projects runs to the left, then carries on down
  const run = document.querySelector('.m-run'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (run && !calm) {
    const stage = run.querySelector('.m-run-stage'), view = run.querySelector('.m-run-view'), track = run.querySelector('.m-run-track'), bar = run.querySelector('.m-run-bar i');
    let dist = 0, far = 0, x = 0, going = false; run.classList.add('is-live');
    const lay = () => { dist = Math.min(950, Math.max(650, innerHeight)); far = Math.max(0, track.scrollWidth - view.clientWidth); run.style.height = stage.offsetHeight + dist + 'px'; go(); };
    const goal = () => Math.min(1, Math.max(0, -run.getBoundingClientRect().top / dist));
    const step = () => { const g = goal(); x += (g - x) * .2; if (Math.abs(g - x) < .0004) x = g; track.style.transform = 'translate3d(' + (-x * far).toFixed(1) + 'px,0,0)'; bar.style.transform = 'scaleX(' + x.toFixed(4) + ')'; if (x !== g) requestAnimationFrame(step); else going = false; };
    const go = () => { if (!going) { going = true; requestAnimationFrame(step); } };
    addEventListener('scroll', go, { passive: true }); addEventListener('resize', lay); addEventListener('load', lay); lay();
    new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { track.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; }); o.disconnect(); } }, { rootMargin: '1200px' }).observe(run);
    track.addEventListener('focusin', (e) => { view.scrollLeft = 0; if (!e.target.matches(':focus-visible')) return; const i = e.target.closest('.m-run-item'); scrollTo(0, run.getBoundingClientRect().top + scrollY + dist * Math.min(1, Math.max(0, (i.offsetLeft - 40) / far))); });
  }
  // Back to the top
  const up = document.createElement('button'); up.type = 'button'; up.className = 'm-top'; up.setAttribute('aria-label', 'Back to top'); document.body.append(up);
  const seen = () => up.classList.toggle('is-on', scrollY > innerHeight * .9); addEventListener('scroll', seen, { passive: true }); seen();
  up.addEventListener('click', () => scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }));
  const pick = () => { const w = location.hash.slice(1); if (/^(landed|apartments|commercial)$/.test(w)) { const b = document.querySelector('.filter-btn[data-filter="' + w + '"]'); if (b) b.click(); } };
  pick(); window.addEventListener('hashchange', pick);
});
