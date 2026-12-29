{
  const $ = i => document.getElementById(i), view = $('view'), cx = view.getContext('2d'), CH = [['b', '#0000ff', '파랑 필터', '#5b8cff'], ['g', '#00ff00', '초록 필터', '#5bd06a'], ['r', '#ff0000', '빨강 필터', '#ff6a5b']], calm = matchMedia('(prefers-reduced-motion: reduce)');
  let k = 0, P = PHOTOS[0], im = {}, t = 1, raf = 0, flip = -1, timer = 0, spot = [.5, .5], tok = 0; const store = {};
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  // 흑백 한 칸을 그 필터의 색으로 물들인 그림
  const tint = (i, col) => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return c; };
  const get = p => store[p.id] ??= Promise.all(CH.map(([c]) => load(`photos/${p.id}_${c}.jpg`))).then(a => { const o = { gray: a, tint: a.map((i, n) => tint(i, CH[n][1])) }, c = document.createElement('canvas'); c.width = p.w; c.height = p.h; const g = c.getContext('2d'); g.globalCompositeOperation = 'lighter'; o.tint.forEach(q => g.drawImage(q, 0, 0)); o.color = c; return o; });
  const ease = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2, part = (a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  // t=0은 유리 원판 그대로(세 칸이 세로로), 가운데에서 색으로 물들고, 1이면 한 장으로 포개진다
  function draw() {
    if (!im.gray) return; const W = view.width, H = view.height; cx.globalCompositeOperation = 'source-over'; cx.fillStyle = '#171310'; cx.fillRect(0, 0, W, H);
    if (flip >= 0) return cx.drawImage(im.gray[flip], 0, 0, W, H); if (t >= 1) return cx.drawImage(im.color, 0, 0, W, H);
    const s = 1 / 3.06, col = part(.08, .38); for (let n = 0; n < 3; n++) { const m = ease(part(.3 + n * .05, .84 + n * .08)), w = W * (s + (1 - s) * m), h = H * (s + (1 - s) * m), x0 = (W - W * s) / 2, y0 = H * (n + .5) / 3 - H * s / 2, x = x0 * (1 - m), y = y0 * (1 - m); cx.globalCompositeOperation = 'lighter'; if (col < 1) { cx.globalAlpha = 1 - col; cx.drawImage(im.gray[n], x, y, w, h); } if (col > 0) { cx.globalAlpha = col; cx.drawImage(im.tint[n], x, y, w, h); } cx.globalAlpha = 1; }
  }
  // 누른 곳을 네 칸으로 크게
  function lens() { if (!im.gray) return; const z = .17, sw = P.w * z, sh = sw * .82, x = Math.min(P.w - sw, Math.max(0, spot[0] * P.w - sw / 2)), y = Math.min(P.h - sh, Math.max(0, spot[1] * P.h - sh / 2)); [...$('four').querySelectorAll('canvas')].forEach((c, n) => { c.width = 420; c.height = 344; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(n < 3 ? im.gray[n] : im.color, x, y, sw, sh, 0, 0, 420, 344); }); }
  const say = s => { $('say').textContent = s; }, stop = () => { cancelAnimationFrame(raf); raf = 0; clearInterval(timer); timer = 0; flip = -1; $('flip').setAttribute('aria-pressed', 'false'); };
  const line = () => t >= 1 ? '세 장을 겹친 색입니다. 덧칠은 하지 않았습니다.' : t <= .02 ? '유리 원판에는 흑백 세 칸이 위에서부터 파랑, 초록, 빨강 필터로 찍혀 있습니다.' : '칸마다 제 필터의 색을 입혀 포개는 중입니다.';
  async function show(i, play) { stop(); k = i; P = PHOTOS[i]; const me = ++tok; document.querySelectorAll('#list button').forEach((b, n) => b.setAttribute('aria-pressed', n === i)); $('name').textContent = P.t; $('where').textContent = `${P.at}, ${P.y}`; $('src').innerHTML = `이 사진: 미국 의회도서관 프로쿠딘고르스키 컬렉션, <a href="https://hdl.loc.gov/loc.pnp/prok.${P.id}">LC-DIG-prok-${P.id}</a>`; view.width = P.w; view.height = P.h; view.style.setProperty('--r', P.w / P.h); spot = P.spot.slice(0, 2); im = {}; say('사진을 여는 중입니다'); try { const o = await get(P); if (me !== tok) return; im = o; } catch { return say('사진을 열지 못했습니다. 다른 사진을 골라 주십시오.'); } if (play && !calm.matches) bloom(); else { t = 1; $('mix').value = 1000; draw(); say(line()); } lens(); window.__ready = (window.__ready || 0) + 1; }
  function bloom() { stop(); t = 0; let t0 = 0; const go = n => { if (!t0) t0 = n; t = Math.min(1, (n - t0 - 500) / 4200); if (t < 0) t = 0; $('mix').value = t * 1000; draw(); say(line()); raf = t < 1 ? requestAnimationFrame(go) : 0; }; raf = requestAnimationFrame(go); }
  $('mix').oninput = e => { stop(); t = e.target.value / 1000; draw(); say(line()); }; $('play').onclick = bloom;
  $('flip').onclick = () => { if (flip >= 0) { stop(); t = 1; $('mix').value = 1000; draw(); return say(line()); } stop(); flip = 0; $('flip').setAttribute('aria-pressed', 'true'); const go = () => { draw(); say(`${CH[flip][2]}로 찍은 장입니다. 움직인 곳을 찾아보십시오.`); }; go(); timer = setInterval(() => { flip = (flip + 1) % 3; go(); }, calm.matches ? 1600 : 650); };
  view.onclick = e => { const b = view.getBoundingClientRect(); spot = [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; lens(); if (innerWidth < 900) $('lens').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' }); };
  $('four').innerHTML = [...CH.map(c => [c[2], c[3]]), ['겹친 색', '#fff']].map(([n, c]) => `<figure><canvas role="img" aria-label="${n}"></canvas><figcaption><i style="background:${c}"></i>${n}</figcaption></figure>`).join('');
  $('list').innerHTML = PHOTOS.map((p, i) => `<button type="button" data-i="${i}"><canvas width="256" height="208"></canvas>${p.t}</button>`).join(''); $('list').onclick = e => { const b = e.target.closest('button'); if (b) { show(+b.dataset.i, true); scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); } };
  // 작은 그림은 큰 사진을 연 뒤 하나씩
  show(0, true).then(async () => { for (const [i, p] of PHOTOS.entries()) { try { const o = await get(p), c = document.querySelector(`#list [data-i="${i}"] canvas`), s = Math.max(256 / p.w, 208 / p.h); c.getContext('2d').drawImage(o.color, (256 - p.w * s) / 2, (208 - p.h * s) / 2, p.w * s, p.h * s); } catch { } } window.__thumbs = 1; });
  window.__s = () => ({ k, t, flip, spot });
}
