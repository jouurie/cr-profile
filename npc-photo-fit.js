/*! © rie.nz. 이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다.
    This site contains modified versions of purchased, licensed assets. Unauthorized copying, modification, redistribution or imitation of its design is prohibited. */
(() => {
  'use strict';
  if (window.CR_FRAME_SHELL) return;
  const start = () => {
    const detail = document.getElementById('npc-detail');
    if (!detail) return;
    const desktop = matchMedia('(min-width:1040px)');
    let current, resize, pending = 0;
    const fit = () => {
      pending = 0;
      if (!current?.isConnected) return;
      if (!desktop.matches) { current.style.removeProperty('--npc-portrait-column'); return; }
      const figure = current.querySelector('.npc-photo'), slot = current.querySelector('.npc-photo-slot'), intro = current.querySelector('.npc-intro');
      if (!figure || !slot || !intro) return;
      const frameStyle = getComputedStyle(figure), slotStyle = getComputedStyle(slot);
      const frameWidth = parseFloat(frameStyle.width), frameHeight = parseFloat(frameStyle.height);
      const slotWidth = parseFloat(slotStyle.width), slotHeight = parseFloat(slotStyle.height);
      const rightHeight = intro.getBoundingClientRect().height;
      if (!(slotWidth > 0 && slotHeight > 0 && rightHeight > 0)) return;
      const extraWidth = frameWidth - slotWidth, extraHeight = frameHeight - slotHeight;
      const width = Math.min(240, Math.max(1, (rightHeight - extraHeight) * slotWidth / slotHeight + extraWidth));
      if (Math.abs(width - frameWidth) > .25) current.style.setProperty('--npc-portrait-column', width.toFixed(4) + 'px');
    };
    const schedule = () => { if (!pending) pending = requestAnimationFrame(fit); };
    const attach = () => {
      resize?.disconnect();
      current = detail.querySelector('.npc-preview');
      const intro = current?.querySelector('.npc-intro');
      if (intro) { resize = new ResizeObserver(schedule); resize.observe(intro); schedule(); }
    };
    new MutationObserver(attach).observe(detail, { childList: true });
    desktop.addEventListener('change', schedule);
    document.fonts.ready.then(schedule);
    attach();
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start, { once: true }) : start();
})();
