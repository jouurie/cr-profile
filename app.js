(()=>{'use strict';if(window.CR_FRAME_SHELL)return;const d=window.CR_CONTENT,$=s=>document.querySelector(s),el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};function lines(host,copy){const ul=el('ul','lines');copy.forEach(x=>ul.append(el('li','',x)));host.append(ul)}function tabs(host,items,panel,prefix,render){let current=0;const buttons=items.map((item,i)=>{const b=el('button','',item.name);b.type='button';b.id=prefix+i;b.setAttribute('role','tab');b.setAttribute('aria-controls',panel.id);b.addEventListener('click',()=>select(i));host.append(b);return b});function select(i,focus=false){current=i;buttons.forEach((b,j)=>{b.setAttribute('aria-selected',String(i===j));b.tabIndex=i===j?0:-1});panel.setAttribute('aria-labelledby',buttons[i].id);panel.replaceChildren();render(items[i],i);if(focus)buttons[i].focus()}host.addEventListener('keydown',e=>{let next=current;if(e.key==='ArrowRight'||e.key==='ArrowDown')next=(current+1)%items.length;else if(e.key==='ArrowLeft'||e.key==='ArrowUp')next=(current+items.length-1)%items.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=items.length-1;else return;e.preventDefault();select(next,true)});select(0)}

if($("#intro-copy")){
d.intro.forEach(x=>$('#intro-copy').append(el('p','',x)));$('#tw-copy').textContent=d.tw;const introToggles=[$('#intro-toggle'),$('#tw-toggle')];introToggles.forEach(button=>button.addEventListener('click',()=>{const opening=button.getAttribute('aria-expanded')!=='true';introToggles.forEach(item=>{const expanded=item===button&&opening;item.setAttribute('aria-expanded',String(expanded));document.getElementById(item.getAttribute('aria-controls')).hidden=!expanded;});}));const doorButton=$('#door-open'),platformChoices=$('#platform-choices'),entrance=$('#intro'),entranceClose=$('#entrance-close');
function setEntrance(open,returnFocus=false){
  doorButton.setAttribute('aria-expanded',String(open));
  platformChoices.setAttribute('aria-hidden',String(!open));
  platformChoices.inert=!open;
  entrance.classList.toggle('is-choosing',open);
  const label=open?'플랫폼 선택 접기':'거실 창 반응 보기';
  entranceClose.setAttribute('aria-label',label);entranceClose.title=label;
  if(returnFocus)doorButton.focus({preventScroll:true});
}
doorButton.addEventListener('click',()=>setEntrance(doorButton.getAttribute('aria-expanded')!=='true'));
entrance.addEventListener('keydown',event=>{if(event.key==='Escape'&&doorButton.getAttribute('aria-expanded')==='true'){event.preventDefault();setEntrance(false,true)}});
entranceClose.addEventListener('click',()=>{if(doorButton.getAttribute('aria-expanded')==='true')setEntrance(false,true)});
document.querySelectorAll('.window-close').forEach(button=>button.addEventListener('click',()=>{
  button.classList.remove('is-reacting');void button.offsetWidth;button.classList.add('is-reacting');
}));
document.querySelectorAll('.window-close').forEach(button=>button.addEventListener('animationend',()=>button.classList.remove('is-reacting')));


}

if($("#profile-tabs")){
const relationship = [
  '당신은 채린이 지금처럼 빈틈없이 굴기 전부터 알고 지낸 소꿉친구입니다.',
  '채린은 당신이 이성애자라고 생각해 남자 이야기로 마음을 숨기지만, 약속 자리에서는 늘 당신을 자기 옆에 앉힙니다.'
];
tabs($('#profile-tabs'),[...d.profile,{name:'관계',lines:relationship}],$('#profile-panel'),'profile-tab-',(item,i)=>{
  const panel=$('#profile-panel'),detail=el('div','profile-detail profile-detail--'+i);
  detail.append(el('h3','profile-detail-title',item.name));
  const labels={
    '외형':['체격','머리와 눈','옷차림','손톱'],
    '말투':['격식','당신에게','호의 표현','질투할 때']
  }[item.name];
  const pair=(name,label,text)=>{const row=el('div',name);row.append(el('dt','',label),el('dd','',text));return row;};
  if(i===0){
    // 이름이 가장 크고, 몸(나이·키)이 그다음, 나머지는 이름 아래 작은 칸이다.
    const fact=new Map([['이름','윤채린'],['나이','24세'],['성별','여성'],['국적','대한민국'],['키','171cm'],['소속','명문대 졸업'],['생활','집안 사업을 잇기 전 유예 기간']]);
    const box=el('div','pf-id'),who=el('dl','pf-who'),body=el('dl','pf-body');
    who.append(pair('pf-name','이름',fact.get('이름')),...['성별','국적'].map(name=>pair('pf-bit',name,fact.get(name))),el('div','pf-break'),...['소속','생활'].map(name=>pair('pf-bit',name,fact.get(name))));
    who.querySelector('.pf-break').setAttribute('role','presentation');
    body.append(...['나이','키'].map(name=>pair('pf-num',name,fact.get(name))));
    box.append(who,body);detail.append(box);
  }else if(labels){
    const talk=item.name==='말투',list=el('dl','pf-tiles '+(talk?'pf-talk':'pf-look'));
    item.lines.forEach((text,index)=>list.append(pair('pf-tile'+(index===(talk?1:0)?' is-lead':''),labels[index],text)));
    detail.append(list);
  }else{
    const groups=el('div','pf-groups');
    const addGroup=title=>{
      const group=el(title?'section':'div',title?'pf-group':'pf-group is-loose'),body=el('div','pf-lines');
      if(title)group.append(el('h4','',title));
      group.append(body);groups.append(group);
      return body;
    };
    let body=i===6?addGroup('채린 ↔ 당신'):null;
    item.lines.forEach(text=>{
      if(['성격','버릇','선호','불호'].includes(text)){body=addGroup(text);return;}
      if(!body)body=addGroup();
      body.append(el('p','pf-line',text));
    });
    detail.append(groups);
  }
  panel.append(detail);panel.scrollTop=0;
});
const recordArt=["<svg class=\"record-art\" viewBox=\"0 0 40 52\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.25\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"7\" y=\"9\" width=\"26\" height=\"34\" rx=\"2\"/><path d=\"M7 18h26M14 5v8m12-8v8M13 24h4m6 0h4m-14 7h4m6 0h4\"/></svg>","<svg class=\"record-art\" viewBox=\"0 0 40 52\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.25\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M11 8l8 9M29 6l-4 12\"/><circle cx=\"9.5\" cy=\"6.5\" r=\"2\"/><circle cx=\"29.7\" cy=\"3.8\" r=\"2\"/><circle cx=\"20\" cy=\"29\" r=\"12\"/><path d=\"M11 21c8 0 15 5 19 14M8.5 26c8 0 15 5 19 12M8.5 31c6 0 11 4 14 9M17 17.4c-1 2-2 4-2 6M23 17.4c-2 2-3 5-4 8M28 20c-2 2-3 4-4 7M31 34c4 2 5 7 1 9-3 2-9-1-11 3\"/></svg>","<svg class=\"record-art\" viewBox=\"0 0 40 52\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.25\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M10 24V9h20v15M8 24h24v10H8zM11 34v12m18-12v12\"/><path d=\"M14 15h12\"/></svg>"];
const records=[{"name":"여행 예약","doc":["객실 세 칸","질문보다 먼저 끝난 결제"],"copy":"같은 리조트에 서로 다른 예약 번호로 방 세 칸을 잡았습니다. 당신의 방은 채린의 옆방입니다."},{"name":"뜨개질","doc":["색과 치수","특정한 사람에게 맞춘 준비"],"copy":"완성품의 색과 치수는\n특정한 사람에게\n맞춘 듯 정확합니다."},{"name":"비워 둔 자리","doc":["손님용 잔","늘 남겨 둔 한 사람의 자리"],"copy":"식탁과 소파에는 늘 자리를 비워 둡니다. 찬장에는 손님용 잔 하나를 따로 놓아 둡니다."}];records.forEach((r,i)=>{const b=el('button','record-toggle');b.type='button';b.setAttribute('aria-expanded','false');b.setAttribute('aria-label',r.name+' 뒤집어 보기');const front=el('span','record-front');const summary=el('span','');summary.append(el('span','record-phrase',r.doc[1]));front.append(el('b','',r.name),el('span','record-doc',r.doc[0]),summary);const back=el('span','record-back',r.copy);back.id='record-copy-'+i;b.setAttribute('aria-controls',back.id);back.setAttribute('aria-hidden','true');back.insertAdjacentHTML('beforeend',recordArt[i]);const icon=back.querySelector('.record-art').cloneNode(true);icon.setAttribute('class','record-icon');icon.setAttribute('aria-hidden','true');b.append(icon,front,back);b.addEventListener('click',()=>{const on=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',String(on));back.setAttribute('aria-hidden',String(!on));b.setAttribute('aria-label',r.name+(on?' 돌려놓기':' 뒤집어 보기'))});$('#record-list').append(b)});

}

if($("#opening-list")){
let opening=0;const openings=d.openings.map((x,i)=>{const b=el('button','opening-card');b.type='button';b.setAttribute('aria-controls','opening-copy');b.append(el('small','',i===d.openings.length-1?'FREE START':'SCENE 0'+(i+1)),el('b','',x.name),el('span','hint',x.hint));b.addEventListener('click',()=>selectOpening(opening===i?-1:i));$('#opening-list').append(b);return b});function selectOpening(i){opening=i;openings.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));$('#opening-name').textContent=i<0?'어디에서 시작할까요?':d.openings[i].name;$('#opening-copy').textContent=i<0?'도입부를 선택하면 자세한 상황을 확인할 수 있습니다.':d.openings[i].description}$('#opening-list').addEventListener('keydown',event=>{
  const index=openings.indexOf(document.activeElement);
  if(index<0)return;
  let next=index;
  if(event.key==='ArrowRight'||event.key==='ArrowDown')next=(index+1)%openings.length;
  else if(event.key==='ArrowLeft'||event.key==='ArrowUp')next=(index+openings.length-1)%openings.length;
  else if(event.key==='Home')next=0;
  else if(event.key==='End')next=openings.length-1;
  else return;
  event.preventDefault();
  openings[next].focus({preventScroll:true});
  if(opening!==next)selectOpening(next);
});selectOpening(0);

}

if ($("#npc-list")) {
  const list = $("#npc-list");
  document.documentElement.classList.add("cr-responsive-route");
  const wideMode = matchMedia("(min-width: 1200px)");
  const onWidth = event => document.documentElement.classList.toggle("cr-wide-route", event.matches);
  onWidth(wideMode);
  wideMode.addEventListener("change", onWidth);
  const panel = $("#npc-detail");
  const people = d.npcs;
  let active = 0;
  let turn = null;
  let queued = null;
  let gesture = null;
  let suppressClick = false;

  function renderNPC(npc) {
    const layout = el("div", "npc-preview");
    const figure = el("figure", "npc-photo");
    const slot = el("div", "npc-photo-slot");
    if (Number.isInteger(npc.crop) && npc.image) {
      slot.classList.add("npc-atlas-slot");
      slot.style.backgroundImage = "url(" + JSON.stringify(npc.image) + ")";
      slot.style.backgroundPosition = [0, 50, 100][npc.crop % 3] + "% " + (npc.crop < 3 ? 0 : 100) + "%";
      slot.setAttribute("role", "img");
      slot.setAttribute("aria-label", npc.name + " 초상");
    } else if (npc.image) {
      const image = el("img");
      image.src = npc.image;
      image.alt = npc.name + " 사진";
      slot.append(image);
    } else {
      slot.setAttribute("role", "img");
      slot.setAttribute("aria-label", npc.name + " 사진 자리");
    }
    figure.append(slot);
    const copy = el("div", "npc-intro");
    copy.append(el("h3", "npc-name", npc.name));
    const extra = window.CR_NPC_DETAILS?.[npc.name];
    if (extra?.tags) {
      const tags = el("div", "npc-traits");
      extra.tags.forEach(tag => tags.append(el("span", "npc-trait", tag)));
      copy.append(tags);
    }
    const original = el("div", "npc-original");
    npc.lines.filter(line => line !== "·  ·  ·  ·").forEach(line => original.append(el("p", "", line)));
    copy.append(original);
    if (extra) {
      const notes = el("div", "npc-notes");
      for (const [label, text] of [["고집", extra.stubborn], ["관계의 면모", extra.detail]]) {
        if (!text) continue;
        const note = el("div", "npc-note");
        note.append(el("span", "npc-note-label", label), el("p", "", text));
        notes.append(note);
      }
      copy.append(notes);
    }
    layout.append(figure, copy);
    return layout;
  }

  const views = people.map(renderNPC);
  panel.classList.add("npc-stable-panel", "npc-dossier");
  panel.setAttribute("data-visual-stable", "");
  panel.replaceChildren(...views);

  function makeButton(className, label) {
    const button = el("button", className, label);
    button.type = "button";
    return button;
  }

  const bar = el("div", "npc-reader-turns");
  const previous = makeButton("npc-step npc-step-previous", "");
  const following = makeButton("npc-step npc-step-next", "");
  previous.setAttribute("aria-controls", panel.id);
  following.setAttribute("aria-controls", panel.id);
  function treeButton(className, icon, label) {
    const button = makeButton(className, "");
    const mark = el("span", "npc-tree-icon " + icon);
    mark.setAttribute("aria-hidden", "true");
    button.append(mark, el("span", "npc-tree-name", label));
    return button;
  }

  const directoryToggle = treeButton("npc-directory-toggle", "npc-tree-folder", "인물 목록");
  const directory = el("div", "npc-directory");
  directory.id = "npc-directory";
  directoryToggle.setAttribute("aria-controls", directory.id);
  directoryToggle.setAttribute("aria-expanded", "true");
  list.classList.remove("npc-folders");
  list.classList.add("npc-reader-navigation");
  list.replaceChildren(directoryToggle, directory);
  const browser = list.closest(".npc-browser");
  browser.classList.add("npc-reader-browser");
  panel.before(previous);
  panel.after(following);

  const choices = people.map((npc, index) => {
    const button = treeButton("npc-directory-choice", "npc-tree-document", npc.name);
    button.setAttribute("aria-controls", panel.id);
    button.addEventListener("click", () => {
      requestTurn(index, index > active ? 1 : -1);
    });
    directory.append(button);
    return button;
  });

  const neighbor = (index, step) => (index + people.length + step) % people.length;
  function showPerson(index) {
    active = index;
    choices.forEach((choice, position) => {
      const current = position === index;
      choice.setAttribute("aria-pressed", String(current));
      views[position].inert = !current;
      views[position].setAttribute("aria-hidden", String(!current));
    });
    const before = people[neighbor(index, -1)].name;
    const after = people[neighbor(index, 1)].name;
    previous.setAttribute("aria-label", "이전 인물: " + before);
    following.setAttribute("aria-label", "다음 인물: " + after);
  }
  showPerson(active);

  function toggleDirectory(open, restoreFocus = false) {
    directory.hidden = !open;
    directoryToggle.setAttribute("aria-expanded", String(open));
    if (restoreFocus) directoryToggle.focus({preventScroll: true});
  }
  directoryToggle.addEventListener("click", () => toggleDirectory(directory.hidden));
  directory.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      event.preventDefault();
      toggleDirectory(false, true);
    }
  });

  function copySheet(index, role) {
    const sheet = el("div", "npc-swipe-sheet " + role);
    const copy = views[index].cloneNode(true);
    copy.classList.add("npc-swipe-copy");
    copy.removeAttribute("aria-hidden");
    copy.inert = true;
    sheet.append(copy);
    return sheet;
  }
  function createTurn(index, direction, insidePaper = false) {
    const layer = el("div", "npc-swipe-stage");
    const bounds = panel.getBoundingClientRect();
    layer.dataset.direction = direction === 1 ? "forward" : "back";
    layer.dataset.boundary = insidePaper ? "paper" : "viewport";
    layer.setAttribute("aria-hidden", "true");
    layer.inert = true;
    const outgoing = copySheet(active, "npc-swipe-outgoing");
    const incoming = copySheet(index, "npc-swipe-incoming");
    layer.append(incoming, outgoing);
    const viewportWidth = window.innerWidth;
    panel.append(layer);
    const stage = layer.getBoundingClientRect();
    for (const [key, size] of Object.entries({x: bounds.left - stage.left, y: bounds.top - stage.top, w: bounds.width, h: bounds.height})) {
      layer.style.setProperty("--npc-swipe-" + key, size + "px");
    }
    const exit = insidePaper ? -direction * bounds.width :
      direction === 1 ? -bounds.right - 12 : viewportWidth - bounds.left + 12;
    const travelWidth = insidePaper ? bounds.width : viewportWidth;
    return {index, direction, layer, incoming, outgoing, distance: 0, exit, travelWidth, insidePaper, commit: false, animations: []};
  }
  const shift = distance => "translate3d(" + distance + "px,0,0)";
  function draw(page, distance) {
    page.distance = distance;
    page.layer.dataset.displacement = distance.toFixed(2);
    page.outgoing.style.transform = shift(distance);
    if (page.insidePaper) page.incoming.style.transform = shift(distance - page.exit);
  }
  function finish(page, commit = page.commit, runQueued = true) {
    if (page !== turn) return;
    turn = null;
    for (const animation of page.animations) animation.cancel();
    page.layer.remove();
    if (commit && page.index !== active) showPerson(page.index);
    if (runQueued && queued) {
      const next = queued;
      queued = null;
      requestTurn(next.index, next.direction);
    }
  }
  function settle(page, commit) {
    page.commit = commit;
    // 새 인물은 바로 아래에 보여 주고, 앞 인물의 종이만 그 위에서 빠르게 빠진다.
    if (commit) { page.incoming.remove(); page.layer.classList.add('is-leaving'); showPerson(page.index); }
    const end = commit ? page.exit : 0;
    const remaining = Math.abs(end - page.distance);
    if (remaining < .5 || !page.outgoing.animate) {
      finish(page);
      return;
    }
    const duration = commit ? 240 : 160;
    const timing = {duration, easing: "cubic-bezier(.082,.823,.174,1)", fill: "forwards"};
    const slide = (sheet, offset = 0) => sheet.animate(
      [{transform: shift(page.distance + offset)}, ...(commit ? [{opacity: 0, offset: .8}] : []), {transform: shift(end + offset), opacity: commit ? 0 : 1}], timing
    );
    page.animations = [slide(page.outgoing)];
    if (page.insidePaper && !commit) page.animations.push(slide(page.incoming, -page.exit));
    Promise.all(page.animations.map(animation => animation.finished)).then(() => finish(page), () => {});
  }
  function requestTurn(index, direction) {
    if (turn) finish(turn, turn.commit, false);
    if (index === active) return;
    turn = createTurn(index, direction, true);
    draw(turn, 0);
    settle(turn, true);
  }
  function turnStep(direction) {
    const cursor = queued?.index ?? turn?.index ?? active;
    requestTurn(neighbor(cursor, direction), direction);
  }
  previous.addEventListener("click", () => turnStep(-1));
  following.addEventListener("click", () => turnStep(1));

  panel.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest("a,button,input,summary,[role=button]")) return;
    if (event.pointerType === "mouse" && event.target.closest("h3,p,.npc-trait,.npc-note-label")) return;
    suppressClick = false;
    gesture = {
      id: event.pointerId, x: event.clientX, y: event.clientY, last: event.clientX,
      time: event.timeStamp, speed: 0, width: panel.clientWidth, page: null
    };
  });
  panel.addEventListener("pointermove", event => {
    const move = gesture;
    if (!move || move.id !== event.pointerId) return;
    const dx = event.clientX - move.x;
    const dy = event.clientY - move.y;
    if (!move.page) {
      if (Math.abs(dy) > 9 && Math.abs(dy) > Math.abs(dx)) {
        gesture = null;
        return;
      }
      if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      if (turn) finish(turn, turn.commit, false);
      queued = null;
      panel.setPointerCapture(move.id);
      panel.classList.add("npc-paper-dragging");
    }
    const direction = dx < 0 ? 1 : -1;
    if (!move.page || (move.page.direction !== direction && Math.abs(dx) >= 9)) {
      if (turn) finish(turn, false, false);
      turn = createTurn(neighbor(active, direction), direction);
      move.page = turn;
    }
    const elapsed = event.timeStamp - move.time;
    if (elapsed > 0) move.speed = (event.clientX - move.last) / elapsed;
    move.last = event.clientX;
    move.time = event.timeStamp;
    draw(move.page, dx);
    if (event.cancelable) event.preventDefault();
  });
  function releaseGesture(event) {
    const move = gesture;
    if (!move || move.id !== event.pointerId) return;
    gesture = null;
    const page = move.page;
    if (!page) return;
    panel.classList.remove("npc-paper-dragging");
    suppressClick = event.type === "pointerup";
    if (suppressClick) setTimeout(() => { suppressClick = false; }, 0);
    const fast = event.timeStamp - move.time < 95 && move.speed * -page.direction > .48;
    const distance = Math.abs(page.distance);
    const threshold = Math.max(52, Math.min(140, move.width * .28));
    settle(page, event.type === "pointerup" && (distance >= threshold || (distance >= 30 && fast)));
  }
  panel.addEventListener("pointerup", releaseGesture);
  panel.addEventListener("pointercancel", releaseGesture);
  panel.addEventListener("lostpointercapture", releaseGesture);
  panel.addEventListener("pointerleave", event => {
    if (gesture?.id === event.pointerId && !gesture.page) gesture = null;
  });
  panel.addEventListener("click", event => {
    if (!suppressClick) return;
    event.preventDefault();
    event.stopPropagation();
  }, true);
  window.addEventListener("resize", () => {
    if (!turn) return;
    gesture = null;
    panel.classList.remove("npc-paper-dragging");
    finish(turn);
  });
}

