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
// Lee10: account(#pbupAuth)+comm(#lost-comm) into Mine panel only
(function(){
var holder=document.createElement('div');holder.id='pbMineHolder';holder.style.display='none';var busy=false,tm=null;
function nodes(){var a=[];var x=document.getElementById('pbupAuth');if(x)a.push(x);var y=document.getElementById('lost-comm');if(y)a.push(y);return a;}
function isMine(){try{if(window.state&&window.state.view)return window.state.view==='mine';}catch(e){}var b=document.querySelector('#tabbar button.on');return !!(b&&b.getAttribute('data-tab')==='mine');}
function place(){if(busy||!document.body)return;busy=true;try{if(!holder.parentNode)document.body.appendChild(holder);var app=document.getElementById('app')||document.querySelector('main');var ns=nodes();if(isMine()&&app){ns.forEach(function(n){n.style.display='';});var ok=ns.length>0&&app.lastChild===ns[ns.length-1]&&ns.every(function(n,i){return n.parentNode===app&&(i===ns.length-1||n.nextSibling===ns[i+1]);});if(!ok)ns.forEach(function(n){app.appendChild(n);});}else{ns.forEach(function(n){n.style.display='none';if(n.parentNode!==holder)holder.appendChild(n);});}}catch(e){}busy=false;}
function start(){place();var app=document.getElementById('app');if(app)new MutationObserver(function(){if(busy)return;clearTimeout(tm);tm=setTimeout(place,30);}).observe(app,{childList:true});document.addEventListener('click',function(){setTimeout(place,60);setTimeout(place,350);},true);setInterval(place,800);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(start,250);});else setTimeout(start,250);
})();
// Lee11: correct Mine detection for Lee10 (sync window.state.view from tabbar/h1) + mobile button layout (4-col comm links, equal columns)
(function(){
function mineNow(){var b=document.querySelector('#tabbar button.on');if(b)return b.textContent.trim()==='\u6211\u7684';var h=document.querySelector('#app h1');return !!(h&&h.textContent.indexOf('\u6211\u7684')>=0);}
function sync(){try{if(!window.state||typeof window.state!=='object')window.state={};window.state.view=mineNow()?'mine':'wall';}catch(e){}}
sync();setInterval(sync,50);document.addEventListener('click',function(){sync();setTimeout(sync,30);},true);
function css(){if(document.getElementById('pbMobileBtns')||!document.head)return;var st=document.createElement('style');st.id='pbMobileBtns';st.textContent='@media(max-width:640px){#lost-comm .lc-links{display:grid!important;grid-template-columns:repeat(4,1fr)!important;gap:6px!important}#lost-comm .lc-links a{padding:8px 2px!important;font-size:12px!important;text-align:center!important;line-height:1.35!important}.hero-btns{display:grid!important;grid-template-columns:repeat(3,1fr)!important;gap:8px!important}.hero-btns>*{width:100%!important}#pbupAuth [role="tablist"]{display:grid!important;grid-template-columns:repeat(3,1fr)!important;gap:6px!important}#pbupAuth [role="tablist"]>*{width:100%!important}#tabbar{display:grid!important;grid-template-columns:repeat(5,1fr)!important}#tabbar button{width:100%!important}}';document.head.appendChild(st);}
css();setInterval(css,1000);
})();
// Lee12: preserve app state object (Lee11 replaced window.state, breaking tab switch) - merge instead of replace, restore tab from nav
(function(){
var cur=null;
function mineNow(){var b=document.querySelector('#tabbar button.on');if(b)return b.textContent.trim()==='\u6211\u7684';return false;}
function sync(){try{var o=window.state;if(!o||typeof o!=='object')o={};if(cur&&o!==cur){for(var k in cur)if(!(k in o))o[k]=cur[k];}cur=o;var b=document.querySelector('#tabbar button.on');if(b&&b.getAttribute('data-tab'))cur.tab=b.getAttribute('data-tab');cur.view=mineNow()?'mine':'wall';window.state=cur;}catch(e){}}
var okDef=false;try{Object.defineProperty(window,'state',{configurable:true,get:function(){return cur;},set:function(v){if(v&&typeof v==='object'){if(!cur)cur=v;else for(var k in v)cur[k]=v[k];}}});okDef=true;}catch(e){}
sync();setInterval(sync,okDef?50:30);
})();
