/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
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

  document.documentElement.classList.add('cr-responsive-route');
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

