/* 채린 사이트의 그림. 페이지 제목과 이용 안내 항목마다 다른 물건을 그려 붙인다. 글은 건드리지 않는다. */
(() => {
  'use strict';
  if (window.CR_FRAME_SHELL) return;
  const panel = document.querySelector('.page-guide #guide-panel'), menu = document.querySelector('#guide-tabs');
  const NS = 'http://www.w3.org/2000/svg';
  const $ = (s, h = panel || document) => h.querySelector(s), $$ = (s, h = panel || document) => [...h.querySelectorAll(s)];
  const HEART = 'M0 0C-14-10-20-18-20-26c0-7 5-11 10-11 5 0 8 3 10 7 2-4 5-7 10-7 5 0 10 4 10 11 0 8-6 16-20 26z';
  const dots = (x, y) => [0, 1, 2].map(i => `<circle class="k dot" style="--i:${i}" cx="${x + i * 8}" cy="${y}" r="2"/>`).join('');
  /* 물건은 모두 바닥선 y=0 위에 서 있다. */
  const O = {
    phone: `<rect class="a" x="-18" y="-64" width="36" height="64" rx="8"/><rect class="w" x="-13" y="-56" width="26" height="45" rx="3"/><path d="M-4-5h8M-8-24h14M-8-18h9"/><g class="ping"><path class="b" d="M-2-86h32a8 8 0 0 1 8 8v9a8 8 0 0 1-8 8H14l-9 8v-8h-7a8 8 0 0 1-8-8v-9a8 8 0 0 1 8-8z"/>${dots(6, -73)}</g>`,
    door: '<path class="y glow" d="M-22 0v-86h46V0z"/><path d="M-26 0v-90h54V0"/><g class="leaf"><path class="a" d="M-22 0v-86l32 7V7z"/><path class="w" d="M-16-70l19 4v24l-19-3z"/><circle class="b" cx="3" cy="-34" r="3"/></g>',
    umbrella: '<g class="sway"><path d="M0-82v76c0 9-13 9-13 0"/><path class="b" d="M-36-44a36 36 0 0 1 72 0c-6-7-13-7-18 0-6-7-12-7-18 0-6-7-12-7-18 0-5-7-12-7-18 0z"/></g><path class="rain" d="M-44-76l-4 11M-30-90l-4 11M34-88l-4 11M48-70l-4 11"/>',
    book: '<path class="a" d="M-48-12v8C-34-10-14-10 0 2 14-10 34-10 48-4v-8z"/><path class="w" d="M0-6C-14-18-34-18-48-12v-38c14-6 34-4 48 8 14-12 34-14 48-8v38C34-18 14-18 0-6z"/><path d="M0-42V-6M-38-40c10-2 20-1 28 4M-38-30c10-2 20-1 28 4M12-36c8-5 18-6 28-4M12-26c8-5 18-6 28-4"/><path class="b leaf-page" d="M0-42c10-9 24-14 40-13v36C24-20 10-15 0-6z"/>',
    books: '<g class="stack"><rect class="a" x="-32" y="-15" width="64" height="15" rx="3"/><rect class="b" x="-27" y="-30" width="56" height="15" rx="3"/><rect class="y" x="-30" y="-45" width="52" height="15" rx="3"/><path d="M-20-15V0M16-30v15M-18-45v15"/></g>',
    cup: '<path class="w" d="M-19-32h34v16A16 16 0 0 1-1 0h-2a16 16 0 0 1-16-16z"/><path d="M15-27h5a8 8 0 0 1 0 15h-6"/><path class="steam" d="M-9-40c-6-9 6-12 0-22"/><path class="steam s2" d="M4-40c-6-9 6-12 0-22"/>',
    dial: '<path class="w" d="M-38 0a38 38 0 0 1 76 0z"/><path class="arc" d="M-28-4a28 28 0 0 1 56 0"/><path class="needle" d="M0-2V-28"/><circle class="k" cy="-2" r="4"/>',
    key: '<rect class="a" x="-28" y="-40" width="56" height="40" rx="10"/><g class="press"><rect class="w" x="-22" y="-44" width="44" height="34" rx="8"/><path class="mark" d="M-5-17 6-37"/></g>',
    window: '<rect class="w" x="-38" y="-64" width="76" height="60" rx="8"/><path class="a" d="M-38-48v-8a8 8 0 0 1 8-8h60a8 8 0 0 1 8 8v8z"/><path d="M20-56h9"/><g transform="translate(-20 -26) scale(.42)"><path class="b beat" d="' + HEART + '"/></g><path class="ecg" pathLength="1" d="M-30-16h16l6-12 8 20 6-10h24"/>',
    photo: '<g class="sway up"><rect class="w" x="-23" y="-58" width="46" height="54" rx="2"/><rect class="a" x="-18" y="-53" width="36" height="34"/><path class="b" d="M-18-19l12-16 9 10 6-7 9 13z"/><circle class="y" cx="9" cy="-44" r="4"/></g>',
    box: '<path class="y" d="M-32-38h64V0h-64z"/><path class="w" d="M-32-38-43-52h31L0-38l12-14h31L32-38z"/><g transform="translate(0 -10) scale(.5)"><path class="b" d="' + HEART + '"/></g>',
    shield: '<path class="a" d="M0-68c11 8 20 10 29 10 2 29-7 48-29 58-22-10-31-29-29-58 9 0 18-2 29-10z"/><path class="mark check" pathLength="1" d="M-12-34-3-24l17-20"/>',
    pen: '<g class="write"><path class="b" d="M-14-14 16-70l15 8L1-6-15 2z"/><path class="w" d="M-14-14 1-6-15 2z"/><path d="M11-61l15 8"/></g><path class="ink" pathLength="1" d="M-22 0c10-6 14 4 22 0s14 3 24-1"/>',
    scroll: '<path class="w" d="M-26-66h46a9 9 0 0 1 9 9v9H11v40a8 8 0 0 1-8 8h-34a8 8 0 0 1-8-8v-8h13z"/><path d="M11-48v-9a9 9 0 0 1 9-9M-26-16h29v8"/><path class="ecg" pathLength="1" d="M-16-52h16M-16-41h18M-16-30h12"/>',
    heart: '<path class="b beat" transform="scale(1.35)" d="' + HEART + '"/>',
    bolt: '<path class="y flash" d="M6-72-20-32h16L-10 0 20-44H3z"/>',
    gift: '<path class="w" d="M-26-34h52V0h-52z"/><path class="a" d="M-31-46h62v14h-62z"/><path class="b" d="M-6-46H6V0H-6z"/><path class="b hop" d="M0-46c-20 0-22-20-10-20 7 0 10 10 10 20 0-10 3-20 10-20 12 0 10 20-10 20z"/>',
    coin: '<ellipse class="y" cy="-6" rx="24" ry="8"/><ellipse class="y" cy="-15" rx="24" ry="8"/><g class="hop"><circle class="y" cy="-46" r="21"/><path class="mark" d="M-9-52l4 13 5-11 5 11 4-13"/></g>',
    flame: '<path class="b flick" d="M2-74c4 18 24 24 24 46A25 25 0 0 1 1 0a25 25 0 0 1-25-26c0-12 6-18 10-25 2 6 5 8 8 9 0-14 2-24 8-32z"/><path class="y flick" d="M1-4c-9 0-13-6-13-13 0-8 8-11 11-20 6 7 14 12 14 21C13-9 8-4 1-4z"/>',
    talk: '<path class="a" d="M-30-68H6a8 8 0 0 1 8 8v16a8 8 0 0 1-8 8h-20l-11 9v-9h-5a8 8 0 0 1-8-8v-16a8 8 0 0 1 8-8z"/><path class="b hop" d="M-8-32h36a8 8 0 0 1 8 8v10a8 8 0 0 1-8 8h-4V3L14-6H-8a8 8 0 0 1-8-8v-10a8 8 0 0 1 8-8z"/>' + dots(-20, -52),
    eye: '<path class="w" d="M-36-30C-18-56 18-56 36-30 18-4-18-4-36-30z"/><g class="look"><circle class="a" cy="-30" r="14"/><circle class="k" cy="-30" r="6"/></g><path d="M-26-50l-6-8M0-56v-10M26-50l6-8"/>',
    balloon: '<g class="float"><path class="a" d="M0-26c-14-8-22-18-22-30a22 22 0 0 1 44 0c0 12-8 22-22 30z"/><path d="M-4-22h8l-4-4zM0-22c-6 8 6 12 0 22"/><path d="M-12-60c1-6 5-9 10-10"/></g>',
    sun: '<g class="spin"><path class="y" d="M0-68l6 13 13-7-1 15 15 1-9 12 13 8-14 5 5 14-14-4-3 14-11-10-11 10-3-14-14 4 5-14-14-5 13-8-9-12 15-1-1-15 13 7z"/></g><circle class="w" cy="-32" r="12"/>',
    feather: '<g class="sway"><path class="a" d="M-22 0C-26-34-2-66 28-70c2 28-10 54-40 58z"/><path d="M-22 0C-10-26 4-44 20-60M-10-22l14-1M0-38l14-2"/></g>',
    gem: '<path class="a" d="M-30-46-16-64h32l14 18L0-4z"/><path d="M-30-46h60M-12-46 0-4l12-42-12-18z"/><path class="spark" d="M30-74v12M24-68h12"/>',
    clock: '<path class="w" d="M-22-68h44c0 24-16 26-16 34S22-22 22 0h-44c0-22 16-24 16-34S-22-44-22-68z"/><path class="y" d="M-14 0C-12-14 12-14 14 0z"/><path class="sand" d="M0-40v32"/><path d="M-27-68h54M-27 0h54"/>',
    bandage: '<g transform="rotate(-32 0 -26)"><rect class="b" x="-40" y="-40" width="80" height="28" rx="14"/><path class="w" d="M-14-40h28v28h-28z"/><path d="M-6-32v.1M6-32v.1M-6-20v.1M6-20v.1"/></g>',
    lamp: '<circle class="y glow" cy="-68" r="34"/><path d="M0-56V-2M-16 0h32"/><path class="b" d="M-24-54-14-88h28l10 34z"/>',
    orbs: '<g class="orbit"><circle class="a" cx="-22" cy="-24" r="17"/><circle class="b" cx="24" cy="-34" r="13"/><circle class="y" cx="2" cy="-66" r="9"/></g><path class="swap" d="M-22-50c6-12 14-18 24-20M26-14c-8 10-20 14-32 10"/>',
    note: '<g class="sway"><path class="b" d="M-18-4a10 8 0 1 1 0-14V-64l34-8v52a10 8 0 1 1-6-7V-54l-22 5V-12"/></g>',
    phones: '<path d="M-26-26v-14a26 26 0 0 1 52 0v14"/><g class="hop"><rect class="b" x="-34" y="-32" width="15" height="30" rx="7"/><rect class="b" x="19" y="-32" width="15" height="30" rx="7"/></g><path class="eq" d="M-10-8v-8M0-8v-20M10-8v-12"/>',
    tape: '<rect class="a" x="-40" y="-52" width="80" height="52" rx="7"/><rect class="w" x="-30" y="-44" width="60" height="28" rx="14"/><g class="spin2" style="transform-origin:-16px -30px"><circle class="b" cx="-16" cy="-30" r="8"/><path d="M-16-38v16M-24-30h16"/></g><g class="spin2" style="transform-origin:16px -30px"><circle class="b" cx="16" cy="-30" r="8"/><path d="M16-38v16M8-30h16"/></g><path d="M-20 0l5-9h30l5 9"/>',
    clapper: '<rect class="w" x="-36" y="-44" width="72" height="44" rx="4"/><path d="M-26-16h30M-26-26h44"/><g class="clap"><path class="b" d="M-36-46h72v-13h-72z"/><path d="M-26-46l7-13M-6-46l7-13M14-46l7-13"/></g>',
    house: '<path class="w" d="M-34 0v-44L0-74l34 30V0z"/><path class="b" d="M-44-40 0-80l44 40-7 8L0-65l-37 33z"/><path class="pt" d="M-9 0v-26H9V0z"/><path class="y blink" d="M-26-34h12v12h-12z"/><path class="y blink b2" d="M14-34h12v12H14z"/>',
    tower: '<path class="a" d="M-20 0v-88h40V0z"/><path class="y blink" d="M-12-78h9v9h-9zM4-58h9v9H4zM-12-38h9v9h-9z"/><path class="y blink b2" d="M4-78h9v9H4zM-12-58h9v9h-9zM4-38h9v9H4z"/><path d="M0-88v-10M-5 0v-14H5V0"/>',
    tree: '<g class="sway"><path d="M0 0v-40M0-20l10-10"/><path class="b" d="M0-84c16 0 24 12 22 22 8 8 2 24-12 23-6 6-18 5-22-1-14 2-20-14-12-23-2-12 10-21 24-21z"/></g>',
    frame: '<path d="M0-78v8M-20-60 0-78l20 18"/><g class="sway up"><rect class="y" x="-26" y="-62" width="52" height="58" rx="3"/><rect class="w" x="-18" y="-54" width="36" height="42"/><circle class="b" cy="-38" r="8"/><path class="a" d="M-14-12c0-20 28-20 28 0z"/></g>',
    sofa: '<path class="w" d="M-34-20v-24a10 10 0 0 1 10-10h48a10 10 0 0 1 10 10v24"/><path class="a" d="M-24-20v-16l14-6 8 20z"/><path class="y" d="M-50 0v-28a9 9 0 0 1 18 0v8h64v-8a9 9 0 0 1 18 0V0z"/><path d="M0-20V0"/>',
    yarn: '<g class="float-in"><path d="M14-52 34-84M22-46 44-74"/><circle class="a" cy="-24" r="24"/><path d="M-20-34C-8-42 10-40 20-30M-23-22C-8-32 10-30 22-16M-18-10C-6-20 8-18 16-8M-8-46C2-34 6-16 0-1"/></g><path class="ecg" pathLength="1" d="M20-6c12 8 18-4 28 5"/>',
    bag: '<path d="M-15-36c0-28 30-28 30 0"/><path class="a" d="M-27-38h54L33 0h-66z"/><path d="M-30-22h60"/><circle class="y" cy="-22" r="4"/><g class="sway up"><path class="pt" transform="translate(-20 -4) scale(.4)" d="M0 0C-14-10-20-18-20-26c0-7 5-11 10-11 5 0 8 3 10 7 2-4 5-7 10-7 5 0 10 4 10 11 0 8-6 16-20 26z"/></g>',
    ring: '<path class="b" d="M-24-22h48V0h-48z"/><path class="a" d="M-24-22l6-26h36l6 26z"/><g class="hop"><circle class="y" cy="-24" r="10"/><circle class="w" cy="-24" r="5"/><path class="w" d="M0-46l8 6-8 8-8-8z"/></g>',
    ticket: '<g class="sway"><path class="y" d="M-38-44h76v13a8 8 0 0 0 0 16v13h-76v-13a8 8 0 0 0 0-16z"/><path d="M18-44v42" stroke-dasharray="4 5"/><path class="b" d="M-28-20l10-3-6-12h6l12 9 12-3c6 0 6 5 0 6L-26-13z"/></g>',
    calendar: '<path class="w" d="M-28-54h56V0h-56z"/><path class="b" d="M-28-54h56v14h-56z"/><path d="M-16-60v12M16-60v12"/><path class="mark check" pathLength="1" d="M-12-20l9 9 16-18"/>'
  };
  /* 가는 안쪽 선. 사진 옆에 놓여도 비어 보이지 않게 이음새, 주름, 무늬를 채운다. */
  const FINE = {
    phone: 'M-5-59h10M-8-50h9M-8-44h16M-8-38h12M8-24h1M4-18h5', sofa: 'M-45-18v12M45-18v12M-30-6h22M8-6h22M-14-46v.1M4-46v.1M22-46v.1M12-40v14M-42 0v4M42 0v4', lamp: 'M-20-60l6-22M-10-56l4-30M10-56l-4-30M20-60l-6-22M-24-54c4 5 8 5 12 0 4 5 8 5 12 0 4 5 8 5 12 0 4 5 8 5 12 0',
    house: 'M-26-57l5 6M-13-69l5 6M13-69l-5 6M26-57l-5 6M-26-28h12M-20-34v12M14-28h12M20-34v12M-30-14h14M16-14h14M-30-7h14M16-7h14M5-13v.1', tower: 'M-20-82h2M-20-62h3M-20-42h3M20-68h-3M20-48h-3M-16-24h32M-16-19h32M-8-88v-5h16v5', tree: 'M-13-62q4 5 8 0M3-70q4 5 8 0M-3-52q4 5 8 0M9-56q3 4 6 0M-8-74q3 4 6 0',
    books: 'M-26-10h4M-26-5h4M-20-25h26M-20-20h18M-12-40h22M22-10h6M22-5h6', cup: 'M-18-23h32M-17-19h30M-12-8c5 5 14 5 19 0', umbrella: 'M0-79C-9-70-16-58-18-46M0-79C9-70 16-58 18-46M-30-52q4 3 8 2M22-50q4 1 8-2', box: 'M-32-31h64M-26-10h13M-26-5h9M18-24l6-6M24-22l4-4',
    window: 'M12-44h20M12-37h14M-32-58v.1M-26-58v.1', bag: 'M-22-31h9M-9-31h9M4-31h9M17-31h5M-26-6h9M-13-6h9M0-6h9M13-6h12', ticket: 'M-30-36h22M-30-31h12M24-34v22M28-34v22M32-32v18', ring: 'M-18-15h36M-18-8h36M-16-42h32', calendar: 'M-20-32h40M-20-24h8M12-24h8M-20-8h6M16-8h4M-20-46h6M14-46h6',
    shield: 'M0-58c8 6 14 7 21 8 1 20-6 34-21 42-15-8-22-22-21-42 7-1 13-2 21-8', tape: 'M-26-49h52M-22-12h8M14-12h8M-34-6h6M28-6h6', frame: 'M-22-58l4 4M22-58l-4 4M-22-8l4-4M22-8l-4-4M-7-42q7-8 14 0', yarn: 'M-15-41C-3-30 1-17-5-2M7-46C15-35 16-20 11-6M-23-27C-14-14-4-8 8-2', door: 'M-22-1h46M-30 0h60M16-78v70M20-80v74',
    gift: 'M-20-26h8M-20-20h8M-20-14h8M12-26h8M12-20h8M12-14h8M-25-40h50', key: 'M-22-5h8M-10-5h8M2-5h8M14-5h8', photo: 'M-14-48h8M-14-44h5M-16-10h20', scroll: 'M-20-60h22M-16-47h9M-16-36h11M-16-25h7', coin: 'M-18-4v4M-8-1v4M8-1v4M18-4v4M-18-13v4M-8-10v4M8-10v4M18-13v4', clapper: 'M-26-21h20M-26-11h50M-26-6h34M14-26h12', book: 'M-38-35c10-2 20-1 26 3M-38-25c10-2 20-1 26 3', gem: 'M-22-54l6 8M22-54l-6 8M-18-40 0-14M18-40 0-14', shoes: '', phones: 'M-31-26v18M-28-26v18M22-26v18M25-26v18'
  };
  const body = name => {
    const art = O[name], fine = FINE[name] && `<path class="fine" d="${FINE[name]}"/>`;
    return !fine ? art : art.startsWith('<g class="sway') && art.endsWith('</g>') ? art.slice(0, -4) + fine + '</g>' : art + fine;
  };
  const obj = (name, x, y = 0, s = 1, floor) => `<g class="go go-${name}" transform="translate(${x} ${y}) scale(${s})">${floor ? '<ellipse class="shade" cx="3" cy="1" rx="36" ry="4.500"/>' : ''}${body(name)}</g>`;

  /* 물건 뒤의 먼 풍경. 외곽선 없이 옅은 면으로만 그려 앞의 물건을 받쳐 준다. */
  const far = d => `<path class="far" d="${d}"/>`, near = d => `<path class="far2" d="${d}"/>`, pane = d => `<path class="pane" d="${d}"/>`;
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const cloud = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${far('M0 0a9 9 0 0 1 3-17 14 14 0 0 1 26-4 11 11 0 0 1 17 9 7 7 0 0 1 1 12z')}</g>`;
  const bush = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="far2" d="M0 0c-4-14 8-22 16-16 4-12 22-12 26 0 10-5 20 4 15 16z"/><path class="fine" d="M12-7q3 4 6 0M28-12q3 4 6 0M40-5q3 4 6 0"/></g>`;
  const city = (x, y, w, h, seed = 3) => {
    let out = '', win = '', at = x;
    for (let i = 0; at < x + w; i++) {
      const bw = 26 + (i * seed * 7) % 18, bh = h * (.45 + ((i * seed * 13) % 11) / 20);
      out += `M${at} ${y}v${-bh}h${bw}V${y}z`;
      for (let wy = y - bh + 8; wy < y - 10; wy += 11) for (let wx = at + 5; wx < at + bw - 6; wx += 9) if ((wx + wy * 3 + i) % 4 > 1) win += `M${wx.toFixed(1)} ${wy.toFixed(1)}h4v5h-4z`;
      at += bw + 3;
    }
    return far(out) + pane(win);
  };
  const plant = (x, y, s = 1) => `<g class="sway" ><g transform="translate(${x} ${y}) scale(${s})"><path class="a" d="M0-16C-22-20-26-40-20-50-6-44 0-32 0-16z"/><path class="a" d="M0-16C18-22 24-36 20-48 6-42 0-30 0-16z"/><path class="a" d="M0-18C-9-34-7-52 1-62 10-50 9-34 0-18z"/><path class="fine" d="M0-18C-6-30-12-38-18-46M0-18C6-28 12-36 18-44M1-20V-54"/><path class="b" d="M-13-17h26l-4 17H-9z"/><path class="fine" d="M-11-11h22"/></g></g>`;
  const shelf = (x, y, w) => { let at = x + 6, out = ''; for (let i = 0; at < x + w - 14; i++) { const bw = 7 + (i * 5) % 6, bh = 24 + (i * 11) % 15; out += `<rect class="${'abyw'[(i * 3) % 4]}" x="${at}" y="${y - bh}" width="${bw}" height="${bh}" rx="1.500"/><path class="fine" d="M${at + 2} ${y - bh + 6}h${bw - 4}M${at + 2} ${y - 6}h${bw - 4}"/>`; at += bw + (i % 5 === 4 ? 12 : 1); } return out + `<path class="w" d="M${x} ${y}h${w}v5h${-w}z"/>`; };
  const flags = (x, y, w) => { const n = Math.floor(w / 24); return `<path class="thin" d="M${x} ${y}q${w / 2} 22 ${w} 0"/>` + range(n, i => { const t = (i + .5) / n, px = x + w * t, py = y + 44 * t * (1 - t); return `<path class="${'aby'[i % 3]} thin" d="M${px - 7} ${py}h14l-7 13z"/>`; }); };
  const BACK = {
    npc: () => cloud(110, 34, .9) + cloud(438, 28, .8) + city(270, 114, 200, 66, 5) + bush(8, 114, .9) + bush(352, 114, .7) + bush(436, 114, .8),
    world: () => cloud(150, 30) + cloud(400, 26, .8) + city(0, 114, 560, 82, 3) + bush(196, 114, .8) + bush(286, 114, .8) + bush(400, 114, .7) + bush(506, 114, .8),
    music: () => far(range(37, i => `M${6 + i * 15} 114v${-(16 + (i * 23) % 62)}h9V114z`)) + flags(228, 6, 200) + bush(414, 114, .5),
    starts: () => far('M0 0h560v14q-14 12-28 0t-28 0-28 0-28 0-28 0-28 0-28 0-28 0-28 0-28 0-28 0-28 0-28 0-28 0-28 0-28 0-28 0-28 0-28 0-28 0z') + near('M0 0h22c4 40-2 76-16 114H0zM560 0h-22c-4 40 2 76 16 114h6z') + city(210, 114, 170, 54, 5)
  };
  const SHELFBACK = [() => flags(8, 6, 314) + city(110, 100, 130, 48, 5), () => cloud(20, 34, .8) + cloud(232, 28, .7) + bush(112, 100, .7) + bush(208, 100, .7), () => far(range(21, i => `M${6 + i * 15.200} 100v${-(14 + (i * 19) % 44)}h10V100z`)) + flags(60, 4, 210)];
  function draw(box, inner, cls) {
    const node = document.createElementNS(NS, 'svg');
    node.setAttribute('viewBox', box); node.setAttribute('class', 'ga ' + cls); node.setAttribute('aria-hidden', 'true'); node.setAttribute('focusable', 'false');
    node.innerHTML = inner; return node;
  }
  const icon = (name, cls = '') => draw('-50 -92 100 98', obj(name, 0), 'ga-icon ' + cls);
  const pop = node => { node.classList.remove('is-pop'); void node.getBoundingClientRect(); node.classList.add('is-pop'); };

  const SHELF = {
    progress: [['sofa', 70, 1.1], ['lamp', 160], ['bag', 240], ['yarn', 300, .6]],
    tips: [['cup', 70, 1.1], ['yarn', 160], ['ring', 260, 1.2]],
    examples: [['ticket', 80, 1.1], ['talk', 180], ['sofa', 275]],
    budget: [['feather', 90], ['book', 180], ['books', 285]],
    recommended: [['shield', 70], ['dial', 170, 1.1], ['pen', 270]],
    models: [['coin', 60], ['orbs', 160], ['sun', 275]],
    output: [['scroll', 80, 1.1], ['pen', 170], ['shield', 275]],
    memory: [['photo', 70, 1.2], ['book', 175], ['calendar', 285, 1.1]],
    commands: [['key', 64, 1.3]],
    status: [['window', 100, 1.2], ['calendar', 195], ['dial', 285]],
    transfer: [['phone', 90], ['box', 180, 1.1], ['ticket', 285]],
    restore: [['window', 90, 1.1], ['bandage', 195], ['yarn', 290, 1.1]]
  };
  const PICTURE = {
    transfer: () => draw('0 0 720 190', `<path class="hill" d="M52 172C60 96 128 66 190 84C230 40 330 22 392 62C450 30 560 40 586 92C640 88 672 122 676 172z"/>${cloud(60, 52)}${cloud(604, 60, .9)}${city(236, 172, 250, 84, 5)}${bush(20, 172)}${bush(330, 172, .9)}${bush(662, 172, .7)}<path class="ground" d="M10 172h700"/><path class="road" d="M150 120C250 40 470 40 570 120"/>${obj('phone', 96, 172, 1.7)}<g class="carry">${obj('box', 0, 0, .9)}</g>${obj('phone', 624, 172, 1.7)}`, 'ga-picture'),
    restore: () => draw('0 0 720 190', `<path class="hill" d="M52 172C60 96 128 66 190 84C230 40 330 22 392 62C450 30 560 40 586 92C640 88 672 122 676 172z"/>${cloud(60, 52)}${cloud(604, 60, .9)}${city(236, 172, 250, 84, 5)}${bush(20, 172)}${bush(330, 172, .9)}${bush(662, 172, .7)}<path class="ground" d="M10 172h700"/><g class="crack">${obj('window', 170, 172, 2)}<path class="mark" d="M196 48l-16 26 22 14-18 30 12 20"/></g><path class="road" d="M280 104c60-30 110-30 160 0"/><g class="patch">${obj('bandage', 360, 120, .8)}</g>${obj('window', 548, 172, 2)}`, 'ga-picture'),
    budget: () => draw('0 0 720 200', `<path class="hill" d="M52 184C60 108 128 78 190 96C230 52 330 34 392 74C450 42 560 52 586 104C640 100 672 134 676 184z"/>${cloud(50, 60)}${cloud(622, 70, .8)}${city(284, 184, 120, 70, 5)}${bush(16, 184)}${bush(632, 184, .9)}<path class="ground" d="M10 184h700"/>${obj('book', 176, 176, 2)}<g class="pile">${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect class="${'aby'[i % 3]} tome" style="--i:${i}" x="${[430, 440, 426, 444, 434, 446, 438][i]}" y="${162 - i * 22}" width="${[172, 150, 166, 140, 158, 136, 148][i]}" height="22" rx="4"/>`).join('')}</g><path class="flow" d="M280 90c50-40 90-40 140 0"/>`, 'ga-picture ga-budget')
  };
  const HEAD = {
    '모델별 추론값': 'dial', '추론 조절': 'heart', '설정 참고': 'pen', '함께 맞출 설정': 'key', '운용': 'orbs', '모델별 특징': 'talk', '참고': 'clock', '답변': 'scroll', '추천 답변 문체': 'pen', '문체': 'feather', '출력 가이던스': 'shield', 'AI 연기 방식': 'talk', '기타': 'window', '대화 기억 범위': 'phone', '장기기억 설정': 'photo',
    '이어가기와 시간': 'clock', '사건과 분위기': 'bolt', '출력과 장면 전환': 'scroll', '게시판과 기억': 'photo', '사용 시점': 'phone', '상태창 읽는 법': 'window', '사칭 방지 플레이': 'shield', '사칭 플레이': 'pen', '복원 지침': 'bandage'
  };
  const ROW = [[/^가성비|^비용/, 'coin'], [/^일반/, 'phone'], [/^고가/, 'gem'], [/^NSFW/, 'flame'], [/Helium/, 'balloon'], [/Hydrogen/, 'balloon'], [/Argon/, 'talk'], [/Carbon/, 'eye'], [/Neon/, 'lamp'], [/^FREE/, 'gift'], [/3\.0 Flash/, 'coin'], [/DeepSeek/, 'coin'], [/Flash$/, 'bolt'], [/2\.5 Pro/, 'heart'], [/3\.1 Pro/, 'flame'], [/GLM/, 'feather'], [/Kimi/, 'scroll'], [/Opus/, 'pen'], [/GPT/, 'sun'], [/로어북 예산/, 'books'], [/^진행 방식/, 'sofa'], [/^사건 발생/, 'bag'], [/^다음 행동/, 'lamp'], [/^적용/, 'pen'], [/^주의/, 'bolt']];
  /* 추론 조절: 장면의 세기만큼 선이 크게 뛴다. */
  const PULSE = { '일상': [5, 1], '심화': [11, 2], '갈등': [19, 3], 'NSFW': [15, 5] };
  const pulse = ([h, n]) => {
    let d = 'M0 24', step = 160 / n;
    for (let i = 0; i < n; i++) { const x = i * step; d += `H${x + step * .35}l${step * .1} ${-h} ${step * .14} ${h * 1.900} ${step * .1} ${-h * .9}H${x + step}`; }
    return draw('0 0 160 48', `<path class="pulse-base" d="${d}"/><path class="pulse-run" pathLength="1" style="--t:${3.400 - n * .45}s" d="${d}"/>`, 'ga-pulse');
  };
  const gauge = v => draw('0 0 200 116', `<path class="g-back" d="M20 100a80 80 0 0 1 160 0"/><path class="g-fill" pathLength="1" style="--v:${v}" d="M20 100a80 80 0 0 1 160 0"/><g class="g-hand" style="--v:${v}"><path d="M100 100V42"/></g><circle class="k" cx="100" cy="100" r="8"/>`, 'ga-gauge');
  const toggle = on => draw('0 0 46 26', '<rect class="t-track" x="2" y="2" width="42" height="22" rx="11"/><circle class="t-knob" cx="13" cy="13" r="8"/>', 'ga-toggle' + (on ? ' is-on' : ''));

  /* 면마다 밝은 띠와 그늘을 넣는다. 경계가 또렷한 칠이라 번지지 않는다. */
  function shades() {
    const defs = draw('0 0 1 1', '<defs>' + ['a', 'b', 'y', 'w'].map(c => `<linearGradient id="ga-${c}" x1="0" y1="0" x2="1" y2=".55"><stop class="hi-${c}" offset="0"/><stop class="hi-${c}" offset=".16"/><stop class="mid-${c}" offset=".16"/><stop class="mid-${c}" offset=".66"/><stop class="lo-${c}" offset=".66"/><stop class="lo-${c}" offset="1"/></linearGradient>`).join('') + '</defs>', 'ga-defs');
    (document.querySelector('.site-shell') || document.body).append(defs);
  }
  /* 페이지 제목 옆 장면. 제목 줄의 밑선이 바닥이 된다. */
  const PAGES = { npc: [['house', 60], ['frame', 160], ['frame', 235, .85], ['bag', 330, 1.2], ['ring', 420, 1.2], ['tree', 510, 1.2]], world: [['tower', 45], ['tower', 100, .8], ['lamp', 180, 1.2], ['tree', 265, 1.2], ['bag', 360, 1.2], ['house', 480, 1.2]], music: [['phones', 70, 1.3], ['tape', 190, 1.3], ['note', 300, 1.2], ['cup', 385], ['note', 455, .8], ['yarn', 515, .8]], starts: [['clapper', 65, 1.2], ['ticket', 180, 1.2], ['ring', 285, 1.3], ['calendar', 385, 1.2], ['lamp', 490, 1.2]] };
  /* 긴 화면은 탭으로 나눠 한 묶음씩 보여 준다. groups: [이름, 그림, 보여 줄 요소들] */
  const chosen = {};
  let serial = 0;
  function tabs(key, before, groups, label) {
    groups = groups.map(g => [g[0], g[1], g[2].filter(Boolean)]).filter(g => g[2].length);
    if (groups.length < 2) return;
    const all = [...new Set(groups.flatMap(g => g[2]))], bar = document.createElement('div'), id = 'ga-tab-' + (++serial);
    bar.className = 'ga-tabs'; bar.setAttribute('role', 'tablist'); bar.setAttribute('aria-label', label);
    const buttons = groups.map(([name, art, nodes], i) => {
      const b = document.createElement('button'); b.type = 'button'; b.id = `${id}-${i}`; b.setAttribute('role', 'tab');
      nodes.forEach((n, k) => { n.id = n.id || `${id}-${i}-${k}`; }); b.setAttribute('aria-controls', nodes.map(n => n.id).join(' '));
      b.append(icon(art, 'ga-tab-art'), name); b.addEventListener('click', () => select(i, true)); bar.append(b); return b;
    });
    function select(i, user) {
      chosen[key] = i;
      buttons.forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
      all.forEach(n => n.classList.toggle('is-away', !groups[i][2].includes(n)));
      all.forEach(n => n.classList.toggle('is-first', n === groups[i][2][0]));
      if (user) pop(buttons[i]);
    }
    bar.addEventListener('keydown', e => {
      const at = buttons.indexOf(document.activeElement), n = buttons.length, to = { ArrowRight: (at + 1) % n, ArrowLeft: (at + n - 1) % n, Home: 0, End: n - 1 }[e.key];
      if (at < 0 || to === undefined) return; e.preventDefault(); select(to, true); buttons[to].focus({ preventScroll: true });
    });
    before.before(bar); select(Math.min(chosen[key] || 0, buttons.length - 1));
  }
  function worldTabs() {
    const world = document.querySelector('.page-world #world-content'), dossier = world?.querySelector('.world-dossier'), ideas = world?.querySelector('.world-ideas');
    const files = [...(dossier?.querySelectorAll('.world-file-list > .world-file') || [])];
    if (!ideas || !files.length) return;
    const lead = [...dossier.children].filter(n => !n.matches('.section-heading,.world-file-list')), photo = document.querySelector('.page-world .world-panorama');
    files.forEach(f => f.querySelectorAll('.world-file-toggle[aria-expanded="false"]').forEach(b => b.click()));
    [['공간과 일상', 'sofa', [0, 2], true], ['유예와 약혼', 'ring', [1, 3]], ['연애와 친구', 'frame', [4, 5]]].forEach(([, , list]) => [...list].sort((a, b) => a - b).forEach((i, n) => { const h = files[i]?.querySelector('h3'); if (h) h.dataset.number = `0${n + 1}`; }));
    tabs('world', world.firstElementChild, [...[['공간과 일상', 'sofa', [0, 2], true], ['유예와 약혼', 'ring', [1, 3]], ['연애와 친구', 'frame', [4, 5]]].map(([name, art, list, first]) => [name, art, [dossier, ...(first ? [photo, ...lead] : []), ...list.map(i => files[i])]]), ['이야기 소재', 'talk', [ideas]]], '세계관 나눠 보기');
  }
  function guideTabs(key) {
    if (!panel || $(':scope .ga-tabs')) return;
    const by = name => $$('.guide-model-section').find(s => $(':scope > h3', s)?.textContent.trim() === name);
    if (key === 'recommended') {
      const group = $('.guide-settings-group'), grids = $$('.settings-table-grid');
      if (group) {
        const own = [...group.children].filter(n => !n.matches('.guide-models')), base = $('.guide-models > .guide-card, .guide-models > :not(.guide-model-section)', group);
        tabs(key, $('.guide-settings-overview') || group, [['플레이 방식', 'phone', [$('.guide-settings-overview')]], ['공통 설정', 'dial', [...own, by('함께 맞출 설정')]], ['모델별 추론값', 'orbs', [by('모델별 추론값')]], ['추론 조절', 'heart', [by('추론 조절'), base, by('설정 참고')]]], '추천 설정값 나눠 보기');
      } else if (grids.length > 1) {
        const path = $$('.settings-path');
        tabs(key + '-n', path[0], [['대화', 'talk', [path[0], grids[0]]], ['기억', 'photo', [path[1], grids[1]]]], '추천 설정값 나눠 보기');
      }
    }
    if (key === 'models') { const box = $('.guide-models'); if (box) tabs(key, box, [['상황별 조합', 'orbs', [by('운용'), by('참고')]], ['모델별 특징', 'talk', [by('모델별 특징')]]], '모델 추천 나눠 보기'); }
    if (key === 'output') { const box = $('.guidance-code-grid'), cards = box ? [...box.children] : []; if (cards.length > 2) tabs(key, box, [['기본 가이던스', 'shield', cards.filter(c => !c.matches('.is-optional'))], ['선택 가이던스', 'pen', cards.filter(c => c.matches('.is-optional'))]], '출력 가이던스 나눠 보기'); }
  }
  function masthead() {
    const page = (document.body.className.match(/page-(\w+)/) || [])[1], head = document.querySelector('.page-masthead'), things = PAGES[page];
    if (!head || !things) return;
    const scene = draw('0 0 560 118', (BACK[page] ? BACK[page]() : '') + '<path class="ground" d="M0 114h560"/>' + things.map(([n, x, s = 1.1]) => obj(n, x, 114, s, true)).join(''), 'ga-scene');
    scene.addEventListener('click', e => { const g = e.target.closest('.go'); if (g) pop(g); });
    head.append(scene); head.classList.add('has-scene');
  }
  /* 방 그림의 벽: 창밖 풍경, 액자, 책 선반, 화분, 마룻바닥 */
  const wall = () => `<rect class="wall" x="8" y="6" width="664" height="190" rx="14"/><path class="paper" d="${range(27, i => `M${26 + i * 24} 12v150`)}"/>`
    + `<rect class="w" x="262" y="22" width="128" height="96" rx="4"/><rect class="sky" x="269" y="29" width="114" height="82"/><g>${city(271, 111, 108, 56, 5)}</g><path class="fine" d="M326 29v82M269 68h114"/><path class="b" d="M256 18c22 24 22 70 4 104h-12V18zM396 18c-22 24-22 70-4 104h12V18z"/><path class="fine" d="M254 24c10 26 10 62 0 92M398 24c-10 26-10 62 0 92"/><path class="k" d="M244 14h164v5H244z"/>`
    + shelf(436, 66, 150) + `<rect class="w" x="608" y="30" width="44" height="54" rx="2"/><rect class="a" x="614" y="36" width="32" height="30"/><path class="b" d="M614 66l10-14 8 9 5-6 9 11z"/><path class="fine" d="M614 73h20M614 78h12"/>`
    + `<rect class="w" x="150" y="34" width="60" height="42" rx="2"/><path class="y" d="M156 40h48v30h-48z"/><path class="fine" d="M162 62c8-14 14-14 20-4s10 2 16-8M166 48h8"/>`
    + `<path class="skirt" d="M8 160h664M8 168h664"/><path class="wood" d="M8 168h664v28H8z"/><path class="fine" d="M8 178h664M8 187h664M70 168v10M190 178v9M300 168v10M410 187v9M520 178v9M610 168v10M130 187v9"/><path class="ground" d="M8 196h664"/>${plant(646, 196, 1.100)}`;
  function room() {
    const copy = document.querySelector('.world-file:first-child .world-file-copy'), text = copy && copy.querySelector(':scope > p');
    if (!text || document.querySelector('.ga-room')) return;
    const scene = draw('0 0 680 220', wall() + [['sofa', 100, 1.7], ['lamp', 245, 1.5], ['cup', 350, 1.3], ['yarn', 460, 1.5], ['ticket', 590, 1.500]].map(([n, x, s]) => obj(n, x, 196, s, true)).join(''), 'ga-room');
    scene.addEventListener('click', e => { const g = e.target.closest('.go'); if (g) pop(g); });
    copy.append(scene);
  }
  function faces() {
    document.querySelectorAll('.page-npc .npc-note-label').forEach((l, i) => { if (!l.querySelector('svg')) l.prepend(icon(i % 2 ? 'heart' : 'bolt', 'ga-note')); });
  }
  shades(); masthead(); room(); faces(); worldTabs();
  const people = document.querySelector('.page-npc #npc-detail'); if (people) new MutationObserver(faces).observe(people, { childList: true });
  if (!panel || !menu) return;

  const once = (node, key) => node && !node.dataset.ga && (node.dataset.ga = key || '1');
  function table(section) {
    const t = $('.guide-table', section); if (!t) return;
    t.setAttribute('role', 'table'); $$('tbody', t).forEach(b => b.setAttribute('role', 'rowgroup'));
    const title = $(':scope > h3', section)?.textContent.trim() || '';
    let long = false;
    $$('tr', t).forEach(tr => {
      const th = $('th', tr), td = $('td', tr); tr.setAttribute('role', 'row');
      if (!th || !td) return;
      th.setAttribute('role', 'rowheader'); td.setAttribute('role', 'cell');
      const name = th.textContent.trim(), value = td.textContent.trim();
      if (title === '추론 조절' && PULSE[name]) { tr.classList.add('ga-beat'); td.prepend(pulse(PULSE[name])); return; }
      if (/^(켬|적용|선택 적용)$/.test(value)) td.append(toggle(true));
      else if (/^(끔|OFF)$/.test(value)) td.append(toggle(false));
      const hit = /운용|특징|설정 참고/.test(title) || !title ? ROW.find(r => r[0].test(name)) : null;
      if (hit) { long = true; tr.prepend(icon(hit[1], 'ga-row')); tr.classList.add('ga-item'); if (/Opus/.test(name)) tr.classList.add('ga-wide'); }
    });
    section.classList.add(long ? 'ga-items' : title === '추론 조절' ? 'ga-beats' : 'ga-menu');
    if (title === '운용') section.classList.add('ga-lanes');
    if (!title) section.classList.add($('.guide-progress') === section ? 'ga-steps' : 'ga-notes');
    if (title === '운용') $$('.model-flow-arrow', section).forEach(a => { a.setAttribute('aria-label', a.textContent.trim()); a.replaceChildren(draw('0 0 44 30', '<path class="sw sw1" d="M4 10h32M29 3l8 7-8 7"/><path class="sw sw2" d="M40 21H8M15 14l-8 7 8 7"/>', 'ga-swap')); });
  }
  function heading() {
    const h = $(':scope > .guide-topic-heading'), key = menu.querySelector('[aria-selected="true"]')?.dataset.guideItem;
    if (!h || !key || $('.ga-shelf', h)) return key;
    const things = SHELF[key] || [], row = draw('0 0 330 104', (key === 'commands' ? '' : SHELFBACK[Object.keys(SHELF).indexOf(key) % 3]()) + things.map(([n, x, s = 1]) => obj(n, x, 100, s, true)).join(''), 'ga-shelf'), shelf = row;
    if (key === 'commands') { shelf.insertAdjacentHTML('beforeend', '<g class="typed"><path class="b" d="M126 14h176a12 12 0 0 1 12 12v24a12 12 0 0 1-12 12H146l-16 12V62h-4a12 12 0 0 1-12-12V26a12 12 0 0 1 12-12z"/><text x="130" y="45">/이어서</text></g>'); }
    h.append(shelf);
    shelf.addEventListener('click', e => { const g = e.target.closest('.go'); if (g) pop(g); });
    return key;
  }
  function budgetPicture(node) {
    const wrap = document.createElement('div'), range = document.createElement('input');
    wrap.className = 'ga-play'; range.type = 'range'; range.min = 1; range.max = 7; range.value = 5; range.setAttribute('aria-label', '책 더미 높이 바꾸기');
    const set = () => { $$('.tome', node).forEach((t, i) => t.classList.toggle('is-in', i < range.value)); range.style.setProperty('--fill', (range.value - 1) / 6 * 100 + '%'); };
    range.addEventListener('input', set); set(); wrap.append(node, range); return wrap;
  }
  function examples() {
    const list = $('.play-ideas'); if (!once(list)) return;
    const pick = document.createElement('button'); pick.type = 'button'; pick.className = 'ga-pick';
    pick.append(draw('-26 -46 52 50', '<g class="die"><rect class="w" x="-20" y="-40" width="40" height="40" rx="10"/><circle class="b" cx="-9" cy="-29" r="4"/><circle class="b" cx="9" cy="-29" r="4"/><circle class="b" cy="-20" r="4"/><circle class="b" cx="-9" cy="-11" r="4"/><circle class="b" cx="9" cy="-11" r="4"/></g>', 'ga-die'), '하나 뽑기');
    list.before(pick);
    let last = -1;
    pick.addEventListener('click', () => {
      const items = [...list.children]; let n; do n = Math.floor(Math.random() * items.length); while (n === last); last = n;
      pop(pick); items.forEach((li, i) => { li.classList.toggle('is-picked', i === n); });
      const box = items[n].getBoundingClientRect(); if (box.top < 0 || box.bottom > innerHeight) window.pageGlide?.(document.scrollingElement, { top: scrollY + box.top + box.height / 2 - innerHeight / 2 });
    });
  }
  function commands() {
    const text = $('.typed text'); if (!text) return;
    let timer;
    const type = word => { clearInterval(timer); let n = 1; text.textContent = '/'; timer = setInterval(() => { text.textContent = word.slice(0, ++n); if (n >= word.length) clearInterval(timer); }, 70); };
    $$('.command-explainer').forEach(row => {
      if (!once(row)) return;
      const word = $('code', row).textContent.trim();
      row.addEventListener('pointerenter', () => type(word)); row.addEventListener('click', () => { type(word); pop(row); });
    });
  }
  function dress() {
    const key = heading();
    $$('.guide-model-section').forEach(s => { if (once(s)) table(s); });
    $$('.guide-model-section > h3,.guide-card > h3').forEach(h => { const name = HEAD[h.textContent.trim()]; if (name && !h.closest('.copy-card') && once(h)) h.prepend(icon(name, 'ga-head')); });
    $$('.setting-metric').forEach((m, i) => { if (once(m)) m.prepend(gauge([.72, .45, 1][i] ?? .5)); });
    $$('.copy-button').forEach(b => {
      if ($('.ga-copy', b)) return;
      b.classList.toggle('is-ok', b.textContent.trim() !== '내용 복사');
      b.prepend(draw('0 0 24 24', '<path class="cp" d="M9 4h10v13H9z"/><path class="cp" d="M6 8v12h9"/><path class="ok" pathLength="1" d="M5 12l5 5L20 6"/>', 'ga-copy'));
    });
    if (PICTURE[key] && !$('.ga-picture')) {
      const pic = PICTURE[key](); panel.append(key === 'budget' ? budgetPicture(pic) : pic);
      pic.addEventListener('click', e => { const g = e.target.closest('.go,.tome'); if (g) pop(g); });
    }
    if (key === 'examples') examples();
    if (key === 'commands') commands();
    guideTabs(key);
    panel.dataset.topic = key;
  }
  new MutationObserver(dress).observe(panel, { childList: true, subtree: true });
  dress();
})();
