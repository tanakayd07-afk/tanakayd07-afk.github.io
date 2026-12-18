/* スクロールすると、要素が下から少し浮き上がりながら表示される動き
   - 動きを減らす設定の端末や、古いブラウザでは何もしない（最初から全部見える）
   - 一度表示したら監視をやめ、元のスタイルに戻す */
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var css = '.fx-on .fx{opacity:0;transform:translate3d(0,24px,0);' +
    'transition:opacity .6s ease,transform .7s cubic-bezier(.2,.7,.2,1);transition-delay:var(--fx-d,0s)}' +
    '.fx-on .fx.fx-in{opacity:1;transform:none}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  document.documentElement.classList.add('fx-on');

  var targets = [];
  function add(el, i) { el.classList.add('fx'); el.style.setProperty('--fx-d', Math.min(i, 5) * 0.08 + 's'); targets.push(el); }

  // 各節の中身（見出し・文・カードなど）を対象にする。並んだカードは1枚ずつ少しずらして出す
  document.querySelectorAll('main > .wrap > *, main section .wrap > *, body > section .wrap > *, .hero .wrap > *').forEach(function (el) {
    if (el.classList.contains('fx') || el.closest('.fx')) return;
    var d = getComputedStyle(el).display, kids = el.children;
    if ((d === 'grid' || d === 'flex' || el.tagName === 'UL' || el.tagName === 'OL') && kids.length >= 2 && kids.length <= 12) {
      for (var i = 0; i < kids.length; i++) add(kids[i], i);
    } else {
      add(el, 0);
    }
  });

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target; io.unobserve(el); el.classList.add('fx-in');
      setTimeout(function () { el.classList.remove('fx', 'fx-in'); el.style.removeProperty('--fx-d'); }, 1400);
    });
  }, { rootMargin: '0px 0px -4% 0px', threshold: 0 });
  targets.forEach(function (el) { io.observe(el); });
})();
