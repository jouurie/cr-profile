/*! © rie.nz. 이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다.
    This site contains modified versions of purchased, licensed assets. Unauthorized copying, modification, redistribution or imitation of its design is prohibited. */
/* No right-click menu, text dragging or image dragging. Copy buttons and text fields keep working. */
(() => {
  'use strict';
  const mark = '9911d59a';
  const field = 'textarea, [contenteditable=""], [contenteditable="true"], input:not([type="range"], [type="checkbox"], [type="radio"], [type="button"], [type="submit"])';
  for (const type of ['contextmenu', 'selectstart', 'dragstart']) {
    addEventListener(type, event => {
      const target = event.target?.nodeType === 1 ? event.target : event.target?.parentElement;
      if (target?.closest(field) || (type === 'dragstart' && target?.closest('[draggable="true"]'))) return;
      event.preventDefault();
    }, { capture: true });
  }
  const rules = 'img, a { -webkit-user-drag: none; -webkit-touch-callout: none; } @media (hover: none) { html { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; } textarea, input { -webkit-user-select: text; user-select: text; } }';
  try {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(rules);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  } catch {
    const style = document.createElement('style');
    style.textContent = rules;
    document.head.append(style);
  }
  if (window.top !== window) return;
  const settle = () => {
    for (const part of document.querySelectorAll('section, article, header, footer, nav, figure, dialog')) if (!part.dataset.r) part.dataset.r = mark;
  };
  let timer = 0;
  const later = () => { clearTimeout(timer); timer = setTimeout(settle, 400); };
  const start = () => { settle(); new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', start) : start();
})();
