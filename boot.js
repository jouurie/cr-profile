/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/* 글자가 주인공인 장면. 스크립트가 없으면 원래 화면이 그대로 보인다.
/* 첫 진입 때 스치는 로딩 창. 체크 천 위의 작은 창에서 십자수가 다 차면, 창이 화면만큼 커지며 그 안에서 페이지가 열린다.
   바깥 틀의 소개 화면에서만 뜬다. 누르면 바로 넘어간다. 진행 표시는 페이지를 읽느라 바빠도 멈추지 않게 CSS transform으로만 움직인다. */
/* 로딩 창과 첫 화면 글자 연출(type.js의 home)의 빠르기. 1보다 크면 느려진다. 메뉴 전환에는 쓰지 않는다. */
window.CRPace = 1.13;
(() => {
  if (/[?&]frame=1/.test(location.search) || self !== top) return;
  const root = document.documentElement, PACE = window.CRPace, MIN = 1050 * PACE, OPEN = 850, MAX = 1600, STITCH = 12, t0 = performance.now();
  let night = false; try { night = localStorage.getItem('cr-living-room-lighting') === 'night'; } catch {}
  const C = night ? { yellow: '#5c430e', sky: '#205d9e', paper: '#14233a', card: '#182c48', bar: '#205d9e', text: '#fff7db', edge: '#0b1526', hole: '#34506f', thread: '#fad461', knot: '#8fd0f7' }
    : { yellow: '#fad461', sky: '#a9d8f5', paper: '#fffaf0', card: '#fffefd', bar: 'linear-gradient(90deg,#cfeafc,#fdeeb8)', text: '#172941', edge: '#2a4463', hole: '#dfe6ec', thread: '#1f4a72', knot: '#d1930c' };
  const STEPS = ['거실 불 켜는 중', '커피 두 잔 내리는 중', '네 자리 비워 두는 중'];
  const style = document.createElement('style'), part = MIN / STEPS.length;
  /* 마지막 한 땀은 페이지가 준비된 뒤에 놓는다. */
  style.textContent = `.cr-boot{position:fixed;inset:0;z-index:2147483000;cursor:pointer;color:${C.text};font-family:"PayboocFont","Apple SD Gothic Neo","Noto Sans KR",sans-serif;letter-spacing:-.03em;user-select:none;-webkit-tap-highlight-color:transparent}
.cr-boot-cloth{position:absolute;inset:0;--u:max(10vw,10vh);background:repeating-linear-gradient(90deg,${C.sky}9e 0 var(--u),${C.sky}00 var(--u) calc(var(--u)*2)),repeating-linear-gradient(${C.yellow} 0 var(--u),${C.paper} var(--u) calc(var(--u)*2))}
.cr-boot-win{position:absolute;inset:0;box-sizing:border-box;width:min(440px,100% - 40px);height:196px;margin:auto;border:2px solid ${C.edge};border-radius:7px;box-shadow:4px 5px 0 ${C.edge}}
.cr-boot-face{position:absolute;inset:0;overflow:hidden;border-radius:5px;background:${C.card}}
.cr-boot-bar{box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;height:40px;padding:0 14px;border-bottom:2px solid ${C.edge};background:${C.bar};font-size:15px;font-weight:700}
.cr-boot-bar i{font-style:normal;letter-spacing:.25em}
.cr-boot-say{position:relative;height:1.4em;margin:30px 26px 0;overflow:hidden;font-size:clamp(25px,7vw,34px);font-weight:800;line-height:1.4;white-space:nowrap}
.cr-boot-say>span{position:absolute;left:0;top:0;animation:${190 * PACE}ms cubic-bezier(.65,0,.2,1) both}
.cr-boot-row{display:flex;align-items:center;gap:14px;margin:20px 26px 0}
.cr-boot-sew{position:relative;flex:1;min-width:0;aspect-ratio:${STITCH * 20}/16;overflow:hidden}
.cr-boot-sew svg{position:absolute;inset:0;width:100%;height:100%}
.cr-boot-on{position:absolute;inset:0;overflow:hidden}
.cr-boot-on,.cr-boot-on svg{animation:${MIN}ms steps(${STITCH - 1}) both}
.cr-boot-on{animation-name:cr-boot-on}.cr-boot-on svg{animation-name:cr-boot-back}
.cr-boot-num{height:1.4em;overflow:hidden;font-size:17px;font-weight:700;line-height:1.4;letter-spacing:0;text-align:right;font-variant-numeric:tabular-nums}
.cr-boot-num>div{animation:cr-boot-num ${MIN}ms steps(${STITCH - 1}) both}.cr-boot-num span{display:block}
@media (min-width:701px){.cr-boot-win{width:580px;height:250px}.cr-boot-bar{height:46px;padding:0 18px;font-size:17px}.cr-boot-say{margin:40px 36px 0;font-size:46px}.cr-boot-row{gap:20px;margin:26px 36px 0}.cr-boot-num{font-size:20px}}
.cr-boot path{fill:none;stroke-width:3.4;stroke-linecap:round}
.cr-boot.is-full :is(.cr-boot-on,.cr-boot-on svg){animation:none}
.cr-boot.is-full .cr-boot-num>div{animation:none;translate:0 ${-100 * STITCH / (STITCH + 1)}%}
@keyframes cr-boot-on{0%{transform:translateX(-100%)}to{transform:translateX(${-100 / STITCH}%)}}
@keyframes cr-boot-back{0%{transform:translateX(100%)}to{transform:translateX(${100 / STITCH}%)}}
@keyframes cr-boot-num{0%{transform:none}to{transform:translateY(${-100 * (STITCH - 1) / (STITCH + 1)}%)}}
@keyframes cr-boot-in{0%{transform:translateY(110%)}}
@keyframes cr-boot-out{to{transform:translateY(-110%)}}`;
  const row = on => `<svg viewBox="0 0 ${STITCH * 20} 16" preserveAspectRatio="none">${Array.from({ length: STITCH }, (_, k) => `<path transform="translate(${k * 20 + 2})" stroke="${on ? k % 4 === 3 ? C.knot : C.thread : C.hole}" d="M3 13 13 3M3 3l10 10"/>`).join('')}</svg>`;
  const boot = document.createElement('div'); boot.className = 'cr-boot'; boot.setAttribute('aria-hidden', 'true');
  boot.innerHTML = `<div class="cr-boot-cloth"></div><div class="cr-boot-win"><div class="cr-boot-face"><div class="cr-boot-bar"><span>♥ 윤채린.exe</span><i>_□×</i></div><div class="cr-boot-say">${STEPS.map((t, k) => `<span style="animation-name:${k ? 'cr-boot-in' : 'none'}${k < STEPS.length - 1 ? ',cr-boot-out' : ''};animation-delay:${k * part}ms${k < STEPS.length - 1 ? `,${(k + 1) * part}ms` : ''};animation-fill-mode:backwards${k < STEPS.length - 1 ? ',forwards' : ''}">${t}</span>`).join('')}</div><div class="cr-boot-row"><div class="cr-boot-sew">${row()}<div class="cr-boot-on">${row(true)}</div></div><div class="cr-boot-num"><div>${Array.from({ length: STITCH + 1 }, (_, k) => `<span>${Math.round(k * 100 / STITCH)}%</span>`).join('')}</div></div></div></div></div>`;
  const [cloth, win] = boot.children, face = win.firstChild; let skip = false, done;
  /* 첫 화면의 연출은 이 창이 다 열린 뒤에 시작한다. */
  window.CRBoot = new Promise(r => { done = r; });
  root.append(style, boot); boot.addEventListener('click', () => { skip = true; });
  const open = () => { try { const f = window.CRActiveContentFrame?.(); return !!f && !f.hidden; } catch { return true; } };
  async function leave() {
    boot.classList.add('is-full'); boot.style.pointerEvents = 'none'; if (!skip) await new Promise(r => setTimeout(r, 130 * PACE));
    /* 창 밖을 덮은 천 네 장이 화면 끝으로 물러나고, 창틀 선도 함께 벌어진다. 무늬는 제자리에 있게 안쪽을 반대로 움직인다.
       모두 transform으로만 움직여야 천과 창틀이 어긋나지 않는다. */
    const { left: x, top: y, width: w, height: h } = win.getBoundingClientRect(), vw = boot.clientWidth, vh = boot.clientHeight, o = { duration: skip ? 260 : OPEN, easing: 'cubic-bezier(.5,0,.35,1)', fill: 'forwards' };
    const strip = (axis, from, to) => { const box = document.createElement('div'), inner = cloth.cloneNode(), at = v => ({ transform: `translate${axis}(${v}px)` }); box.style.cssText = 'position:absolute;inset:0;overflow:hidden'; box.append(inner); win.before(box); box.animate([at(from), at(to)], o); inner.animate([at(-from), at(-to)], o); };
    Object.assign(win.style, { borderColor: 'transparent', boxShadow: 'none' });
    face.animate([{ opacity: 1 }, { opacity: 0, offset: skip ? .45 : .3 }, { opacity: 0 }], { duration: o.duration, fill: 'forwards' });
    strip('X', x + 1 - vw, -8 - vw); strip('X', x + w - 1, vw + 8); strip('Y', y + 1 - vh, -8 - vh); strip('Y', y + h - 1, vh + 8); cloth.remove();
    /* 선: [왼쪽, 위, 너비, 높이]의 처음과 끝 */
    const X = -9, Y = -9, W = vw + 18, H = vh + 18, line = (from, to) => { const n = document.createElement('div'), at = ([l, t, sx, sy]) => ({ transform: `translate(${l}px,${t}px) scale(${sx},${sy})` }); n.style.cssText = `position:absolute;left:0;top:0;width:1px;height:1px;transform-origin:0 0;background:${C.edge}`; boot.append(n); return n.animate([at(from), at(to)], o); };
    line([x, y, w, 2], [X, Y, W, 2]); line([x, y, 2, h], [X, Y, 2, H]); line([x + w - 2, y, 2, h], [X + W - 2, Y, 2, H]); line([x + w, y + 5, 4, h], [X + W, Y + 5, 4, H]); line([x + 4, y + h, w, 5], [X + 4, Y + H, W, 5]);
    await line([x, y + h - 2, w, 2], [X, Y + H - 2, W, 2]).finished.catch(() => {});
    boot.remove(); style.remove(); done();
  }
  (function tick() { const t = performance.now() - t0; if (skip || t >= MAX || (t >= MIN && open())) return void leave(); requestAnimationFrame(tick); })();
})();
