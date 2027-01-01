/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/* Decorative symbols stay inside a reserved strip above the navigation. */
(() => {
  'use strict';
  if (window.CR_FRAME_CONTENT) return;
  const shell = document.querySelector('.site-shell');
  const header = shell && shell.querySelector('header');
  if (!header || shell.querySelector('.cr-delight-ribbon')) return;
  const ribbon = document.createElement('div');
  ribbon.className = 'cr-delight-ribbon';
  ribbon.setAttribute('aria-hidden', 'true');
  const track = document.createElement('div');
  track.className = 'cr-ribbon-track';
  for (let i = 0; i < 2; i++) {
    const copy = document.createElement('span');
    copy.textContent = '✦  ♡  ·  ✧  ·  ♡  ✦  ·  '.repeat(8);
    track.append(copy);
  }
  ribbon.append(track);
  header.before(ribbon);
})();

/* Click hearts live above the persistent header and survive content navigation. */
(() => {
  'use strict';
  const inContent = window.CR_FRAME_CONTENT === true;
  let burst;
  if (!inContent) {
    const layer = document.createElement('div');
    layer.className = 'cr-click-hearts';
    layer.setAttribute('aria-hidden', 'true');
    document.body.append(layer);
    burst = (x, y, fromContent = false) => {
      if (document.hidden || !Number.isFinite(x) || !Number.isFinite(y)) return;
      if (fromContent) {
        const view = window.CRActiveContentFrame?.() || document.getElementById('cr-content-frame'), box = view?.getBoundingClientRect();
        if (!box) return;
        const big = box.width / view.offsetWidth || 1;
        x = box.left + x * big; y = box.top + y * big;
      }
      for (let i = 0; i < 9; i++) {
        if (layer.childElementCount >= 36) layer.firstElementChild.remove();
        const particle = document.createElement('span');
        const angle = i * 137.5 * Math.PI / 180;
        const distance = 36 + (i % 3) * 15;
        particle.textContent = ['♥', '✦', '♡', '✧'][i % 4];
        particle.style.left = x + 'px'; particle.style.top = y + 'px';
        particle.style.setProperty('--dx', Math.cos(angle) * distance + 'px');
        particle.style.setProperty('--dy', Math.sin(angle) * distance - 20 + 'px');
        particle.style.setProperty('--spin', (i % 2 ? 42 : -42) + 'deg');
        particle.style.setProperty('--tone', ['var(--pink)', 'var(--blue)', 'var(--muted)'][i % 3]);
        particle.style.setProperty('--size', 16 + i % 3 * 3 + 'px');
        particle.addEventListener('animationend', () => particle.remove(), { once: true });
        layer.append(particle);
      }
    };
    window.CRClickHearts = { burst };
    addEventListener('message', event => {
      const frame = (window.CRActiveContentFrame?.() || document.getElementById('cr-content-frame'));
      if (event.source !== frame?.contentWindow || (location.protocol !== 'file:' && event.origin !== location.origin)) return;
      if (event.data?.type === 'cr-click-hearts') burst(event.data.x, event.data.y, true);
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) layer.replaceChildren(); });
  }
  document.addEventListener('click', event => {
    if (!event.isTrusted || !(event.target instanceof Element)) return;
    const control = event.target.closest('button,a[href],summary,[role="button"],[role="tab"]');
    if (!control || control.matches(':disabled') ||
        control.closest('[aria-disabled="true"],[hidden],[inert],.npc-reader-navigation')) return;
    const box = control.getBoundingClientRect();
    const x = event.detail ? event.clientX : box.left + box.width / 2;
    const y = event.detail ? event.clientY : box.top + box.height / 2;
    if (!inContent) { burst(x, y); return; }
    try { if (parent.CRClickHearts) { parent.CRClickHearts.burst(x, y, true); return; } } catch {}
    parent.postMessage({ type: 'cr-click-hearts', x, y }, location.protocol === 'file:' ? '*' : location.origin);
  }, { capture: true, passive: true });
})();

