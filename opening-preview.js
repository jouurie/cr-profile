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
      dialog.classList.toggle('cr-opening-photo-preview', photo);
      content.replaceChildren();
      if (photo) {
        const crop = element('div', 'cr-opening-photo-crop');
        crop.setAttribute('role', 'img');
        crop.setAttribute('aria-label', name + ' 이미지');
        crop.style.backgroundImage = 'url("' + atlas + '")';
        crop.style.backgroundPosition = positions[index];
        content.append(crop);
      } else {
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
          frame.src = (intro ? 'intro' : 'component-preview/messenger') + '.html?v=' + (intro ? '20261220-exe-jsx' : '20261220-exe-jsx');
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
      dialog.scrollTop = 0;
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
    const film = document.querySelector('.film');
    const openingImages = [
      "https://cdn.imgchest.com/files/fea2e3b87c86.png",
      "https://cdn.imgchest.com/files/35f96538ad8b.png",
      "https://cdn.imgchest.com/files/a1203031ad8b.png",
      "https://cdn.imgchest.com/files/42052ac7cf5a.png",
      "https://cdn.imgchest.com/files/a326120de7a5.png"
    ];
    const scenes = window.CR_CONTENT?.openings?.map((item,index) => ({...item, image: openingImages[index]}));
    if (!film || scenes?.length !== 5) return;
    const browser = document.createElement('div');
    browser.className = 'scene-browser';
    browser.innerHTML = '<div class="scene-feature"><div class="scene-picture"><div class="scene-media"></div><button class="read-scene" type="button" aria-haspopup="dialog">전문 보기</button></div><div class="scene-caption"></div></div><div class="scene-picker" role="group" aria-label="도입부 선택"></div>';
    const media = browser.querySelector('.scene-media');
    const read = browser.querySelector('.read-scene');
    const picker = browser.querySelector('.scene-picker');
    const caption = browser.querySelector('.scene-caption');
    const photoLayers = scenes.map((scene, index) => {
      const layer = element('div', 'scene-media-layer');
      layer.dataset.sceneImg = scene.image || '';
      const fallback = element('div', 'scene-media-placeholder');
      fallback.append(element('small', '', 'SCENE ' + String(index + 1).padStart(2, '0')), element('strong', '', scene.name));
      layer.append(fallback);
      if (scene.image) {
        const photo = element('img', 'scene-image');
        photo.alt = scene.name;
        photo.addEventListener('load', () => { layer.classList.add('is-loaded'); }, { once: true });
        photo.addEventListener('error', () => { photo.hidden = true; layer.classList.remove('is-loaded'); });
        photo.src = scene.image;
        layer.append(photo);
      }
      media.append(layer);
      return layer;
    });
    const captionLayers = scenes.map(scene => {
      const layer = document.createElement('div');
      layer.className = 'scene-caption-copy';
      const title = document.createElement('h3');
      const description = document.createElement('p');
      title.textContent = scene.name;
      description.textContent = scene.description;
      layer.append(title, description);
      caption.prepend(layer);
      return layer;
    });
    let selected = 0;
    const select = index => {
      selected = index;
      const scene = scenes[index];
      captionLayers.forEach((layer, i) => {
        const current = i === index;
        layer.inert = !current;
        layer.setAttribute('aria-hidden', String(!current));
      });
      photoLayers.forEach((layer, i) => {
        layer.inert = i !== index;
        layer.setAttribute('aria-hidden', String(i !== index));
      });
      read.setAttribute('aria-label', scene.name + ' 전문 보기');
      [...picker.querySelectorAll('.scene-choice')].forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    };
    scenes.forEach((scene, index) => {
      const tile = document.createElement('article');
      tile.className = 'scene-tile';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'scene-choice';
      button.dataset.sceneImg = scene.image || '';
      if (scene.image) button.style.setProperty('--scene-picker-image', 'url(' + JSON.stringify(scene.image) + ')');
      const label = document.createElement('span');
      label.className = 'scene-picker-label';
      label.textContent = scene.name;
      button.append(label);
      button.addEventListener('mousedown', event => {
        if (event.button === 0) event.preventDefault();
      });
      button.addEventListener('click', event => {
        select(index);
        if (event.detail === 0) button.focus({preventScroll: true});
      });
      tile.append(button);
      picker.append(tile);
    });
    picker.addEventListener('keydown', event => {
      const buttons = [...picker.querySelectorAll('.scene-choice')];
      const current = buttons.indexOf(document.activeElement);
      if (current < 0) return;
      let next = current;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (current + 1) % buttons.length;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (current + buttons.length - 1) % buttons.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = buttons.length - 1;
      else return;
      event.preventDefault();
      select(next);
      buttons[next].focus({preventScroll: true});
    });
    read.addEventListener('click', () => parent.postMessage({type:"cr-opening-request", index:selected, title:scenes[selected].name}, location.protocol==="file:"?"*":location.origin));
    const fallback = film.querySelector('#opening-list');
    const cards = [...(fallback?.children ?? [])];
    select(Math.max(0, cards.findIndex(card => card.dataset.crOpeningSelected === 'true')));
    caption.setAttribute('aria-live', 'polite');
    film.prepend(browser);
    // The fallback stays available if this renderer cannot mount.
    fallback?.remove();
    film.parentElement.querySelector(':scope > .opening-detail')?.remove();
  }

  createSceneBrowser();
})();
