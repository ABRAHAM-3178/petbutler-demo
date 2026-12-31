// 照片进R2：Worker绑定 R2 bucket petbutler-images（变量名 IMAGES）+ D1
// Cloudflare控制台：Workers > petbutler-api > Settings > Bindings
// Add R2 bucket binding: Variable name=IMAGES, Bucket=petbutler-images
// 前端：FormData 上传 file + type/title/description/location
// Worker：存R2生成key，image_url写D1 records表，返回id和图片地址
export async function handleUpload(request, env) {
  const form = await request.formData();
  const file = form.get('file');
  let imageUrl = '';
  if (file && file.size) {
    const key = `pets/${Date.now()}-${crypto.randomUUID()}.jpg`;
    await env.IMAGES.put(key, file.stream(), {httpMetadata:{contentType:file.type||'image/jpeg'}});
    imageUrl = `/api/image/${key}`;
  }
  const r = await env.DB.prepare(
    'INSERT INTO records(type,title,description,location,lat,lng,image_url) VALUES(?,?,?,?,?,?,?)'
  ).bind(form.get('type')||'lost', form.get('title')||'', form.get('description')||'',
         form.get('location')||'', form.get('lat')||null, form.get('lng')||null, imageUrl).run();
  return Response.json({ok:true, id:r.meta.last_row_id, image_url:imageUrl});
}
export async function handleImage(key, env) {
  const obj = await env.IMAGES.get(key);
  if (!obj) return new Response('not found', {status:404});
  return new Response(obj.body, {headers:{'Content-Type':obj.httpMetadata?.contentType||'image/jpeg'}});
}
