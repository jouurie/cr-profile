/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/* 세계관과 출력 가이던스를 나누는 탭, 추천 플레이의 하나 뽑기, 복사 버튼. 그림 장식은 넣지 않는다. */
(() => {
  'use strict';
  if (window.CR_FRAME_SHELL) return;
  const panel = document.querySelector('.page-guide #guide-panel'), menu = document.querySelector('#guide-tabs');
  const $ = (s, h = panel || document) => h.querySelector(s), $$ = (s, h = panel || document) => [...h.querySelectorAll(s)];
  const button = (cls, text) => { const node = document.createElement('button'); node.type = 'button'; node.className = cls; node.textContent = text; return node; };

  /* 긴 화면은 탭으로 나눠 한 묶음씩 보여 준다. groups: [이름, 보여 줄 요소들] */
  const chosen = {};
  let serial = 0;
  function tabs(key, before, groups, label) {
    groups = groups.map(([name, nodes]) => [name, nodes.filter(Boolean)]).filter(g => g[1].length);
    if (groups.length < 2) return;
    const all = [...new Set(groups.flatMap(g => g[1]))], bar = document.createElement('div'), id = 'ga-tab-' + (++serial);
    bar.className = 'ga-tabs'; bar.setAttribute('role', 'tablist'); bar.setAttribute('aria-label', label);
    const buttons = groups.map(([name, nodes], i) => {
      const b = button('', name); b.id = `${id}-${i}`; b.setAttribute('role', 'tab');
      nodes.forEach((n, k) => { n.id = n.id || `${id}-${i}-${k}`; }); b.setAttribute('aria-controls', nodes.map(n => n.id).join(' '));
      b.addEventListener('click', () => select(i)); bar.append(b); return b;
    });
    function select(i) {
      chosen[key] = i;
      buttons.forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
      all.forEach(n => { n.classList.toggle('is-away', !groups[i][1].includes(n)); n.classList.toggle('is-first', n === groups[i][1][0]); });
    }
    bar.addEventListener('keydown', e => {
      const at = buttons.indexOf(document.activeElement), n = buttons.length, to = { ArrowRight: (at + 1) % n, ArrowLeft: (at + n - 1) % n, Home: 0, End: n - 1 }[e.key];
      if (at < 0 || to === undefined) return; e.preventDefault(); select(to); buttons[to].focus({ preventScroll: true });
    });
    before.before(bar); select(Math.min(chosen[key] || 0, buttons.length - 1));
  }

  function worldTabs() {
    const world = document.querySelector('.page-world #world-content'), dossier = world?.querySelector('.world-dossier'), ideas = world?.querySelector('.world-ideas');
    const files = [...(dossier?.querySelectorAll('.world-file-list > .world-file') || [])];
    if (!ideas || !files.length) return;
    const lead = [...dossier.children].filter(n => !n.matches('.section-heading,.world-file-list')), photo = document.querySelector('.page-world .world-panorama');
    files.forEach(f => f.querySelectorAll('.world-file-toggle[aria-expanded="false"]').forEach(b => b.click()));
    const order = [files[0], files[2], files[1], ...files.slice(3)];
    dossier.querySelector(".world-file-list").append(...order);
    order.forEach((f, i) => { const h = f.querySelector('h3'); if (h) h.dataset.number = `0${i % 2 + 1}`; });
    tabs('world', world.firstElementChild, [
      ['공간과 일상', [dossier, photo, ...lead, ...order.slice(0, 2)]],
      ['유예와 약혼', [dossier, ...order.slice(2, 4)]],
      ['연애와 친구', [dossier, ...order.slice(4)]],
      ['이야기 소재', [ideas]]
    ], '세계관 나눠 보기');
  }
  worldTabs();
  if (!panel || !menu) return;

  function guidanceTabs() {
    const box = $('.guidance-code-grid'), cards = box ? [...box.children] : [];
    if (cards.length < 3 || $('.ga-tabs')) return;
    tabs('output', box, [['기본 가이던스', cards.filter(c => !c.matches('.is-optional'))], ['선택 가이던스', cards.filter(c => c.matches('.is-optional'))]], '출력 가이던스 나눠 보기');
  }

  function examples() {
    const list = $('.play-ideas');
    if (!list || $('.ga-pick')) return;
    const pick = button('ga-pick', '하나 뽑기');
    list.before(pick);
    let last = -1;
    pick.addEventListener('click', () => {
      const items = [...list.children]; let n; do n = Math.floor(Math.random() * items.length); while (n === last && items.length > 1); last = n;
      items.forEach((li, i) => li.classList.toggle('is-picked', i === n));
      const box = items[n].getBoundingClientRect(); if (box.top < 0 || box.bottom > innerHeight) window.pageGlide?.(document.scrollingElement, { top: scrollY + box.top + box.height / 2 - innerHeight / 2 });
    });
  }

  /* 복사 버튼: 겹친 종이 두 장. 복사하면 체크로 바뀌었다가 돌아온다. */
  const COPY = '<svg class="ga-copy" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path class="cp" d="M5.500 5.500h8v8h-8zM10.500 5.500v-3h-8v8h3"/><path class="ok" d="M3 8.500l3.500 3.500L13 4.500"/></svg>';
  const copyReset = new WeakMap();
  function copyButtons() {
    $$('.copy-button').forEach(b => {
      if ($('.ga-copy', b)) return;
      const copied = b.textContent.trim() === '복사됨';
      clearTimeout(copyReset.get(b));
      b.classList.toggle('is-ok', copied);
      if (copied) copyReset.set(b, setTimeout(() => { b.textContent = '내용 복사'; }, 1800));
      b.insertAdjacentHTML('afterbegin', COPY);
    });
  }

  function dress() {
    copyButtons(); examples(); guidanceTabs();
    panel.dataset.topic = menu.querySelector('[aria-selected="true"]')?.dataset.guideItem || '';
  }
  new MutationObserver(dress).observe(panel, { childList: true, subtree: true });
  dress();
})();
