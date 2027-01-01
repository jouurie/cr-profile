/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/* 채린 사이트의 SVG와 움직임. 글과 주소는 바꾸지 않고 화면에 있는 물건에 반응만 더한다. */
(() => {
  'use strict';
  if (window.CR_FRAME_SHELL) return;
  const NS = 'http://www.w3.org/2000/svg';
  const root = document.documentElement, body = document.body;
  const $ = (s, h = document) => h.querySelector(s), $$ = (s, h = document) => [...h.querySelectorAll(s)];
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
      <path class="lv-wool" pathLength="1" d="M96 190C130 130 200 170 210 300S250 392 330 398 560 384 600 420 640 560 760 584 800 626 868 634"/>
    `, 'live-air');
    const spot = (cls, label, x, y, w, h) => {
      const b = el('button', 'live-spot ' + cls); b.type = 'button'; b.setAttribute('aria-label', label); b.title = label;
      b.append(draw('0 0 40 40', '<circle class="lv-ring" cx="20" cy="20" r="8"/><circle class="lv-dot" cx="20" cy="20" r="4"/>', 'live-mark'));
      Object.assign(b.style, { left: x / W * 100 + '%', top: y / H * 100 + '%', width: w / W * 100 + '%', height: h / H * 100 + '%' }); return b;
    };
    const lamp = spot('live-lamp', '거실 조명 바꾸기', 816, 162, 120, 102), wool = spot('live-wool', '털실 굴리기', 30, 150, 124, 100);
    const cups = spot('live-cups', '찻잔과 빈 옆자리 보기', 900, 582, 180, 86), bag = spot('live-bag', '가방 열어 보기', 1596, 414, 146, 160);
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
    cups.addEventListener('click', () => stage.classList.add('is-brewing'));
    bag.addEventListener('click', () => {
      replay(stage, 'is-booking');
      const booking = $('.record-toggle');
      if (booking && booking.getAttribute('aria-expanded') !== 'true') booking.click();
      booking?.scrollIntoView({block:'nearest',behavior:'instant'});
    });
    stage.addEventListener('animationend', event => {
      const done = { 'lv-unwind': 'is-rolling', 'lv-book': 'is-booking' }[event.animationName];
      if (done) stage.classList.remove(done);
    });
  }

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
  function world() {
    enter($$('.world-cue-file'), 50);
    enter($$('.world-file'), 90);
  }
  function scenePhotos() {
    const picker = $('.scene-picker'), picture = $('.scene-picture');
    if (!picker || !picture) return;
    const buttons = $$('.scene-choice', picker);
    let active = buttons.findIndex(button => button.getAttribute('aria-pressed') === 'true');
    new MutationObserver(() => {
      const next = buttons.findIndex(button => button.getAttribute('aria-pressed') === 'true');
      if (next < 0 || next === active) return;
      picture.style.setProperty('--from', next < active ? '-38%' : '38%');
      replay(picture, 'live-roll');
      active = next;
    }).observe(picker, { subtree: true, attributeFilter: ['aria-pressed'] });
    enter(buttons, 55);
  }

  /* 플레이리스트: 카세트 릴이 돌고, 고른 곡 옆에 음파가 뛴다. */
  function tape() {
    const cover = $('.player > img');
    if (!cover) return;
    const holder = el('div', 'live-tape');
    const print = el('div', 'tape-print');
    cover.before(holder); holder.append(print); print.append(cover);
    // Turn only the two hubs from the original transparent cassette.
    for (const side of ['left', 'right']) {
      const hub = el('i', 'lv-reel hub-' + side);
      hub.setAttribute('aria-hidden', 'true');
      print.append(hub);
    }
    const display = el('div', 'tape-display');
    const position = el('span', 'tape-position');
    position.setAttribute('aria-hidden', 'true');
    const title = $('#track-title');
    title.before(display);
    display.append(position, title, $('#track-artist'));
    let track = null;
    const wave = draw('0 0 28 18', [0, 1, 2, 3, 4].map(i => `<path style="--i:${i}" d="M${3 + i * 5.500} 16V${[9, 4, 7, 3, 10][i]}"/>`).join(''), 'live-wave');
    const mark = () => {
      const row = $('#track-list .track-button[aria-pressed="true"],#track-list [aria-current="true"]');
      if (row && row !== track) {
        track = row;
        const tracks = $$('#track-list .track-button');
        const index = tracks.indexOf(row);
        const side = index < Math.ceil(tracks.length / 2) ? 'A' : 'B';
        position.textContent = side + '  ' + String(index + 1).padStart(2, '0') + ' / ' + tracks.length;
        row.append(wave);
        replay(holder, 'is-winding');
      }
      holder.classList.toggle('is-playing', $('#track-play')?.getAttribute('aria-pressed') === 'true');
    };
    new MutationObserver(mark).observe($('#playlist'), { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-pressed', 'aria-current'] });
    mark();
    enter($$('#track-list > li'), 35);
  }
  function seatNotes() {
    const toolbar = $('.page-index .intro-toolbar'), records = $('#record-list');
    if (!toolbar || !records) return;
    let host = window;
    try { if (window.CR_FRAME_CONTENT && parent.CR_FRAME_SHELL) host = parent; } catch { /* Local frame. */ }
    const view = host.CR_NOTE_VIEW ||= { open: false, occasion: 'family' };
    const toggle = el('button', 'intro-toggle note-toggle', '빈 옆자리');
    toggle.type = 'button';
    toggle.id = 'note-toggle';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', 'object-note');
    $('#tw-toggle').before(toggle);
    const panel = el('div', 'object-note');
    panel.id = 'object-note';
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-labelledby', toggle.id);
    panel.hidden = true;
    toolbar.append(panel);
    panel.innerHTML = `
      <div class="note-head">
        <div class="note-options" role="group" aria-label="모임 기록">
          <button type="button" data-occasion="family">가족 행사</button>
          <button type="button" data-occasion="friends">친구 모임</button>
        </div>
        <button class="note-close" type="button" aria-label="빈 옆자리 닫기">×</button>
      </div>
      <div class="seat-note">
        <div class="seat-companion" aria-live="polite" aria-atomic="true"><span></span><b></b></div>
        <div class="seat-pair">
          <b>윤채린</b>
          <span class="empty-seat">빈자리</span>
        </div>
      </div>`;
    const occasions = {
      family: ['집안끼리 정한 약혼자', '한이결'],
      friends: ['연인 행세를 하는 친구', '문도겸']
    };
    function paint() {
      const [role, name] = occasions[view.occasion];
      $('.seat-companion span', panel).textContent = role;
      $('.seat-companion b', panel).textContent = name;
      $$('[data-occasion]', panel).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.occasion === view.occasion)));
    }
    let opener = toggle;
    function close(restore = false) {
      view.open = false;
      panel.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      $('.live-stage')?.classList.remove('is-brewing');
      if (restore) {
        const target = opener.getClientRects().length && !opener.hidden ? opener : toggle;
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      }
    }
    function show(source, restore = false) {
      opener = source;
      const card = records.contains(source);
      if (card) records.after(panel);
      else {
        $('#intro-toggle[aria-expanded="true"]')?.click();
        toolbar.append(panel);
      }
      view.open = true;
      paint();
      panel.hidden = false;
      toggle.setAttribute('aria-expanded', String(!card));
      /* 카드를 누른 자리에서 화면이 튀지 않게, 카드 밑에 펴진 기록으로는 화면을 옮기지 않는다. */
      if (restore || card) return;
      if (source !== toggle) $('.note-options [aria-pressed="true"]', panel).focus({ preventScroll: true });
      panel.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
    toggle.addEventListener('click', () => toggle.getAttribute('aria-expanded') === 'true' ? close() : show(toggle));
    panel.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.matches('.note-close')) return close(true);
      view.occasion = button.dataset.occasion;
      paint();
    });
    for (const button of $$('#intro-toggle,#door-open,#entrance-close')) {
      button.addEventListener('click', () => { if (!panel.hidden) close(); });
    }
    $('#intro').addEventListener('click', event => {
      const cups = event.target.closest('.live-cups');
      if (cups) show(cups);
    });
    const cards = $$('.record-toggle', records);
    records.addEventListener('click', event => {
      const card = event.target.closest('.record-toggle');
      if (!card) return;
      const index = cards.indexOf(card);
      if (index === 2 && card.getAttribute('aria-expanded') === 'true') {
        show(card);
      } else if (!panel.hidden && records.contains(opener)) close();
    });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || event.defaultPrevented || panel.hidden) return;
      if (panel.contains(event.target) || event.target === opener || event.target === toggle) {
        event.preventDefault();
        close(true);
      }
    });
    if (view.open) show(toggle, true);
  }
  // 주의 소재는 떠 있는 쪽지로만 보여 준다. 마우스와 키보드는 닿으면 뜨고, 손가락은 누르면 뜨고 다시 누르거나 바깥을 누르면 닫힌다.
  function warningPeek() {
    const button = $('#tw-toggle'), terms = ($('#tw-copy')?.textContent || '').split(/,\s*|\n/).map(s => s.trim()).filter(Boolean);
    if (!button || !terms.length) return;
    const peek = el('div', 'tw-peek');
    peek.setAttribute('aria-hidden', 'true');
    terms.forEach((term, i) => { const chip = el('span', '', term); chip.style.setProperty('--i', i); peek.append(chip); });
    button.parentElement.append(peek);
    const set = on => peek.classList.toggle('is-on', on), mouse = event => event.pointerType === 'mouse';
    let touched = false;
    button.addEventListener('pointerenter', event => mouse(event) && set(true));
    button.addEventListener('pointerleave', event => mouse(event) && set(false));
    button.addEventListener('pointerdown', event => { touched = !mouse(event); });
    button.addEventListener('click', () => { if (touched) set(!peek.classList.contains('is-on')); touched = false; });
    button.addEventListener('focus', () => button.matches(':focus-visible') && set(true));
    button.addEventListener('blur', () => set(false));
    button.addEventListener('keydown', event => event.key === 'Escape' && set(false));
    document.addEventListener('pointerdown', event => { if (!button.contains(event.target)) set(false); });
  }
  seatNotes();
  warningPeek();

  function start() {
    entrance(); tilt($('.page-index .notebook > figure')); world(); scenePhotos();
    enter($$('.page-index .record-toggle'), 90);
    enter($$('.page-index .tags span:not(.tag-row)'), 30);
  }
  // 유튜브 재생기가 다 뜰 때까지 기다리면 카세트 자리가 늦게 생겨 목록이 밀린다.
  if (document.readyState === 'loading' || document.readyState === 'interactive') document.addEventListener('DOMContentLoaded', tape, { once: true }); else tape();
  if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
})();
