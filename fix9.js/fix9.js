/* lee9b patch ascii-safe: carousel 24h reverse expired-last; pending clickable; four columns inline; search black frame centered 390; genealogy only on book; families real photos */
(function(){
"use strict";
function agoH(s){s=String(s||"");var m=s.match(/(\d+)\s*\u5c0f\u65f6/),d=s.match(/(\d+)\s*\u5929/);if(m)return +m[1];if(d)return +d[1]*24;if(/\u521a\u521a|\u5206\u949f/.test(s))return 0;return 9999;}
var st=document.createElement("style");
st.textContent="#wall-list.grid,.grid{grid-template-columns:repeat(4,minmax(0,1fr))!important}"+".pbup-grid{grid-template-columns:repeat(4,minmax(0,1fr))!important}"+"#wall-kw{border:2px solid #1d1d1f!important;background:#fff!important}"+".searchrow{justify-content:center!important}"+".pbup-acard{cursor:pointer;background:#fff;border:1px solid #e7e4de;border-radius:14px;overflow:hidden;text-align:left;padding:0}"+".pbup-acard img.pb9-photo{width:100%;height:150px;object-fit:cover;display:block}"+"button.card{cursor:pointer}";
document.head.appendChild(st);
function photoFor(txt){
var A=(window.state&&state.animals)||[];
for(var i=0;i<A.length;i++){if(A[i].name&&txt.indexOf(A[i].name)>=0&&A[i].img)return A[i].img;}
var S=(window.state&&state.sightings)||[];
for(var j=0;j<S.length;j++){if(S[j].name&&txt.indexOf(S[j].name)>=0&&S[j].img)return S[j].img;}
if(/\u72d7|\u72ac/.test(txt)){var dg=S.filter(function(x){return x.kind==="dog"&&x.img;})[0];if(dg)return dg.img;}
var ct=S.filter(function(x){return x.img;})[0];return ct?ct.img:null;}
function fix(){
var view=window.state&&state.view;
document.querySelectorAll(".grid").forEach(function(el){el.style.cssText="grid-template-columns:repeat(4,minmax(0,1fr))!important";});
document.querySelectorAll("h2,h3").forEach(function(h){
var t=h.textContent||"";
if(view==="stray"&&t.indexOf("\u6d41\u6d6a\u5bb6\u8c31")===0){var b=h.parentElement;if(b)b.remove();}
if(view==="book"&&t.indexOf("\u6d41\u6d6a\u6807\u8bb0")===0){var b2=h.parentElement;if(b2)b2.remove();}
});
document.querySelectorAll(".pbup-acard").forEach(function(c){
if(c.querySelector("img.pb9-photo"))return;
var url=photoFor(c.textContent||"");if(!url)return;
var img=document.createElement("img");img.className="pb9-photo";img.src=url;img.alt="real photo";
var face=c.querySelector(".pbup-face");if(face)face.replaceWith(img);else c.insertBefore(img,c.firstChild);
});
var byParent=new Map();
document.querySelectorAll('a[href^="#post-"]').forEach(function(a){var p=a.parentElement;if(!p)return;if(!byParent.has(p))byParent.set(p,[]);byParent.get(p).push(a);});
byParent.forEach(function(arr,p){
if(arr.length<2)return;
var sorted=arr.slice().sort(function(x,y){return agoH(x.textContent)-agoH(y.textContent);});
var same=true;for(var i=0;i<arr.length;i++){if(arr[i]!==sorted[i])same=false;}
if(!same)sorted.forEach(function(a){p.appendChild(a);});
});
}
var tm=null;
var obs=new MutationObserver(function(){clearTimeout(tm);tm=setTimeout(function(){obs.disconnect();fix();obs.observe(document.body,{childList:true,subtree:true});},120);});
fix();
obs.observe(document.body,{childList:true,subtree:true});
})();
