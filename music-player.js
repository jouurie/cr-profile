/*! © rie.nz. 이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다.
    This site contains modified versions of purchased, licensed assets. Unauthorized copying, modification, redistribution or imitation of its design is prohibited. */
(() => {
  'use strict';if(window.CR_FRAME_SHELL)return;
  const tracks = window.CR_CONTENT.tracks;
  // Resolved from the original twelve h1.nu links, in their approved order.
  const videoIds = ["YXTzMOmmEfE","AfSjnsYiY_A","ikwBBNnn2gI","aetZC3Hwdkw","x2AOjb9HW2E","py6PgXq0yDM","3yDP9MKVhZc","tGRzz0oqgUE","LNxWTS25Tbk","IGUboLZx3Tk","sn3cHUtNZKo","OdCSmdJYKGY"];
  const $ = id => document.getElementById(id);
  const play = $('track-play'), seek = $('track-seek'), volume = $('track-volume'), mute = $('track-mute');
  let lastAudibleVolume = Number(volume.value) || 70, pendingVolume = null;
  let selected = 0, widget, ready = false, playing = false, duration = 0, repeatOne = false, failed = false, dead = false;
  let loadTimer, requestTimer;
  const setStatus = text => { $('player-status').textContent = text; };
  const clock = ms => {
    const seconds = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
    return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  };
  function playbackState(value) {
    playing = value;
    document.querySelector('.player').classList.toggle('is-playing', value);
    play.innerHTML = value ? "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M8 5v14M16 5v14\"/></svg>" : "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m8 5 11 7-11 7z\"/></svg>";
    play.setAttribute('aria-label', value ? '일시정지' : '재생');
    play.title = play.getAttribute('aria-label');
    play.setAttribute('aria-pressed', String(value));
  }
  function progress(position) {
    $('track-elapsed').textContent = clock(position);
    $('track-duration').textContent = clock(duration);
    seek.value = String(duration ? Math.min(100, Math.max(0, position / duration * 100)) : 0);
    seek.setAttribute('aria-valuetext', clock(position) + ' / ' + clock(duration));
    seek.style.setProperty('--played', seek.value + '%');
    seek.disabled = !ready || !duration;
  }
  function controls() {
    play.disabled = !ready;
    volume.disabled = !ready;
    mute.disabled = !ready;
    seek.disabled = !ready || !duration;
  }
  function clearTimers() {
    window.clearTimeout(loadTimer);
    window.clearTimeout(requestTimer);
  }
  function failure(message) {
    clearTimers();
    failed = true;
    playbackState(false);
    setStatus(message + ' 원본 링크에서 들어 주세요.');
  }
  function waitForPlay() {
    window.clearTimeout(requestTimer);
    requestTimer = window.setTimeout(() => {
      if (!dead && !playing && !failed) setStatus('재생이 시작되지 않았습니다. 재생을 다시 누르거나 원본 링크를 이용해 주세요.');
    }, 10000);
  }
  const buttons = tracks.map((track, index) => {
    const li = document.createElement('li'), button = document.createElement('button');
    const text = document.createElement('span'), title = document.createElement('b'), artist = document.createElement('small');
    button.type = 'button';
    button.className = 'track-button';
    title.textContent = track.title;
    artist.textContent = track.artist;
    text.append(title, artist);
    button.append(text);
    button.addEventListener('click', () => {
      if (index === selected && ready) requestPlay();
      else select(index, ready);
    });
    li.append(button);
    $('track-list').append(li);
    return button;
  });
  const currentURL = () => 'https://www.youtube.com/watch?v=' + videoIds[selected];
  function select(index, start = false) {
    clearTimers();
    selected = (index + tracks.length) % tracks.length;
    failed = false;
    duration = 0;
    const track = tracks[selected];
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === selected)));
    $('track-title').textContent = track.title;
    $('track-title').title = track.title;
    $('track-artist').textContent = track.artist;
    $('track-link').href = track.url;
    $('track-link').setAttribute('aria-label', track.artist + ' - ' + track.title + ' 원본에서 듣기 (새 탭)');
    playbackState(false);
    progress(0);
    if (!ready) return;
    // Same load/auto_play contract as the original Tistory/Rhodes toolbar.
    widget.load(currentURL(), { auto_play: start });
    setStatus(start ? '음악을 불러오고 있습니다.' : '재생 버튼을 눌러 주세요.');
    if (start) waitForPlay();
  }
  function requestPlay() {
    if (!ready) return;
    if (playing) {
      window.clearTimeout(requestTimer);
      widget.pause();
    } else {
      if (failed) { failed = false; widget.load(currentURL(), { auto_play: true }); }
      else widget.play();
      setStatus('재생을 요청했습니다.');
      waitForPlay();
    }
  }
  $('track-prev').addEventListener('click', () => select(selected - 1, ready));
  $('track-next').addEventListener('click', () => select(selected + 1, ready));
  play.addEventListener('click', requestPlay);
  seek.addEventListener('input', () => {
    if (widget && ready && duration) {
      const position = Number(seek.value) / 100 * duration;
      widget.seekTo(position);
      progress(position);
    }
  });
  const clampVolume = value => Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
  function renderVolume(value, muted) {
    value = clampVolume(value);
    if (value > 0) lastAudibleVolume = value;
    const silent = muted || value === 0, shown = silent ? 0 : value;
    volume.value = String(shown);
    volume.style.setProperty('--volume', shown + '%');
    volume.setAttribute('aria-valuetext', silent ? '음소거' : shown + '%');
    $('track-volume-value').textContent = shown + '%';
    mute.setAttribute('aria-pressed', String(silent));
    mute.setAttribute('aria-label', silent ? '음소거 해제' : '음소거');
    mute.title = mute.getAttribute('aria-label');
  }
  function setVolume(value) {
    if (!widget || !ready) return;
    value = clampVolume(value);
    pendingVolume = { value, muted: value === 0, until: performance.now() + 1200 };
    widget.setVolume(value);
    widget.setMuted(value === 0);
    renderVolume(value, value === 0);
  }
  volume.addEventListener('input', () => setVolume(volume.value));
  mute.addEventListener('click', () => setVolume(mute.getAttribute('aria-pressed') === 'true' ? lastAudibleVolume : 0));
  volume.closest('.track-volume').addEventListener('wheel', event => {
    if (volume.disabled || event.ctrlKey || !event.deltaY) return;
    event.preventDefault();
    setVolume(Number(volume.value) + (event.deltaY < 0 ? 5 : -5));
  }, { passive: false });
  renderVolume(volume.value, Number(volume.value) === 0);
  $('track-repeat').addEventListener('click', () => {
    repeatOne = !repeatOne;
    $('track-repeat').setAttribute('aria-pressed', String(repeatOne));
    $('track-repeat').setAttribute('aria-label', repeatOne ? '한 곡 반복 끄기' : '한 곡 반복 켜기');
    $('track-repeat').title = $('track-repeat').getAttribute('aria-label');
  });
  select(0);
  controls();
  async function connect() {
    try {
      await window.RieYouTube.sdk();
      if (dead) return;
      loadTimer = window.setTimeout(() => { if (!ready && !dead) failure('플레이어 연결이 지연되고 있습니다.'); }, 15000);
      widget = window.RieYouTube.create('youtube-player', currentURL(), {
        ready() {
          if (dead) return;
          window.clearTimeout(loadTimer);
          ready = true;
          failed = false;
          setVolume(Number(volume.value));
          widget.load(currentURL(), { auto_play: false });
          controls();
          setStatus('');
        },
        play() { if (dead) return; failed = false; window.clearTimeout(requestTimer); playbackState(true); setStatus(''); },
        pause() { if (dead) return; playbackState(false); if (!failed) setStatus(''); },
        volume(value, muted) {
          if (dead) return;
          const level = clampVolume(value);
          if (pendingVolume && performance.now() < pendingVolume.until && (level !== pendingVolume.value || muted !== pendingVolume.muted)) return;
          pendingVolume = null;
          renderVolume(level, muted);
        },
        progress(position, total) { if (dead || failed) return; duration = total; progress(position); },
        finish() {
          if (dead) return;
          if (repeatOne && ready) { widget.seekTo(0); widget.play(); }
          else select(selected + 1, true);
        },
        error(code) { if (!dead) failure('이 곡은 페이지에서 재생할 수 없습니다. (YouTube ' + code + ')'); },
        blocked() { if (dead) return; window.clearTimeout(requestTimer); playbackState(false); setStatus('브라우저가 재생을 보류했습니다. 재생을 다시 눌러 주세요.'); }
      });
    } catch {
      if (!dead) failure('YouTube 플레이어를 불러오지 못했습니다.');
    }
  }
  window.addEventListener('pagehide', () => {
    dead = true;
    clearTimers();
    widget?.pause();
    widget?.destroy();
    widget = null;
    ready = false;
  });
  window.addEventListener('pageshow', event => { if (event.persisted) { dead = false; controls(); connect(); } });
  connect();
})();

