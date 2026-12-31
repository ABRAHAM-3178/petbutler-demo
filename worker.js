const CORS={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type'};
function json(data,status){return new Response(JSON.stringify(data),{status:status||200,headers:Object.assign({'Content-Type':'application/json; charset=utf-8'},CORS)});}
async function ensure(env){await env.DB.prepare("CREATE TABLE IF NOT EXISTS records (id INTEGER PRIMARY KEY AUTOINCREMENT, type TEXT NOT NULL, title TEXT NOT NULL, description TEXT, location TEXT, contact TEXT, lat REAL, lng REAL, image_url TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP)").run();}
export default {async fetch(request,env){
if(request.method==='OPTIONS')return new Response(null,{headers:CORS});
const url=new URL(request.url);
try{
await ensure(env);
if(url.pathname==='/'||url.pathname==='/api/health')return json({ok:true,service:'petbutler-api',storage:'Cloudflare D1',types:['lost','clue','stray']});
if(url.pathname==='/api/records'&&request.method==='GET'){
const type=url.searchParams.get('type');
let stmt=type?env.DB.prepare('SELECT * FROM records WHERE type=? ORDER BY id DESC LIMIT 100').bind(type):env.DB.prepare('SELECT * FROM records ORDER BY id DESC LIMIT 100');
const r=await stmt.all();return json({ok:true,records:r.results});}
if(url.pathname==='/api/records'&&request.method==='POST'){
const b=await request.json();
if(!['lost','clue','stray'].includes(b.type))return json({ok:false,error:'type must be lost, clue or stray'},400);
if(!b.title)return json({ok:false,error:'title required'},400);
const r=await env.DB.prepare('INSERT INTO records (type,title,description,location,contact,lat,lng,image_url) VALUES (?,?,?,?,?,?,?,?)').bind(b.type,String(b.title).slice(0,120),b.description||'',b.location||'',b.contact||'',b.lat||null,b.lng||null,b.image_url||'').run();
return json({ok:true,id:r.meta.last_row_id},201);}
return json({ok:false,error:'not found'},404);
}catch(e){return json({ok:false,error:String(e&&e.message||e)},500);}
}};
