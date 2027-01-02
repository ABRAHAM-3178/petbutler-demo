// PetButler 主站寻宠墙站内沟通接入：提供线索 / 收件箱 / 确认交换联系方式
// 后端站内沟通页：https://api.petbutler.win/lost（iframe 嵌入主站）
(function () {
  var COMM_URL = 'https://api.petbutler.win/lost';
  function build() {
    var sec = document.createElement('section');
    sec.id = 'lost-comm';
    sec.setAttribute('aria-label', '寻宠站内沟通');
    sec.innerHTML =
      '<style>#lost-comm{margin:16px auto;max-width:1100px;padding:0 16px 24px}#lost-comm h2{font-size:20px;margin:8px 0}#lost-comm p{line-height:1.6}#lost-comm .lc-links{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}#lost-comm .lc-links a{padding:8px 14px;border:1px solid #2e7d32;border-radius:999px;color:#2e7d32;text-decoration:none;font-weight:600}#lost-comm iframe{width:100%;height:920px;border:1px solid #ddd;border-radius:12px;background:#fff}</style>' +
      '<h2>寻宠站内沟通</h2>' +
      '<p>不用公开手机号：通过站内沟通提供线索、查看收件箱，并在双方确认后再交换联系方式。下方直接嵌入站内沟通页，也可在新窗口打开。</p>' +
      '<div class="lc-links">' +
      '<a href="' + COMM_URL + '#clue" target="_blank" rel="noopener">提供线索</a>' +
      '<a href="' + COMM_URL + '#inbox" target="_blank" rel="noopener">收件箱</a>' +
      '<a href="' + COMM_URL + '#exchange" target="_blank" rel="noopener">确认交换联系方式</a>' +
      '<a href="#lost-comm">在本页查看站内沟通</a>' +
      '</div>' +
      '<iframe title="PetButler 寻宠站内沟通" src="' + COMM_URL + '" loading="lazy"></iframe>';
    return sec;
  }
  function ensure() {
    if (!document.body || document.getElementById('lost-comm')) return;
    var sec = build();
    var nav = document.querySelector('nav');
    if (nav && nav.parentNode === document.body) document.body.insertBefore(sec, nav);
    else document.body.appendChild(sec);
  }
  function enhanceClue() {
    var btns = document.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      if ((btns[i].textContent || '').indexOf('提交线索') !== -1) {
        var host = btns[i].parentElement;
        if (host && !host.querySelector('[data-lost-comm-link]')) {
          var a = document.createElement('a');
          a.href = COMM_URL; a.target = '_blank'; a.rel = 'noopener';
          a.setAttribute('data-lost-comm-link', '1');
          a.textContent = '改用站内沟通提供线索（不公开手机号）';
          a.style.cssText = 'display:inline-block;margin-top:10px;color:#2e7d32;font-weight:600';
          host.appendChild(a);
        }
      }
    }
  }
  function init() { ensure(); enhanceClue(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  var tries = 0;
  var timer = setInterval(function () { init(); tries++; if (tries > 15) clearInterval(timer); }, 1000);
  if (window.MutationObserver) new MutationObserver(function () { ensure(); enhanceClue(); }).observe(document.documentElement, { childList: true, subtree: true });
})();
