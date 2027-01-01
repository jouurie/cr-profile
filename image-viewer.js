/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
(() => {
  'use strict';
  const sendOrigin = location.protocol === 'file:' ? '*' : location.origin;
  if (window.CR_FRAME_SHELL) {
    const dialog = document.createElement('dialog');
    dialog.className = 'cr-image-viewer';
    dialog.setAttribute('aria-label', '이미지 크게 보기');
    const close = document.createElement('button');
    close.type = 'button';close.className = 'cr-image-close';close.textContent = '×';
    close.setAttribute('aria-label', '확대한 이미지 닫기');
    let closePress=null;
    const clearClosePress=()=>{close.classList.remove('is-pressed');closePress=null};
    close.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){closePress={x:e.clientX,y:e.clientY};close.classList.add('is-pressed')}});
    document.addEventListener('pointermove',e=>{if(closePress&&Math.hypot(e.clientX-closePress.x,e.clientY-closePress.y)>8)clearClosePress()},{passive:true});
    for(const type of ['pointerup','pointercancel'])document.addEventListener(type,clearClosePress,{passive:true});
    document.addEventListener('scroll',clearClosePress,{passive:true,capture:true});
    window.addEventListener('blur',clearClosePress);
    const image = document.createElement('img'), crop = document.createElement('div');
    crop.hidden=true;crop.style.display='none';
    let directOpener=null;
    dialog.append(close,image,crop);document.body.append(dialog);
    close.addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',event=>{const box=dialog.getBoundingClientRect();if(event.target===dialog&&(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom))dialog.close()});
    const activeFrame=()=>window.CRActiveContentFrame?.()||document.getElementById('cr-content-frame');
    dialog.addEventListener('close',()=>{clearClosePress();const target=directOpener;directOpener=null;if(target?.isConnected)target.focus({preventScroll:true});else activeFrame()?.contentWindow?.postMessage({type:'cr-image-closed'},sendOrigin)});
    function show(payload,trigger=null){
      let url;try{url=new URL(payload.src,location.href)}catch{return}
      if(url.origin!==location.origin&&url.origin!=='https://cdn.imgchest.com')return;
      image.src=url.href;image.alt=String(payload.alt||'채린 소개 이미지');
      const isCrop=typeof payload.crop==='string';image.hidden=isCrop;image.style.display=isCrop?'none':'';crop.hidden=!isCrop;
      crop.style.cssText=payload.scene?'width:min(1000px,calc(100vw - 58px),calc((100dvh - 116px)*1.5));aspect-ratio:3/2;background-size:200% 300%;background-repeat:no-repeat':'width:min(450px,70vw,calc((100dvh - 116px)*2/3));aspect-ratio:2/3;background-size:300% 200%;background-repeat:no-repeat';
      crop.style.display=isCrop?'block':'none';
      if(isCrop){crop.style.backgroundImage='url("'+url.href+'")';crop.style.backgroundPosition=payload.crop;crop.setAttribute('role','img');crop.setAttribute('aria-label',image.alt)}
      directOpener=trigger;if(!dialog.open)dialog.showModal();dialog.scrollTop=0;close.focus({preventScroll:true});
    }
    window.CRImageViewer={openScene(src,alt,trigger,position){if(trigger?.ownerDocument?.defaultView!==activeFrame()?.contentWindow)return;show({src,alt,crop:position,scene:true},trigger)}};
    addEventListener('message',event=>{if(event.source!==activeFrame()?.contentWindow||(location.protocol!=='file:'&&event.origin!==location.origin)||event.data?.type!=='cr-image-open')return;show(event.data)});
    return;
  }

  let lastImage;
  function showZoomIndicator(image) {
    const parent = image.parentElement;
    if (!parent) return;
    const ownBox = image.localName !== 'img';
    const host = ownBox ? image : parent;
    if (getComputedStyle(host).position === 'static') host.classList.add('exe-zoom-anchor');
    const marker = document.createElement('span');
    marker.className = 'exe-zoom-indicator';
    marker.setAttribute('aria-hidden', 'true');
    marker.innerHTML = '<svg viewBox="0 0 18 18" aria-hidden="true" focusable="false"><circle cx="7.5" cy="7.5" r="4.5"/><path d="m11 11 4 4" stroke-linecap="round"/></svg>';
    if (ownBox) image.append(marker); else image.after(marker);
    const align = () => {
      const visible = image.offsetWidth >= 26 && image.offsetHeight >= 26 && !image.hidden && (ownBox || image.complete && image.naturalWidth > 0);
      marker.hidden = !visible;
      if (!visible) return;
      marker.style.left = (ownBox ? image.clientWidth : image.offsetLeft + image.offsetWidth) - 26 + 'px';
      marker.style.top = (ownBox ? image.clientHeight : image.offsetTop + image.offsetHeight) - 26 + 'px';
    };
    image.addEventListener('load', align);
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(align).observe(image);
    align();
  }
  function decorate() {
    document.querySelectorAll('main img:not([data-cr-zoom]),.npc-atlas-slot:not([data-cr-zoom])').forEach(image => {
      if (image.matches('.player > img, .tape-print > img, #intro .scene > img') || image.closest('a,button,[role="button"]')) return;
      image.dataset.crZoom = '';
      image.tabIndex = 0;
      image.setAttribute('role', 'button');
      image.setAttribute('aria-label', (image.alt || image.getAttribute('aria-label') || '이미지') + ' 크게 보기');
      showZoomIndicator(image);
    });
  }
  function open(image) {
    lastImage = image;
    const atlas=image.classList.contains('npc-atlas-slot');
    parent.postMessage({ type: 'cr-image-open', src: atlas?getComputedStyle(image).backgroundImage.slice(5,-2):(image.currentSrc || image.src), alt: image.alt||image.getAttribute('aria-label'), crop:atlas?getComputedStyle(image).backgroundPosition:undefined }, sendOrigin);
  }
  document.addEventListener('click', event => {
    const image = event.target.closest('[data-cr-zoom]');
    if (image) open(image);
  });
  document.addEventListener('keydown', event => {
    if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[data-cr-zoom]')) {
      event.preventDefault();
      open(event.target);
    }
  });
  addEventListener('message', event => {
    if (event.source === parent && (location.protocol === 'file:' || event.origin === location.origin) && event.data?.type === 'cr-image-closed') lastImage?.focus({ preventScroll: true });
  });
  decorate();
  new MutationObserver(decorate).observe(document.querySelector('main'), { childList: true, subtree: true });
})();