/* Persistent pointer feedback for controls and readable content, without moving layout. */
(() => {
  'use strict';
  const shell = document.querySelector('.site-shell');
  if (!shell) return;
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const controls = 'button,a[href],summary,input,select,textarea,[role="button"],[role="tab"],[role="link"],.platform-option';
  const surfaces = [
    'p','li','h1','h2','h3','h4','h5','h6','small','pre','code','blockquote','tr','figcaption','img',
    '.profile-fact','.profile-detail-line','.profile-group-title','.profile-relation',
    '.record-doc','.npc-trait','.npc-note-label','.npc-original','.npc-note',
    '.model-flow-chip','.model-separate-choice','.setting-metric','.command-explainer',
    '.command-platform-label','.copy-card-badge','.copy-field-label','.guide-copy-label',
    '.titlebar','.section-heading','.page-masthead','.world-lead','.world-idea-card',
    '.guide-card','.guide-model-section','.guide-instructions','.settings-path',
    '.tags .tag-row > span','.relation-label','.records-heading','.scene-caption','.player',
    '.track-timeline','.track-volume','.track-options','.track-original',
    'figure','.window','header','footer'
  ].join(',');
  let current = null, point = null, frame = 0, touchPoint = null, releaseTimer = 0;
  function clear() {
    if (current) { current.removeAttribute('data-cr-hover'); current.removeAttribute('data-cr-tone'); current.removeAttribute('data-cr-fill'); }
    current = null;
  }
  function show(node, pressed = false) {
    let next = null;
    if ((fine.matches || pressed) && node instanceof Element && shell.contains(node)) {
      next = node.closest(controls) || (document.body.matches('.page-guide') ? null : node.closest(surfaces));
      if (node.closest('h1,h2,h3,h4,h5,h6,.guide-nav-title') && !node.closest(controls)) next = null;
      if (next && (!shell.contains(next) || next.closest('[hidden],[inert],[aria-hidden="true"]'))) next = null;
    }
    if (next === current) return;
    clear();
    if (next) {
      current = next;
      const appearance = getComputedStyle(current);
      current.setAttribute('data-cr-tone', appearance.color === 'rgb(117, 105, 140)' ? 'ink' : 'muted');
      current.setAttribute('data-cr-fill', appearance.backgroundColor === 'rgb(255,247,226)' ? 'blue' : 'pink');
      current.setAttribute('data-cr-hover', current.matches(controls) ? 'control' : 'content');
    }
  }
  function refresh() {
    frame = 0;
    if (point) show(document.elementFromPoint(point.x, point.y));
  }
  function schedule() { if (point && !frame) frame = requestAnimationFrame(refresh); }
  function follow(event) {
    if (!fine.matches || event.pointerType === 'touch') return;
    point = { x: event.clientX, y: event.clientY };
    show(event.target);
  }
  function leave() { clearTimeout(releaseTimer); releaseTimer = 0; point = null; touchPoint = null; clear(); }
  document.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' && event.pointerType !== 'pen') return;
    clearTimeout(releaseTimer);
    touchPoint = { x: event.clientX, y: event.clientY };
    point = null;
    show(event.target, true);
  }, { passive: true });
  document.addEventListener('pointermove', event => {
    if (touchPoint && Math.hypot(event.clientX - touchPoint.x, event.clientY - touchPoint.y) > 8) leave();
  }, { passive: true });
  document.addEventListener('pointerup', () => { if (touchPoint) releaseTimer = setTimeout(leave, 140); }, { passive: true, capture: true });
  document.addEventListener('pointercancel', () => { if (touchPoint) leave(); }, { passive: true, capture: true });
  document.addEventListener('scroll', () => { if (touchPoint) leave(); }, { passive: true, capture: true });
  document.addEventListener('pointerover', follow, { passive: true });
  document.addEventListener('pointermove', follow, { passive: true });
  document.addEventListener('pointerout', event => { if (!event.relatedTarget) leave(); }, { passive: true });
  document.addEventListener('click', schedule, { passive: true });
  document.addEventListener('keydown', event => { if (event.key === 'Tab') leave(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); });
  addEventListener('scroll', schedule, { passive: true, capture: true });
  addEventListener('resize', schedule, { passive: true });
  addEventListener('blur', leave);
  fine.addEventListener('change', () => { if (!fine.matches) leave(); });
  addEventListener('pagehide', () => { leave(); if (frame) cancelAnimationFrame(frame); frame = 0; });
})();

(() => {
 let held=null,start=null;
 const clear=()=>{held?.removeAttribute('data-role-feedback');held=null;start=null;};
 document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;clear();held=e.target.closest('table th,table td');if(held){held.dataset.roleFeedback=held.matches('th')?'label':'value';start={x:e.clientX,y:e.clientY};}},{passive:true});
 document.addEventListener('pointermove',e=>{if(start&&Math.hypot(e.clientX-start.x,e.clientY-start.y)>8)clear();},{passive:true});
 for(const type of ['pointerup','pointercancel','scroll'])document.addEventListener(type,clear,{passive:true,capture:true});
 window.addEventListener('blur',clear);
})();

(() => {
  'use strict';
  const interactiveSelector = 'button,a[href],summary,[role="button"],[role="tab"],input[type="range"],img[data-cr-zoom]';
  let pressed = null, start = null, releaseTimer = 0;

  function clear() {
    clearTimeout(releaseTimer);
    releaseTimer = 0;
    if (pressed) pressed.removeAttribute('data-cr-press');
    pressed = null;
    start = null;
  }

  function findInteractive(target) {
    if (!(target instanceof Element)) return null;
    const node = target.closest(interactiveSelector);
    if (!node || node.matches(':disabled,[data-cr-locked="true"]') || node.closest('[aria-disabled="true"],[hidden],[inert]')) return null;
    return node;
  }

  document.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' && event.pointerType !== 'pen') return;
    clear();
    const node = findInteractive(event.target);
    if (!node) return;
    pressed = node;
    start = { x: event.clientX, y: event.clientY };
    pressed.setAttribute('data-cr-press', 'true');
  }, { passive: true, capture: true });

  document.addEventListener('pointermove', event => {
    if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8) clear();
  }, { passive: true, capture: true });

  document.addEventListener('pointerup', () => {
    if (!pressed) return;
    clearTimeout(releaseTimer);
    releaseTimer = setTimeout(clear, 130);
  }, { passive: true, capture: true });

  document.addEventListener('pointercancel', clear, { passive: true, capture: true });
  document.addEventListener('scroll', clear, { passive: true, capture: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) clear(); });
  addEventListener('blur', clear);
  addEventListener('pagehide', clear);
})();