/* Function hints stay within the viewport and follow current control state. */
(() => {
 if(window.CR_FRAME_SHELL)return;
 const tip=document.createElement('span');tip.className='player-function-tip';tip.setAttribute('role','tooltip');tip.hidden=true;document.body.append(tip);
 let active;
 const selector='.player-controls button,.player-controls a,#track-mute,.sh-nav-arrow';
 function show(event){const target=event.target.closest?.(selector);if(!target)return;active=target;
  const text=target.id==='track-link'?'원본에서 듣기':target.getAttribute('aria-label')||target.title;
  if(!text)return;target.removeAttribute('title');tip.textContent=text;tip.hidden=false;
  const r=target.getBoundingClientRect(),t=tip.getBoundingClientRect();
  tip.style.left=Math.max(6,Math.min(innerWidth-t.width-6,r.left+r.width/2-t.width/2))+'px';
  tip.style.top=(r.bottom+t.height+8<innerHeight?r.bottom+6:Math.max(6,r.top-t.height-6))+'px';
 }
 function hide(event){if(event?.relatedTarget&&active?.contains(event.relatedTarget))return;tip.hidden=true;active=null;}
 document.addEventListener('pointerover',show);document.addEventListener('focusin',show);
 document.addEventListener('pointerout',hide);document.addEventListener('focusout',hide);
 let pressed;
 function release(){pressed?.classList.remove('is-pressed');pressed=null;}
 document.addEventListener('pointerdown',e=>{hide();release();if(e.pointerType!=='touch')return;const target=e.target.closest?.('.player-controls button,.player-controls a,#track-mute');if(target&&!target.disabled){pressed=target;pressed.classList.add('is-pressed');}},{passive:true});
 document.addEventListener('pointerup',release,{passive:true});document.addEventListener('pointercancel',release,{passive:true});window.addEventListener('blur',release);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hide();});
 window.addEventListener('scroll',()=>{hide();release();},true);window.addEventListener('resize',()=>hide());
})();
