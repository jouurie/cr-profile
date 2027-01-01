/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/* The header belongs to one document; only the content frame navigates. */
(() => {
  'use strict';
  const version = '20261227-nav';
  const names = ['index.html', 'world.html', 'starts.html', 'npc.html', 'guide.html', 'guide-nody.html', 'music.html'];
  const labels = ['소개 · 프로필', '세계관', '도입부', '주변 인물', '이용 가이드', '이용 가이드', '플레이리스트'];
  const base = new URL('./', location.href);
  const contentMode = window.parent !== window && new URL(location.href).searchParams.get('frame') === '1';
  window.CR_FRAME_CONTENT = contentMode;
  window.CR_FRAME_SHELL = !contentMode;
  document.documentElement.classList.add(contentMode ? 'cr-frame-content' : 'cr-frame-shell');

  function route(value) {
    try {
      const url = new URL(value, base);
      if (url.origin !== base.origin || new URL('./', url).pathname !== base.pathname) return null;
      const name = url.pathname.slice(base.pathname.length) || 'index.html';
      if (!names.includes(name)) return null;
      url.pathname = base.pathname + name;
      url.searchParams.delete('frame');
      url.searchParams.set('v', version);
      return url;
    } catch { return null; }
  }
  function embedded(url) {
    const target = new URL(url);
    target.searchParams.set('frame', '1');
    return target.href;
  }
  const origin = location.protocol === 'file:' ? '*' : location.origin;
  const ready = callback => document.readyState === 'loading'
    ? document.addEventListener('DOMContentLoaded', callback, { once: true }) : callback();

  if (contentMode) {
    ready(() => {
      // Navigation owns one starting baseline inside the content frame.
      // The persistent header is outside this viewport: never subtract it twice.
      // 휴대폰에서는 로고 줄 높이만큼 본문 위를 비워 두고, 내리면 로고 줄이 같이 올라간다(CR_CHROME은 바깥 문서가 준다).
      const chrome = (() => { try { return parent.CR_CHROME || null; } catch { return null; } })();
      chrome?.reserve(document);
      function alignRouteStart(home = false) {
        if (home) { scrollTo({top: 0, behavior: "instant"}); return; }
        const target = document.querySelector('.page-masthead h1') || document.querySelector('main > :first-child');
        const main = document.querySelector('main');
        if (!target || !main || !document.documentElement.clientHeight) return;
        const gap = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--route-start-gap')) || 0;
        main.style.minHeight = '0px';
        const extra = chrome?.extra || 0;
        const lead = Math.max(0, target.getBoundingClientRect().top + scrollY - gap - extra);
        // 메뉴는 맨 위부터 보여 준다. 제목 위 줄이 로고 줄에 잘리지 않는다.
        // 메뉴 한 줄만 남은 채로 옮겨 왔으면 그 상태에서 제목부터 보여 준다.
        scrollTo({ top: chrome?.lifted ? lead + extra : 0, behavior: 'instant' });
      }
      document.addEventListener('click', event => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = event.target.closest('a[href]');
        if (!link || link.target === '_blank' || link.hasAttribute('download') || link.getAttribute('href').startsWith('#')) return;
        const next = route(link.href);
        if (!next) return;
        event.preventDefault();
        parent.postMessage({ type: 'cr-frame-navigate', href: next.href }, origin);
      });
      addEventListener('message', event => {
        if (event.source !== parent || (location.protocol !== 'file:' && event.origin !== location.origin)) return;
        if (event.data?.type === 'cr-frame-top') alignRouteStart(event.data.home === true);
        if (event.data?.type === 'cr-frame-replace') {
          const next = route(event.data.href);
          if (next) location.replace(embedded(next));
        }
      });
      window.CRAlignRouteStart = alignRouteStart;
      alignRouteStart();
      parent.postMessage({ type: 'cr-frame-ready', href: route(location.href)?.href, title: document.title }, origin);
    });
    return;
  }

  ready(() => {
    const shell = document.querySelector('.site-shell');
    if (!shell) return;
    const measure = document.createElement('div');
    Object.assign(measure.style, { position: 'absolute', width: '100px', height: '100px', overflow: 'scroll', visibility: 'hidden', pointerEvents: 'none' });
    document.body.append(measure);
    document.documentElement.style.setProperty('--cr-content-gutter', (measure.offsetWidth - measure.clientWidth) + 'px');
    measure.remove();
    const pageMenu = shell.querySelector(':scope>header>nav[aria-label="페이지 메뉴"]');
    let revealMenuSelection = () => {};
    if (pageMenu) {
      const header = pageMenu.parentElement, mobileMenu = matchMedia('(max-width:700px)');
      const originalTabindex = pageMenu.getAttribute('tabindex');
      const minimumCell = 87, arrowWidth = 34, gap = 0;
      const items = [...pageMenu.children];
      let columns = items.length, cellStep = 0, paged = false;
      if (!pageMenu.id) pageMenu.id = 'cr-page-menu';
      const arrows = [-1, 1].map(direction => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'cr-menu-arrow ' + (direction < 0 ? 'is-left' : 'is-right');
        button.setAttribute('aria-label', '페이지 메뉴 ' + (direction < 0 ? '왼쪽' : '오른쪽') + '으로 이동');
        button.setAttribute('aria-controls', pageMenu.id);
        button.addEventListener('click', () => moveMenu(direction));
        return button;
      });
      pageMenu.before(arrows[0]); pageMenu.after(arrows[1]);
      const maxMenuScroll = () => Math.max(0, pageMenu.scrollWidth - pageMenu.clientWidth);
      function refreshMenu() {
        const position = Math.max(0, pageMenu.scrollLeft);
        arrows[0].disabled = !paged || position <= 2;
        arrows[1].disabled = !paged || position >= maxMenuScroll() - 2;
        if (paged) pageMenu.tabIndex = 0;
        else if (originalTabindex === null) pageMenu.removeAttribute('tabindex');
        else pageMenu.setAttribute('tabindex', originalTabindex);
        header.style.setProperty('--cr-menu-top', pageMenu.offsetTop + 'px');
        header.style.setProperty('--cr-menu-height', pageMenu.getBoundingClientRect().height + 'px');
      }
      function scrollToCell(index, glide = false) {
        if (!paged || !cellStep) return;
        const left = Math.max(0, Math.min(maxMenuScroll(), index * cellStep));
        if (glide) window.pageGlide(pageMenu, { left }); else { window.pageGlide?.stop(pageMenu); pageMenu.scrollTo({ left, behavior: 'instant' }); }
        refreshMenu();
      }
      function moveMenu(direction) {
        if (!paged || !cellStep) return;
        const first = Math.round(Math.max(0, pageMenu.scrollLeft) / cellStep);
        scrollToCell(first + direction * columns, true);
      }
      revealMenuSelection = () => {
        const selected = items.findIndex(item => item.getAttribute('aria-current') === 'page');
        if (selected >= 0) scrollToCell(Math.floor(selected / columns) * columns);
      };
      function layoutMenu() {
        const needed = items.reduce((total, item) => {
          const range = document.createRange(); range.selectNodeContents(item);
          const style = getComputedStyle(item), number = key => parseFloat(style[key]) || 0;
          return total + Math.max(44, range.getBoundingClientRect().width + number('paddingLeft') + number('paddingRight') + number('borderLeftWidth') + number('borderRightWidth'));
        }, gap * Math.max(0, items.length - 1));
        const headerStyle = getComputedStyle(header);
        const available = header.clientWidth - (parseFloat(headerStyle.paddingLeft) || 0) - (parseFloat(headerStyle.paddingRight) || 0);
        const nextPaged = mobileMenu.matches && needed > available + 1;
        const previousPaged = paged, previousColumns = columns;
        paged = nextPaged;
        header.classList.toggle('is-menu-paged', paged);
        if (paged) {
          const availableRail = Math.max(0, available - arrowWidth * 2);
          const rail = pageMenu.clientWidth || availableRail;
          columns = Math.max(1, Math.min(items.length, Math.floor((rail + gap) / (minimumCell + gap))));
          const cell = (rail - gap * (columns - 1)) / columns;
          cellStep = cell + gap;
          const value = cell.toFixed(4) + 'px';
          if (pageMenu.style.getPropertyValue('--menu-cell-width') !== value) pageMenu.style.setProperty('--menu-cell-width', value);
          if (previousPaged !== paged || previousColumns !== columns) revealMenuSelection();
        } else {
          columns = items.length;
          cellStep = 0;
          pageMenu.style.removeProperty('--menu-cell-width');
          pageMenu.scrollLeft = 0;
        }
        refreshMenu();
      }
      pageMenu.addEventListener('scroll', refreshMenu, { passive: true });
      pageMenu.addEventListener('keydown', event => {
        if (!paged || event.target !== pageMenu || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault(); moveMenu(event.key === 'ArrowLeft' ? -1 : 1);
        } else if (event.key === 'Home' || event.key === 'End') {
          event.preventDefault(); scrollToCell(event.key === 'Home' ? 0 : items.length - 1);
        }
      });
      const menuResize = new ResizeObserver(layoutMenu);
      menuResize.observe(pageMenu); menuResize.observe(header);
      mobileMenu.addEventListener('change', layoutMenu);
      document.fonts?.ready.then(() => { layoutMenu(); revealMenuSelection(); });
      layoutMenu();
    }
    let contentFrame = null, musicFrame = null, activeFrame = null;
    let pendingFrame = null, leavingFrame = null, entrance = null;
    /* 휴대폰: 본문을 내리면 메뉴 한 줄만 남고, 움직이는 동안 맨 위로 단추가 뜬다. */
    const phone = matchMedia('(max-width:700px)');
    const chrome = window.CR_CHROME = {
      extra: 0, travel: 0, lifted: false,
      reserve(doc) { doc.documentElement.style.setProperty('--chrome-extra', this.extra + 'px'); }
    };
    const upButton = document.createElement('button');
    upButton.type = 'button';
    upButton.className = 'cr-to-top';
    upButton.setAttribute('aria-label', '맨 위로');
    document.body.append(upButton);
    let upTimer = 0;
    const hideUp = () => { clearTimeout(upTimer); upButton.classList.remove('is-shown'); };
    upButton.addEventListener('click', () => {
      const view = activeFrame?.contentWindow;
      if (view) (view.pageGlide || window.pageGlide)(view.document.scrollingElement, { top: 0 });
    });
    function followScroll(view, moving = false) {
      if (view !== activeFrame) return;
      let y = 0;
      try { y = view.contentWindow.scrollY; } catch { return; }
      const lift = Math.min(chrome.extra, Math.max(0, y));
      chrome.lifted = chrome.extra > 0 && lift >= chrome.extra;
      shell.style.setProperty('--lift', Math.min(lift, chrome.travel) + 'px');
      shell.style.setProperty('--lift-rest', lift + 'px');
      shell.style.setProperty('--lift-fade', String(Math.max(0, 1 - lift / 40)));
      shell.toggleAttribute('data-lifted', lift > 0);
      if (!phone.matches || y <= chrome.extra) hideUp();
      else if (moving) {
        upButton.classList.add('is-shown');
        clearTimeout(upTimer);
        upTimer = setTimeout(hideUp, 1500);
      }
    }
    const followed = new WeakSet();
    function follow(view) {
      try {
        const content = view.contentWindow;
        chrome.reserve(content.document);
        if (!followed.has(content.document)) {
          followed.add(content.document);
          content.addEventListener('scroll', () => followScroll(view, true), { passive: true });
        }
      } catch { /* 파일로 연 미리보기는 본문을 읽을 수 없어 머리말을 그대로 둔다. */ }
      followScroll(view);
    }

    let active = route(location.href) || route('index.html');
    if (location.protocol === 'file:' && location.hash.startsWith('#page=')) active = route(location.hash.slice(6)) || active;
    window.CRActiveContentFrame = () => activeFrame;
    function createFrame(id) {
      const view = document.createElement('iframe');
      view.id = view.name = id;
      view.className = 'cr-route-frame';
      view.hidden = true;
      view.inert = true;
      view.addEventListener('load', () => {
        try {
          const loaded = route(view.contentWindow.location.href);
          if (loaded?.pathname === route(view.dataset.crRoute)?.pathname) frameReady(view);
        } catch { /* The ready message remains the file-preview fallback. */ }
      });
      view.setAttribute('aria-hidden', 'true');
      view.setAttribute('allow', 'autoplay; clipboard-write; fullscreen');
      view.setAttribute('aria-busy', 'true');
      return view;
    }
    const updateHeader = url => {
      const file = url.pathname.split('/').pop();
      const menuFile = file === 'guide-nody.html' ? 'guide.html' : file;
      shell.querySelectorAll('header nav a[href]').forEach(link => {
        if (new URL(link.href).pathname.endsWith('/' + menuFile)) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
      revealMenuSelection();
      requestAnimationFrame(revealMenuSelection);
      document.fonts?.ready.then(revealMenuSelection);
      document.title = (labels[names.indexOf(file)] || '채린 소개') + ' · 윤채린.exe';
    };
    function retire(view) {
      if (!view) return;
      view.hidden = true;
      view.inert = true;
      view.setAttribute('aria-hidden', 'true');
      view.classList.remove('cr-frame-entering');
      if (view !== musicFrame) {
        if (contentFrame === view) contentFrame = null;
        view.remove();
      }
    }
    function finishEntrance() {
      const running = entrance;
      entrance = null;
      running?.cancel();
      activeFrame?.classList.remove('cr-frame-entering');
      retire(leavingFrame);
      leavingFrame = null;
    }
    function present(view) {
      if (view !== pendingFrame) return;
      finishEntrance();
      const previous = activeFrame;
      pendingFrame = null;
      activeFrame = view;
      if (previous && previous !== musicFrame && previous !== view) previous.id = previous.name = 'cr-content-leaving';
      if (view !== musicFrame) {
        contentFrame = view;
        view.id = view.name = 'cr-content-frame';
      }
      view.hidden = false;
      view.inert = false;
      view.setAttribute('aria-hidden', 'false');
      const home = view.dataset.crHome === 'true';
      try {
        view.contentWindow?.CRSyncLayout?.();
        if (typeof view.contentWindow?.CRAlignRouteStart === 'function') view.contentWindow.CRAlignRouteStart(home);
        else view.contentWindow?.postMessage({ type: 'cr-frame-top', home }, origin);
      } catch {
        view.contentWindow?.postMessage({ type: 'cr-frame-top', home }, origin);
      }
      hideUp();
      follow(view);
      if (!previous || previous === view || typeof view.animate !== 'function') {
        if (previous !== view) retire(previous);
        return;
      }
      window.CRMenuSound?.emit('page');
      // Keep the previous document until ready, then reveal only the new window.
      leavingFrame = previous;
      previous.hidden = true;
      previous.inert = true;
      previous.setAttribute('aria-hidden', 'true');
      view.classList.add('cr-frame-entering');
      entrance = view.animate([
        { opacity: .35, transform: 'translateY(7px) scale(.992)' },
        { opacity: 1, transform: 'translateY(0) scale(1)' }
      ], { duration: 80, easing: 'cubic-bezier(.163,1,.301,1)' });
      entrance.id = 'cr-window-switch';
      const running = entrance;
      running.finished.then(() => {
        if (entrance === running) finishEntrance();
      }, () => { /* A newer selection owns cleanup after cancellation. */ });
    }
    function frameReady(view) {
      view.dataset.crReady = 'true';
      view.setAttribute('aria-busy', 'false');
      reveal(view);
    }
    // 화면 전환이 다 덮을 때까지 새 화면을 열지 않는다(type.js).
    function reveal(view) {
      if (window.CRTypeHold) window.CRTypeHold.then(() => present(view)); else present(view);
    }
    function display(url, home = false) {
      finishEntrance();
      if (pendingFrame) {
        if (pendingFrame !== activeFrame) retire(pendingFrame);
        pendingFrame = null;
      }
      // A rapid return to the visible page needs no second document load.
      if (activeFrame && route(activeFrame.dataset.crRoute)?.pathname === url.pathname) return;
      const music = url.pathname.endsWith('/music.html');
      let view = music ? musicFrame : null;
      const fresh = !view;
      if (fresh) {
        view = createFrame(music ? 'cr-music-frame' : 'cr-content-pending');
        if (music) musicFrame = view;
      }
      pendingFrame = view;
      view.title = (labels[names.indexOf(url.pathname.split('/').pop())] || '채린 소개') + ' 본문';
      // The playlist document and its player are created once for this shell.
      if (music && !fresh) {
        if (view.dataset.crReady === 'true') reveal(view);
        return;
      }
      view.dataset.crRoute = url.href;
      view.dataset.crHome = String(home);
      view.setAttribute('aria-busy', 'true');
      view.src = embedded(url);
      document.body.append(view);
    }
    const record = (url, replace = false) => {
      const visible = new URL(url);
      if (visible.pathname === base.pathname + 'index.html') { visible.pathname = base.pathname; visible.searchParams.delete('v'); }
      const target = location.protocol === 'file:' ? '#page=' + url.pathname.split('/').pop() : visible.href;
      try { history[replace ? 'replaceState' : 'pushState']({ ...history.state, crRoute: url.href }, '', target); } catch { /* File previews still retain the frame. */ }
    };
    function navigate(value, fromHistory = false, home = false) {
      const next = route(value);
      if (!next) return;
      if (home && pageMenu) pageMenu.scrollLeft = 0;
      if (next.pathname === active.pathname && next.hash === active.hash) {
        activeFrame?.contentWindow?.postMessage({ type: 'cr-frame-top', home }, origin);
        return;
      }
      active = next;
      updateHeader(next);
      if (!fromHistory) record(next);
      window.CRTypeEnter?.(next.pathname.split('/').pop());
      display(next, home);
    }
    function warmDestinations() {
      if (!['http:', 'https:'].includes(location.protocol)) return;
      // Only fetch resources. The visible route still owns its iframe and player.
      const dependencies = {
        'index.html': ["threshold.css?v=20270101-tw"],
        'world.html': ['river.css?v=20261231-type'],
        'npc.html': ["diary.css?v=20261231-type","npc-extra-v2.css?v=20261231-type","npc-details.js?v=20261028-npc-restored"],
        'guide.html': ["diary.css?v=20261231-type","guide-extra-v2.css?v=20261231-type","statepop.html?v=20261220-exe-jsx","statepop.bundle.js?v=20261220-exe-jsx"],
        'starts.html': ["contact-print.css?v=20261231-type","intro.html?v=20261220-exe-jsx","intro.bundle.js?v=20261220-exe-jsx"],
        'music.html': ["diary.css?v=20261231-type","music-player.css?v=20261231-type","youtube-engine.js?v=20261024c","music-player.js?v=20261029-playlist-art"]
      };
      const artwork = {
        'index.html': ["https://cdn.imgchest.com/files/18bcb60618df.png","https://cdn.imgchest.com/files/95e47198d43b.png"],
        'world.html': ["https://cdn.imgchest.com/files/847d11350c11.png","https://cdn.imgchest.com/files/a60f4bd4cc6b.png","https://cdn.imgchest.com/files/7cadfde47aa0.png","https://cdn.imgchest.com/files/1424568db3e6.png"],
        'npc.html': ["https://cdn.imgchest.com/files/d0bc8a14cf61.png","https://cdn.imgchest.com/files/abcd41f436d9.png","https://cdn.imgchest.com/files/d66bb2dd828a.png","https://cdn.imgchest.com/files/bc3b85141e47.png"],
        'starts.html': ["https://cdn.imgchest.com/files/a6a7711dd3ab.png","https://cdn.imgchest.com/files/fea2e3b87c86.png","https://cdn.imgchest.com/files/35f96538ad8b.png","https://cdn.imgchest.com/files/a1203031ad8b.png","https://cdn.imgchest.com/files/42052ac7cf5a.png","https://cdn.imgchest.com/files/a326120de7a5.png"],
        'music.html': ["https://cdn.imgchest.com/files/ef4351bbf37d.webp"]
      };
      const prefetches = new Set();
      const images = new Set();
      const prefetch = href => {
        const url = new URL(href, base).href;
        if (prefetches.has(url)) return;
        prefetches.add(url);
        const hint = document.createElement('link');
        hint.rel = 'prefetch';
        hint.href = url;
        hint.fetchPriority = 'low';
        document.head.append(hint);
      };
      const activeName = active.pathname.split('/').pop();
      prefetches.add(embedded(active));
      const connection = navigator.connection;
      if (connection?.saveData) return;
      const destinations = [activeName, ...names.filter(name => name !== activeName)];
      const warmRoute = name => {
        prefetch(embedded(route(name)));
        for (const href of dependencies[name] || []) prefetch(href);
        if (name !== 'index.html' || activeName !== name) {
          for (const href of artwork[name] || []) {
            const url = new URL(href, base).href;
            if (images.has(url)) continue;
            images.add(url);
            const image = new Image();
            image.decoding = 'async';
            image.fetchPriority = 'low';
            image.src = url;
          }
        }
      };
      const queue = () => {
        const name = destinations.shift();
        if (!name) return;
        const run = () => { warmRoute(name); queue(); };
        if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 750 });
        else setTimeout(run, 50);
      };
      [500, 700, 800].forEach(weight => document.fonts?.load(weight + ' 1em PayboocFont', '소개 세계관 이용 가이드 ABC 123').catch(() => {}));
      queue();
    }
    updateHeader(active);
    record(active, true);
    addEventListener('message', event => {
      const sender = [contentFrame, musicFrame, pendingFrame, leavingFrame].find(view => view && event.source === view.contentWindow);
      if (!sender || (location.protocol !== 'file:' && event.origin !== location.origin)) return;
      if (event.data?.type === 'cr-frame-navigate' && sender === activeFrame) navigate(event.data.href);
      if (event.data?.type === 'cr-frame-ready') {
        const loaded = route(event.data.href);
        if (loaded?.pathname === route(sender.dataset.crRoute)?.pathname) frameReady(sender);
      }
    });
    document.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest('header a[href]');
      if (!link || link.target === '_blank' || link.hasAttribute('download')) return;
      const next = route(link.href);
      if (!next) return;
      event.preventDefault();
      navigate(next.href, false, link.classList.contains('brand'));
    });
    addEventListener('popstate', event => navigate(event.state?.crRoute || location.href, true));
    // 메뉴와 본문을 같은 비율로 맞춘다. 1440px 화면을 기준으로 1000px은 0.94배, 3840px은 1.3배까지 창 폭을 따라 이어서 변한다.
    // 확대된 상자의 좌표는 브라우저마다 다르게 나와서, 확대하지 않은 표지로 메뉴의 아래 끝을 잰다.
    const foot = document.createElement('div');
    shell.after(foot);
    const grow = width => width <= 700 ? 1 : .88 * (width < 1440
      ? 1 - .06 * Math.min(1, (1440 - width) / 440) : 1 + .3 * Math.min(1, (width - 1440) / 2400));
    const size = () => {
      const style = document.documentElement.style;
      style.setProperty('--big', grow(innerWidth).toFixed(4));
      const full = Math.ceil(foot.getBoundingClientRect().top);
      const fold = phone.matches && pageMenu && location.protocol !== 'file:';
      const lifted = parseFloat(shell.style.getPropertyValue('--lift')) || 0;
      const menu = fold ? pageMenu.getBoundingClientRect() : null;
      // 접힌 높이 = 위 띠 8px + 메뉴 한 줄 + 아래 숨 4px
      const folded = fold ? Math.ceil(8 + menu.height + 4) : full;
      chrome.travel = fold ? Math.max(0, menu.top + lifted - 8) : 0;
      chrome.extra = fold ? Math.max(0, full - folded) : 0;
      style.setProperty('--cr-chrome-height', folded + 'px');
      if (activeFrame) follow(activeFrame);
      requestAnimationFrame(() => activeFrame?.contentWindow?.CRSyncLayout?.());
    };
    const observer = new ResizeObserver(size);
    observer.observe(shell);
    addEventListener('resize', size, { passive: true });
    document.fonts?.ready.then(size);
    size();
    display(active);
    warmDestinations();
  });
})();

