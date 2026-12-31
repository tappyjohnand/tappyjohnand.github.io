/* 線上作品的「返回列表」按鈕。每個作品的 index.html 在 </body> 前加一行：
     <script src="/assets/back.js"></script>
   新作品要在下面的 WORKS 加一筆，key 是資料夾名稱。
   home：作品能告訴我們目前是不是在首頁時使用，離開首頁就把按鈕藏起來。
   沒有 home 的作品：使用者開始操作後，按鈕縮成角落的小箭頭。
   作品也可以自己控制：window.tapineerBack.show(true 或 false)。 */
(function () {
  'use strict';
  var WORKS = {
    'dr-prism': { to: '/games#dr-prism', home: function () { return typeof scene === 'undefined' || scene === 'title'; } },
    'wafer-works': { to: '/games#wafer-works', home: function () { return typeof scene === 'undefined' || scene === 'title'; } },
    'colorloop': { to: '/games#color-loop' },
    'musicline': { to: '/apps#musicline', ask: true },
    'math-quiz': { to: '/apps#math-quiz' }
  };
  var work = WORKS[location.pathname.split('/')[1]];
  if (!work) return;
  var zh = /^zh/i.test(navigator.language || '');
  var label = zh ? '返回列表' : 'All works';
  var a = document.createElement('a');
  a.href = work.to;
  a.setAttribute('aria-label', label);
  var arrow = document.createElement('span'), text = document.createElement('span');
  arrow.textContent = '←'; text.textContent = label;
  a.append(arrow, text);
  a.style.cssText = 'position:fixed;z-index:2147483000;left:calc(12px + env(safe-area-inset-left));bottom:calc(12px + env(safe-area-inset-bottom));' +
    'display:flex;align-items:center;justify-content:center;gap:8px;box-sizing:border-box;min-width:42px;height:42px;padding:0 16px;border-radius:22px;' +
    'background:#1D1A2B;color:#fff;font:700 16px/1 "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif;text-decoration:none;' +
    'box-shadow:0 0 0 2px rgba(255,255,255,.7);cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent';
  // 不讓按鈕上的操作傳到遊戲裡
  ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'keydown', 'keyup', 'click'].forEach(function (type) {
    a.addEventListener(type, function (e) { e.stopPropagation(); });
  });
  var small = false, used = false;
  function shrink() {
    if (small) return;
    small = true;
    text.style.display = 'none';
    a.style.padding = '0';
    a.style.opacity = '.55';
    a.style.left = 'calc(4px + env(safe-area-inset-left))';
    a.style.bottom = 'calc(4px + env(safe-area-inset-bottom))';
  }
  function show(on) { a.style.display = on ? 'flex' : 'none'; }
  a.addEventListener('click', function (e) {
    if (used && work.ask && !confirm(zh ? '要離開 Music Line 嗎？還沒匯出的剪接會消失。' : 'Leave Music Line? Edits you have not exported will be lost.')) e.preventDefault();
  });
  document.body.appendChild(a);
  // 手機上整顆按鈕會壓到選單，一開始就用小箭頭
  // （Flutter 作品載入後才設定手機寬度，所以尺寸改變時再判斷一次）
  function fit() { if (!small && Math.min(innerWidth, innerHeight) < 640) { shrink(); a.style.opacity = '.85'; } }
  fit(); addEventListener('resize', fit); setTimeout(fit, 3000);
  if (work.home) {
    var last;
    setInterval(function () { var on = work.home(); if (on !== last) show(last = on); }, 200);
  } else {
    window.addEventListener('pointerdown', function (e) { if (a.contains(e.target)) return; used = true; shrink(); a.style.opacity = '.55'; }, true);
  }
  window.tapineerBack = { show: show, shrink: shrink };
})();
