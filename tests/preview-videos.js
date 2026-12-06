/* Local browser rehearsal only. No TikTok requests, production authentication or database writes. */
let videos = [];
let authenticated = false;
export async function previewVideos(req, res, url) {
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host || '')) return false;
  const send = (data,status=200) => { res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data)); };
  if (url.pathname === '/__preview/videos/start' || url.pathname === '/__preview/videos/end') {
    const start = url.pathname.endsWith('/start');
    videos=[];authenticated=false;
    res.writeHead(302,{'Set-Cookie':`ccc_preview_videos=${start?'1':''}; Path=/; SameSite=Strict; ${start?'':'Max-Age=0;'}`,Location:start?'/admin.html':'/'});res.end();return true;
  }
  if (!/(?:^|;\s*)ccc_preview_videos=1(?:;|$)/.test(req.headers.cookie || '')) return false;
  if (url.pathname === '/admin.html') {
    const {readFile} = await import('node:fs/promises');
    const html = await readFile(new URL('../admin.html',import.meta.url),'utf8');
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
    res.end(html.replace('<body','<body').replace(/(<body[^>]*>)/,'$1<div role="status" style="background:#792f40;color:white;padding:12px;text-align:center">TEST LOCALE — TikTok e salvataggio simulati in memoria. Nessuna pubblicazione reale. <a style="color:white" href="/__preview/videos/end">Termina test</a></div>'));return true;
  }
  if (!url.pathname.startsWith('/api/')) return false;
  let body={};if(req.method!=='GET'){const chunks=[];for await(const chunk of req)chunks.push(chunk);try{body=JSON.parse(Buffer.concat(chunks).toString());}catch{}}
  if(url.pathname==='/api/admin-auth'){
    if(req.method==='POST')authenticated=true;if(req.method==='DELETE')authenticated=false;
    send({success:true,authenticated,token:'local-simulation-only'});return true;
  }
  if(!authenticated){send({success:false,error:'Unauthorized'},401);return true;}
  if(url.pathname==='/api/admin-import'){
    if(!/^https:\/\/www\.tiktok\.com\/@[^/]+\/video\/\d+$/.test(body.url||'')){send({success:false,error:'Invalid TikTok URL (local simulation)'},400);return true;}
    if(videos.some(v=>v.tiktok_url===body.url)){send({success:false,error:'Video già presente (simulazione)'},409);return true;}
    send({success:true,metadata:{tiktok_url:body.url,tiktok_video_id:body.url.split('/').pop(),creator_username:'preview',creator_name:'Test locale',caption:'Cozy Terror — flip through (simulazione)',thumbnail_url:'assets/books/Cozy.Terror/Front.Cover.webp',suggested_book_slug:'cozy-terror',suggested_category:'flip-through'}});return true;
  }
  if(url.pathname==='/api/admin-videos'){
    if(req.method==='POST')videos.push({...body,id:'local-preview-1',created_at:new Date().toISOString()});
    if(req.method==='PUT')videos=videos.map(v=>v.id===body.id?{...v,...body}:v);
    if(req.method==='DELETE')videos=videos.filter(v=>v.id!==body.id);
    send({success:true,videos});return true;
  }
  send({success:true,videos:videos.filter(v=>v.published)});return true;
}
