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
