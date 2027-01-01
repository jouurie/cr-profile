/*! © rie.nz. 이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다.
    This site contains modified versions of purchased, licensed assets. Unauthorized copying, modification, redistribution or imitation of its design is prohibited. */
/* Shared LOVE_OS behavior. The character's page owns its original content. */
(() => {
  'use strict';
  const root = document.documentElement;
  const character = root.dataset.character;
  if (!character) return;
  const ig = character === 'igyeol';
  const secretMode = ig ? 'obsession' : 'honest';
  const modeKey = 'love-os-mode:' + character;
  const clockKey = 'love-os-clock:' + character;
  const read = key => { try { return sessionStorage.getItem(key); } catch { return null; } };
  const write = (key, value) => { try { sessionStorage.setItem(key, value); } catch {} };
  const lightingKey = 'cr-living-room-lighting';
  function readMode() {
    if (!ig) {
      // Preserve the accepted Chaerin site's persistent lighting preference.
      try { if (localStorage.getItem(lightingKey) !== null) return localStorage.getItem(lightingKey) === 'night' ? secretMode : 'surface'; } catch {}
    }
    return read(modeKey) === secretMode ? secretMode : 'surface';
  }
  root.dataset.mode = readMode();

  function create(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function applyMode(mode) {
    const secret = mode === secretMode;
    root.dataset.mode = secret ? secretMode : 'surface';
    document.querySelectorAll('[data-exe-toggle]').forEach(button => {
      button.setAttribute('aria-pressed', String(secret));
    });
    document.querySelectorAll('.exe-secret-note, .exe-tsundere-memo, .exe-scene-pins, .cr-night-note').forEach(node => {
      node.inert = !secret;
      node.setAttribute('aria-hidden', String(!secret));
    });
    if (!secret) document.querySelectorAll('.exe-scene-pin').forEach(node => node.setAttribute('aria-expanded', 'false'));
  }
  // Storage events update background documents; the active same-origin route
  // receives the selected mode immediately so controls become usable together.
  function syncVisibleMode(mode) {
    try {
      const host = window.parent === window ? window : window.parent;
      if (host.document.documentElement.dataset.character !== character) return;
      const peers = [host, ...[...host.document.querySelectorAll('iframe.ig-route-frame:not([hidden]), iframe.cr-route-frame:not([hidden])')].map(frame => frame.contentWindow)];
      for (const peer of peers) {
        if (!peer || peer === window || peer.document.documentElement.dataset.character !== character) continue;
        peer.dispatchEvent(new peer.CustomEvent('love-os-mode-change', { detail: mode }));
      }
    } catch { /* Standalone file previews retain the storage event fallback. */ }
  }
  addEventListener('love-os-mode-change', event => {
    if (event.detail === 'surface' || event.detail === secretMode) applyMode(event.detail);
  });
  function toggle() {
    const next = root.dataset.mode === secretMode ? 'surface' : secretMode;
    applyMode(next);
    write(modeKey, next);
    syncVisibleMode(next);
    if (!ig) {
      try { localStorage.setItem(lightingKey, next === secretMode ? 'night' : 'surface'); } catch {}
    }
  }
  addEventListener('storage', event => {
    if (event.storageArea === sessionStorage && event.key === modeKey) applyMode(event.newValue);
    if (!ig && event.key === lightingKey) applyMode(event.newValue === 'night' ? secretMode : 'surface');
  });
  function toggleButton(cls, label) {
    const button = create('button', cls, label);
    button.type = 'button';
    button.dataset.exeToggle = '';
    button.setAttribute('aria-pressed', String(root.dataset.mode === secretMode));
    button.addEventListener('click', toggle);
    return button;
  }
  function displaySegments(container, text) {
    const parts = text.split(' · ');
    if (container.children.length === parts.length) {
      parts.forEach((part, index) => {
        if (container.children[index].textContent !== part) container.children[index].textContent = part;
      });
      return;
    }
    container.replaceChildren(...parts.flatMap((part, index) => [
      ...(index ? [document.createTextNode(' ')] : []),
      create('span', 'exe-segment', part)
    ]));
  }
  function installTaskbar() {
    const header = document.querySelector('.site-shell>header');
    if (!header || window.IG_FRAME_CONTENT || window.CR_FRAME_CONTENT) return;
    let tray = header.nextElementSibling;
    let state;
    if (tray?.matches('.exe-taskbar')) {
      const button = tray.querySelector('[data-exe-toggle]');
      button.addEventListener('click', toggle);
      state = tray.querySelector('.exe-tray-status');
    } else {
      tray = create('div', 'exe-taskbar');
      tray.setAttribute('role', 'toolbar');
      tray.setAttribute('aria-label', 'LOVE_OS 작업표시줄');
      const system = create('span', 'exe-system', 'LOVE_OS v2.0');
      const button = toggleButton('exe-mode-toggle', ig ? 'SURFACE.exe ↔ HIDDEN_LOG.sys' : '거실 조명 · 오후 노을 ↔ 심야 식탁');
      state = create('span', 'exe-tray-status');
      tray.append(system, button, state);
      header.after(tray);
    }
    if (!ig) {
      displaySegments(state, '거실 24°C · 식탁 2인분 대기 중 · 1석 비워둠');
      return;
    }
    let started = Number(read(clockKey));
    if (!started || started > Date.now()) {
      started = Date.now();
      write(clockKey, String(started));
    }
    const tick = () => {
      const total = 3 * 86400 + 14 * 3600 + Math.floor((Date.now() - started) / 1000);
      const day = Math.floor(total / 86400);
      const hours = Math.floor(total / 3600) % 24;
      const minutes = String(Math.floor(total / 60) % 60).padStart(2, '0');
      const seconds = String(total % 60).padStart(2, '0');
      displaySegments(state, '마지막 답장 대기 · ' + day + '일 ' + hours + ':' + minutes + ':' + seconds);
    };
    tick();
    const timer = setInterval(tick, 1000);
    addEventListener('pagehide', () => clearInterval(timer), { once: true });
  }
  function installProfile() {
    const heading = document.querySelector('.records-heading');
    const records = document.querySelector('#record-list');
    if (heading && records) {
      const hint = heading.querySelector(':scope > span');
      const control = toggleButton('exe-records-toggle', hint?.textContent.trim() || '기록을 뒤집어 보세요');
      if (hint) hint.replaceWith(control);
      else heading.append(control);
      const stack = create('div', 'exe-note-stack');
      const surface = create('p', 'exe-surface-note', ig ? '돌아올 시간에 맞춰 현관등을 켜 둡니다.' : '손님이 올지 몰라 자리를 비워 두었습니다.');
      const secret = create('div', ig ? 'exe-secret-note' : 'exe-tsundere-memo');
      const notes = ig ? ['귀가 시간 · 휴대폰 메모에 기록', '답장 간격 · 지연 주기 확인', '영수증 · 약국 결제 내역 보관'] : ['여행 예약 · 당신의 방은 내 옆방', '뜨개질 · 당신에게 맞춘 색과 치수', '식탁 · 한 사람을 위해 비워 둔 자리'];
      notes.forEach(text => { const row = create('span', 'exe-segmented-text'); displaySegments(row, text); secret.append(row); });
      stack.append(surface, secret);
      records.after(stack);
    }
    const scene = document.querySelector('.page-index #intro .scene');
    if (!scene) return;
    const photo = scene.querySelector(':scope > img');
    if (photo) {
      const alignShade = () => scene.style.setProperty('--exe-photo-bottom', photo.offsetTop + photo.offsetHeight + 'px');
      photo.addEventListener('load', alignShade);
      if (typeof ResizeObserver !== 'undefined') new ResizeObserver(alignShade).observe(photo);
      alignShade();
    }
    if (ig && scene.dataset.exeNightImg) {
      const night = create('img', 'exe-night-scene');
      night.alt = '';
      night.src = scene.dataset.exeNightImg;
      night.setAttribute('aria-hidden', 'true');
      night.decode().then(() => scene.append(night), () => {});
    }
    const pins = create('div', 'exe-scene-pins');
    const entries = ig
      ? [['도어락', '귀가 시간 메모', 55, 48], ['약 봉투', '약국 영수증 보관', 81, 43], ['휴대폰', '답장 지연 주기 확인', 90, 60]]
      : [['식탁', '한 사람을 위해 비워 둔 자리', 72, 58], ['찻잔', '손님용 잔 하나', 78, 43], ['소파', '늘 비워 둔 자리', 25, 58]];
    entries.forEach(([label, text, x, y], index) => {
      const pin = create('button', 'exe-scene-pin');
      pin.type = 'button';
      pin.setAttribute('aria-label', label);
      const marker = create('span', 'exe-pin-marker', String(index + 1));
      marker.setAttribute('aria-hidden', 'true');
      pin.append(marker);
      pin.style.setProperty('--pin-x', x + '%');
      pin.style.setProperty('--pin-y', y + '%');
      pin.setAttribute('aria-expanded', 'false');
      const note = create('span', 'exe-pin-note');
      note.append(create('span', 'exe-pin-label', label), create('span', '', text));
      note.id = 'exe-pin-note-' + index;
      pin.setAttribute('aria-controls', note.id);
      pin.append(note);
      pin.addEventListener('click', () => {
        const open = pin.getAttribute('aria-expanded') !== 'true';
        pins.querySelectorAll('button').forEach(peer => peer.setAttribute('aria-expanded', 'false'));
        pin.setAttribute('aria-expanded', String(open));
      });
      pin.addEventListener('keydown', event => {
        if (event.key === 'Escape') pin.setAttribute('aria-expanded', 'false');
      });
      pins.append(pin);
    });
    scene.append(pins);
  }
  // 이야기 소재 목록을 화살표 키로 옮긴다
  function installWorld() {
    const ideas = document.querySelector('#world-content .world-ideas');
    if (!ideas) return;
    const picker = ideas.querySelector('.world-cue-directory'), cues = [...(picker?.querySelectorAll('.world-cue-file') || [])];
    picker?.addEventListener('keydown', event => {
      const index = cues.indexOf(event.target);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? cues.length - 1 :
        ['ArrowRight', 'ArrowDown'].includes(event.key) ? (index + 1) % cues.length :
        ['ArrowLeft', 'ArrowUp'].includes(event.key) ? (index + cues.length - 1) % cues.length : -1;
      if (index < 0 || next < 0) return;
      event.preventDefault();
      cues[next].click();
      cues[next].focus({ preventScroll: true });
    });
  }

  function installPlayer() {
    const player = document.querySelector('.player');
    const play = document.querySelector('#track-play');
    if (!player || !play) return;
    const meter = create('div', 'exe-level-meter');
    meter.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 7; i++) {
      const bar = create('span', '');
      bar.style.setProperty('--beat-delay', (-i * 90) + 'ms');
      meter.append(bar);
    }
    player.querySelector('img, .cr-cd-deck')?.after(meter);
    const sync = () => meter.classList.toggle('is-playing', play.getAttribute('aria-pressed') === 'true');
    new MutationObserver(sync).observe(play, { attributes: true, attributeFilter: ['aria-pressed'] });
    sync();
  }
  document.addEventListener('DOMContentLoaded', () => {
    document.body.classList.add('exe-desktop-stage');
    installTaskbar();
    if (!window.IG_FRAME_SHELL && !window.CR_FRAME_SHELL) {
      installProfile();
      installWorld();
      installPlayer();
    }
    applyMode(root.dataset.mode);
  }, { once: true });
})();