/* Short, one-shot accents on the existing reading surfaces. */
(() => {
  const install = () => {
    if (!window.CR_FRAME_CONTENT) return;
    const main = document.querySelector('main');
    if (!main || !window.IntersectionObserver || !Element.prototype.animate) return;

    const observed = new Map();
    let seen = new Set();
    try { seen = (window.parent.CR_CHAPTER_ACCENTS ||= seen); } catch { /* Local file frames keep their own record. */ }
    const groups = [["rule",".page-masthead, .section-heading"],["label",".page-masthead > span, .section-heading > span, .window-caption"]];
    const routeKey = () => location.pathname;
    const ease = 'cubic-bezier(.222,.613,.361,1)';

    function play(element, frames, duration, delay, kind) {
      if (document.hidden) return;
      const animation = element.animate(frames, { duration, delay, easing: ease, fill: 'backwards' });
      animation.id = 'chapter-accent-' + kind;
    }

    function line(host) {
      const rule = document.createElement('span');
      rule.setAttribute('aria-hidden', 'true');
      rule.setAttribute('data-chapter-accent-line', '');
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
      Object.assign(rule.style, {
        position: 'absolute', display: 'block', insetInlineStart: '0',
        insetBlockEnd: '-1px', inlineSize: 'min(42px, 16%)', blockSize: '2px',
        background: 'var(--ink)', pointerEvents: 'none', transformOrigin: 'left center'
      });
      host.append(rule);
      return rule;
    }

    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      visible.forEach((entry, index) => {
        const host = entry.target;
        const record = observed.get(host);
        if (!record) return;
        observer.unobserve(host);
        observed.delete(host);
        const first = !seen.has(record.key);
        seen.add(record.key);
        const delay = Math.min(index * 38, 114);
        if (record.kind === 'rule') {
          const rule = line(host);
          if (first) play(rule, [
            { opacity: .2, transform: 'scaleX(.14)' },
            { opacity: 1, transform: 'scaleX(1)' }
          ], 260, delay, 'rule');
          return;
        }
        if (!first) return;
        if (record.kind === 'card') {
          play(host, [{ opacity: .76, translate: '0 10px' }, { opacity: 1, translate: '0 0' }], 245, delay + 48, 'card');
        } else {
          play(host, [{ opacity: .58 }, { opacity: 1 }], 190, delay + 55, 'label');
        }
      });
    }, { root: null, rootMargin: '0px 0px -8% 0px', threshold: .03 });

    const registered = new WeakSet();
    function scan() {
      for (const host of observed.keys()) {
        if (host.isConnected) continue;
        observer.unobserve(host);
        observed.delete(host);
      }
      for (const [kind, selector] of groups) {
        const counts = new Map();
        main.querySelectorAll(selector).forEach(host => {
          const route = routeKey(host);
          const index = counts.get(route) || 0;
          counts.set(route, index + 1);
          if (registered.has(host) || host.closest('a,button,summary,[role="button"]')) return;
          if (kind === 'card' && host.querySelector('a,button,summary,[role="button"],[tabindex],[data-image-viewer]')) return;
          registered.add(host);
          observed.set(host, { kind, key: route + ':' + kind + ':' + index });
          observer.observe(host);
        });
      }
    }

    scan();
    new MutationObserver(changes => {
      if (changes.some(change => [...change.addedNodes, ...change.removedNodes]
        .some(node => node.nodeType === 1 && !node.hasAttribute('data-chapter-accent-line')))) scan();
    }).observe(main, { childList: true, subtree: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install, { once: true });
  else install();
})();
