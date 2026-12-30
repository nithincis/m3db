// the three dots follow their film row
document.querySelectorAll('.films').forEach(box => {
  const reel = box.querySelector('.reel');
  reel.onscroll = () => {
    const at = Math.round(reel.scrollLeft / (reel.scrollWidth - reel.clientWidth) * 2);
    box.querySelectorAll('.dots i').forEach((d, i) => d.classList.toggle('on', i === at));
  };
});

// section menu: mark the section being read and keep its chip in view
const jump = document.querySelector('.jump div');
if (jump) {
  const links = [...jump.children], parts = links.map(a => document.querySelector(a.hash));
  let current;
  const mark = () => {
    let i = parts.findLastIndex(p => p.getBoundingClientRect().top < 140);
    const a = links[Math.max(i, 0)];
    if (a === current) return;
    current?.removeAttribute('aria-current'); current = a; a.setAttribute('aria-current', 'true');
    jump.scrollTo({ left: a.offsetLeft - jump.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' });
  };
  addEventListener('scroll', mark, { passive: true }); mark();
}

// long text kept in its own file; the line in the page stays until the file has words
document.querySelectorAll('[data-src]').forEach(el => fetch(el.dataset.src).then(r => r.ok ? r.text() : '').then(t => {
  if (t.trim() && !t.trim().startsWith('<')) { el.textContent = t.trim(); el.style.whiteSpace = 'pre-line'; }
}).catch(() => {}));

// phones: sections fold under their headings; people, story and songs start open
const phone = matchMedia('(max-width: 899px)');
const folds = [...document.querySelectorAll('.part')].map(part => {
  const h = part.querySelector('h2'), b = document.createElement('button');
  b.type = 'button'; b.append(...h.childNodes); h.append(b);
  const set = open => { part.classList.toggle('shut', !open); b.setAttribute('aria-expanded', open); };
  set(['details', 'actors', 'story', 'songs'].includes(part.id) || location.hash === '#' + part.id);
  b.onclick = () => set(part.classList.contains('shut'));
  return { part, b, set };
});
const sync = () => folds.forEach(f => f.b.disabled = !phone.matches);
phone.addEventListener('change', sync); sync();
// a menu tap opens its section before the page jumps there
jump?.addEventListener('click', e => folds.find(f => '#' + f.part.id === e.target.closest('a')?.hash)?.set(true));

// full cast
document.querySelector('.all')?.addEventListener('click', e => {
  const b = e.currentTarget, open = b.previousElementSibling.classList.toggle('open');
  b.setAttribute('aria-expanded', open);
  b.textContent = open ? 'Show less' : 'Show full cast';
});

// menu arrows and position bar; phones hide native scroll bars, so draw one
if (jump) {
  const nav = jump.parentElement, track = document.createElement('span'), thumb = document.createElement('i');
  track.className = 'track'; track.setAttribute('aria-hidden', 'true'); track.append(thumb); nav.append(track);
  const [prev, next] = [['prev', 'Earlier sections', -1], ['next', 'More sections', 1]].map(([cls, label, way]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = cls; b.setAttribute('aria-label', label);
    b.onclick = () => jump.scrollBy({ left: way * jump.clientWidth * 0.7, behavior: 'smooth' });
    nav.append(b);
    return b;
  });
  const update = () => {
    const max = jump.scrollWidth - jump.clientWidth;
    prev.hidden = jump.scrollLeft < 4; next.hidden = jump.scrollLeft > max - 4;
    thumb.style.width = jump.clientWidth / jump.scrollWidth * 100 + '%';
    thumb.style.marginLeft = jump.scrollLeft / jump.scrollWidth * 100 + '%';
  };
  jump.addEventListener('scroll', update, { passive: true }); addEventListener('resize', update);
  // drag or tap the bar to move the menu
  const seek = e => {
    const r = track.getBoundingClientRect();
    jump.scrollLeft = (e.clientX - r.left) / r.width * jump.scrollWidth - jump.clientWidth / 2;
  };
  track.onpointerdown = e => { track.setPointerCapture(e.pointerId); seek(e); };
  track.onpointermove = e => { if (track.hasPointerCapture(e.pointerId)) seek(e); };
  document.fonts.ready.then(update); update();
}
