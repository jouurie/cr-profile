(() => {
  'use strict';
  const folderArt = "<svg class=\"site-folder-art\" aria-hidden=\"true\" focusable=\"false\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 280 68\" preserveAspectRatio=\"none\"><path d=\"M6 .5H82Q87 .5 90 5L96 14H274Q279.5 14 279.5 20V62Q279.5 67.5 273.5 67.5H6Q.5 67.5 .5 62V6Q.5 .5 6 .5Z\" fill=\"#75BAE6\" stroke=\"#0B0A0D\" stroke-width=\"1\" vector-effect=\"non-scaling-stroke\"/></svg>";
  const settingsIcon = null;
  function decorate(){
    for(const folder of document.querySelectorAll('.npc-folder'))if(!folder.querySelector(':scope > .site-folder-art'))folder.insertAdjacentHTML('afterbegin',folderArt);
    if(settingsIcon)for(const list of document.querySelectorAll('.settings-path'))if(!list.querySelector(':scope > .site-settings-label')){const label=document.createElement('span');label.className='site-settings-label';label.setAttribute('role','presentation');label.innerHTML=settingsIcon+'설정 위치';list.prepend(label);}
  }
  decorate();
  const observer=new MutationObserver(records=>{if(records.some(r=>r.addedNodes.length))decorate();});
  observer.observe(document.body,{childList:true,subtree:true});
})();
