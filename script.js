const $ = s => document.querySelector(s), C = CONFIG;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, parent, text = '', cls = '') => {
  const e = document.createElement(tag);
  e.textContent = text; e.className = cls; parent.append(e);
  return e;
};
const show = (...nodes) => { $('#content').replaceChildren(...nodes); $('#box').showModal(); };
const note = text => { const p = document.createElement('p'); p.textContent = text; return p; };

document.title = C.title;
$('.name').textContent = 'For ' + C.herName;
$('#final').textContent = C.finalLine;

C.reasons.forEach(([front, back]) => {
  const b = el('button', $('#cards'), '', 'card');
  el('span', b, front); el('span', b, back).setAttribute('aria-hidden', 'true');
  b.setAttribute('aria-pressed', 'false');
  b.onclick = () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', on);
    [...b.children].forEach((s, i) => s.setAttribute('aria-hidden', i === 0 ? on : !on));
  };
});

C.photos.forEach(([src, caption]) => {
  const f = el('figure', $('#photos')), b = el('button', f);
  el('span', b, 'Your photo here');
  const img = el('img', b);
  img.alt = caption; img.loading = 'lazy'; img.onerror = () => img.remove(); img.src = src;
  el('figcaption', f, caption);
  b.onclick = () => { if (img.isConnected) show(img.cloneNode(), note(caption)); };
});

C.openWhen.forEach(([when, message]) => {
  const b = el('button', $('#envelopes'), 'Open when ' + when, 'env');
  b.onclick = () => {
    b.classList.add('open');
    setTimeout(() => show(note(message)), calm ? 0 : 650);
    $('#box').addEventListener('close', () => b.classList.remove('open'), { once: true });
  };
});

C.songs.forEach(([title, artist, link, why]) => {
  const d = el('div', $('#songs'), '', 'song');
  el('h3', d, title); el('p', d, artist); el('p', d, why, 'hand');
  if (/^https:\/\//.test(link)) {
    const a = el('a', d, 'Listen', 'link');
    a.href = link; a.target = '_blank'; a.rel = 'noopener';
  } else el('small', d, link);
});

C.future.forEach(w => el('li', $('#wishes'), w));

const points = $('#lines').getAttribute('points').split(' ');
points.forEach((p, i) => {
  const [x, y] = p.split(',');
  const b = el('button', $('#constellation'), '✦');
  b.style.left = x + '%'; b.style.top = y + '%';
  b.setAttribute('aria-label', 'Star ' + (i + 1));
  b.onclick = () => {
    b.classList.add('lit');
    if (document.querySelectorAll('.lit').length === points.length) {
      $('#constellation').classList.add('done');
      $('#secret').textContent = C.constellationSecret;
    }
  };
});

let last = -1;
$('#random').onclick = () => {
  let i;
  do i = Math.floor(Math.random() * C.reasons.length); while (i === last && C.reasons.length > 1);
  last = i;
  $('#reason').textContent = C.reasons[i][1];
};
$('#hidden').onclick = () => show(note(C.hiddenSecret));

let typed = false;
function typeLetter() {
  if (typed) return;
  typed = true;
  const chars = Array.from(C.letter), out = $('#typed');
  let n = calm ? chars.length : 0;
  $('.paper').onclick = () => n = chars.length;   // tap to skip
  (function step() {
    out.textContent = chars.slice(0, n).join('');
    if (n++ < chars.length) setTimeout(step, 35);
    else $('#sign').textContent = C.signature;
  })();
}

function go(id) {
  document.querySelectorAll('main section').forEach(s => s.hidden = s.id !== id);
  document.querySelectorAll('nav button').forEach(b =>
    b.dataset.go === id ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  scrollTo(0, 0);
  if (id === 'message') typeLetter();
}
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));

$('#enter').onclick = () => {
  $('#intro').classList.add('leave');
  setTimeout(() => {
    $('#intro').hidden = true;
    $('main').hidden = $('nav').hidden = $('#sound').hidden = false;
    go('message');
  }, calm ? 0 : 1000);
};

const audio = $('#audio'), sound = $('#sound');
audio.src = C.music;
sound.onclick = () => {
  if (audio.paused) audio.play().catch(() => sound.textContent = 'No music file yet');
  else audio.pause();
};
audio.onplay = () => { sound.textContent = 'Pause music'; sound.setAttribute('aria-pressed', 'true'); };
audio.onpause = () => { sound.textContent = 'Play music'; sound.setAttribute('aria-pressed', 'false'); };

// Sky: twinkling stars, painterly swirls and shooting stars
const cv = $('#sky'), g = cv.getContext('2d');
let W, H, stars, strokes, shot;
function size() {
  W = cv.width = innerWidth; H = cv.height = innerHeight;
  stars = Array.from({ length: 110 }, () => [Math.random() * W, Math.random() * H, Math.random() * 1.6 + .3, Math.random() * 7]);
  strokes = [];
  [[.2, .18], [.82, .42], [.3, .8]].forEach(([x, y]) => {
    for (let i = 0; i < 45; i++) strokes.push([x * W, y * H, 12 + i * 2.2, Math.random() * 7]);
  });
}
function draw(t) {
  g.clearRect(0, 0, W, H);
  g.lineWidth = 2; g.lineCap = 'round';
  strokes.forEach(([x, y, r, a], i) => {
    g.strokeStyle = i % 6 ? 'rgba(185,168,232,.13)' : 'rgba(246,220,166,.2)';
    g.beginPath(); g.ellipse(x, y, r, r * .6, 0, a + t / 9000, a + t / 9000 + .5); g.stroke();
  });
  g.fillStyle = '#fff';
  stars.forEach(([x, y, r, p]) => {
    g.globalAlpha = .45 + .4 * Math.sin(t / 900 + p);
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  });
  g.globalAlpha = 1;
  if (!shot && !calm && Math.random() < .003) shot = [Math.random() * W, Math.random() * H * .4, 0];
  if (shot) {
    const [x, y, k] = shot;
    g.strokeStyle = `rgba(255,255,255,${1 - k / 50})`;
    g.beginPath(); g.moveTo(x + k * 6, y + k * 3); g.lineTo(x + k * 6 - 60, y + k * 3 - 30); g.stroke();
    if (++shot[2] > 50) shot = null;
  }
  if (!calm) requestAnimationFrame(draw);
}
size(); draw(0);
addEventListener('resize', () => { if (innerWidth !== W) { size(); if (calm) draw(0); } });

for (let i = 0; i < 12; i++) {
  const p = el('span', $('#petals'), '', 'petal');
  p.style.left = Math.random() * 100 + '%';
  p.style.animationDuration = 10 + Math.random() * 10 + 's';
  p.style.animationDelay = -Math.random() * 20 + 's';
}
