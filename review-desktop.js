(() => {
  'use strict';
  const breakpoint = '(min-width: 1200px)';
  if (window.CR_FRAME_SHELL) {
    const ribbon = document.querySelector('.cr-delight-ribbon');
    const track = ribbon?.querySelector('.cr-ribbon-track');
    if (track && track.firstElementChild) {
      // Keep the original motif and drift speed across the entire viewport.
      const motif = track.firstElementChild.textContent;
      const width = track.firstElementChild.getBoundingClientRect().width;
      const fill = () => {
        if (!width) return;
        const repeats = Math.max(1, Math.ceil((ribbon.clientWidth + 1) / width));
        if (track.dataset.repeats === String(repeats)) return;
        for (const part of track.children) part.textContent = motif.repeat(repeats);
        track.style.animationDuration = (42 * repeats) + 's';
        track.dataset.repeats = String(repeats);
      };
      new ResizeObserver(fill).observe(ribbon);
      fill();
    }
    return;
  }
  if (!window.CR_FRAME_CONTENT) return;

  const hero = document.querySelector('.page-index .scene');
  if (hero) {
    const note = document.createElement('aside');
    note.className = 'cr-night-note';
    note.innerHTML = '<strong>비워 둔 자리.txt</strong><span>…네 자리라고 한 적은 없어. 그냥 거기 앉아.</span>';
    hero.append(note);
    const scenePhoto = hero.querySelector(':scope > img');
    if (scenePhoto) {
      const alignNote = () => hero.style.setProperty('--cr-hero-photo-bottom', scenePhoto.offsetTop + scenePhoto.offsetHeight + 'px');
      new ResizeObserver(alignNote).observe(scenePhoto);
      alignNote();
    }
  }

  const directory = document.querySelector('#npc-list');
  const person = document.querySelector('#npc-detail');
  let portrait, observer;
  if (directory && person) {
    const fitDirectory = () => {
      if (!portrait) return;
      const rect = portrait.getBoundingClientRect();
      const offset = rect.top - person.getBoundingClientRect().top;
      if (rect.height > 0) {
        directory.style.setProperty('--folder-span', rect.height + 'px');
        directory.style.setProperty('--folder-offset', Math.max(0, offset) + 'px');
      }
    };
    observer = new ResizeObserver(fitDirectory);
    const watchPortrait = () => {
      observer.disconnect();
      portrait = person.querySelector('.npc-photo');
      if (portrait) {
        observer.observe(portrait);
        fitDirectory();
      } else {
        directory.style.removeProperty('--folder-span');
        directory.style.removeProperty('--folder-offset');
      }
    };
    new MutationObserver(watchPortrait).observe(person, {childList:true});
    watchPortrait();
  }

  document.documentElement.classList.add('cr-responsive-route');
  if (!document.querySelector('#npc-list [aria-pressed="true"]')) {
    document.querySelector('#npc-list .npc-folder')?.click();
  }

  function apply(wide) {
    document.documentElement.classList.toggle('cr-wide-route', wide);
  }
  const localLayout = matchMedia(breakpoint);
  const syncLayout = () => apply(matchMedia(breakpoint).matches);
  window.CRSyncLayout = syncLayout;
  syncLayout();
  localLayout.addEventListener('change', syncLayout);
  window.addEventListener('resize', syncLayout, { passive: true });
  new ResizeObserver(syncLayout).observe(document.documentElement);
})();
