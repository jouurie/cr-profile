/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/* Full opening text and scene crops share the persistent top document. */
(() => {
  'use strict';
  const ids = ['plot_1', 'plot_2', 'plot_3', 'plot_4', 'plot_auto_intro'];
  const positions = ['0 0', '100% 0', '0 50%', '100% 50%', '0 100%'];
  const atlas = 'https://cdn.imgchest.com/files/a6a7711dd3ab.png';
  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const markedText = (host, text) => text.split(/(\{\{user\}\})/g).forEach(chunk => {
    host.append(chunk === '{{user}}' ? element('mark', 'cr-opening-user', chunk) : document.createTextNode(chunk));
  });

  if (window.CR_FRAME_SHELL) {
    let dialog, title, content, close, opener, saved;
    function restore() {
      if (!saved) return;
      saved.forEach(item => { item.document.documentElement.style.overflow = item.html; item.document.body.style.overflow = item.body; });
      saved = null;
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    }
    function dismiss() { if (dialog?.open) dialog.close(); restore(); }
    function create() {
      if (dialog) return;
      dialog = element('dialog', 'cr-opening-preview');
      dialog.setAttribute('aria-labelledby', 'cr-opening-preview-title');
      const header = element('header', 'cr-opening-preview-head');
      title = element('h2');
      title.id = 'cr-opening-preview-title';
      close = element('button', 'cr-opening-preview-close', '×');
      close.type = 'button';
      close.setAttribute('aria-label', '미리보기 닫기');
      close.addEventListener('click', dismiss);
      header.append(title, close);
      content = element('div', 'cr-opening-preview-content');
      dialog.append(header, content);
      document.body.append(dialog);
      dialog.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
      dialog.addEventListener('close', restore);
      dialog.addEventListener('click', event => {
        const box = dialog.getBoundingClientRect();
        if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) dismiss();
      });
    }
    function open(index, name, trigger, photo = false) {
      if (!Number.isInteger(index) || !ids[index] || document.querySelector('dialog[open]')) return;
      const source = window.CROpeningPreviews?.[ids[index]];
      if (!source) return;
      if(photo){window.CRImageViewer?.openScene(atlas,name+' 이미지',trigger,positions[index]);return;}
      create();
      opener = trigger;
      title.textContent = name;
      content.replaceChildren();
      {
        const prose = element('div', 'cr-opening-preview-prose');
        // Render only the two explicitly supported canonical components.
        const text = source.replace(/<!--[\s\S]*?-->/g, '').replace(/(?:\r?\n)[ \t]*---[ \t]*\s*$/, '');
        const pattern = /<ChaerinIntroGuide\s*\/>|<Messenger\s+rawContent="[^"]*"\s*\/>/g;
        let cursor = 0, match;
        while ((match = pattern.exec(text))) {
          markedText(prose, text.slice(cursor, match.index));
          const frame = element('iframe', 'cr-opening-component');
          const intro = match[0].startsWith('<ChaerinIntroGuide');
          frame.title = intro ? '자유 도입부 안내 미리보기' : '메신저 미리보기';
          frame.src = (intro ? 'intro' : 'component-preview/messenger') + '.html?v=20261220-exe-jsx';
          frame.setAttribute('scrolling', 'no');
          prose.append(frame);
          cursor = pattern.lastIndex;
        }
        markedText(prose, text.slice(cursor));
        content.append(prose);
      }
      const documents = new Set([document, trigger.ownerDocument]);
      saved = [...documents].map(doc => ({ document: doc, html: doc.documentElement.style.overflow, body: doc.body.style.overflow }));
      documents.forEach(doc => { doc.documentElement.style.overflow = 'hidden'; doc.body.style.overflow = 'hidden'; });
      dialog.showModal();
      content.scrollTop = 0;
      close.focus({ preventScroll: true });
    }
    window.addEventListener('message', event => {
      if (event.origin !== window.location.origin || event.data?.type !== 'cr-component-height') return;
      content?.querySelectorAll('iframe.cr-opening-component').forEach(frame => {
        if (event.source === frame.contentWindow && Number.isFinite(event.data.height)) frame.style.height = Math.max(100, Math.min(6000, event.data.height)) + 'px';
      });
    });
    window.addEventListener('message', event => {
      const frame = window.CRActiveContentFrame?.();
      if (event.source !== frame?.contentWindow || (location.protocol !== 'file:' && event.origin !== location.origin)) return;
      const data = event.data;
      if (data?.type !== 'cr-opening-request' || !Number.isInteger(data.index) || !window.CR_CONTENT?.openings[data.index]) return;
      const returnFocus = document.querySelector('header nav a[aria-current="page"]') || document.body;
      open(data.index, window.CR_CONTENT.openings[data.index].name, returnFocus);
    });
    window.CROpeningPreview = { open };
    return;
  }

  document.documentElement.classList.add('cr-responsive-route');
  const width = matchMedia('(min-width: 1200px)');
  const apply = event => document.documentElement.classList.toggle('cr-wide-route', event.matches);
  apply(width);
  width.addEventListener('change', apply);
  function createSceneBrowser() {
    const source = document.querySelector('#scene-template');
    const choice = document.querySelector('#scene-tile-template');
    const openingImages = [
      "https://cdn.imgchest.com/files/fea2e3b87c86.png",
      "https://cdn.imgchest.com/files/35f96538ad8b.png",
      "https://cdn.imgchest.com/files/a1203031ad8b.png",
      "https://cdn.imgchest.com/files/42052ac7cf5a.png",
      "https://cdn.imgchest.com/files/a326120de7a5.png"
    ];
    const scenes = window.CR_CONTENT?.openings?.map((item,index) => ({...item, image: openingImages[index]}));
    if (!source || !choice || !scenes?.length) return;

    const browser = source.content.firstElementChild.cloneNode(true);
    const photo = browser.querySelector('.scene-image');
    const read = browser.querySelector('.read-scene');
    const picker = browser.querySelector('.scene-picker');
    const summary = browser.querySelector('.scene-summary');
    const code = browser.querySelector('.scene-band b');
    const position = browser.querySelector('.scene-band span');
    const number = n => String(n).padStart(2, '0');
    const label = i => i === scenes.length - 1 ? 'FREE' : number(i + 1);
    let selected = -1;

    // Sharing one grid cell keeps the longest caption from moving the cards.
    const layers = scenes.map(scene => {
      const layer = document.createElement('div');
      layer.className = 'scene-caption-copy';
      const title = document.createElement('h3');
      const description = document.createElement('p');
      title.textContent = scene.name;
      description.textContent = scene.description;
      layer.append(title, description);
      summary.append(layer);
      return layer;
    });

    function select(index) {
      if (index === selected) return;
      selected = index;
      const scene = scenes[index];
      buttons.forEach((button, i) => {
        const current = i === selected;
        if (button.getAttribute('aria-pressed') !== String(current)) button.setAttribute('aria-pressed', String(current));
        layers[i].inert = !current;
        layers[i].setAttribute('aria-hidden', String(!current));
      });
      photo.src = scene.image;
      photo.alt = scene.name;
      if (photo.hasAttribute('data-cr-zoom')) photo.setAttribute('aria-label', scene.name + ' 크게 보기');
      code.textContent = label(index);
      position.textContent = number(index + 1) + ' / ' + number(scenes.length);
      read.setAttribute('aria-label', scene.name + ' 전문 보기');
    }

    const buttons = scenes.map((scene, index) => {
      const tile = choice.content.firstElementChild.cloneNode(true);
      const button = tile.querySelector('button');
      button.querySelector('img').src = scene.image;
      button.querySelector('b').textContent = label(index);
      button.querySelector('.scene-picker-label').textContent = scene.name;
      button.addEventListener('mousedown', event => {
        if (event.button === 0) event.preventDefault();
      });
      button.addEventListener('click', event => {
        select(index);
        if (!event.detail) {
          button.focus({preventScroll: true});
          return;
        }
        // The last row can be a full screen below the selected photograph.
        const feature = browser.querySelector('.scene-feature');
        const top = feature.getBoundingClientRect().top;
        if (top < -12) window.pageGlide?.(document.scrollingElement, {top: scrollY + top - 20});
      });
      picker.append(tile);
      return button;
    });
    picker.addEventListener('keydown', event => {
      const current = buttons.indexOf(document.activeElement);
      if (current < 0) return;
      let next;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (current + 1) % buttons.length;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (current + buttons.length - 1) % buttons.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = buttons.length - 1;
      else return;
      event.preventDefault();
      select(next);
      buttons[next].focus({preventScroll: true});
      buttons[next].scrollIntoView({block: 'nearest', behavior: 'instant'});
    });
    read.addEventListener('click', () => parent.postMessage({ type:'cr-opening-request', index:selected, title:scenes[selected].name }, location.protocol==='file:'?'*':location.origin));
    select(0);
    source.replaceWith(browser);
    choice.remove();
  }
  createSceneBrowser();
})();
