/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/* 채린 사이트 올림, 누름, 등장, 내용 바뀜 반응. 모든 움직임은 원래 자리에서 끝나고, 멈춘 뒤의 배치와 색은 바꾸지 않는다. */
/* 스크롤 옮기기. 브라우저의 부드러운 넘김은 윈도우 애니메이션이 꺼진 PC에서 툭 튀므로 직접 옮긴다.
   휠, 손가락, 키보드로 움직이면 그 자리에서 멈춘다. */
(() => {
  const glides = new WeakMap();
  function glide(scroller, { top, left }) {
    glides.get(scroller)?.();
    const from = { top: scroller.scrollTop, left: scroller.scrollLeft };
    const within = (value, most, now) => value === undefined ? now : Math.max(0, Math.min(most, value));
    const to = { top: within(top, scroller.scrollHeight - scroller.clientHeight, from.top), left: within(left, scroller.scrollWidth - scroller.clientWidth, from.left) };
    const far = Math.max(Math.abs(to.top - from.top), Math.abs(to.left - from.left));
    if (far < 1) return;
    const { scrollBehavior, scrollSnapType } = scroller.style;
    const move = share => { scroller.scrollTop = from.top + (to.top - from.top) * share; scroller.scrollLeft = from.left + (to.left - from.left) * share; };
    const touches = ['wheel', 'touchstart', 'pointerdown', 'keydown', 'hashchange', 'popstate'];
    const duration = Math.min(760, 340 + far * .15), start = performance.now();
    let next = 0;
    const stop = () => {
      cancelAnimationFrame(next);
      Object.assign(scroller.style, { scrollBehavior, scrollSnapType });
      for (const type of touches) removeEventListener(type, stop, true);
      glides.delete(scroller);
    };
    Object.assign(scroller.style, { scrollBehavior: 'auto', scrollSnapType: 'none' });
    glides.set(scroller, stop);
    for (const type of touches) addEventListener(type, stop, { capture: true, passive: true });
    next = requestAnimationFrame(function step(time) {
      const share = Math.max(0, Math.min(1, (time - start) / duration));
      move(1 - (1 - share) ** 4);
      if (share < 1) next = requestAnimationFrame(step); else stop();
    });
  }
  glide.stop = scroller => glides.get(scroller)?.();
  window.pageGlide = glide;
})();
(() => {
  'use strict';
  const root = document.querySelector('.site-shell'), main = document.querySelector('main'), frame = window.CR_FRAME_SHELL === true;
  if (!root || !Element.prototype.animate) return;
  const $ = (s, h = document) => h.querySelector(s), $$ = (s, h = document) => [...h.querySelectorAll(s)];
  const page = (document.body.className.match(/page-(\w+)/) || [, 'index'])[1];
  const SPRING = 'linear(0,.42 9%,.95 18%,1.2 27%,1.23 32%,1.09 44%,.95 56%,.97 66%,1.015 80%,1)';
  const SOFT = 'cubic-bezier(.202,.801,.253,1)', LAND = 'linear(0,.3 14%,.78 30%,1.07 46%,1.09 54%,1.01 70%,.985 82%,1)';
  const shown = n => { const r = n.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(n).visibility !== 'hidden' && !n.closest('[aria-hidden="true"]'); };

  /* 누르고 스칠 때 그리는 선 */
  const layer = document.createElement('div');
  layer.className = 'tc-layer'; layer.setAttribute('aria-hidden', 'true'); root.append(layer);
  function mark(x, y, w, h, markup, ms) {
    while (layer.childElementCount > 7) layer.firstElementChild.remove();
    layer.insertAdjacentHTML('beforeend', `<svg class="tc-mark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="left:${x}px;top:${y}px" focusable="false">${markup}</svg>`);
    const node = layer.lastElementChild; setTimeout(() => node.remove(), ms); return node;
  }
  /* 채린: 스치면 단추 밑으로 뜨개코가 이어지고, 누르면 털실 뭉치가 튀어나와 굴러간다. */
  const YARN = '<circle class="tc-yarn" r="9"/><path d="M-8-3C-3-7 4-7 8-3M-9 2C-3-3 4-3 9 2M-7 6C-3 2 3 2 7 6"/>';
  const knit = w => { let d = 'M0 0', x = 0; while (x + 34 < w) { d += 'c10 0 15-11 7-11s-4 11 13 11'; x += 20; } return d + `H${w}`; };
  function trace(r, x) {
    const w = Math.min(Math.max(r.width, 70), 190), left = Math.max(r.left, Math.min(x - w / 2, r.right - w));
    mark(left, r.bottom + 9, w, 1, `<path class="tc-knit" pathLength="1" d="${knit(w)}"/><g class="tc-ball tc-small" style="--to:${w}px">${YARN}</g>`, 860);
  }
  let side = 1;
  function burst(x, y) {
    side = x + 140 > innerWidth ? -1 : x < 140 ? 1 : -side;
    mark(x, y, 1, 1, `<g style="scale:${side} 1"><path class="tc-knit tc-far" pathLength="1" d="M0 0C10-52 46-56 58-14c5 18-4 30-14 24s2-26 22-18 26 26 54 26"/><g class="tc-throw">${YARN}</g></g>`, 1100);
  }
  /* 원래 모양 위에 잠깐 자세를 얹고, 손을 떼면 용수철처럼 돌아온다. */
  const held = new Map();
  const nums = (value, unit) => value === 'none' ? [] : value.split(' ').map(v => v.endsWith('%') ? v : parseFloat(v) + unit);
  function rest(node) {
    const c = getComputedStyle(node), t = nums(c.translate, 'px'), r = c.rotate === 'none' ? '0deg' : c.rotate, s = c.scale === 'none' ? [1] : c.scale.split(' ').map(Number);
    const m = c.transform === 'none' ? { e: 0, f: 0 } : new DOMMatrix(c.transform);
    return { x: t[0] || '0px', y: t[1] || '0px', r: /^[-\d.]+deg$/.test(r) ? r : '0deg', s, e: m.e, f: m.f };
  }
  const now = node => { const c = getComputedStyle(node); return { translate: c.translate === 'none' ? '0px 0px' : c.translate, rotate: c.rotate === 'none' ? '0deg' : c.rotate, scale: c.scale === 'none' ? '1' : c.scale }; };
  const put = (b, p) => ({ translate: `calc(${b.x} + ${(p.x || 0) - b.e * ((p.s || 1) - 1)}px) calc(${b.y} + ${(p.y || 0) - b.f * ((p.s || 1) - 1)}px)`, rotate: `calc(${b.r} + ${p.r || 0}deg)`, scale: b.s.map(v => v * (p.s || 1)).join(' ') });
  function pose(node, p, ms, easing) {
    let h = held.get(node);
    if (!h) { h = { base: rest(node) }; held.set(node, h); }
    const from = now(node), old = h.anim;
    h.anim = node.animate([from, put(h.base, p)], { duration: ms, easing, fill: 'forwards' });
    old?.cancel();
  }
  function relax(node, ms = 260, easing = SOFT) {
    const h = held.get(node);
    if (!h) return;
    const from = now(node); h.anim?.cancel(); held.delete(node);
    node.animate([from, put(rest(node), {})], { duration: ms, easing });
  }
  /* 커지거나 기울어도 화면 좌우 끝에 닿지 않게, 남은 여백만큼만 움직인다. */
  function fit(box, p, spare = 12) {
    const s = p.s || 1, left = box.x ?? box.left, w = box.w ?? box.width, h = box.h ?? box.height;
    const grow = Math.max(0, w * (s - 1) / 2) * 1.25 + h / 2 * Math.sin(Math.abs(p.r || 0) * Math.PI / 180) * 1.25 + Math.abs(p.x || 0) * 1.25;
    const k = grow ? Math.max(0, Math.min(1, (Math.min(left, document.documentElement.clientWidth - left - w) - spare) / grow)) : 1;
    return { ...p, x: (p.x || 0) * k, r: (p.r || 0) * k, s: s > 1 ? 1 + (s - 1) * k : s };
  }
  /* 고른 것은 크기를 그대로 두고 밝기만 한 번 뛴다. 상자가 커졌다 줄면 덜그럭거려 눈이 피로하다. */
  function jelly(node) {
    if (!node || !shown(node)) return;
    node.animate([{ filter: 'brightness(1) saturate(1)' }, { filter: 'brightness(1.09) saturate(1.45)', offset: .25 }, { filter: 'brightness(1) saturate(1)' }], { duration: 458, easing: 'ease-out' });
  }

  /* 무엇이 얼마나 움직이는지 */
  const CONTROL = 'button,a[href],summary', SKIP = '.live-spot,.exe-scene-pin,.disclosure-line a';
  const THING = '.tag-row > span,.npc-trait,.npc-note,.ga-item,.setting-metric,.play-ideas li,.play-tip-row,.npc-photo,.world-room-photo,.live-tape,.cr-cd-deck,.exe-surface-note,.exe-tsundere-memo,.world-cue-file,.track-timeline,.brand-heart';
  const LOOK = '.world-panorama,.scene-picture,.scene-media';
  const usable = n => n && !n.matches(':disabled,[aria-disabled="true"]') && !n.closest('[inert]') && getComputedStyle(n).display !== 'inline' && !n.matches(SKIP);
  function findAll(target) {
    const list = [], control = target.closest?.(CONTROL), thing = target.closest?.(THING), look = target.closest?.(LOOK);
    if (usable(control)) list.push(control);
    if (thing && usable(thing) && !(control && control.contains(thing) && control !== thing)) list.push(thing);
    if (look && !control) list.push(look);
    return list;
  }
  function shape(node, box, x, y) {
    const dx = Math.max(-1, Math.min(1, (x - box.x - box.w / 2) / (box.w / 2 || 1))), dy = Math.max(-1, Math.min(1, (y - box.y - box.h / 2) / (box.h / 2 || 1)));
    if (node.matches(LOOK)) return { look: true, x: -dx * box.w * .035, y: -dy * box.h * .035, s: 1.09 };
    if (node.matches('.npc-photo,.world-room-photo,.live-tape,.cr-cd-deck')) return { x: dx * 6, y: dy * 5 - 4, r: dx * 4, s: 1.05 };
    /* 커서 쪽으로 기울어, 가장자리를 짚어도 단추가 커서 밑을 벗어나지 않는다. */
    if (node.matches(CONTROL)) return box.w > 520 ? { x: 16 } : { x: dx * 4, y: -5 + dy * 3 };
    if (box.w > 520) return node.matches(CONTROL) ? { x: 16 } : { y: -5, s: 1.006 };
    if (box.w > 250) return { x: dx * 4, y: -6 + dy * 6, r: dx * 1.2, s: 1.03 };
    return { x: dx * 3, y: -6 + dy * 5, r: dx * 3.5, s: 1.09 };
  }
  const boxOf = node => { const r = node.getBoundingClientRect(); return r.width || !node.matches(LOOK) ? r : $('img', node)?.getBoundingClientRect() || r; };
  const inside = (b, x, y) => x + scrollX >= b.x + scrollX && x <= b.x + b.w && y >= b.y - (scrollY - b.sy) && y <= b.y + b.h - (scrollY - b.sy);
  const over = new Map(); let down = null;
  const parts = node => node.matches(LOOK) ? $$('img,.live-view', node) : node.matches(CONTROL) && node.offsetWidth > 520 && node.children.length ? [...node.children].filter(n => !n.matches('.live-wave')) : [node];
  function lift(node, x, y, ms, easing) {
    const b = over.get(node), seen = shape(node, { ...b, y: b.y - (scrollY - b.sy) }, x, y), p = seen.look || parts(node)[0] !== node ? seen : fit(b, seen);
    parts(node).forEach(n => pose(n, p, ms, easing));
  }
  function drop(node) { over.delete(node); if (down?.nodes.includes(node)) return; parts(node).forEach(n => relax(n)); }
  let wait = 0, last = null;
  function follow() {
    wait = 0;
    const e = last; if (!e || down) return;
    const want = document.contains(e.target) ? findAll(e.target) : [];
    for (const node of [...over.keys()]) if (!node.isConnected) over.delete(node); else if (!want.includes(node) && !(inside(over.get(node), e.clientX, e.clientY) && !want.some(w => w.matches(CONTROL)))) drop(node);
    for (const node of want) {
      if (over.has(node)) { lift(node, e.clientX, e.clientY, 150, 'ease-out'); continue; }
      const r = boxOf(node);
      over.set(node, { x: r.x, y: r.y, w: r.width, h: r.height, sy: scrollY });
      lift(node, e.clientX, e.clientY, node.matches(CONTROL) ? 180 : 420, node.matches(CONTROL) ? SOFT : SPRING);
      if (node.matches(CONTROL) && r.width > 40) trace(r, e.clientX);
    }
  }
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    document.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; last = e; wait ||= requestAnimationFrame(follow); }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { last = null; [...over.keys()].forEach(drop); });
    let hop = null;
    document.addEventListener('pointerover', e => { const g = e.target.closest?.('.go'); if (g && g !== hop) { g.classList.remove('is-pop'); void g.getBoundingClientRect(); g.classList.add('is-pop'); } hop = g; }, { passive: true });
  }

  /* 누름 */
  function release(tap) {
    if (!down) return;
    const { nodes, at, x, y, touch } = down; down = null;
    if (tap && touch) burst(x, y);
    setTimeout(() => {
      nodes.forEach(n => { if (!n.isConnected) return; if (over.has(n) && last) lift(n, last.clientX, last.clientY, 260, SOFT); else parts(n).forEach(k => relax(k)); });
      if (last) wait ||= requestAnimationFrame(follow);
    }, Math.max(0, 100 - (performance.now() - at)));
  }
  addEventListener('pointerdown', e => {
    armed = true;
    if (e.button || !(e.target instanceof Element)) return;
    const nodes = findAll(e.target); if (!nodes.length) return;
    release();
    const box = boxOf(nodes[0]), touch = e.pointerType === 'touch';
    down = { nodes, at: performance.now(), x: e.clientX, y: e.clientY, touch, box, id: e.pointerId };
    nodes.forEach(n => { const w = n.getBoundingClientRect().width; const h = over.get(n), s = n.matches(CONTROL) || !h ? 1 : shape(n, { ...h, y: h.y - (scrollY - h.sy) }, e.clientX, e.clientY).s; if (n.matches(LOOK) && !h) { jelly(n); return; } parts(n).forEach(k => pose(k, w > 520 && n.matches(CONTROL) ? { x: 20 } : { y: 3, s }, 110, SOFT)); });
    /* 줄어든 단추의 가장자리를 눌러도 그 단추가 눌린다. */
    if (!touch && nodes[0].matches(CONTROL)) { try { nodes[0].setPointerCapture(e.pointerId); } catch {} }
    if (!touch) burst(e.clientX, e.clientY);
  }, { capture: true, passive: true });
  addEventListener('pointermove', e => {
    if (!down || down.touch || e.pointerId !== down.id) return;
    const b = down.box, pad = 6;
    if (e.clientX < b.left - pad || e.clientX > b.right + pad || e.clientY < b.top - pad || e.clientY > b.bottom + pad) { try { down.nodes[0].releasePointerCapture(e.pointerId); } catch {} release(); }
  }, { capture: true, passive: true });
  addEventListener('pointerup', () => release(true), { capture: true, passive: true });
  addEventListener('pointercancel', () => release(), { capture: true, passive: true });
  addEventListener('blur', () => release());
  let armed = false;
  addEventListener('keydown', () => { armed = true; }, { capture: true, passive: true });
  document.addEventListener('click', e => { if (e.detail === 0 && e.isTrusted) { const c = e.target.closest?.(CONTROL); if (usable(c)) { const r = c.getBoundingClientRect(); jelly(c); burst(r.x + r.width / 2, r.y + r.height / 2); } } }, { passive: true });
  if (frame || !main) return;

  /* 등장: 쪽마다 다른 소재로 들어온다. */
  const plain = n => getComputedStyle(n).transform === 'none';
  /* 넓은 면은 덜 꺾어서 옆 내용을 덮지 않게 한다. */
  const bend = (n, axis, deg) => { const size = axis === 'Y' ? n.offsetWidth : axis === 'X' ? n.offsetHeight * 2 : 0; return size > 420 ? Math.sign(deg) * Math.max(16, Math.abs(deg) * 420 / size) : deg; };
  const turnIn = (axis, full, origin) => n => { const deg = bend(n, axis, full); return plain(n)
    ? [{ opacity: 0, transform: `perspective(1100px) rotate${axis}(${deg}deg)`, transformOrigin: origin }, { opacity: 1, offset: .3 }, { opacity: 1, transform: `perspective(1100px) rotate${axis}(0deg)`, transformOrigin: origin }]
    : from({ y: -50 })(n); };
  const from = p => n => { const b = rest(n); return [{ ...put(b, p), opacity: 0 }, { opacity: 1, offset: .3 }, { ...put(b, {}), opacity: 1 }]; };
  const big = n => n.getBoundingClientRect().width > 520;
  const ENTER = (n, i) => ({
    index: () => n.matches('span') ? [from({ y: 40, s: .5 })(n), 760, SPRING] : [from({ y: 90, s: .9 })(n), 820, LAND],                    /* 소파에 털썩 앉는다 */
    world: () => [turnIn('Z', i % 2 ? 7 : -7, '50% -120px')(n), 1000, LAND],                                                                                /* 실에 매달려 흔들린다 */
    npc: () => [from({ y: 70, s: big(n) ? .86 : .4, r: big(n) ? 0 : i % 2 ? 10 : -10 })(n), 780, SPRING],                                                    /* 가방에서 꺼낸다 */
    music: () => n.matches('li') ? [from({ x: 170, r: 1.500 })(n), 820, LAND] : [from({ r: -150, s: .4 })(n), 900, LAND],                                    /* 음반이 돌며 들어온다 */
    starts: () => [turnIn('X', -84, '50% 0')(n), 900, LAND],                                                                                                /* 표가 접혔다 펴진다 */
    guide: () => [from({ y: i % 2 ? 54 : -54, r: big(n) ? 0 : i % 2 ? 6 : -6 })(n), 800, LAND]                                                               /* 겉코와 안코가 엮인다 */
  }[page] || (() => [from({ y: 50 })(n), 700, LAND]))();
  const CHANGE = (n, dir, i) => n.closest('#profile-panel,.scene-caption') || !plain(n)
    ? [from({ y: -34, r: 0 })(n), 560, LAND]
    : [turnIn('X', dir * -78, dir > 0 ? '50% 0' : '50% 100%')(n), 760, LAND];
  const BLOCKS = {
    index: '.intro-toolbar > button,.tags .tag-row > span,.notebook > figure,.profile-window,#record-list > button,.arrival-note,.exe-note-stack > *',
    world: '.ga-tabs > button,.world-panorama,.world-lead,.world-file,.world-cue-table tr',
    npc: '#npc-list > button,.npc-directory-choice,.npc-step,.npc-photo,.npc-intro > :not(.npc-notes),.npc-note',
    music: '.player > *,#track-list > li',
    starts: '.scene-feature,.scene-tile',
    guide: '.guide-nav-items > button,.guide-nav-title,.guide-topic-heading,.ga-tabs > button,#guide-panel :is(.ga-item,.setting-metric,.play-tip-row,.play-ideas li,.command-explainer,.copy-card,.ga-picture,.ga-play)'
  }[page];
  /* 화면 폭을 거의 채운 면은 옆으로 튕기면 화면 끝을 넘으므로, 제자리에서 부드럽게 멈춘다. */
  const sideways = f => /rotateY/.test(f.transform || '') || parseFloat(f.translate) || parseFloat(f.rotate);
  /* 크기는 그대로, 기다림만 없앤다. 글은 첫 60ms 안에 다 보이고 나머지 시간은 자리만 움직인다. */
  const go = (node, frames, ms, easing, delay = 0) => node.animate(frames.map(f => f.offset === .3 ? { ...f, offset: 45 / ms } : f), { duration: ms * .75, easing: innerWidth - node.offsetWidth < 90 && sideways(frames[0]) ? SOFT : easing, delay, fill: 'backwards' });
  const ready = new Map();
  const arrive = new IntersectionObserver(list => {
    let i = 0;
    list.forEach(item => {
      const n = item.target, a = ready.get(n);
      if (!item.isIntersecting) { if (a) { a.cancel(); ready.delete(n); } return; }
      arrive.unobserve(n); a?.cancel(); ready.delete(n);
      const [f, ms, ease] = ENTER(n, i); go(n, f, ms, ease, Math.min(i++ * 7, 60));
    });
  });
  const watch = nodes => nodes.filter(n => !n.closest('[aria-hidden="true"]')).forEach((n, i) => {
    const r = n.getBoundingClientRect();
    if (r.top < innerHeight) { const [f] = ENTER(n, i), a = n.animate(f, { duration: 896 }); a.pause(); ready.set(n, a); }
    arrive.observe(n);
  });
  $$('.page-masthead > :is(span,h1,p):not([data-chapter-accent-line]),.section-heading > h2').forEach((n, i) => go(n, from({ x: 70 + i * 14, r: 1.5 })(n), 760, LAND, i * 12));
  $$('.page-masthead .go > *').forEach((n, i) => n.animate([{ translate: '0 46px', opacity: 0 }, { opacity: 1, offset: .1 }, { translate: '0 0', opacity: 1 }], { duration: 616, easing: SPRING, delay: 20 + [...n.parentNode.parentNode.children].indexOf(n.parentNode) * 16, fill: 'backwards' }));
  if (BLOCKS) watch($$(BLOCKS, main));
  setTimeout(() => { ready.forEach(a => a.cancel()); ready.clear(); }, 2600);

  /* 내용 바뀜: 고른 것이 한 번 빛나고, 바뀐 내용이 고른 쪽에서 들어온다. */
  const LEAF = ':is(.ga-item,.setting-metric,.play-tip-row,.play-ideas li,.command-explainer,.copy-card,.ga-picture,.ga-play,.guide-card,.guide-external-row,.world-file,.world-panorama,.world-lead,.world-cue-table tr,.npc-photo,.npc-intro > *,.scene-caption-copy > *,.profile-detail-title,.pf-id > *,.pf-tiles > *,.profile-detail li,.profile-detail p,.platform-option,.disclosure-line,.guide-topic-heading,.section-heading > h2,.settings-path)';
  function blocks(target) {
    let list = $$(LEAF, target); if (target.matches(LEAF)) list.unshift(target);
    list = list.filter(n => shown(n) && !(n.parentElement.closest(LEAF) && target.contains(n.parentElement.closest(LEAF))));
    for (let box = target; !list.length && box; box = box.children.length === 1 ? box.firstElementChild : null) if (box.children.length > 1 || !box.firstElementChild) list = box.children.length ? [...box.children].filter(shown) : [box];
    return list;
  }
  function change(targets, dir) {
    const list = [...new Set(targets.flatMap(blocks))].filter(n => n.getBoundingClientRect().top < innerHeight + 80);
    list.slice(0, 40).forEach((n, i) => { const [f, ms, ease] = CHANGE(n, dir, i); go(n, f, ms, ease, Math.min(i * 9, 60)); });
  }
  const STATE = ['aria-selected', 'aria-pressed', 'aria-expanded'];
  let queue = [], timer = 0;
  function flush() {
    timer = 0; const list = queue; queue = [];
    const seen = new Set(), off = list.filter(m => STATE.includes(m.attributeName) && m.target.getAttribute(m.attributeName) === 'false').map(m => m.target);
    for (const m of list) {
      const n = m.target;
      if (m.type === 'childList') { const b = n.closest?.('.copy-button,#track-title,#track-artist'); if (b && !seen.has(b)) { seen.add(b); jelly(b, 1.12, 2); } continue; }
      if (seen.has(n) || n.getAttribute(m.attributeName) !== 'true' || m.oldValue === 'true') continue;
      seen.add(n); jelly(n);
      const was = off.find(o => o.className.split(' ')[0] === n.className.split(' ')[0] && o !== n), dir = was && was.compareDocumentPosition(n) & 2 ? -1 : 1;
      let ids = (n.getAttribute('aria-controls') || '').split(' ').map(id => document.getElementById(id)).filter(Boolean);
      if (n.matches('.guide-nav-items button')) ids = $$('#guide-panel');
      if (n.matches('.npc-directory-choice')) ids = $$('.npc-preview:not([aria-hidden="true"])');
      if (n.matches('.scene-choice')) ids = $$('.scene-caption-copy:not([aria-hidden="true"])');
      if (n.matches('#track-mute,.live-spot')) ids = [];
      change(ids, dir);
    }
  }
  new MutationObserver(list => { if (!armed) return; queue.push(...list); timer ||= requestAnimationFrame(flush); }).observe(main, { subtree: true, childList: true, attributes: true, attributeOldValue: true, attributeFilter: STATE });
  main.addEventListener('toggle', e => { if (armed && e.target.open) change([...e.target.children].filter(n => n.tagName !== 'SUMMARY'), 1); }, true);
})();
