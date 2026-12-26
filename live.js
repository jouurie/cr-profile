/* 채린 사이트의 SVG와 움직임. 글과 주소는 바꾸지 않고 화면에 있는 물건에 반응만 더한다. */
(() => {
  'use strict';
  if (window.CR_FRAME_SHELL) return;
  const NS = 'http://www.w3.org/2000/svg';
  const root = document.documentElement, body = document.body;
  const $ = (s, h = document) => h.querySelector(s), $$ = (s, h = document) => [...h.querySelectorAll(s)];
  const BALL = '<g class="lv-yarn"><circle r="9"/><path d="M-8-3C-3-7 4-7 8-3M-9 2C-3-3 4-3 9 2M-7 6C-3 2 3 2 7 6M-3-8C2-3 3 3 0 9"/></g>';
  root.classList.add('live');

  function svg(tag, attrs = {}, ...kids) {
    const node = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    node.append(...kids);
    return node;
  }
  function draw(viewBox, markup, cls) {
    const node = svg('svg', { viewBox, class: cls, 'aria-hidden': 'true', focusable: 'false' });
    node.innerHTML = markup;
    return node;
  }
  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  /* 움직이는 중에도 원래 자리를 잰다. */
  function flat(node, host) {
    let x = 0, y = 0;
    for (let n = node; n && n !== host; n = n.offsetParent) {
      x += n.offsetLeft; y += n.offsetTop;
      for (let k = n.parentElement; k && k !== n.offsetParent; k = k.parentElement) { x -= k.scrollLeft; y -= k.scrollTop; }
      if (n.offsetParent && n.offsetParent !== host) { x += n.offsetParent.clientLeft - n.offsetParent.scrollLeft; y += n.offsetParent.clientTop - n.offsetParent.scrollTop; }
    }
    return { left: x + host.clientLeft, top: y + host.clientTop, width: node.offsetWidth, height: node.offsetHeight, right: x + host.clientLeft + node.offsetWidth, bottom: y + host.clientTop + node.offsetHeight };
  }
  const replay = (node, cls) => { node.classList.remove(cls); void node.getBoundingClientRect(); node.classList.add(cls); };

  /* 화면에 들어올 때 한 번 움직인다. 들어오기 전에도 내용은 숨기지 않는다. */
  const seen = new IntersectionObserver(list => list.forEach(item => {
    if (!item.isIntersecting) return;
    seen.unobserve(item.target);
    item.target.classList.add('live-in');
  }), { rootMargin: '0px 0px -8% 0px' });
  const enter = (nodes, step = 0) => nodes.forEach((node, i) => {
    node.style.setProperty('--live-wait', Math.min(i * step, 420) + 'ms');
    node.classList.add('live-enter');
    seen.observe(node);
  });

  /* 구역 제목: 제목에서 털실이 풀려 나가며 뜨개코가 이어진다. */
  function pulseLine(heading) {
    if (heading.querySelector('.live-line')) return;
    const line = svg('path', { class: 'live-line-base', pathLength: '1' });
    const art = svg('svg', { class: 'live-line', 'aria-hidden': 'true', focusable: 'false' }, line);
    const ball = draw('-10 -10 20 20', BALL, 'live-ball');
    const track = el('span', 'live-track'); track.setAttribute('aria-hidden', 'true');
    track.append(art, ball); heading.append(track);
    const lay = () => {
      const w = Math.round(track.clientWidth);
      if (!w) return;
      let d = 'M0 21', x = 0;
      while (x + 44 < w) { d += 'c10 0 15-11 7-11s-4 11 13 11'; x += 20; }
      d += `L${w - 12} 21`;
      art.setAttribute('viewBox', `0 0 ${w} 30`); line.setAttribute('d', d);
    };
    new ResizeObserver(lay).observe(track);
    lay();
    seen.observe(heading);
    heading.addEventListener('pointerenter', () => { if (heading.classList.contains('live-in')) replay(heading, 'live-in'); });
  }

  /* 메인 거실: 조명, 털실 바구니, 찻잔, 가방이 각각 반응한다. 조명은 원래 있던 밤 전환을 그대로 쓴다. */
  function entrance() {
    const scene = $('.page-index .scene'), photo = scene && $(':scope > img', scene), open = $('#door-open'), hero = $('#intro');
    if (!photo || !open) return;
    const W = 1816, H = 866, stage = el('div', 'live-stage');
    const windows = [[1196, 262], [1212, 290], [1250, 236], [1262, 262], [1250, 292], [1328, 214], [1344, 238], [1330, 268], [1362, 262], [1452, 278], [1560, 220], [1572, 250], [1558, 282], [1660, 250], [1674, 276], [1744, 178], [1758, 210], [1744, 240], [1772, 252]];
    const air = draw(`0 0 ${W} ${H}`, `
      <defs><radialGradient id="lv-warm"><stop stop-color="#fff0c4" stop-opacity=".95"/><stop offset=".4" stop-color="#ffd98f" stop-opacity=".45"/><stop offset="1" stop-color="#ffd98f" stop-opacity="0"/></radialGradient></defs>
      <path class="lv-beam" d="M826 258h104l170 352H610z"/>
      <circle class="lv-glow" cx="876" cy="214" r="190" fill="url(#lv-warm)"/>
      <circle class="lv-glow lv-glow-table" cx="1187" cy="160" r="150" fill="url(#lv-warm)"/>
      <g class="lv-city">${windows.map(([x, y], i) => `<path style="--i:${i % 7}" d="M${x} ${y}h9v11h-9z"/>`).join('')}</g>
      <path class="lv-plane" pathLength="100" d="M1190 120 1800 66"/>
      <g class="lv-steam"><path style="--i:0" d="M924 588c-16-22 14-32 0-56s12-30 2-50"/><path style="--i:1" d="M944 586c-14-20 12-34 0-54s10-28 2-44"/><path style="--i:2" d="M1030 588c-16-22 14-32 0-56s12-30 2-50"/><path style="--i:3" d="M1050 586c-14-20 12-34 0-54s10-28 2-44"/></g>
      <path class="lv-cup-heart" pathLength="1" d="M936 580C900 530 930 480 962 476c16-2 24 12 26 26 2-14 12-28 28-26 32 4 60 54 24 104"/>
      <path class="lv-wool" pathLength="1" d="M96 190C130 130 200 170 210 300S250 392 330 398 560 384 600 420 640 560 760 584 800 626 868 634"/>
      <g class="lv-roller">${BALL}</g>
      <g class="lv-charm"><path d="M1632 498c-4 10-5 16-4 24"/><path d="M1628 522c8-8 18 0 12 9 10 3 7 16-3 14 0 10-14 11-16 1-9 4-15-8-6-13-7-7 4-18 13-11z"/><circle cx="1628" cy="535" r="5"/></g>
      <g class="lv-booked"><path d="M1594 300h112a10 10 0 0 1 10 10v84a10 10 0 0 1-10 10h-40l-16 22-16-22h-40a10 10 0 0 1-10-10v-84a10 10 0 0 1 10-10z"/><path d="M1618 324h64v56h-64zM1618 340h64M1634 316v14M1666 316v14"/><path class="lv-check" pathLength="1" d="M1634 360l12 11 22-22"/></g>`, 'live-air');
    const spot = (cls, label, x, y, w, h) => {
      const b = el('button', 'live-spot ' + cls); b.type = 'button'; b.setAttribute('aria-label', label); b.title = label;
      b.append(draw('0 0 40 40', '<circle class="lv-ring" cx="20" cy="20" r="8"/><circle class="lv-dot" cx="20" cy="20" r="4"/>', 'live-mark'));
      Object.assign(b.style, { left: x / W * 100 + '%', top: y / H * 100 + '%', width: w / W * 100 + '%', height: h / H * 100 + '%' }); return b;
    };
    const lamp = spot('live-lamp', '거실 조명 바꾸기', 816, 162, 120, 102), wool = spot('live-wool', '털실 굴리기', 30, 150, 124, 100);
    const cups = spot('live-cups', '찻잔 건드리기', 900, 582, 180, 86), bag = spot('live-bag', '가방 열어 보기', 1596, 414, 146, 160);
    stage.append(air, lamp, wool, cups, bag);
    photo.after(stage);
    const spots = [lamp, wool, cups, bag];
    const place = () => {
      const w = photo.clientWidth, h = photo.clientHeight;
      if (!w || !h) return;
      const s = Math.max(w / W, h / H), pos = getComputedStyle(photo).objectPosition.split(' ').map(v => parseFloat(v) / 100);
      const left = -(w - W * s) * pos[0], top = -(h - H * s) * pos[1];
      Object.assign(stage.style, { width: W * s + 'px', height: H * s + 'px', left: photo.offsetLeft - left + 'px', top: photo.offsetTop - top + 'px' });
      stage.style.setProperty('--live-scale', s);
      stage.style.clipPath = `inset(${top}px ${Math.max(0, W * s - w - left)}px ${Math.max(0, H * s - h - top)}px ${left}px)`;
      spots.forEach(b => { const x = b.offsetLeft + b.offsetWidth / 2 - left, y = b.offsetTop + b.offsetHeight / 2 - top; b.hidden = x < 0 || y < 0 || x > w || y > h; });
    };
    new ResizeObserver(place).observe(photo);
    photo.addEventListener('load', place); place();

    const warm = on => () => stage.classList.toggle('is-warm', on);
    open.addEventListener('pointerenter', warm(true)); open.addEventListener('pointerleave', warm(false));
    open.addEventListener('focus', warm(true)); open.addEventListener('blur', warm(false));
    const sync = () => stage.classList.toggle('is-open', hero.classList.contains('is-choosing'));
    new MutationObserver(sync).observe(hero, { attributes: true, attributeFilter: ['class'] }); sync();
    const light = () => lamp.setAttribute('aria-pressed', String(root.dataset.mode === 'honest'));
    new MutationObserver(light).observe(root, { attributes: true, attributeFilter: ['data-mode'] }); light();
    lamp.addEventListener('click', () => $('[data-exe-toggle]')?.click());
    wool.addEventListener('click', () => replay(stage, 'is-rolling'));
    cups.addEventListener('click', () => replay(stage, 'is-brewing'));
    bag.addEventListener('click', () => replay(stage, 'is-booking'));
    stage.addEventListener('animationend', event => {
      const done = { 'lv-unwind': 'is-rolling', 'lv-heart': 'is-brewing', 'lv-book': 'is-booking' }[event.animationName];
      if (done) stage.classList.remove(done);
    });
  }

  /* 사진은 커서를 따라 기운다. */
  function tilt(node, max = 7) {
    if (!node || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    node.classList.add('live-tilt');
    node.addEventListener('pointermove', event => {
      const r = node.getBoundingClientRect();
      node.style.setProperty('--tilt-y', ((event.clientX - r.left) / r.width - .5) * 2 * max + 'deg');
      node.style.setProperty('--tilt-x', -((event.clientY - r.top) / r.height - .5) * 2 * max + 'deg');
      node.style.setProperty('--shine', (event.clientX - r.left) / r.width * 100 + '%');
    }, { passive: true });
    node.addEventListener('pointerleave', () => { node.style.removeProperty('--tilt-x'); node.style.removeProperty('--tilt-y'); });
  }

  /* 세계관: 거리에는 잎이 지고 새가 지나가며, 소재마다 그 장면의 물건이 그려진다. */
  const CUES = {
    '호텔_라운지': '<path d="M6 40h36M12 40V24h24v16M10 24h28M24 24v-6"/><path class="lv-accent" d="M12 18a12 12 0 0 1 24 0zM24 6V3"/>',
    '여행_예약': '<path d="M9 16h30v26H9zM17 16V9h14v7M15 42v3M33 42v3"/><path class="lv-accent" d="M17 29l5 5 10-10"/>',
    '채린의_집': '<path d="M5 24 24 7l19 17M10 20v22h28V20"/><path class="lv-accent" d="M17 32h11v6a3 3 0 0 1-3 3h-5a3 3 0 0 1-3-3zM28 33h4v5h-4M20 28v-3M25 28v-3"/>',
    '가족_행사': '<path d="M6 12h36v26H6zM6 13l18 13 18-13"/><path class="lv-accent" d="M18 33a5 5 0 1 0 10 0 5 5 0 0 0-10 0zM24 33a5 5 0 1 0 10 0 5 5 0 0 0-10 0z"/>',
    '피팅': '<path d="M24 14c-5-4 1-10 4-6 1 3-4 4-4 8L6 30h36L24 16"/><path class="lv-accent" d="M14 30v12h20V30"/>',
    '뜨개질_공방': '<path d="M10 28a13 13 0 1 0 26 0 13 13 0 0 0-26 0zM13 21c8-3 15 0 21 8M11 29c7-4 14-1 19 7M20 16c6 5 8 14 5 24"/><path class="lv-accent" d="M30 18 42 5M34 22 45 11"/>',
    '이결과_도겸의_연락': '<path d="M5 9h24v15H16l-6 6v-6H5z"/><path class="lv-accent" d="M20 28v5h12l6 6v-6h5V19H33"/>',
    '목격과_사진': '<path d="M6 14h9l3-5h12l3 5h9v25H6z"/><path class="lv-accent" d="M16 26a8 8 0 1 0 16 0 8 8 0 0 0-16 0z"/>'
  };
  function world() {
    const view = $('.world-stage .world-panorama');
    if (view) {
      const leaves = [[520, 60], [600, 170], [700, 60], [780, 150], [880, 90], [960, 110], [1400, 180], [1450, 60], [1560, 40], [1700, 60]];
      view.append(draw('0 0 1816 605', `
        <defs><radialGradient id="lv-lamp"><stop stop-color="#fff6d8" stop-opacity=".95"/><stop offset=".4" stop-color="#ffe2a3" stop-opacity=".5"/><stop offset="1" stop-color="#ffe2a3" stop-opacity="0"/></radialGradient></defs>
        <g class="lv-lamps">${[[78, 26, 70], [206, 85, 54], [308, 131, 46], [426, 188, 38], [1736, 246, 90], [387, 284, 60]].map(([x, y, r], i) => `<circle style="--i:${i}" cx="${x}" cy="${y}" r="${r}" fill="url(#lv-lamp)"/>`).join('')}</g>
        <g class="lv-birds">${[[0, 0], [46, 22], [84, -8]].map(([x, y], i) => `<path style="--i:${i}" d="M${x} ${y}q9-10 17 0q9-10 17 0"/>`).join('')}</g>
        <g class="lv-leaves">${leaves.map(([x, y], i) => `<path style="--i:${i};--drift:${i % 2 ? -70 : 90}px" d="M${x} ${y}c8-10 20-9 24 0-9 8-18 8-24 0z"/>`).join('')}</g>`, 'live-view'));
      $('.live-view', view).setAttribute('preserveAspectRatio', 'xMidYMid slice');
      view.classList.add('has-live');
    }
    $$('.world-cue-file').forEach(button => {
      const art = CUES[button.textContent.trim().replace(/\.[a-z]+$/, '').replace(/\s+/g, '_')], host = $('.world-cue-icon', button);
      if (!art || !host) return;
      const icon = draw('0 0 48 48', art, 'live-cue');
      $$('path', icon).forEach(p => p.setAttribute('pathLength', '1'));
      host.replaceChildren(icon); host.classList.add('has-live');
      button.addEventListener('pointerenter', () => replay(icon, 'is-again'));
      button.addEventListener('click', () => replay(icon, 'is-again'));
    });
    const FILES = {
      '채린의 집': '<path d="M7 40V22a4 4 0 0 1 8 0v7h18v-7a4 4 0 0 1 8 0v18zM12 40v4M36 40v4"/><path class="lv-accent" d="M15 29V16a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v13z"/>',
      '유예 기간': '<path d="M12 4h24M12 44h24M15 4c0 12 18 16 18 40M33 4c0 12-18 16-18 40"/><path class="lv-accent" d="M18 40c2-6 10-6 12 0z"/>',
      '뜨개질': '<path d="M9 28a14 14 0 1 0 28 0 14 14 0 0 0-28 0zM12 21c9-3 16 0 22 8M10 29c8-4 15-1 20 7M20 15c6 5 8 15 5 26"/><path class="lv-accent" d="M31 17 43 4M35 21 46 10"/>',
      '계약 약혼': '<path d="M9 4h22l8 8v32H9zM15 15h12M15 22h18"/><path class="lv-accent" d="M15 35a6 6 0 1 0 12 0 6 6 0 0 0-12 0zM23 35a6 6 0 1 0 12 0 6 6 0 0 0-12 0z"/>',
      '위장 연애': '<path d="M5 12c12 5 26 5 38 0 0 18-6 28-19 28S5 30 5 12zM18 32c4 3 8 3 12 0"/><path class="lv-accent" d="M12 21c3-3 7-3 9 1M27 22c2-4 6-4 9-1"/>',
      '소꿉친구': '<path d="M8 42V25a8 8 0 0 1 16 0v17M24 42V25a8 8 0 0 1 16 0v17M10 11a6 6 0 1 0 12 0 6 6 0 0 0-12 0zM26 11a6 6 0 1 0 12 0 6 6 0 0 0-12 0z"/><path class="lv-accent" d="M18 34q6 5 12 0"/>'
    };
    $$('.world-file > h3').forEach(head => {
      const art = FILES[head.textContent.trim()];
      if (!art) return;
      const icon = draw('0 0 48 48', art, 'live-file');
      $$('path', icon).forEach(p => p.setAttribute('pathLength', '1'));
      const hold = () => { if (icon.parentNode !== head) head.append(icon); };
      new MutationObserver(hold).observe(head, { childList: true }); hold();
    });
    enter($$('.world-cue-file'), 50);
    enter($$('.world-file'), 90);
  }

  /* 주변 인물: 고른 이름과 인물 카드가 털실 한 가닥으로 이어진다. */
  function people() {
    const browser = $('.npc-reader-browser'), card = $('#npc-detail');
    if (!browser || !card) return;
    const line = svg('path', { class: 'lv-thread', pathLength: '1' }), knot = svg('g', { class: 'lv-knot' }); knot.innerHTML = BALL;
    const art = svg('svg', { class: 'live-thread', 'aria-hidden': 'true', focusable: 'false' }, line, knot);
    browser.append(art);
    let last = null;
    const lay = () => {
      const pick = $('.npc-directory-choice[aria-pressed="true"]', browser), b = { left: 0, top: 0, width: browser.offsetWidth, height: browser.offsetHeight }, c = flat(card, browser);
      const p = pick && flat(pick, browser);
      if (!p || !p.width || c.top > p.bottom) { art.style.display = 'none'; return; }
      art.style.display = '';
      art.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`);
      const name = flat($('.npc-tree-name', pick), browser);
      const x1 = name.right - b.left + 4, y1 = p.top + p.height / 2 - b.top, x2 = c.left - b.left + parseFloat(getComputedStyle(card).paddingLeft) + 2, y2 = Math.min(c.top - b.top + 46, b.height - 20), mid = (x2 - x1) / 2;
      line.setAttribute('d', `M${x1} ${y1}C${x1 + mid} ${y1 + 26} ${x2 - mid} ${y2 - 26} ${x2} ${y2}`);
      knot.setAttribute('transform', `translate(${x2} ${y2})`);
      if (last !== pick) { last = pick; replay(art, 'is-drawn'); }
    };
    new MutationObserver(lay).observe(browser, { subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'aria-expanded'] });
    new ResizeObserver(lay).observe(browser);
    lay();
  }

  /* 도입부: 장면을 고르면 그림이 고른 쪽으로 넘어간다. */
  function film() {
    const reel = $('.page-starts .film'), picture = $('.scene-media');
    if (!reel || !picture) return;
    let now = null;
    const roll = () => {
      const at = $$('.scene-choice').findIndex(b => b.getAttribute('aria-pressed') === 'true');
      if (at === now) return;
      if (now !== null) { picture.style.setProperty('--from', at < now ? '-38%' : '38%'); replay(picture, 'live-roll'); }
      now = at;
    };
    new MutationObserver(roll).observe(reel, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
    roll();
    enter($$('.scene-choice'), 55);
  }

  /* 플레이리스트: 곡을 고르면 음반이 튕기듯 돌고, 고른 곡 옆에 음파가 뛴다. */
  function tape() {
    const holder = $('.cr-cd-deck');
    if (!holder) return;
    holder.classList.add('live-disc');
    holder.append(draw('0 0 60 110', '<path d="M46 12a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM46 26v36L26 82"/><path class="lv-accent" d="m30 76-12 8 6 6 10-9z"/>', 'live-arm'));
    const wave = draw('0 0 28 18', [0, 1, 2, 3, 4].map(i => `<path style="--i:${i}" d="M${3 + i * 5.500} 16V${[9, 4, 7, 3, 10][i]}"/>`).join(''), 'live-wave');
    const mark = () => {
      const row = $('#track-list .track-button[aria-pressed="true"],#track-list [aria-current="true"]');
      if (row && wave.parentNode !== row) { row.append(wave); replay(holder, 'is-winding'); }
      holder.classList.toggle('is-playing', $('#track-play')?.getAttribute('aria-pressed') === 'true');
    };
    new MutationObserver(mark).observe($('#playlist'), { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-pressed', 'aria-current'] });
    mark();
    enter($$('#track-list > li'), 35);
  }

  /* 이용 안내: 고른 메뉴를 따라 털실 뭉치가 줄을 타고 굴러간다. */
  function guide() {
    const menu = $('.page-guide #guide-tabs');
    if (!menu) return;
    const heart = draw('-10 -10 20 20', BALL, 'live-heart');
    menu.append(heart);
    let at = null, turn = 0;
    const lay = () => {
      const pick = $('.guide-nav-items [aria-selected="true"]', menu);
      if (!pick) return;
      const m = { left: 0, top: 0, width: menu.offsetWidth }, p = flat(pick, menu), rail = getComputedStyle(menu).borderRightWidth !== '0px';
      heart.style.translate = rail ? `${m.width - 13}px ${p.top - m.top + p.height / 2 - 12}px` : `${p.left - m.left + p.width / 2 - 12}px ${p.top - m.top - 9}px`;
      if (at && at !== pick) { turn += p.top >= flat(at, menu).top ? 360 : -360; heart.style.setProperty('--turn', turn + 'deg'); }
      at = pick;
    };
    new MutationObserver(lay).observe(menu, { subtree: true, attributes: true, attributeFilter: ['aria-selected'] });
    new ResizeObserver(lay).observe(menu);
    lay();
    const panel = $('#guide-panel');
    const tips = () => $$('.play-tip-icon path', panel).forEach(p => p.setAttribute('pathLength', '1'));
    new MutationObserver(tips).observe(panel, { childList: true }); tips();
  }

  function start() {
    $$('main .section-heading').forEach(pulseLine);
    entrance(); tilt($('.page-index .notebook > figure')); world(); people(); film(); tape(); guide();
    enter($$('.page-index .record-toggle'), 90);
    enter($$('.page-index .tags span:not(.tag-row)'), 30);
  }
  if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
})();
