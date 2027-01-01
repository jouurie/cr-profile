/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/* Keep the same character order on every introduction site. */
(() => {
  if (window.CR_FRAME_CONTENT) return;
  const header = document.querySelector('.site-shell > header');
  if (!header || header.querySelector('.character-switcher')) return;
  const menu = document.createElement('details');
  menu.className = 'character-switcher';
  const trigger = document.createElement('summary');
  trigger.setAttribute('aria-label','다른 캐릭터'); trigger.title='다른 캐릭터'; trigger.innerHTML="<svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" aria-hidden=\"true\"><circle cx=\"9\" cy=\"8\" r=\"3\"/><path d=\"M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 4v2\"/></svg>";
  const list = document.createElement('ul'); list.className = 'character-switch-list';
  const characters = [
    { id: 'home', name: '소개 페이지', href: '../index.html' },
    { id: 'ww', name: '와이어트, 웨이드', href: '../ww-profile/index.html' },
    { id: 'ig', name: '이결', href: '../ig-profile/index.html' },
    { id: 'cr', name: '채린', href: './index.html' },
    { id: 'sh', name: '세혁', href: '../sh-profile/index.html' },
    { id: 'is', name: '판결의 마녀', href: '../is-profile/index.html' }
  ];
  characters.forEach(character => {
    const item = document.createElement('li');
    const current = character.id === 'cr';
    const row = document.createElement(current ? 'span' : 'a');
    row.className = 'character-switch-row' + (current ? ' is-current' : '');
    if (character.id === 'home') row.classList.add('is-hub');
    if (current) row.setAttribute('aria-current', 'true'); else row.href = character.href;
    const name = document.createElement('span'); name.textContent = character.name;
    const state = document.createElement('small'); state.textContent = current ? '현재 소개' : character.id === 'home' ? '전체 캐릭터 ↗' : '소개 바로가기 ↗';
    row.append(name, state); item.append(row); list.append(item);
  });
  const compactStyle = document.createElement('style'); compactStyle.id='character-switcher-shared-style'; compactStyle.textContent=".character-switcher{flex:0 0 42px;width:42px;min-width:42px}.character-switcher>summary{box-sizing:border-box;display:flex;align-items:center;justify-content:center;width:42px;height:36px;min-height:36px;padding:6px 4px;gap:3px}.character-switcher>summary>svg{display:block;flex:0 0 18px;width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.5;pointer-events:none}.character-switch-row.is-hub{background:var(--blue);color:var(--ink)}.character-switch-row.is-hub small{color:inherit}.character-switch-row.is-hub:is(:hover,:active,:focus-visible){background:var(--blue);color:var(--ink);outline:1px solid currentColor;outline-offset:-3px}@media(max-width:540px){.character-switcher{flex-basis:36px;width:36px;min-width:36px}.character-switcher>summary{width:36px;height:32px;min-height:32px;padding:4px}}@media(max-width:360px){.character-switcher>summary>svg{width:14px;height:14px;flex-basis:14px}}"; document.head.append(compactStyle);
  menu.append(trigger, list); header.append(menu);
  document.addEventListener('click', event => { if (!menu.contains(event.target)) menu.open = false; });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && menu.open) { menu.open = false; trigger.focus(); } });
})();
