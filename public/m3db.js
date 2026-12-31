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
const folds = [...document.querySelectorAll('.part')].filter(p => !p.querySelector('h2.sr')).map(part => {
  const h = part.querySelector('h2'), b = document.createElement('button');
  b.type = 'button'; b.append(...h.childNodes); h.append(b);
  const set = open => { part.classList.toggle('shut', !open); b.setAttribute('aria-expanded', open); };
  set(['trailer', 'series', 'details', 'actors', 'story', 'songs', 'awards', 'music', 'bio', 'stats'].includes(part.id) || location.hash === '#' + part.id);
  b.onclick = () => set(part.classList.contains('shut'));
  return { part, b, set };
});
const sync = () => folds.forEach(f => f.b.disabled = !phone.matches);
phone.addEventListener('change', sync); sync();
// a menu tap opens its section before the page jumps there
jump?.addEventListener('click', e => folds.find(f => '#' + f.part.id === e.target.closest('a')?.hash)?.set(true));

// show the rest of a long list
document.querySelectorAll('.all').forEach(b => {
  const label = b.textContent;
  b.onclick = () => {
    const open = b.previousElementSibling.classList.toggle('open');
    b.setAttribute('aria-expanded', open);
    b.textContent = open ? 'Show less' : label;
  };
});

// arrows and a position bar for anything that scrolls sideways; phones hide native scroll bars, so draw one
function slider(list, what) {
  const box = list.parentElement;
  box.classList.add('slider');
  const track = document.createElement('span'), thumb = document.createElement('i');
  track.className = 'track'; track.setAttribute('aria-hidden', 'true'); track.append(thumb); box.append(track);
  const [prev, next] = [['prev', `Earlier ${what}`, -1], ['next', `More ${what}`, 1]].map(([cls, label, way]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = cls; b.setAttribute('aria-label', label);
    b.onclick = () => list.scrollBy({ left: way * list.clientWidth * 0.7, behavior: 'smooth' });
    box.append(b);
    return b;
  });
  const update = () => {
    const max = list.scrollWidth - list.clientWidth;
    track.hidden = max < 4; prev.hidden = list.scrollLeft < 4; next.hidden = list.scrollLeft > max - 4;
    thumb.style.width = list.clientWidth / list.scrollWidth * 100 + '%';
    thumb.style.marginLeft = list.scrollLeft / list.scrollWidth * 100 + '%';
  };
  list.addEventListener('scroll', update, { passive: true }); new ResizeObserver(update).observe(list);
  // drag or tap the bar to move the menu
  const seek = e => {
    const r = track.getBoundingClientRect();
    list.scrollLeft = (e.clientX - r.left) / r.width * list.scrollWidth - list.clientWidth / 2;
  };
  track.onpointerdown = e => { track.setPointerCapture(e.pointerId); seek(e); };
  track.onpointermove = e => { if (track.hasPointerCapture(e.pointerId)) seek(e); };
  document.fonts.ready.then(update); update();
}
if (jump) slider(jump, 'sections');
document.querySelectorAll('.awards').forEach(list => slider(list, 'awards'));

// sort the films by year; the same number stays visible before "Show all"
const sort = document.getElementById('sortYear');
if (sort) {
  const list = sort.closest('label').nextElementSibling;
  const shown = list.querySelectorAll('.work:not(.more)').length;
  const films = [...list.children];
  const year = f => +f.querySelector('.yr').textContent;
  sort.onchange = () => {
    const way = sort.value === 'old' ? 1 : -1;
    films.sort((a, b) => way * (year(a) - year(b))).forEach((f, i) => { f.classList.toggle('more', i >= shown); list.append(f); });
  };
  sort.onchange(); // the browser may restore the last choice on reload
}

// lyrics page on phones: the film's other songs follow "Behind this song"; on desktop they stay under the video
const otherSongs = document.getElementById('otherSongs');
if (otherSongs) {
  const phone = matchMedia('(max-width:899px)'), home = otherSongs.parentElement;
  const place = () => phone.matches ? document.getElementById('behind').after(otherSongs) : home.append(otherSongs);
  phone.addEventListener('change', place); place();
}
