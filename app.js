// アプリ風の共通部品：上部バー（メニュー・更新ボタン）、左右スワイプでページ切り替え、下に引っ張って更新
(function(){
  const BASE = "https://meqlna.github.io/orchestra-members/";
  const OPENCHAT = "https://meqlna.github.io/superbrass-openchat/";
  // メニューとスワイプの順番
  const PAGES = [
    { href: BASE + "home.html",        label: "ホーム",                 icon: "🏠", key: "home.html" },
    { href: BASE,                      label: "参加登録",               icon: "📝", key: "" },
    { href: BASE + "profile.html",     label: "メンバー紹介",           icon: "👥", key: "profile.html" },
    { href: BASE + "guide.html#s4",    label: "練習スケジュール",       icon: "📅", key: "guide.html#s4" },
    { href: BASE + "guide.html#setting", label: "セッティング図",       icon: "🪑", key: "guide.html#setting" },
    { href: BASE + "practice.html",    label: "自主練習",               icon: "🎺", key: "practice.html" },
    { href: BASE + "guide.html",       label: "オリエン資料",           icon: "📖", key: "guide.html" },
    { href: BASE + "instruments.html", label: "楽器手配",               icon: "🥁", key: "instruments.html" },
    { href: BASE + "board.html",       label: "掲示板",                 icon: "📌", key: "board.html" },
    { href: OPENCHAT,                  label: "オープンチャット",       icon: "💬", key: "openchat" },
    { href: BASE + "guide.html#s17",   label: "よくあるご質問",         icon: "❓", key: "guide.html#s17" }
  ];
  const path = location.pathname;
  // いまのページ（オリエンテーション資料は、練習スケジュール・よくあるご質問の位置から開いたときはそちら扱い）
  const findCur = () => {
    if (path.indexOf("/superbrass-openchat/") === 0)
      return (path === "/superbrass-openchat/" || path === "/superbrass-openchat/index.html") ? PAGES.findIndex(p => p.key === "openchat") : -1;
    let file = path.replace(/^.*\//, "");
    if (file === "index.html") file = "";
    const withHash = PAGES.findIndex(p => p.key === file + location.hash);
    return withHash >= 0 ? withHash : PAGES.findIndex(p => p.key === file);
  };
  let cur = findCur();

  const css = `
  .nav { display:none !important; }
  #ab-bar { position:sticky; top:0; z-index:900; display:flex; align-items:center; gap:8px;
    padding:calc(env(safe-area-inset-top, 0px) + 8px) max(10px, env(safe-area-inset-right, 0px)) 8px max(10px, env(safe-area-inset-left, 0px));
    background:#3d4551; color:#fff; box-shadow:0 1px 4px rgba(0,0,0,.15);
    font-family:-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif; }
  #ab-bar::after { content:""; position:absolute; left:0; right:0; bottom:-4px; height:4px;
    background:linear-gradient(90deg,#4d9ae8 0 20%,#ff9ec0 20% 40%,#ffe675 40% 60%,#ff6881 60% 80%,#4cb4a4 80% 100%); }
  #ab-bar button { flex:none; border:0; background:rgba(255,255,255,.14); color:#fff; border-radius:10px; height:38px; min-width:42px;
    padding:0 10px; font:600 15px/1 inherit; font-family:inherit; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:4px; }
  #ab-bar button:active { background:rgba(255,255,255,.3); }
  #ab-title { flex:1; min-width:0; text-align:center; font-weight:700; font-size:15px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  #ab-dots { display:flex; gap:4px; justify-content:center; margin-top:3px; }
  #ab-dots i { width:5px; height:5px; border-radius:50%; background:rgba(255,255,255,.35); }
  #ab-dots i.on { background:#ffe675; }
  #ab-shade { position:fixed; inset:0; background:rgba(0,0,0,.35); z-index:950; opacity:0; pointer-events:none; transition:opacity .2s; }
  #ab-shade.open { opacity:1; pointer-events:auto; }
  #ab-drawer { position:fixed; top:0; bottom:0; left:0; width:min(78vw, 300px); z-index:960; background:#fff; color:#222;
    transform:translateX(-105%); transition:transform .22s; box-shadow:2px 0 12px rgba(0,0,0,.2); overflow-y:auto;
    padding:calc(env(safe-area-inset-top, 0px) + 14px) 0 calc(env(safe-area-inset-bottom, 0px) + 14px) env(safe-area-inset-left, 0px);
    font-family:-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif; }
  #ab-drawer.open { transform:none; }
  #ab-drawer .hd { display:flex; align-items:center; gap:10px; padding:0 16px 12px; border-bottom:1px solid #e0e3ea; margin-bottom:6px; }
  #ab-drawer .hd img { width:40px; height:40px; border-radius:10px; }
  #ab-drawer .hd b { font-size:14px; line-height:1.35; }
  #ab-drawer a { display:flex; align-items:center; gap:12px; padding:12px 18px; color:#222; text-decoration:none; font-size:15px; }
  #ab-drawer a .ic { width:28px; text-align:center; font-size:18px; }
  #ab-drawer a.cur { background:#e8f1fc; color:#2c74c4; font-weight:700; border-left:4px solid #2c74c4; padding-left:14px; }
  #ab-drawer .hint { font-size:12px; color:#888; padding:12px 18px 0; line-height:1.6; }
  #ab-pull { position:fixed; left:50%; top:calc(env(safe-area-inset-top, 0px) + 60px); z-index:9999; transform:translate(-50%,-140px);
    background:#fff; color:#2c74c4; border:1px solid #e0e3ea; border-radius:999px; padding:6px 14px;
    font:600 13px/1.4 -apple-system,"Hiragino Sans","Noto Sans JP",sans-serif; box-shadow:0 2px 8px rgba(0,0,0,.15); pointer-events:none; white-space:nowrap; }
  #ab-swipe { position:fixed; top:50%; z-index:9999; transform:translateY(-50%); background:rgba(61,69,81,.92); color:#fff;
    border-radius:999px; padding:8px 14px; font:600 13px/1.4 -apple-system,"Hiragino Sans","Noto Sans JP",sans-serif; pointer-events:none;
    opacity:0; transition:opacity .15s; white-space:nowrap; }
  body.ab-leave { transition:transform .18s ease-in, opacity .18s ease-in; }
  `;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  // 上部バー
  const page = cur >= 0 ? PAGES[cur] : null;
  const bar = document.createElement("div"); bar.id = "ab-bar";
  bar.innerHTML = `<button id="ab-menu" type="button" aria-label="メニューを開く">☰</button>
    <div id="ab-title">${page ? page.label : document.title}<div id="ab-dots">${cur >= 0 ? PAGES.map((p, i) => `<i class="${i === cur ? "on" : ""}"></i>`).join("") : ""}</div></div>
    <button id="ab-reload" type="button" aria-label="更新">↻</button>`;
  document.body.insertBefore(bar, document.body.firstChild);

  // メニュー（左から出る引き出し）
  const shade = document.createElement("div"); shade.id = "ab-shade";
  const drawer = document.createElement("nav"); drawer.id = "ab-drawer"; drawer.setAttribute("aria-label", "メニュー");
  drawer.innerHTML = `<div class="hd"><img src="${BASE}img/icon-192.png" alt=""><b>アルススーパーブラス<br>第2回定期演奏会</b></div>` +
    PAGES.map((p, i) => `<a href="${p.href}" class="${i === cur ? "cur" : ""}"><span class="ic">${p.icon}</span>${p.label}</a>`).join("") +
    `<p class="hint">画面を左右にスワイプしても、となりのページに移れます。</p>`;
  document.body.appendChild(shade); document.body.appendChild(drawer);
  const openMenu = o => { drawer.classList.toggle("open", o); shade.classList.toggle("open", o); };
  document.getElementById("ab-menu").onclick = () => openMenu(true);
  shade.onclick = () => openMenu(false);
  // 更新：全ページと共通ファイルを最新版で取り直してから、いまのページを読み込み直す
  function refreshAll(){
    const urls = [...new Set(PAGES.map(p => p.href.split("#")[0]).concat([
      BASE + "app.js?v=" + ((document.querySelector('script[src*="app.js"]') || {}).src || "").split("v=")[1],
      BASE + "manifest.webmanifest", BASE + "news.js", location.href.split("#")[0]
    ]))];
    const wait = new Promise(r => setTimeout(r, 4000));
    return Promise.race([Promise.all(urls.map(u => fetch(u, { cache: "reload", mode: "no-cors" }).catch(() => null))), wait])
      .then(() => location.reload());
  }
  window.abRefreshAll = refreshAll;
  document.getElementById("ab-reload").onclick = e => { e.currentTarget.textContent = "…"; refreshAll(); };

  const sync = () => {
    cur = findCur();
    const p = cur >= 0 ? PAGES[cur] : null;
    document.getElementById("ab-title").firstChild.textContent = p ? p.label : document.title;
    document.querySelectorAll("#ab-dots i").forEach((d, i) => d.classList.toggle("on", i === cur));
    drawer.querySelectorAll("a").forEach((a, i) => a.classList.toggle("cur", i === cur));
  };
  const reset = () => { document.body.classList.remove("ab-leave"); document.body.style.transform = ""; document.body.style.opacity = ""; };
  // 同じページ内の移動（#s4 など）は読み込み直さずに位置だけ移る
  function go(to){
    const u = new URL(PAGES[to].href);
    if (u.pathname === location.pathname && u.hash) {
      location.hash = u.hash; reset(); busy = false; sync();
      const el = document.querySelector(u.hash); if (el) el.scrollIntoView();
    } else if (u.pathname === location.pathname && !u.hash) {
      history.replaceState(null, "", u.pathname); reset(); busy = false; window.scrollTo(0, 0); sync();
    } else location.href = PAGES[to].href;
  }
  drawer.addEventListener("click", e => {
    const a = e.target.closest("a"); if (!a) return;
    const i = [...drawer.querySelectorAll("a")].indexOf(a);
    const u = new URL(PAGES[i].href);
    if (u.pathname === location.pathname) { e.preventDefault(); openMenu(false); go(i); }
  });
  window.addEventListener("hashchange", sync);
  let busy = false;

  if (!("ontouchstart" in window)) return;

  // 横にスクロールできる表などの上ではスワイプしない
  const hScrollable = el => {
    for (; el && el !== document.body; el = el.parentElement) {
      if (el.matches && el.matches("input,textarea,select,[contenteditable]")) return true;
      const ox = getComputedStyle(el).overflowX;
      if ((ox === "auto" || ox === "scroll") && el.scrollWidth > el.clientWidth + 2) return true;
    }
    return false;
  };
  const standalone = window.navigator.standalone === true || (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
  const atTop = () => (window.scrollY || document.documentElement.scrollTop || 0) <= 0;
  const pull = document.createElement("div"); pull.id = "ab-pull";
  const tip = document.createElement("div"); tip.id = "ab-swipe";
  document.body.appendChild(pull); document.body.appendChild(tip);

  let x0 = null, y0 = 0, t0 = 0, dx = 0, dy = 0, mode = "";
  window.addEventListener("touchstart", e => {
    if (busy || e.touches.length !== 1 || drawer.classList.contains("open")) { x0 = null; return; }
    const t = e.touches[0];
    x0 = t.clientX; y0 = t.clientY; t0 = Date.now(); dx = dy = 0;
    mode = hScrollable(e.target) ? "noswipe" : "";
    if (!atTop() || !standalone || (e.target.closest && e.target.closest("input,textarea,select,[contenteditable]"))) mode += " nopull";
  }, { passive: true });
  window.addEventListener("touchmove", e => {
    if (x0 === null) return;
    const t = e.touches[0]; dx = t.clientX - x0; dy = t.clientY - y0;
    const horiz = Math.abs(dx) > Math.abs(dy) * 1.5;
    if (horiz && mode.indexOf("noswipe") < 0 && cur >= 0 && Math.abs(dx) > 30) {
      const to = dx < 0 ? cur + 1 : cur - 1;
      if (to >= 0 && to < PAGES.length) {
        tip.textContent = dx < 0 ? `${PAGES[to].label} ›` : `‹ ${PAGES[to].label}`;
        tip.style.left = dx < 0 ? "auto" : "12px"; tip.style.right = dx < 0 ? "12px" : "auto";
        tip.style.opacity = Math.abs(dx) > 90 ? "1" : ".55";
      }
    } else tip.style.opacity = "0";
    if (!horiz && dy > 0 && mode.indexOf("nopull") < 0 && atTop()) {
      const p = Math.min(dy, 110);
      pull.style.transition = "none";
      pull.style.transform = `translate(-50%,${p - 70}px)`;
      pull.textContent = dy >= 70 ? "↻ 離すと更新します" : "↓ 下に引っ張って更新";
    }
  }, { passive: true });
  window.addEventListener("touchend", () => {
    if (x0 === null) return;
    tip.style.opacity = "0";
    pull.style.transition = "transform .2s";
    const horiz = Math.abs(dx) > Math.abs(dy) * 1.5;
    if (horiz && mode.indexOf("noswipe") < 0 && cur >= 0 && Math.abs(dx) > 90 && Date.now() - t0 < 800) {
      const to = dx < 0 ? cur + 1 : cur - 1;
      if (to >= 0 && to < PAGES.length) {
        busy = true;
        document.body.classList.add("ab-leave");
        document.body.style.transform = `translateX(${dx < 0 ? -40 : 40}px)`; document.body.style.opacity = ".4";
        setTimeout(() => { go(to); }, 160);
      }
    } else if (!horiz && dy >= 70 && mode.indexOf("nopull") < 0 && atTop()) {
      busy = true; pull.textContent = "更新しています…"; pull.style.transform = "translate(-50%,0)";
      setTimeout(refreshAll, 150);
    } else pull.style.transform = "translate(-50%,-140px)";
    x0 = null;
  }, { passive: true });
  // 戻るボタンでページに戻ったとき、切り替え中の表示を元に戻す
  window.addEventListener("pageshow", () => { busy = false; reset(); });
})();
