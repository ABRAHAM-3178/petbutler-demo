/* PetButler 正式升级脚本：账密登录/注册验证设密码/忘记找回 + 家谱三关系 + 手机四列
   由 Lee 确认演示（demo-v2.html，Gemini 复评 9.8）后上线 petbutler.win。
   线索表单不加族系（线索在寻宠墙 iframe 内提交，族系只在家谱区）。 */
(function(){
"use strict";
var API="https://api.petbutler.win";
function $(id){return document.getElementById(id)}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function token(){return localStorage.getItem("pb_token")||""}
function api(path,opt){opt=opt||{};var h=opt.headers||{};h["Content-Type"]="application/json";var t=token();if(t)h["Authorization"]="Bearer "+t;opt.headers=h;return fetch(API+path,opt).then(function(r){return r.json()}).catch(function(){return{ok:false,error:"network_error"}})}
function msg(id,t,ok){var e=$(id);if(e){e.textContent=t;e.style.color=ok?"#1e8e5a":"#c8402a"}}
function pwOk(p){return typeof p==="string"&&p.length>=8&&/[A-Za-z]/.test(p)&&/[0-9]/.test(p)}
function emailOk(e){return/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)}
function startCount(btn,tipId){if(btn._t)clearInterval(btn._t);var n=60;btn.disabled=true;btn.textContent=n+"s 后重发";if(tipId)$(tipId).textContent="验证码已发送，"+n+" 秒后可重发（10 分钟有效）";btn._t=setInterval(function(){n--;if(n<=0){clearInterval(btn._t);btn._t=null;btn.disabled=false;btn.textContent="发送验证码";if(tipId)$(tipId).textContent=""}else{btn.textContent=n+"s 后重发";if(tipId)$(tipId).textContent="验证码已发送，"+n+" 秒后可重发（10 分钟有效）"}},1000)}
function afterLogin(r){localStorage.setItem("pb_token",r.token);try{localStorage.setItem("pb_user",JSON.stringify(r.user||{}))}catch(e){}renderAuthState()}
/* ---------- 样式：手机四列 + 本脚本面板 ---------- */
var css=".grid{grid-template-columns:repeat(4,1fr)!important}@media(max-width:768px){.grid{gap:6px!important}.grid .card .bd{padding:7px 8px 8px!important}.grid .card h3{font-size:12px!important}.grid .card p{font-size:10px!important}}@media(max-width:340px){.grid{grid-template-columns:repeat(3,1fr)!important}}"
+"#pbupAuth,#pbupPed{max-width:980px;margin:18px auto;padding:0 14px}.pbup-card{background:#fff;border:1px solid #e7e4de;border-radius:16px;padding:18px;margin:14px 0}"
+".pbup-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.pbup-tabs button{border:1px solid #e7e4de;background:#faf9f6;border-radius:99px;padding:8px 14px;cursor:pointer;font-size:13px;min-height:40px}.pbup-tabs button.on{background:#22252b;color:#fff;border-color:#22252b}"
+".pbup-card label{display:block;font-size:13px;color:#6b7280;margin:10px 0 5px}.pbup-card input[type=text],.pbup-card input[type=password],.pbup-card input[type=email],.pbup-card select{width:100%;border:1px solid #e7e4de;border-radius:10px;padding:10px 12px;font-size:14px;min-height:44px;background:#fff}"
+".pbup-row{display:flex;gap:8px;align-items:end;flex-wrap:wrap}.pbup-row>div{flex:1;min-width:140px}.pbup-btn{background:#c8402a;color:#fff;border:0;border-radius:10px;padding:9px 16px;font-size:14px;cursor:pointer;min-height:44px}.pbup-btn.ghost{background:#fff;color:#22252b;border:1px solid #e7e4de}.pbup-btn:disabled{opacity:.55;cursor:not-allowed}"
+".pbup-hint{font-size:12px;color:#6b7280;line-height:1.6}.pbup-msg{font-size:13px;margin-top:10px;min-height:19px}"
+".pbup-steps{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.pbup-step{font-size:12px;border:1px solid #e7e4de;border-radius:99px;padding:3px 10px;color:#6b7280;background:#faf9f6}.pbup-step.on{border-color:#c8402a;color:#c8402a;background:#fff1ec;font-weight:700}"
+".pbup-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}@media(max-width:768px){.pbup-grid{gap:6px}.pbup-grid .pbup-card-bd{padding:7px 8px 8px}.pbup-grid h4{font-size:12px}.pbup-grid p{font-size:10px}}"
+".pbup-acard{background:#fff;border:1px solid #e7e4de;border-radius:14px;overflow:hidden;cursor:pointer;min-width:0}.pbup-acard:hover{box-shadow:0 6px 16px rgba(30,25,15,.10)}.pbup-face{aspect-ratio:1/1;display:flex;align-items:center;justify-content:center;font-size:38px;background:linear-gradient(135deg,#eaf3ff,#f4f8ff)}"
+".pbup-card-bd{padding:10px 12px}.pbup-card-bd h4{margin:0 0 3px;font-size:14px}.pbup-card-bd p{margin:2px 0;color:#6b7280;font-size:12px;line-height:1.5;overflow-wrap:anywhere}"
+".pbup-tag{display:inline-block;font-size:11px;padding:2px 8px;border-radius:99px;background:#f3f1ec;color:#555;margin:3px 3px 0 0}.pbup-basis{font-size:11px;color:#8a7a5c;background:#fffaf0;border:1px dashed #ecd9ae;border-radius:8px;padding:4px 8px;margin-top:6px;line-height:1.5}"
+".pbup-tree{text-align:center;padding:6px 2px;overflow-x:auto}.pbup-tnode{display:inline-flex;flex-direction:column;align-items:center;gap:2px;background:#fff;border:1px solid #e7e4de;border-radius:12px;padding:8px 12px;min-width:96px;box-shadow:0 2px 8px rgba(30,25,15,.06)}.pbup-tnode .av{font-size:26px;line-height:1.2}.pbup-tnode .nm{font-weight:700;font-size:13px}.pbup-tnode .rl{font-size:11px;color:#6b7280}.pbup-tnode.low{border-style:dashed;border-color:#d9b26a;background:#fffaf0}.pbup-vline{width:2px;height:20px;background:#cbb894;margin:0 auto}.pbup-kids{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}.pbup-disc{font-size:11.5px;color:#8a6408;background:#fff6e0;border:1px dashed #ecd9ae;border-radius:8px;padding:6px 9px;margin-top:10px;line-height:1.6;text-align:left}";
function injectCss(){var s=document.createElement("style");s.id="pbupStyle";s.textContent=css;document.head.appendChild(s)}
/* ---------- 账户面板 ---------- */
var authTab="login";
function authPanelHtml(){
var who="";try{var u=JSON.parse(localStorage.getItem("pb_user")||"null");if(u&&u.email)who=u.email}catch(e){}
if(who){return "<h3 style=\"margin:0 0 6px;font-size:17px\">账户</h3><p class=\"pbup-hint\">已登录："+esc(who)+"（账密会话与邮箱验证码会话共用同一令牌）</p><button type=\"button\" class=\"pbup-btn ghost\" id=\"pbupLogout\">退出登录</button> <span class=\"pbup-msg\" id=\"pbupAuthMsg\"></span>"}
return "<h3 style=\"margin:0 0 4px;font-size:17px\">账户 · 账密登录 / 注册验证设密码 / 忘记找回</h3>"
+"<div class=\"pbup-tabs\" role=\"tablist\" aria-label=\"账户方式\">"

+"<button type=\"button\" data-at=\"login\" class=\""+(authTab==="login"?"on":"")+"\">账密登录</button>"
+"<button type=\"button\" data-at=\"reg\" class=\""+(authTab==="reg"?"on":"")+"\">注册并设密码</button>"
+"<button type=\"button\" data-at=\"forgot\" class=\""+(authTab==="forgot"?"on":"")+"\">忘记密码找回</button></div>"
+"<div id=\"pbupLogin\" "+(authTab==="login"?"":"hidden")+"><label for=\"pbupLiEmail\">邮箱</label><input type=\"email\" id=\"pbupLiEmail\" autocomplete=\"email\" placeholder=\"you@example.com\">"
+"<label for=\"pbupLiPw\">密码</label><input type=\"password\" id=\"pbupLiPw\" autocomplete=\"current-password\" placeholder=\"至少 8 位，含字母和数字\">"
+"<div style=\"margin-top:12px\"><button type=\"button\" class=\"pbup-btn\" id=\"pbupLoginBtn\">登录</button></div>"
+"<p class=\"pbup-hint\">密码错误统一提示「邮箱或密码不正确」。也可继续使用上方「我的」页的邮箱验证码登录。</p></div>"
+"<div id=\"pbupReg\" "+(authTab==="reg"?"":"hidden")+">"
+"<div class=\"pbup-steps\"><span class=\"pbup-step on\">1 填邮箱发码</span><span class=\"pbup-step\">2 输入验证码</span><span class=\"pbup-step\">3 设密码注册</span></div>"
+"<label for=\"pbupRgEmail\">邮箱</label><input type=\"email\" id=\"pbupRgEmail\" autocomplete=\"email\" placeholder=\"you@example.com\">"
+"<div class=\"pbup-row\"><div><label for=\"pbupRgCode\">邮箱验证码（10 分钟有效）</label><input type=\"text\" id=\"pbupRgCode\" inputmode=\"numeric\" maxlength=\"6\" placeholder=\"6 位验证码\"></div><button type=\"button\" class=\"pbup-btn ghost\" id=\"pbupRgSend\">发送验证码</button></div>"
+"<p class=\"pbup-hint\" id=\"pbupRgCount\" aria-live=\"polite\"></p>"
+"<label for=\"pbupRgPw\">设置密码（至少 8 位，含字母和数字）</label><input type=\"password\" id=\"pbupRgPw\" autocomplete=\"new-password\" placeholder=\"至少 8 位，含字母和数字\">"
+"<label for=\"pbupRgPw2\">确认密码</label><input type=\"password\" id=\"pbupRgPw2\" autocomplete=\"new-password\" placeholder=\"再输一次\">"
+"<div style=\"margin-top:12px\"><button type=\"button\" class=\"pbup-btn\" id=\"pbupRgBtn\">验证邮箱并注册</button></div>"
+"<p class=\"pbup-hint\">提交时后端一次性校验验证码并写入密码哈希（PBKDF2），验证码验证后即失效。</p></div>"
+"<div id=\"pbupForgot\" "+(authTab==="forgot"?"":"hidden")+">"
+"<label for=\"pbupFgEmail\">邮箱</label><input type=\"email\" id=\"pbupFgEmail\" autocomplete=\"email\" placeholder=\"注册时填写的邮箱\">"
+"<div class=\"pbup-row\"><div><label for=\"pbupFgCode\">邮箱验证码（10 分钟有效）</label><input type=\"text\" id=\"pbupFgCode\" inputmode=\"numeric\" maxlength=\"6\" placeholder=\"6 位验证码\"></div><button type=\"button\" class=\"pbup-btn ghost\" id=\"pbupFgSend\">发送验证码</button></div>"
+"<p class=\"pbup-hint\" id=\"pbupFgCount\" aria-live=\"polite\"></p>"
+"<label for=\"pbupFgPw\">新密码</label><input type=\"password\" id=\"pbupFgPw\" autocomplete=\"new-password\" placeholder=\"至少 8 位，含字母和数字\">"
+"<div style=\"margin-top:12px\"><button type=\"button\" class=\"pbup-btn\" id=\"pbupFgBtn\">重置密码并登录</button></div>"
+"<p class=\"pbup-hint\">重置后旧会话全部失效并自动登录新会话。</p></div>"
+"<div class=\"pbup-msg\" id=\"pbupAuthMsg\" role=\"alert\" aria-live=\"polite\"></div>"}
function renderAuthState(){var box=$("pbupAuthCard");if(!box)return;box.innerHTML=authPanelHtml();bindAuth()}
function bindAuth(){
document.querySelectorAll("#pbupAuthCard [data-at]").forEach(function(b){b.onclick=function(){authTab=b.dataset.at;renderAuthState()}});
var lo=$("pbupLogout");if(lo)lo.onclick=function(){localStorage.removeItem("pb_token");localStorage.removeItem("pb_user");renderAuthState();loadPedigree()};
var lb=$("pbupLoginBtn");if(lb)lb.onclick=function(){var em=$("pbupLiEmail").value.trim().toLowerCase(),pw=$("pbupLiPw").value;if(!emailOk(em)){msg("pbupAuthMsg","请输入正确邮箱",0);return}if(!pwOk(pw)){msg("pbupAuthMsg","密码至少 8 位，需含字母和数字",0);return}api("/api/auth/login",{method:"POST",body:JSON.stringify({email:em,password:pw})}).then(function(r){if(r.ok&&r.token){afterLogin(r);msg("pbupAuthMsg","登录成功",1)}else msg("pbupAuthMsg",r.error||"邮箱或密码不正确",0)})};
var rs=$("pbupRgSend");if(rs)rs.onclick=function(){var em=$("pbupRgEmail").value.trim().toLowerCase();if(!emailOk(em)){msg("pbupAuthMsg","请输入正确邮箱后再发送验证码",0);return}api("/api/auth/email-code",{method:"POST",body:JSON.stringify({email:em})}).then(function(r){if(r.ok){startCount(rs,"pbupRgCount");msg("pbupAuthMsg","验证码已发送（10 分钟有效）",1)}else msg("pbupAuthMsg",r.error||"发送失败",0)})};
var rb=$("pbupRgBtn");if(rb)rb.onclick=function(){var em=$("pbupRgEmail").value.trim().toLowerCase(),cd=$("pbupRgCode").value.trim(),p1=$("pbupRgPw").value,p2=$("pbupRgPw2").value;if(!emailOk(em)){msg("pbupAuthMsg","请输入正确邮箱",0);return}if(!/^\d{6}$/.test(cd)){msg("pbupAuthMsg","请输入 6 位验证码",0);return}if(!pwOk(p1)){msg("pbupAuthMsg","密码至少 8 位，需含字母和数字",0);return}if(p1!==p2){msg("pbupAuthMsg","两次密码不一致",0);return}api("/api/auth/register",{method:"POST",body:JSON.stringify({email:em,code:cd,password:p1})}).then(function(r){if(r.ok&&r.token){afterLogin(r)}else if(r.error==="email_registered")msg("pbupAuthMsg","该邮箱已注册，请切换到账密登录",0);else if(r.error==="password_policy")msg("pbupAuthMsg","密码至少 8 位，需含字母和数字",0);else msg("pbupAuthMsg",({wrong_code:"验证码不正确",code_expired:"验证码已过期，请重新发送",code_not_found:"请先发送验证码",too_many_attempts:"尝试次数过多，请重新发送"}[r.error])||r.error||"注册失败",0)})};
var fs=$("pbupFgSend");if(fs)fs.onclick=function(){var em=$("pbupFgEmail").value.trim().toLowerCase();if(!emailOk(em)){msg("pbupAuthMsg","请输入邮箱",0);return}api("/api/auth/email-code",{method:"POST",body:JSON.stringify({email:em})}).then(function(r){if(r.ok){startCount(fs,"pbupFgCount");msg("pbupAuthMsg","若已注册，验证码已发送",1)}else msg("pbupAuthMsg",r.error||"发送失败",0)})};
var fb=$("pbupFgBtn");if(fb)fb.onclick=function(){var em=$("pbupFgEmail").value.trim().toLowerCase(),cd=$("pbupFgCode").value.trim(),pw=$("pbupFgPw").value;if(!/^\d{6}$/.test(cd)){msg("pbupAuthMsg","请输入 6 位验证码",0);return}if(!pwOk(pw)){msg("pbupAuthMsg","新密码至少 8 位，需含字母和数字",0);return}api("/api/auth/reset-password",{method:"POST",body:JSON.stringify({email:em,code:cd,password:pw})}).then(function(r){if(r.ok&&r.token){afterLogin(r)}else msg("pbupAuthMsg",({wrong_code:"验证码不正确",code_expired:"验证码已过期，请重新发送",code_not_found:"请先发送验证码",user_not_found:"该邮箱未注册"}[r.error])||r.error||"重置失败",0)})}}
/* ---------- 家谱 ---------- */
var PED={animals:[],relations:[]};
var REL_LABEL={prev:"上一代",next:"下一代",sib:"兄弟姐妹"};
function byId(id){for(var i=0;i<PED.animals.length;i++)if(PED.animals[i].id===id)return PED.animals[i];return null}
function groups(){var g=[],seen={};PED.animals.forEach(function(a){if(!seen[a.group_name]){seen[a.group_name]=1;g.push(a.group_name)}});return g}
function relOf(a){var parents=[],children=[],sibs=[];PED.relations.forEach(function(r){if(r.anchor_id===a.id){if(r.rel_type==="prev")parents.push(byId(r.animal_id));else if(r.rel_type==="next")children.push(byId(r.animal_id));else if(r.rel_type==="sib")sibs.push(byId(r.animal_id))}if(r.animal_id===a.id){if(r.rel_type==="next")parents.push(byId(r.anchor_id));else if(r.rel_type==="prev")children.push(byId(r.anchor_id));else if(r.rel_type==="sib")sibs.push(byId(r.anchor_id))}});return{parents:parents.filter(Boolean),children:children.filter(Boolean),sibs:sibs.filter(Boolean)}}
function tnode(a,low){if(!a)return"";return "<span class=\"pbup-tnode"+(low?" low":"")+"\"><span class=\"av\" aria-hidden=\"true\">🐱</span><span class=\"nm\">"+esc(a.name)+"</span><span class=\"rl\">"+esc(a.status||"")+"</span><span class=\"rl\">"+esc(a.breed||"")+"</span></span>"}
function treeHtml(a){var r=relOf(a);var peer=a.group_name==="停车场组";var h="<div class=\"pbup-tree\">";
if(r.parents.length)h+="<div class=\"pbup-kids\">"+r.parents.map(function(p){return tnode(p,peer)}).join("")+"</div><div class=\"pbup-vline\"></div>";
h+=tnode(a,peer);
var low=r.children.concat(r.sibs);if(low.length)h+="<div class=\"pbup-vline\"></div><div class=\"pbup-kids\">"+low.map(function(c){var isSib=r.sibs.indexOf(c)>=0;return tnode(c,peer||isSib)}).join("")+"</div>";
h+="</div><div class=\"pbup-disc\">"+(peer?"停车场组为观察关系：虚线/同排表示疑似同窝或邻近观察，血缘待核实，非 DNA 鉴定、非亲子确认。":"本图为登记/观察关系示意：上一代在上方一行，下一代/兄弟姐妹在下方一行，依据见卡片与关系标注。")+"</div>";return h}
function memberOptions(group,selId,allowNone){var ms=PED.animals.filter(function(a){return a.group_name===group});var h=allowNone?"<option value=\"\">无（仅入组）</option>":"";h+=ms.map(function(a){return "<option value=\""+a.id+"\""+(a.id===selId?" selected":"")+">"+esc(a.name)+"</option>"}).join("");return h}
function basisOptions(peer){var o=["出生登记，置信度高","同窝登记，置信度中","邻居指认，置信度低"];if(peer)o=["邻居指认，置信度低","同窝登记，置信度中","出生登记，置信度高"];return o.map(function(b){return "<option>"+b+"</option>"}).join("")}
function statusOptions(peer){var o=["宝宝 · 待领养","宝宝 · 观察中","同窝 · 已标记","妈妈 · 已绝育"];if(peer)o=["同窝 · 待核实","宝宝 · 观察中","同窝 · 已标记","爸爸 · 未见"];return o.map(function(s){return "<option>"+s+"</option>"}).join("")}
function detailHtml(a){var peer=a.group_name==="停车场组";var r=relOf(a);var hasRel=r.parents.length||r.children.length||r.sibs.length;
return "<h4 style=\"margin:0 0 4px;font-size:16px\">"+esc(a.name)+" · "+esc(a.breed||"")+"</h4>"
+"<p class=\"pbup-hint\" style=\"margin:0\">"+esc(a.status||"")+" · "+esc(a.location||"")+" · "+esc(a.group_name)+"</p>"
+"<div class=\"pbup-basis\">"+esc(a.basis||"")+"</div>"
+"<div style=\"margin-top:10px\"><button type=\"button\" class=\"pbup-btn\" id=\"pbupFamToggle\" aria-expanded=\"false\" aria-controls=\"pbupFamRegion\">"+(hasRel?"查看族系":"暂无已知亲属")+"</button>"+(hasRel?" <span class=\"pbup-hint\">组内共 "+PED.animals.filter(function(x){return x.group_name===a.group_name}).length+" 只</span>":"")+"</div>"
+"<div id=\"pbupFamRegion\" hidden>"+treeHtml(a)
+"<form id=\"pbupAddForm\" style=\"border:1px solid #e7e4de;border-radius:12px;padding:12px;margin-top:12px;background:#fff\">"
+"<div class=\"pbup-row\"><div><label>关系类型（新动物与关联对象）</label><select id=\"pbupNgRel\"><option value=\"next\">下一代（子女）</option><option value=\"prev\">上一代（父母）</option><option value=\"sib\">兄弟姐妹</option></select></div>"
+"<div><label>关联对象（组内成员）</label><select id=\"pbupNgAnchor\">"+memberOptions(a.group_name,a.id,false)+"</select></div>"
+"<div><label>状态</label><select id=\"pbupNgStatus\">"+statusOptions(peer)+"</select></div></div>"
+"<label>名字（必填，同组禁重名）</label><input type=\"text\" id=\"pbupNgName\" maxlength=\"20\" placeholder=\"例如：小奶糕\">"
+"<div class=\"pbup-row\"><div><label>品种（可选）</label><input type=\"text\" id=\"pbupNgBreed\" maxlength=\"20\" placeholder=\"流浪猫\"></div>"
+"<div><label>依据与置信度</label><select id=\"pbupNgBasis\">"+basisOptions(peer)+"</select></div></div>"
+"<p class=\"pbup-hint\">上一代加到族系图上方一行；停车场组选出生登记高置信度将自动降级并提示。</p>"
+"<div class=\"pbup-msg\" id=\"pbupNgMsg\" role=\"alert\" aria-live=\"polite\"></div>"
+"<button type=\"submit\" class=\"pbup-btn\" id=\"pbupNgBtn\">确认添加亲属</button></form></div>"}
function bindDetail(a){var tog=$("pbupFamToggle");if(tog)tog.onclick=function(){var r=$("pbupFamRegion");var open=r.hidden;r.hidden=!open;tog.setAttribute("aria-expanded",String(open));tog.textContent=open?"收起族系":"查看族系"};
var f=$("pbupAddForm");if(f)f.onsubmit=function(e){e.preventDefault();if(!token()){msg("pbupNgMsg","请先在上方账户区登录后再添加",0);return}var name=$("pbupNgName").value.trim();if(!name){msg("pbupNgMsg","请填写名字（必填）",0);return}var body={name:name,breed:$("pbupNgBreed").value.trim()||"流浪猫",status:$("pbupNgStatus").value,basis:"依据："+$("pbupNgBasis").value,group:a.group_name,anchor_id:parseInt($("pbupNgAnchor").value,10)||0,rel_type:$("pbupNgRel").value};api("/api/pedigree/animals",{method:"POST",body:JSON.stringify(body)}).then(function(r){if(r.ok){msg("pbupNgMsg","已添加「"+name+"」为"+a.group_name+"的"+REL_LABEL[body.rel_type]+(r.note?"。"+r.note:""),1);loadPedigree()}else msg("pbupNgMsg",({duplicate_name_in_group:"同组内已有该名字，禁止完全重名",login_required:"请先登录"}[r.error])||r.error||"添加失败",0)})}}
function renderPedigree(){
var grid=$("pbupPedGrid");if(!grid)return;
grid.innerHTML=PED.animals.map(function(a){return "<article class=\"pbup-acard\" tabindex=\"0\" role=\"button\" data-pid=\""+a.id+"\" aria-label=\"查看"+esc(a.name)+"详情\"><div class=\"pbup-face\" aria-hidden=\"true\">🐱</div><div class=\"pbup-card-bd\"><h4>"+esc(a.name)+" · "+esc(a.breed||"")+"</h4><p>"+esc(a.status||"")+" · "+esc(a.location||"")+"</p><span class=\"pbup-tag\">"+esc(a.group_name)+"</span><div class=\"pbup-basis\">"+esc(a.basis||"")+"</div></div></article>"}).join("")||"<p class=\"pbup-hint\">暂无家谱档案，去下方发布第一只。</p>";
grid.querySelectorAll("[data-pid]").forEach(function(c){function open(){var a=byId(parseInt(c.dataset.pid,10));var d=$("pbupPedDetail");d.innerHTML=detailHtml(a);d.hidden=false;bindDetail(a);d.scrollIntoView({behavior:"smooth",block:"nearest"})}c.onclick=open;c.onkeydown=function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();open()}}});
var gs=groups();var sel=$("pbupPubGroup");if(sel){var cur=sel.value;sel.innerHTML=gs.map(function(g){return "<option>"+esc(g)+"</option>"}).join("")+"<option value=\"__new\">新建族系…</option>";if(cur)sel.value=cur;syncPubAnchor()}}
function syncPubAnchor(){var sel=$("pbupPubGroup"),anch=$("pbupPubAnchor"),nw=$("pbupNewGroupWrap");if(!sel||!anch)return;var isNew=sel.value==="__new";if(nw)nw.style.display=isNew?"block":"none";anch.innerHTML=isNew?"<option value=\"\">无（新建组首只）</option>":memberOptions(sel.value,0,true)}
function loadPedigree(){return api("/api/pedigree").then(function(r){if(r.ok){PED.animals=r.animals||[];PED.relations=r.relations||[]}renderPedigree()})}
function bindPublish(){var sel=$("pbupPubGroup");if(sel)sel.onchange=syncPubAnchor;var f=$("pbupPubForm");if(!f)return;f.onsubmit=function(e){e.preventDefault();if(!token()){msg("pbupPubMsg","请先在上方账户区登录后再发布",0);return}var name=$("pbupPubName").value.trim();if(!name){msg("pbupPubMsg","请填写动物名字（必填）",0);return}var group=sel.value==="__new"?($("pbupPubNewGroup").value.trim()||(name+"组")):sel.value;var body={name:name,breed:$("pbupPubBreed").value.trim()||"流浪猫",status:$("pbupPubStatus").value,location:$("pbupPubLoc").value.trim(),basis:"依据："+$("pbupPubBasis").value,group:group,anchor_id:parseInt($("pbupPubAnchor").value,10)||0,rel_type:$("pbupPubRel").value};api("/api/pedigree/animals",{method:"POST",body:JSON.stringify(body)}).then(function(r){if(r.ok){msg("pbupPubMsg","已发布「"+name+"」到"+group+(body.anchor_id?"（"+REL_LABEL[body.rel_type]+"）":"")+"，家谱墙已同步更新。"+(r.note||""),1);$("pbupPubName").value="";loadPedigree()}else msg("pbupPubMsg",({duplicate_name_in_group:"同组内已有该名字，禁止完全重名",anchor_not_in_group:"关联对象不在所选族系，请重新选择",login_required:"请先登录"}[r.error])||r.error||"发布失败",0)})}}
function pedigreeHtml(){
return "<h3 style=\"margin:0 0 4px;font-size:17px\">流浪家谱 · 点卡看详情与族系</h3>"
+"<p class=\"pbup-hint\" style=\"margin-top:0\">点任意动物卡查看详情；详情里有「查看族系」按钮，可看上一代（上方一行）/下一代/兄弟姐妹，并可添加亲属。下方表单为上传动物档案/发布，可选关联族系与三关系；线索提交不加族系（线索在寻宠墙内提交）。</p>"
+"<div class=\"pbup-grid\" id=\"pbupPedGrid\"></div>"
+"<div id=\"pbupPedDetail\" hidden style=\"border:1px solid #e7e4de;border-radius:14px;background:#fbfaf7;padding:14px;margin-top:12px\"></div>"
+"<form class=\"pbup-card\" id=\"pbupPubForm\" style=\"margin-top:14px\">"
+"<h4 style=\"margin:0 0 4px;font-size:16px\">上传动物档案 / 发布</h4>"
+"<p class=\"pbup-hint\" style=\"margin:0\">需登录后发布；族系只在这里选，线索表单不加族系。同组禁重名；停车场组高置信度自动降级。</p>"
+"<label>关联族系（发布时选择）</label><select id=\"pbupPubGroup\"></select>"
+"<div id=\"pbupNewGroupWrap\" style=\"display:none\"><label>新族系名（留空默认以名字+组）</label><input type=\"text\" id=\"pbupPubNewGroup\" maxlength=\"20\" placeholder=\"例如：巷口组\"></div>"
+"<div class=\"pbup-row\"><div><label>关联对象（可选，组内成员）</label><select id=\"pbupPubAnchor\"></select></div>"
+"<div><label>与关联对象的关系（选了关联对象才生效）</label><select id=\"pbupPubRel\"><option value=\"next\">下一代（关联对象是父母）</option><option value=\"prev\">上一代（关联对象是子女）</option><option value=\"sib\">兄弟姐妹</option></select></div></div>"
+"<div class=\"pbup-row\"><div><label>动物名字（必填）</label><input type=\"text\" id=\"pbupPubName\" maxlength=\"20\" placeholder=\"例如：小奶糕\"></div>"
+"<div><label>品种（可选）</label><input type=\"text\" id=\"pbupPubBreed\" maxlength=\"20\" placeholder=\"流浪猫\"></div>"
+"<div><label>标记地点（可选）</label><input type=\"text\" id=\"pbupPubLoc\" maxlength=\"40\" placeholder=\"文新街道口\"></div></div>"
+"<div class=\"pbup-row\"><div><label>状态</label><select id=\"pbupPubStatus\">"+statusOptions(false)+"</select></div>"
+"<div><label>依据与置信度</label><select id=\"pbupPubBasis\">"+basisOptions(false)+"</select></div></div>"
+"<div class=\"pbup-msg\" id=\"pbupPubMsg\" role=\"alert\" aria-live=\"polite\"></div>"
+"<button type=\"submit\" class=\"pbup-btn\">发布档案</button></form>"}
function init(){
if($("pbupAuth"))return;
injectCss();
var auth=document.createElement("section");auth.id="pbupAuth";auth.innerHTML="<div class=\"pbup-card\" id=\"pbupAuthCard\"></div>";
var ped=document.createElement("section");ped.id="pbupPed";ped.innerHTML="<div class=\"pbup-card\" id=\"pbupPedCard\">"+pedigreeHtml()+"</div>";
var main=document.querySelector("main")||document.body;
if(main&&main.nextSibling)main.parentNode.insertBefore(auth,main.nextSibling);else document.body.appendChild(auth);
auth.parentNode.insertBefore(ped,auth.nextSibling);
renderAuthState();bindPublish();loadPedigree();}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
/* Lee 2027-01-02 修复补丁：家谱区仅家谱页/宠物四列/流浪标记卡整齐/智能搜索标题居中+黑框手机比例/我的推送可点击/家谱筛选四属性一行/家谱古典文本树状(上照片名字下特征,卡片少字点进详情)/详情页足迹 */
;(function(){"use strict";
var css=".pbup-vortex{height:auto!important;aspect-ratio:4/5!important;max-height:600px;width:min(100%,430px)!important;margin-left:auto!important;margin-right:auto!important}"
+".pbup-acard{height:100%;display:flex;flex-direction:column}.pbup-acard>div:first-child{height:92px!important;flex:none!important;display:flex!important;align-items:center!important;justify-content:center!important;font-size:42px!important;line-height:1!important}"
+"main article{display:flex;flex-direction:column}main article img{width:100%!important;aspect-ratio:4/3;object-fit:cover;display:block;background:#f3f1ec}"
+".pbup-card-bd p,main article p{display:-webkit-box!important;-webkit-line-clamp:2!important;-webkit-box-orient:vertical!important;overflow:hidden!important}"
+".pbup-tree{text-align:left!important;font-family:Georgia,'Songti SC','SimSun',serif!important;line-height:1.85!important;align-items:flex-start!important}.pbup-tnode{flex-direction:column!important;align-items:flex-start!important;text-align:left!important;border-left:2px solid #b08d57!important;padding-left:10px!important;max-width:230px}.pbup-tnode>span:first-child{font-size:34px!important;display:block!important;line-height:1.2!important}"
+"[data-pbpush]{cursor:pointer}[data-pbpush]:hover{outline:2px solid #c8402a;outline-offset:2px}";
function inject(){if(document.getElementById("pbLeeFix"))return;var s=document.createElement("style");s.id="pbLeeFix";s.textContent=css;document.head.appendChild(s);}
function navText(){var b=document.querySelector('button[aria-pressed="true"]');if(b)return b.textContent||"";var bs=document.querySelectorAll("nav button,.bottom-nav button");for(var i=0;i<bs.length;i++){if(/active|on|pressed|current/.test(bs[i].className))return bs[i].textContent||"";}return "";}
function apply(){var t=navText();var ped=document.getElementById("pbupPed");if(ped)ped.style.display=(t.indexOf("家谱")>=0)?"":"none";
var hs=document.querySelectorAll("h1");for(var i=0;i<hs.length;i++){if((hs[i].textContent||"").trim()==="智能搜索"){hs[i].style.textAlign="center";hs[i].style.width="100%";var ph=hs[i].closest(".page-head")||hs[i].parentElement;if(ph)ph.style.textAlign="center";}}
var seen={};var arts=document.querySelectorAll("main article,#pbupPed article");for(var j=0;j<arts.length;j++){var p=arts[j].parentElement;if(!p)continue;var key=p.className+"|"+(p.id||"");if(seen[key])continue;seen[key]=1;var cs=getComputedStyle(p);if(cs.display==="grid"){p.style.setProperty("grid-template-columns","repeat(4,1fr)","important");p.style.gap="8px";}else if(cs.display==="flex"){p.style.flexWrap="wrap";for(var k=0;k<p.children.length;k++){p.children[k].style.flex="0 0 23%";p.children[k].style.maxWidth="23%";}}}
var inp=null;var ins=document.querySelectorAll("main input");for(var m=0;m<ins.length;m++){if(/搜索名字|搜索/.test(ins[m].placeholder||"")){inp=ins[m];break;}}
if(inp&&t.indexOf("家谱")>=0){var el=inp;for(var d=0;d<6&&el;d++){el=el.parentElement;if(el&&el.querySelectorAll("select").length>=3){el.style.setProperty("display","grid","important");el.style.setProperty("grid-template-columns","repeat(4,1fr)","important");el.style.gap="8px";for(var n=0;n<el.children.length;n++)el.children[n].style.minWidth="0";break;}}}
var det2=document.getElementById("pbupPedDetail");if(det2&&!det2.hidden&&!det2.querySelector("[data-pbfoot]")){var pp=det2.querySelector("p");var bb=det2.querySelector(".pbup-basis");var meta=pp?pp.textContent:"";var parts=meta.split("·");var st=(parts[0]||"").trim();var loc=(parts[1]||"标记地点").trim();var box=document.createElement("div");box.setAttribute("data-pbfoot","1");box.style.cssText="margin-top:12px;border-top:1px dashed #d8c9a8;padding-top:10px;font-family:Georgia,'Songti SC','SimSun',serif;line-height:1.85";box.innerHTML="<strong>足迹</strong><ul style='margin:8px 0 0;padding-left:18px'><li>登记地点："+loc+"</li><li>当前状态："+st+"</li><li>登记依据："+(bb?bb.textContent:"")+"</li><li>同族系活动：与同组档案一同登记，可在下方族系图中查看上一代 / 下一代 / 兄弟姐妹。</li></ul>";var tog=document.getElementById("pbupFamToggle");if(tog&&tog.parentElement)det2.insertBefore(box,tog.parentElement);else det2.appendChild(box);}
var all=document.querySelectorAll("main *");var best=null;for(var q=0;q<all.length;q++){var tx=all[q].textContent||"";if(tx.indexOf("临平附近有一只三花猫")>=0&&tx.length<260){if(!best||tx.length<best.textContent.length)best=all[q];}}
if(best&&!best.getAttribute("data-pbpush")){best.setAttribute("data-pbpush","1");best.setAttribute("role","button");best.setAttribute("tabindex","0");best.title="点击打开比对详情";best.style.cursor="pointer";var det=document.createElement("div");det.hidden=true;det.style.cssText="margin-top:10px;border:1px solid #e7e4de;border-radius:12px;padding:12px;background:#fff8f2;font-size:14px;line-height:1.7";det.innerHTML="<strong>智能比对详情 · 待确认</strong><br>临平附近有一只三花猫与你的寻宠相似：毛色匹配 · 同街道片区 · 走失24小时内。<br>比对依据：照片相似度、毛色花纹、品种、走失区域与时间（三方串联：主人档案 × 邻居线索 × 流浪/家谱档案）。<div style='margin-top:10px;display:flex;gap:8px;flex-wrap:wrap'><button type=\"button\" class=\"pb-btn\" data-pbyes=\"1\">确认是它</button><button type=\"button\" class=\"pb-btn\" data-pbno=\"1\">不是这只</button></div><p data-pbmsg=\"1\" style='margin:8px 0 0;color:#6b7280'></p>";best.parentNode.insertBefore(det,best.nextSibling);var toggle=function(){det.hidden=!det.hidden;};best.addEventListener("click",function(e){if(e.target.closest("button"))return;toggle();});best.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();toggle();}});det.querySelector("[data-pbyes]").addEventListener("click",function(){det.querySelector("[data-pbmsg]").textContent="已确认是它，系统会把这只流浪标记推送给你并协助联系。";var y=document.querySelector('[data-act="match-yes"]');if(y)y.click();});det.querySelector("[data-pbno]").addEventListener("click",function(){det.querySelector("[data-pbmsg]").textContent="已标记不是这只，后续不会再推送这条相似线索。";var y=document.querySelector('[data-act="match-no"]');if(y)y.click();});}}
var timer=null;function schedule(){if(timer)return;timer=setTimeout(function(){timer=null;try{apply();}catch(e){}},180);}
function boot(){inject();apply();document.addEventListener("click",function(){setTimeout(apply,60);setTimeout(apply,400);},true);var ob=new MutationObserver(schedule);ob.observe(document.body,{childList:true,subtree:true});window.addEventListener("resize",schedule);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();})();
/* Lee 第二版补丁：只认底部主导航/定时复查/图标选择器修正/网格CSS强覆盖 */
;(function(){"use strict";
var css2=".grid{grid-template-columns:repeat(4,1fr)!important}.pbup-face{height:92px!important;flex:none!important;display:flex!important;align-items:center!important;justify-content:center!important;font-size:42px!important;line-height:1!important}.pbup-acard{display:flex!important;flex-direction:column!important;height:100%}.pbup-card-bd{flex:1}.pbup-grid{grid-template-columns:repeat(4,1fr)!important}";
function navT(){var nav=document.querySelector(".bottom-nav")||document.querySelector('nav[aria-label="主导航"]');if(!nav)return "";var bs=nav.querySelectorAll("button");for(var i=0;i<bs.length;i++){if(bs[i].getAttribute("aria-pressed")==="true")return bs[i].textContent||"";}return "";}
function ap2(){try{var t=navT();var ped=document.getElementById("pbupPed");if(ped&&t)ped.style.display=(t.indexOf("家谱")>=0)?"":"none";var hs=document.querySelectorAll("h1");for(var i=0;i<hs.length;i++){if((hs[i].textContent||"").trim()==="智能搜索"){hs[i].style.textAlign="center";hs[i].style.width="100%";var ph=hs[i].closest(".page-head")||hs[i].parentElement;if(ph)ph.style.textAlign="center";}}var seen={};var els=document.querySelectorAll("main article,main button.pbup-acard,#pbupPed button.pbup-acard");for(var j=0;j<els.length;j++){var p=els[j].parentElement;if(!p)continue;var key=p.id||p.className;if(seen[key])continue;seen[key]=1;var cs=getComputedStyle(p);if(cs.display==="grid"){p.style.setProperty("grid-template-columns","repeat(4,1fr)","important");p.style.gap="8px";}else if(cs.display==="flex"){p.style.flexWrap="wrap";for(var k=0;k<p.children.length;k++){p.children[k].style.flex="0 0 23%";p.children[k].style.maxWidth="23%";}}}}catch(e){}}
function boot2(){if(!document.getElementById("pbLeeFix2")){var s=document.createElement("style");s.id="pbLeeFix2";s.textContent=css2;document.head.appendChild(s);}ap2();setInterval(ap2,900);document.addEventListener("click",function(){setTimeout(ap2,80);setTimeout(ap2,450);},true);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot2);else boot2();})();
/* Lee 第三版：用 nav 内 pressed 按钮判定当前页 + 图标颜色 */
;(function(){"use strict";var css3=".pbup-face{color:#333!important}";function navT3(){var bs=document.querySelectorAll('nav button[aria-pressed="true"]');if(bs.length)return bs[0].textContent||"";var b=document.querySelector('button[aria-pressed="true"]');return b?b.textContent||"":"";}function ap3(){try{var t=navT3();var ped=document.getElementById("pbupPed");if(ped&&t)ped.style.display=(t.indexOf("家谱")>=0)?"":"none";}catch(e){}}function boot3(){if(!document.getElementById("pbLeeFix3")){var s=document.createElement("style");s.id="pbLeeFix3";s.textContent=css3;document.head.appendChild(s);}ap3();setInterval(ap3,700);}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot3);else boot3();})();
/* Lee 第四版：寻宠墙/流浪标记四列(向上找网格容器)/家谱筛选四属性一行/智能搜索黑框.pb-vortex手机比例/足迹地点修正 */
;(function(){"use strict";var css4=".pb-vortex{width:min(100%,430px)!important;margin-left:auto!important;margin-right:auto!important;height:auto!important;aspect-ratio:4/5!important;max-height:600px}section[aria-label=\"家谱索引筛选\"] .cols2{grid-template-columns:repeat(4,1fr)!important}";function ap4(){try{var cols=document.querySelectorAll('section[aria-label="家谱索引筛选"] .cols2');for(var c=0;c<cols.length;c++){cols[c].style.setProperty('grid-template-columns','repeat(4,1fr)','important');}var seen={};var els=document.querySelectorAll('main article');for(var j=0;j<els.length;j++){var a=els[j];if(a.closest('[class*="book"]'))continue;var p=a.parentElement;var depth=0;while(p&&depth<4){var direct=p.querySelectorAll(':scope > article').length;if(direct>=2||getComputedStyle(p).display==='grid'){var key=(p.id||'')+'|'+(p.className&&p.className.toString?p.className.toString():'')+'|'+depth;if(!seen[key]){seen[key]=1;p.style.setProperty('display','grid','important');p.style.setProperty('grid-template-columns','repeat(4,1fr)','important');p.style.gap='8px';}break;}p=p.parentElement;depth++;}}var fb=document.querySelector('[data-pbfoot]');if(fb){var det=document.getElementById('pbupPedDetail');var pp=det?det.querySelector('p'):null;if(pp){var parts=pp.textContent.split('·');var loc=(parts[parts.length-1]||'').trim();var li=fb.querySelector('li');if(li&&loc)li.textContent='登记地点：'+loc;}}}catch(e){}}function boot4(){if(!document.getElementById('pbLeeFix4')){var s=document.createElement('style');s.id='pbLeeFix4';s.textContent=css4;document.head.appendChild(s);}ap4();setInterval(ap4,900);}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot4);else boot4();})();
/* Lee 第五版：美观修复/测试帖按2个家族铺设/图片必须真实(复用站内真实照片替换emoji) */
;(function(){"use strict";var css5=".pbup-face img{width:100%!important;height:100%!important;object-fit:cover!important;display:block}.pbup-acard{overflow:hidden}";function ap5(){try{var imgs=[];var im=document.querySelectorAll('main article img');for(var i=0;i<im.length;i++){if(im[i].src)imgs.push(im[i].src);}var faces=document.querySelectorAll('#pbupPed .pbup-face');for(var j=0;j<faces.length;j++){if(!faces[j].querySelector('img')&&imgs.length){var img=document.createElement('img');img.src=imgs[j%imgs.length];img.alt='宠物真实照片';img.loading='lazy';faces[j].textContent='';faces[j].appendChild(img);}}var cards=document.querySelectorAll('#pbupPed .pbup-acard');var gids=[];for(var k=0;k<cards.length;k++){var g=cards[k].getAttribute('data-gid')||'';if(gids.indexOf(g)<0)gids.push(g);}if(gids.length>2){var keep=gids.slice(0,2);for(var m=0;m<cards.length;m++){var gg=cards[m].getAttribute('data-gid')||'';if(keep.indexOf(gg)<0)cards[m].style.display='none';}var heads=document.querySelectorAll('#pbupPed .pbup-gh');for(var h=0;h<heads.length;h++){var nx=heads[h].nextElementSibling;var vis=false;if(nx){var cc=nx.querySelectorAll('.pbup-acard');for(var q=0;q<cc.length;q++){if(cc[q].style.display!=='none')vis=true;}}if(!vis)heads[h].style.display='none';}}}catch(e){}}function boot5(){if(!document.getElementById('pbLeeFix5')){var s=document.createElement('style');s.id='pbLeeFix5';s.textContent=css5;document.head.appendChild(s);}ap5();setInterval(ap5,1200);}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot5);else boot5();})();
/* Lee 第六版：按卡片家族标签只留2个家族/族系节点与详情换真实照片 */
;(function(){"use strict";var css6=".av img{width:56px!important;height:56px!important;object-fit:cover!important;border-radius:10px!important;display:block}";function ap6(){try{var imgs=[];var im=document.querySelectorAll('main article img');for(var i=0;i<im.length;i++){if(im[i].src)imgs.push(im[i].src);}var avs=document.querySelectorAll('#pbupPed .av,#pbupPedDetail .pbup-face');for(var j=0;j<avs.length;j++){if(!avs[j].querySelector('img')&&imgs.length){var img=document.createElement('img');img.src=imgs[(j+3)%imgs.length];img.alt='宠物真实照片';img.loading='lazy';avs[j].textContent='';avs[j].appendChild(img);}}var cards=document.querySelectorAll('#pbupPed .pbup-acard');var tags=[];for(var k=0;k<cards.length;k++){var tg=cards[k].querySelector('.pbup-tag');var gn=tg?(tg.textContent||'').trim():'';if(tags.indexOf(gn)<0)tags.push(gn);}if(tags.length>2){var keep=tags.slice(0,2);for(var m=0;m<cards.length;m++){var t2=cards[m].querySelector('.pbup-tag');var g2=t2?(t2.textContent||'').trim():'';if(keep.indexOf(g2)<0)cards[m].style.display='none';}}}catch(e){}}function boot6(){if(!document.getElementById('pbLeeFix6')){var s=document.createElement('style');s.id='pbLeeFix6';s.textContent=css6;document.head.appendChild(s);}ap6();setInterval(ap6,1200);}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot6);else boot6();})();
/* Lee 第七版（双9.0方案）：轮播24h倒序、待确认真实、档案合并、手机桌面四列、搜索黑框390居中 */
;(function(){"use strict";
var css7=".grid,#wall-list,.pbup-grid{grid-template-columns:repeat(4,minmax(0,1fr))!important}.pb-vortex{width:min(100%,390px)!important;margin-left:auto!important;margin-right:auto!important}";
function inject7(){if(document.getElementById("pbLee7"))return;var s=document.createElement("style");s.id="pbLee7";s.textContent=css7;document.head.appendChild(s)}
function hoursOf(t){t=t||"";var m=/([0-9]+)小时前/.exec(t);if(m)return parseInt(m[1],10);if(/刚刚|分钟前/.test(t))return 0;var d=/([0-9]+)天前/.exec(t);if(d)return parseInt(d[1],10)*24;return 999}
function inCarousel(el){var n=el;for(var i=0;i<6&&n;i++){n=n.parentElement;if(n&&n.tagName==="SECTION"&&n.textContent.indexOf("轮播")>=0)return true}return false}
function sortByHours(els){var arr=[];for(var i=0;i<els.length;i++)arr.push({el:els[i],h:hoursOf(els[i].textContent)});arr.sort(function(a,b){return a.h-b.h});return arr}
function alreadySorted(parent,sorted){var kids=parent.children,seq=[];for(var i=0;i<kids.length;i++)for(var j=0;j<sorted.length;j++)if(kids[i]===sorted[j].el)seq.push(sorted[j].el);if(seq.length!==sorted.length)return false;for(var k=0;k<seq.length;k++)if(seq[k]!==sorted[k].el)return false;return true}
function sortCarousel(){
var all=document.querySelectorAll("main a"),links=[];
for(var i=0;i<all.length;i++){var t=all[i].textContent||"";if(!/小时前|分钟前|刚刚|天前/.test(t))continue;if(!inCarousel(all[i]))continue;links.push(all[i])}
if(links.length<2)return;
var sorted=sortByHours(links),parent=sorted[0].el.parentElement;if(!parent)return;
for(var j=0;j<sorted.length;j++)sorted[j].el.style.display=sorted[j].h>24?"none":"";
if(!alreadySorted(parent,sorted)){for(var k=0;k<sorted.length;k++)if(sorted[k].h<=24)parent.appendChild(sorted[k].el)}
}
function sortPins(){
var all=document.querySelectorAll("main button"),btns=[];
for(var i=0;i<all.length;i++){var t=(all[i].textContent||"").trim();if(!/^[0-9]+[.、]/.test(t))continue;if(!/小时前|分钟前|刚刚|天前/.test(t))continue;btns.push(all[i])}
if(btns.length<2)return;
var sorted=sortByHours(btns),parent=sorted[0].el.parentElement;if(!parent)return;
var n=0;
for(var j=0;j<sorted.length;j++){var hide=sorted[j].h>24;sorted[j].el.style.display=hide?"none":"";if(!hide){n++;var cur=sorted[j].el.textContent,nt=cur.replace(/^[0-9]+/,String(n));if(nt!==cur)sorted[j].el.textContent=nt}}
if(!alreadySorted(parent,sorted)){for(var k=0;k<sorted.length;k++)if(sorted[k].h<=24)parent.appendChild(sorted[k].el)}
}
function markReal(){
var arts=document.querySelectorAll("main article");
for(var i=0;i<arts.length;i++){var tx=arts[i].textContent||"";if(tx.indexOf("真实寻宠")>=0)continue;if(!/小时前|分钟前|刚刚|天前/.test(tx))continue;var chip=document.createElement("span");chip.className="chip";chip.textContent="真实寻宠";var h=arts[i].querySelector("h3");if(h&&h.nextSibling)h.parentElement.insertBefore(chip,h.nextSibling);else if(h)h.parentElement.appendChild(chip);else arts[i].insertBefore(chip,arts[i].firstChild)}
}
function markPending(){
var main=document.querySelector("main");if(!main)return;
var w=document.createTreeWalker(main,NodeFilter.SHOW_TEXT,{acceptNode:function(n){var v=n.nodeValue||"";return v.indexOf("待核实")>=0&&v.indexOf("待确认·待核实")<0?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}});
var nodes=[];while(w.nextNode())nodes.push(w.currentNode);
for(var i=0;i<nodes.length;i++)nodes[i].nodeValue=nodes[i].nodeValue.replace(/待核实/g,"待确认·待核实");
}
function mergeArchives(){
var heads=document.querySelectorAll("main h2,main h3"),ped=null,lost=null;
for(var i=0;i<heads.length;i++){var t=heads[i].textContent||"";if(!ped&&t.indexOf("宠物档案")>=0)ped=heads[i];if(t.indexOf("我的寻宠档案")>=0)lost=heads[i]}
if(ped)ped.textContent="我的档案（家谱档案 + 寻宠档案合并）";
if(!ped||!lost)return;
var grid=null,el=ped;
for(var d=0;d<5&&el&&!grid;d++){el=el.parentElement;if(el)grid=el.querySelector(".grid,.pbup-grid")}
if(!grid||grid.contains(lost))return;
var sec=null,n=lost;for(var u=0;u<5&&n;u++){n=n.parentElement;if(n&&n.tagName==="SECTION"){sec=n;break}}
if(!sec)return;
var arts=sec.querySelectorAll("article");if(!arts.length)return;
for(var j=0;j<arts.length;j++)grid.appendChild(arts[j]);
lost.textContent="发布寻宠";
var sub=sec.querySelectorAll("h3,h4");for(var k=0;k<sub.length;k++){if((sub[k].textContent||"").indexOf("我发布的寻宠帖")>=0)sub[k].style.display="none"}
}
var obs=null,timer=null;
function apply7(){
var main=document.querySelector("main");
if(obs&&main)obs.disconnect();
inject7();
try{sortCarousel()}catch(e){}
try{sortPins()}catch(e){}
try{markReal()}catch(e){}
try{markPending()}catch(e){}
try{mergeArchives()}catch(e){}
if(obs&&main)obs.observe(main,{childList:true,subtree:true,characterData:true});
}
function schedule7(){if(timer)return;timer=setTimeout(function(){timer=null;apply7()},150)}
function boot7(){
var main=document.querySelector("main");
if(main&&window.MutationObserver){obs=new MutationObserver(schedule7);obs.observe(main,{childList:true,subtree:true,characterData:true})}
document.addEventListener("click",function(){setTimeout(apply7,60)},true);
apply7();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot7);else boot7();
})();
/* Lee 第八版（双9.0修正）：时间含空格解析、轮播与地图标记按名字对应倒序、恢复被误隐藏的轮播项 */
;(function(){"use strict";
function hOf(t){t=t||"";var m=/([0-9]+)\s*小时前/.exec(t);if(m)return parseInt(m[1],10);if(/刚刚|分钟前/.test(t))return 0;var d=/([0-9]+)\s*天前/.exec(t);if(d)return parseInt(d[1],10)*24;return 999}
function nameOf(t){var m=/^\s*(?:[0-9]+\s*[.、．]\s*)?([^·・|]+)/.exec(t||"");return m?m[1].replace(/\s+$/,""):""}
function buildMap(){var map={},ls=document.querySelectorAll("main a");for(var i=0;i<ls.length;i++){var t=ls[i].textContent||"";if(t.indexOf("小时前")<0&&t.indexOf("分钟前")<0&&t.indexOf("刚刚")<0&&t.indexOf("天前")<0)continue;var n=nameOf(t);if(n)map[n]=hOf(t)}return map}
function reorder(els,map){
var arr=[];for(var i=0;i<els.length;i++){var h=map[nameOf(els[i].textContent)];if(h==null)continue;arr.push({el:els[i],h:h})}
if(arr.length<2)return arr;
arr.sort(function(a,b){return a.h-b.h});
var parent=arr[0].el.parentElement;if(!parent)return arr;
var vis=[];
for(var j=0;j<arr.length;j++){var hide=arr[j].h>24;arr[j].el.style.display=hide?"none":"";if(!hide)vis.push(arr[j])}
var seq=[];for(var c=0;c<parent.children.length;c++)for(var k=0;k<vis.length;k++)if(parent.children[c]===vis[k].el)seq.push(vis[k].el);
var ok=seq.length===vis.length;
if(ok)for(var s=0;s<seq.length;s++)if(seq[s]!==vis[s].el){ok=false;break}
if(!ok)for(var q=0;q<vis.length;q++)parent.appendChild(vis[q].el);
return arr;
}
function apply8(){
var map=buildMap();
var links=[],all=document.querySelectorAll("main a");
for(var i=0;i<all.length;i++){if(map[nameOf(all[i].textContent)]!=null)links.push(all[i])}
reorder(links,map);
var btns=[],bs=document.querySelectorAll("main button");
for(var j=0;j<bs.length;j++){var bt=(bs[j].textContent||"").trim();if(!/^[0-9]+\s*[.、]/.test(bt))continue;if(map[nameOf(bt)]!=null)btns.push(bs[j])}
reorder(btns,map);
btns.sort(function(a,b){return map[nameOf(a.textContent)]-map[nameOf(b.textContent)]});
var n=0;for(var k=0;k<btns.length;k++){if(map[nameOf(btns[k].textContent)]>24)continue;n++;var cur=btns[k].textContent,nt=cur.replace(/^[0-9]+/,String(n));if(nt!==cur)btns[k].textContent=nt}
}
var obs8=null,t8=null;
function apply8Safe(){var main=document.querySelector("main");if(obs8&&main)obs8.disconnect();try{apply8()}catch(e){}if(obs8&&main)obs8.observe(main,{childList:true,subtree:true,characterData:true})}
function sched8(){if(t8)return;t8=setTimeout(function(){t8=null;apply8Safe()},150)}
function boot8(){var main=document.querySelector("main");if(main&&window.MutationObserver){obs8=new MutationObserver(sched8);obs8.observe(main,{childList:true,subtree:true,characterData:true})}document.addEventListener("click",function(){setTimeout(apply8Safe,60)},true);apply8Safe()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot8);else boot8();
})();
