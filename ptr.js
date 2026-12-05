// 下に引っ張って更新（ホーム画面に追加したアプリでも使えるように）
(function(){
  if (!("ontouchstart" in window)) return;
  // ブラウザで開いているときはブラウザ自体の引っ張り更新があるので、ホーム画面から開いたときだけ動かす
  const standalone = window.navigator.standalone === true || (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
  if (!standalone) return;
  const TH = 70, MAX = 110;
  const bar = document.createElement("div");
  bar.setAttribute("aria-hidden", "true");
  bar.style.cssText = "position:fixed;left:50%;top:calc(env(safe-area-inset-top, 0px) + 8px);z-index:9999;" +
    "transform:translate(-50%,-80px);transition:transform .2s;background:#fff;color:#2b5d8a;border:1px solid #e2ded4;" +
    "border-radius:999px;padding:6px 14px;font:600 13px/1.4 -apple-system,'Hiragino Sans','Noto Sans JP',sans-serif;" +
    "box-shadow:0 2px 8px rgba(0,0,0,.15);pointer-events:none;white-space:nowrap";
  const show = () => { if (!bar.parentNode) document.body.appendChild(bar); };
  let y0 = null, dy = 0, busy = false;
  const atTop = () => (window.scrollY || document.documentElement.scrollTop || 0) <= 0;
  const skip = t => t.closest && t.closest("input,textarea,select,[contenteditable]");
  window.addEventListener("touchstart", e => {
    if (busy || e.touches.length !== 1 || !atTop() || skip(e.target)) { y0 = null; return; }
    y0 = e.touches[0].clientY; dy = 0;
  }, { passive: true });
  window.addEventListener("touchmove", e => {
    if (y0 === null) return;
    dy = e.touches[0].clientY - y0;
    if (dy <= 0 || !atTop()) { bar.style.transform = "translate(-50%,-80px)"; return; }
    show();
    const p = Math.min(dy, MAX);
    bar.style.transition = "none";
    bar.style.transform = `translate(-50%,${p - 50}px)`;
    bar.textContent = dy >= TH ? "↻ 離すと更新します" : "↓ 下に引っ張って更新";
  }, { passive: true });
  window.addEventListener("touchend", () => {
    if (y0 === null) return;
    bar.style.transition = "transform .2s";
    if (dy >= TH && atTop()) {
      busy = true;
      bar.textContent = "更新しています…";
      bar.style.transform = "translate(-50%,10px)";
      setTimeout(() => location.reload(), 150);
    } else {
      bar.style.transform = "translate(-50%,-80px)";
    }
    y0 = null; dy = 0;
  }, { passive: true });
})();
