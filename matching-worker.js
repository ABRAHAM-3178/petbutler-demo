// PetButler 智能比对第一层：规则打分（内置Cloudflare Worker，免费）
// 输入：寻宠档案 lost {species,breed,color,pattern,sex,neutered,collar,district,lat,lng,lostAt}
// 候选：流浪标记/家谱/目击线索 candidate 同字段 + seenAt
// 输出：0-100分，>=70推送主人确认，50-69进核实台人工看，<50不打扰
export function matchScore(lost, c) {
  if (lost.species !== c.species) return 0;
  let s = 0; const why = [];
  const eq = (a,b,pts,label)=>{ if(a&&b&&a===b){s+=pts;why.push(label);} };
  eq(lost.breed,c.breed,20,'品种一致');
  eq(lost.color,c.color,20,'毛色一致');
  eq(lost.pattern,c.pattern,15,'花纹一致');
  eq(lost.sex,c.sex,10,'性别一致');
  eq(lost.neutered,c.neutered,5,'绝育状态一致');
  eq(lost.collar,c.collar,10,'项圈一致');
  if (lost.district && lost.district===c.district){s+=10;why.push('同区县');}
  if (lost.lat&&c.lat){
    const d=haversine(lost.lat,lost.lng,c.lat,c.lng);
    if(d<1){s+=10;why.push('1公里内');} else if(d<3){s+=6;why.push('3公里内');} else if(d<10){s+=2;why.push('10公里内');}
  }
  return {score:Math.min(s,100), why,
    action: s>=70?'push_owner':s>=50?'manual_review':'ignore'};
}
function haversine(a,b,c,d){const R=6371,t=x=>x*Math.PI/180;
  const h=Math.sin(t(c-a)/2)**2+Math.cos(t(a))*Math.cos(t(c))*Math.sin(t(d-b)/2)**2;
  return 2*R*Math.asin(Math.sqrt(h));}
// 第二层：照片向量（R2存图，Workers AI/CLIP算embedding存D1，余弦相似度）
// 第三层：大模型API只精判规则筛出的前3名候选，按次付费
// 推送：站内消息先行，正式版短信/小程序订阅消息；确认同一只后合并animal_id档案
