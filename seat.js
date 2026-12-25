/* 채린의 예약석. 거실에 앉은 채린, 줄자, 좌석표, 실타래 선반을 그린다. 글은 바꾸지 않는다. */
(() => {
  'use strict';
  if (window.CR_FRAME_SHELL) return;
  const HOST = 'M712 0Q729 112 729 196Q730 280 732 308Q735 336 733 350Q732 364 735 413Q738 462 745 476Q753 490 763 518Q774 546 775 553Q777 560 787 574Q797 588 804 595Q812 602 821 616Q834 690 827 780Q816 940 742 1215L0 1215Q0 910 3 903Q6 896 24 868Q42 840 49 819Q56 798 60 791Q65 784 65 777Q65 770 68 763Q72 756 73 749Q74 742 86 707Q99 672 109 658Q119 644 124 630Q129 616 140 574Q152 532 150 518Q149 504 155 483Q162 462 161 455Q161 448 166 427Q171 406 167 392Q163 378 153 357Q144 336 142 322Q140 308 140 266Q140 224 141 217Q142 210 141 203Q140 196 151 133Q163 70 170 49Q177 28 183 14L190 0z';
  const NS = 'http://www.w3.org/2000/svg';
  const $ = (s, h = document) => h.querySelector(s), $$ = (s, h = document) => [...h.querySelectorAll(s)];
  const draw = (box, inner, cls) => {
    const node = document.createElementNS(NS, 'svg');
    node.setAttribute('viewBox', box); node.setAttribute('class', cls); node.setAttribute('aria-hidden', 'true'); node.setAttribute('focusable', 'false');
    node.innerHTML = inner; return node;
  };
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const replay = (node, cls) => { node.classList.remove(cls); void node.getBoundingClientRect(); node.classList.add(cls); };
  const face = () => $('.page-index #portrait')?.src || 'https://cdn.imgchest.com/files/95e47198d43b.png';

  /* 거실: 채린이 먼저 와서 앉아 있다. 조명을 심야로 바꾸면 자리만 남는다. */
  function host() {
    const scene = $('.page-index .scene');
    if (!scene) return;
    const art = draw('0 0 832 1216', `<defs><clipPath id="st-cut"><path d="${HOST}"/></clipPath></defs>
      <path class="st-host-shade" d="${HOST}"/><path class="st-host-edge" d="${HOST}"/>
      <image href="${face()}" width="832" height="1216" clip-path="url(#st-cut)"/>`, 'st-host');
    scene.append(art);
    const loops = draw('0 0 420 34', `<path pathLength="1" d="M4 20${range(16, () => 'c11 0 18-14 9-14s-5 14 13 14')}c14 0 22 6 44 2"/>`, 'st-loops');
    $('.hero-copy h1', scene).after(loops);
    scene.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return;
      const r = scene.getBoundingClientRect();
      art.style.setProperty('--lean', ((event.clientX - r.left) / r.width - .5).toFixed(3));
    }, { passive: true });
    scene.addEventListener('pointerleave', () => art.style.removeProperty('--lean'));
  }

  /* INTRO: 결제가 먼저 끝난 영수증 */
  function receipt() {
    const copy = $('.page-index #intro-copy');
    if (!copy) return;
    const bars = [3, 1, 2, 1, 4, 1, 1, 3, 2, 1, 1, 2, 4, 1, 2, 1, 3, 1, 1, 2, 1, 4, 2, 1, 3, 1, 2, 2, 1, 1, 3, 1];
    let x = 0;
    copy.append(draw('0 0 130 30', bars.map(w => { const d = `<path d="M${x} 0h${w}v30h${-w}z"/>`; x += w + 2; return d; }).join(''), 'st-barcode'));
    copy.append(draw('0 0 120 120', '<circle cx="60" cy="60" r="52"/><circle cx="60" cy="60" r="44"/><path class="st-tick" pathLength="1" d="M38 62l16 16 30-36"/>', 'st-stamp'));
  }

  /* 기본 정보: 키를 줄자로 잰다. 뜨개질하는 사람은 치수부터 본다. */
  function tape() {
    const panel = $('.page-index #profile-panel');
    if (!panel) return;
    const fit = () => {
      const facts = $('.profile-detail--0 .profile-facts', panel);
      if (!facts || $('.st-tape', facts)) return;
      const tall = [...facts.children].find(n => $('dt', n)?.textContent.trim() === '키');
      if (!tall) return;
      const cm = parseFloat($('dd', tall).textContent), from = 150, w = 760, step = w / 40, at = (cm - from) * step + 20;
      tall.classList.add('st-tall');
      tall.append(draw(`0 0 ${w + 40} 62`, `<path class="st-band" d="M0 14h${w + 40}v34H0z"/><path class="st-ticks" d="${range(41, i => `M${20 + i * step} 14v${i % 10 ? i % 5 ? 8 : 13 : 20}`)}"/>
        ${range(5, i => `<text x="${20 + i * 10 * step}" y="45">${from + i * 10}</text>`)}<g class="st-pin" style="--at:${at}px"><path d="M0 4v54"/><circle cy="6" r="6"/></g>`, 'st-tape'));
    };
    new MutationObserver(fit).observe(panel, { childList: true }); fit();
  }

  /* 주변 인물: 가족 행사 좌석표. 채린 옆자리는 늘 당신 몫으로 비워 둔다. */
  const SEATS = { '윤태헌': [15, 37.5], '임서현': [15, 61], '한이결': [15, 84.5], '문도겸': [85, 37.5], '유하연': [85, 61], '권은솔': [85, 84.5] };
  function seating() {
    const list = $('.page-npc #npc-list'), choices = $$('.npc-directory-choice', list || document);
    if (!list || !choices.length) return;
    const people = window.CR_CONTENT?.npcs || [];
    const plate = (x, y) => `<g transform="translate(${x} ${y})"><circle class="st-plate" r="27"/><circle class="st-rim" r="18"/></g>`;
    const chart = draw('0 0 520 560', `
      <path class="st-shadow" d="M142 142h244a34 34 0 0 1 34 34v328a34 34 0 0 1-34 34H142a34 34 0 0 1-34-34V176a34 34 0 0 1 34-34z"/>
      <path class="st-cloth" d="M136 132h248a32 32 0 0 1 32 32v332a32 32 0 0 1-32 32H136a32 32 0 0 1-32-32V164a32 32 0 0 1 32-32z"/>
      <path class="st-stitch" d="M140 144h240a24 24 0 0 1 24 24v324a24 24 0 0 1-24 24H140a24 24 0 0 1-24-24V168a24 24 0 0 1 24-24z"/>
      <path class="st-runner" d="M224 133h72v394h-72z"/><path class="st-knit" d="${range(19, i => `M226 ${148 + i * 20}l11 9 11-9 11 9 11-9 11 9 11-9`)}"/>
      ${plate(200, 172)}${plate(320, 172)}${[214, 345, 476].map(y => plate(166, y) + plate(354, y)).join('')}
      <g class="st-vase"><path class="st-leaf" d="M260 300c-34-8-38-34-30-52 18 4 28 22 30 52zM260 300c34-8 38-34 30-52-18 4-28 22-30 52zM260 304c-28 14-46 4-54-12 18-10 38-6 54 12zM260 304c28 14 46 4 54-12-18-10-38-6-54 12z"/>${[[260, 262], [236, 286], [284, 286], [260, 312]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path class="st-petal" d="M0-13a6 6 0 0 1 6 7 6 6 0 1 1 1 11A6 6 0 0 1-3 10 6 6 0 0 1-9 1 6 6 0 0 1-6-9a6 6 0 0 1 6-4z"/><circle class="st-core" r="4"/></g>`).join('')}</g>
      <g class="st-card"><path d="M296 206h48l8 28h-64z"/><path class="st-heart" d="M320 229c-12-8-14-13-10-17 4-3 8-1 10 3 2-4 6-6 10-3 4 4 2 9-10 17z"/></g>
      <path class="st-bond" d="M200 172C228 152 292 152 320 172"/>
      <path class="st-yarn" pathLength="1"/><circle class="st-knot" r="7"/>`, 'st-chart');
    const heads = document.createElement('div');
    heads.className = 'st-heads'; heads.setAttribute('aria-hidden', 'true');
    heads.innerHTML = `<span class="st-seat st-self"><i><svg viewBox="190 60 520 520"><image href="${face()}" width="832" height="1216"/></svg></i><b>윤채린</b></span><span class="st-seat st-you"><i></i><b>당신</b></span>`;
    list.prepend(chart, heads);
    choices.forEach(button => {
      const name = button.textContent.trim(), at = SEATS[name], who = people.find(p => p.name === name);
      if (!at) return;
      button.style.setProperty('--x', at[0] + '%'); button.style.setProperty('--y', at[1] + '%');
      button.dataset.side = at[0] < 50 ? 'left' : 'right';
      const photo = $('.npc-tree-icon', button);
      photo.className = 'npc-tree-icon st-face';
      if (who) photo.innerHTML = `<img src="${who.image}" alt="">`;
    });
    list.classList.add('st-table');
    const yarn = $('.st-yarn', chart), knot = $('.st-knot', chart);
    let last = null;
    const tie = () => {
      const pick = choices.find(b => b.getAttribute('aria-pressed') === 'true'), at = pick && SEATS[pick.textContent.trim()];
      if (!at || pick === last) return;
      last = pick;
      const x = at[0] < 50 ? 166 : 354, y = { 37.5: 214, 61: 345, 84.5: 476 }[at[1]], mid = at[0] < 50 ? 232 : 250;
      yarn.setAttribute('d', `M200 172C${mid} ${y - 60} ${mid} ${y + 40} ${x} ${y}`);
      knot.setAttribute('cx', x); knot.setAttribute('cy', y);
      replay(chart, 'is-tied');
    };
    new MutationObserver(tie).observe(list, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] }); tie();
  }

  /* 플레이리스트: 곡마다 실타래 하나. 고르면 그 실이 물레에 감긴다. */
  const WOOL = ['#fad461', '#75bae6', '#f3f0ea', '#f2a65a', '#9cc9b4', '#3f5fa8', '#f6b8a4', '#b9a5dc', '#ffe9a8', '#54688f', '#a9d8f2', '#e58c7d'];
  function shelf() {
    const list = $('.page-music #track-list'), disc = $('.cr-cd-disc'), deck = $('.cr-cd-deck');
    if (!list || !disc) return;
    const body = 'M20 12C44 3 116 3 140 12c12 5 14 15 14 28s-2 23-14 28c-24 9-96 9-120 0C8 63 6 53 6 40s2-23 14-28z';
    document.body.append(draw('0 0 1 1', `<defs><clipPath id="st-ball"><path d="${body}"/></clipPath></defs>`, 'st-defs'));
    const skein = i => draw('0 0 160 86', `<path class="st-tail" d="M138 62c14 10 10 20-4 18s-40-2-62 1"/><path class="st-wool" d="${body}"/>
      <g clip-path="url(#st-ball)"><path class="st-strand" d="${range(13, k => `M${-20 + k * 15} 82C${-6 + k * 15} 56 ${8 + k * 15} 26 ${28 + k * 15} -4`)}"/><path class="st-lap" d="${range(5, k => `M4 ${14 + k * 13}c30 12 110-22 152-2`)}"/><path class="st-lit" d="M10 20C46 8 112 8 150 20"/></g>`, 'st-skein');
    const rows = () => $$('.track-button', list);
    rows().forEach((button, i) => { button.style.setProperty('--wool', WOOL[i % WOOL.length]); button.prepend(skein(i)); });
    disc.append(draw('-60 -60 120 120', `<circle class="st-wool" r="56"/><path class="st-strand" d="${range(9, k => { const a = k * 40; return `M${(53 * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(53 * Math.sin(a * Math.PI / 180)).toFixed(1)}Q${(30 * Math.cos((a + 70) * Math.PI / 180)).toFixed(1)} ${(30 * Math.sin((a + 70) * Math.PI / 180)).toFixed(1)} ${(53 * Math.cos((a + 140) * Math.PI / 180)).toFixed(1)} ${(53 * Math.sin((a + 140) * Math.PI / 180)).toFixed(1)}`; })}"/>
      ${range(4, k => `<circle class="st-lap" r="${24 + k * 8}"/>`)}<circle class="st-hole" r="15"/><circle class="st-peg" r="6"/>`, 'st-cake'));
    deck.classList.add('st-winder'); deck.setAttribute('aria-label', '고른 곡의 실이 감기는 털실 물레');
    const layout = $('.music-layout'), line = draw('0 0 10 10', '<path class="st-feed" pathLength="1"/>', 'st-line'), path = $('path', line);
    layout.append(line);
    const spot = node => { const a = node.getBoundingClientRect(), b = layout.getBoundingClientRect(), k = b.width / layout.offsetWidth || 1; return { x: (a.left - b.left) / k, y: (a.top - b.top) / k, w: a.width / k, h: a.height / k }; };
    let last = null;
    const wind = () => {
      const pick = $('.track-button[aria-pressed="true"]', list);
      if (!pick) return;
      layout.style.setProperty('--now', pick.style.getPropertyValue('--wool'));
      const s = spot($('.st-skein', pick)), d = spot(disc);
      line.setAttribute('viewBox', `0 0 ${layout.offsetWidth} ${layout.offsetHeight}`);
      const x1 = s.x + 8, y1 = s.y + s.h * .8, x2 = d.x + d.w * .86, y2 = d.y + d.h * .14, up = Math.min(y1, y2) - 26;
      path.setAttribute('d', `M${x1} ${y1}C${x1 - 60} ${y1 + 26} ${x1 - 40} ${up} ${(x1 + x2) / 2} ${up + 6}S${x2 + 40} ${y2 - 24} ${x2} ${y2}`);
      if (pick !== last) { last = pick; replay(line, 'is-fed'); }
    };
    new MutationObserver(wind).observe(list, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
    new ResizeObserver(wind).observe(layout); wind();
  }

  /* 세계관: 집안 앞의 약혼, 또래 앞의 연애, 둘만 아는 자리를 사진으로 나눠 보여 준다. */
  function bonds() {
    const files = $$('.page-world .world-file');
    if (!files.length) return;
    const people = window.CR_CONTENT?.npcs || [], pic = name => `<svg viewBox="0 0 832 1000" preserveAspectRatio="xMidYMin slice"><image href="${name ? people.find(p => p.name === name)?.image : face()}" width="832" height="1216"/></svg>`;
    const scene = {
      '유예 기간': ['st-lease', () => `<svg viewBox="0 0 200 150"><path class="st-sheet" d="M22 26h156v112H22z"/><path class="st-head" d="M22 26h156v26H22z"/><path class="st-ring" d="M56 14v22M100 14v22M144 14v22"/>${range(18, i => `<rect class="st-day${i > 12 ? ' is-free' : ''}" style="--i:${i}" x="${33 + i % 6 * 23.5}" y="${62 + Math.floor(i / 6) * 24}" width="17" height="17" rx="3"/>`)}</svg>`],
      '계약 약혼': ['st-contract', () => `<span>${pic()}</span><span>${pic('한이결')}</span><svg viewBox="0 0 90 60"><circle cx="33" cy="34" r="20"/><circle cx="57" cy="34" r="20"/><path d="M33 14l-8-9h16zM57 14l-8-9h16z"/></svg>`],
      '위장 연애': ['st-strip', () => `<span>${pic()}</span><span>${pic('문도겸')}</span><span>${pic()}</span>`],
      '소꿉친구': ['st-pals', () => `<span>${pic()}</span><span></span><svg viewBox="0 0 200 40"><path pathLength="1" d="M46 21C72-8 128-8 154 21"/></svg>`]
    };
    files.forEach(file => {
      const found = scene[$('h3', file)?.textContent.trim()];
      if (!found) return;
      const art = document.createElement('div');
      art.className = 'st-bondart ' + found[0]; art.setAttribute('aria-hidden', 'true'); art.innerHTML = found[1]();
      file.classList.add('st-story'); file.prepend(art);
    });
  }

  const start = () => { host(); receipt(); tape(); seating(); shelf(); bonds(); };
  if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
})();