if($("#state-frame")){
const frame=$('#state-frame'), feedback=$('#command-feedback');
window.addEventListener('guide-status-platform',event=>{const platform=event.detail;if(!['elyn','nody'].includes(platform)||frame.dataset.platform===platform)return;frame.dataset.platform=platform;frame.hidden=false;frame.style.height='110px';frame.title='채린 상태창 미리보기';frame.src=(platform==='elyn'?'statepop.html':'statepop-nody.html')+'?v=20261220-exe-jsx';feedback.hidden=false;feedback.textContent='명령어 선택은 이 페이지에서만 확인됩니다.';});
window.addEventListener('message',event=>{if(event.source!==frame.contentWindow||!event.data||typeof event.data!=='object')return;if(event.data.type==='cr-state-size'&&Number.isFinite(event.data.height)){frame.style.height=Math.max(1,Math.ceil(event.data.height))+'px'}if(event.data.type==='cr-state-command'&&typeof event.data.command==='string'){$('#command-feedback').textContent=event.data.command+' 명령어를 선택했습니다. 로컬 미리보기에서만 확인됩니다.'}});

}

if($("#track-list")){
let track=0;const tracks=d.tracks.map((x,i)=>{const li=el('li'),b=el('button','track-button'),text=el('span');b.type='button';text.append(el('b','',x.title),el('small','',x.artist));b.append(text);b.addEventListener('click',()=>selectTrack(i));li.append(b);$('#track-list').append(li);return b});function selectTrack(i){track=(i+d.tracks.length)%d.tracks.length;const t=d.tracks[track];tracks.forEach((b,j)=>b.setAttribute('aria-pressed',String(track===j)));$('#track-title').textContent=t.title;$('#track-artist').textContent=t.artist;$('#track-link').href=t.url;$('#track-link').setAttribute('aria-label',t.artist+' - '+t.title+' 원본에서 듣기 (새 탭)')}$('#track-prev').addEventListener('click',()=>selectTrack(track-1));$('#track-next').addEventListener('click',()=>selectTrack(track+1));selectTrack(0);

}
})();
