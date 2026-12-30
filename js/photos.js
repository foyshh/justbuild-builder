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
  const pick = () => { const w = location.hash.slice(1); if (/^(landed|apartments|commercial)$/.test(w)) { const b = document.querySelector('.filter-btn[data-filter="' + w + '"]'); if (b) b.click(); } };
  pick(); window.addEventListener('hashchange', pick);
});
