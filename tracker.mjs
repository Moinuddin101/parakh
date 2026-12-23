// Har 6 ghante GitHub Actions me chalta hai. Data 30 din se zyada nahi rakhta.
import fs from 'node:fs/promises';import crypto from 'node:crypto';
const KEY=process.env.YT_API_KEY,BASE=process.env.API_BASE||'https://www.googleapis.com/youtube/v3',DAY=864e5,now=Date.now(),cut=now-30*DAY;
const dir='state',file=dir+'/state.json',safe=/^[\w-]+$/;
await fs.mkdir(dir+'/thumbs',{recursive:true});
await fs.mkdir('_site',{recursive:true});for(const f of['manifest.webmanifest','sw.js','icon-192.png','icon-512.png'])await fs.copyFile(f,'_site/'+f).catch(()=>console.error(f,'repo me nahi mili'));
if(!KEY){console.log('YT_API_KEY secret nahi mila; tracking chhodi.');process.exit(0)}
let cfg=JSON.parse(await fs.readFile('config.json','utf8'));
// Sync chalu ho to app wali list lo, warna config.json
if(process.env.GITHUB_TOKEN){const r=await fetch(`${process.env.GH_API||'https://api.github.com'}/repos/${process.env.GITHUB_REPOSITORY}/contents/sync.json?ref=sync`,{headers:{authorization:'Bearer '+process.env.GITHUB_TOKEN,accept:'application/vnd.github.raw+json'}});
 if(r.ok){const j=await r.json();if(!Array.isArray(j.channels))throw Error('sync.json kharab hai');cfg=j;console.log('App ki sync list use ho rahi hai')}else if(r.status!=404)throw Error('Sync list nahi padhi gayi: '+r.status)}
let S={channels:{},videos:{},changes:[],events:[],fired:{},started:{}};
try{S={...S,...JSON.parse(await fs.readFile(file,'utf8'))}}catch(e){if(e.code!='ENOENT')throw e}
async function api(p,q){const r=await fetch(`${BASE}/${p}?${new URLSearchParams({...q,key:KEY})}`),j=await r.json();if(!r.ok)throw Error(`${p}: ${j.error?.message||r.status}`);return j.items||[]}
const videos=async ids=>ids.length?(await api('videos',{part:'snippet,statistics',id:ids.join(','),maxResults:50})).map(v=>({id:v.id,title:v.snippet.title,ch:v.snippet.channelTitle,cid:v.snippet.channelId,at:Date.parse(v.snippet.publishedAt),views:+(v.statistics?.viewCount||0),img:(v.snippet.thumbnails?.medium||v.snippet.thumbnails?.default)?.url})):[];
const fresh=[];
function check(r,vs){const k=`${r.kind}:${r.value}:${r.min}`,first=!S.started[k];S.started[k]??=now;
 for(const v of vs)if(v.views>=r.min&&(r.min>0||v.at>S.started[k])){const f=k+'|'+v.id;if(!first&&!S.fired[f])fresh.push({t:now,id:v.id,title:v.title,ch:v.ch,why:r.min?`${r.min.toLocaleString('en-IN')} views paar`:'Naya video'});S.fired[f]=now}}
const ids=(cfg.channels||[]).map(c=>c.id).filter(x=>safe.test(x)).slice(0,50),rules=cfg.rules||[];
const cs=ids.length?await api('channels',{part:'snippet,statistics,contentDetails',id:ids.join(','),maxResults:50}):[];
for(const c of cs){try{
 const o=S.channels[c.id]??={snaps:[]};o.name=c.snippet.title;const s=c.statistics;
 o.snaps=o.snaps.filter(x=>new Date(x.t).toDateString()!=new Date(now).toDateString());o.snaps.push({t:now,views:+s.viewCount,subs:s.hiddenSubscriberCount?null:+s.subscriberCount,count:+s.videoCount});
 const vs=await videos((await api('playlistItems',{part:'contentDetails',playlistId:c.contentDetails.relatedPlaylists.uploads,maxResults:50})).map(x=>x.contentDetails.videoId));
 for(const v of vs){const old=S.videos[v.id];let img=old?.img;
  if(v.img)try{const r=await fetch(v.img);if(r.ok){const b=Buffer.from(await r.arrayBuffer());img=`${v.id}-${crypto.createHash('sha256').update(b).digest('hex').slice(0,10)}.jpg`;if(img!=old?.img)await fs.writeFile(`${dir}/thumbs/${img}`,b)}}catch{}
  const base={id:v.id,ch:v.ch,cid:c.id,t:now};
  if(old&&old.title!=v.title)S.changes.push({...base,type:'title',old:old.title,new:v.title});
  if(old?.img&&img!=old.img)S.changes.push({...base,type:'thumb',old:old.img,new:img});
  S.videos[v.id]={title:v.title,img,cid:c.id,t:now}}
 for(const r of rules)if(r.kind=='channel'&&r.value==c.id)check(r,vs);
}catch(e){console.error(c.id,e.message)}}
for(const r of rules.filter(r=>r.kind=='keyword').slice(0,10))try{const f=await api('search',{part:'snippet',type:'video',q:r.value,order:'viewCount',maxResults:50,publishedAfter:new Date(now-7*DAY).toISOString()});check(r,await videos(f.map(x=>x.id.videoId).filter(Boolean)))}catch(e){console.error(r.value,e.message)}
S.events.push(...fresh);
for(const k in S.channels){S.channels[k].snaps=S.channels[k].snaps.filter(x=>x.t>cut);if(!ids.includes(k)||!S.channels[k].snaps.length)delete S.channels[k]}
for(const k in S.videos)if(S.videos[k].t<cut||!ids.includes(S.videos[k].cid))delete S.videos[k];
for(const k in S.fired)if(S.fired[k]<cut)delete S.fired[k];
S.changes=S.changes.filter(x=>x.t>cut&&ids.includes(x.cid));S.events=S.events.filter(x=>x.t>cut);
const shown=new Set(S.changes.filter(c=>c.type=='thumb').flatMap(c=>[c.old,c.new])),need=new Set([...shown,...Object.values(S.videos).map(v=>v.img)]);
for(const f of await fs.readdir(dir+'/thumbs'))if(!need.has(f))await fs.unlink(`${dir}/thumbs/${f}`);
await fs.writeFile(file,JSON.stringify(S));
await fs.rm('_site/data',{recursive:true,force:true});await fs.mkdir('_site/data/thumbs',{recursive:true});
await fs.writeFile('_site/data/data.json',JSON.stringify({updated:now,channels:S.channels,changes:S.changes,events:S.events}));
for(const f of shown)await fs.copyFile(`${dir}/thumbs/${f}`,`_site/data/thumbs/${f}`).catch(()=>{});
if(fresh.length&&process.env.GITHUB_TOKEN){const clean=s=>s.replace(/[@#<>\[\]`]/g,' ');const r=await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}/issues`,{method:'POST',headers:{authorization:'Bearer '+process.env.GITHUB_TOKEN,accept:'application/vnd.github+json'},body:JSON.stringify({title:`Parakh: ${fresh.length} naye alert`,body:fresh.slice(0,50).map(e=>`- ${e.why}: ${clean(e.title)} (${clean(e.ch)}) https://www.youtube.com/watch?v=${e.id}`).join('\n')})});if(!r.ok)console.error('Issue nahi bana:',r.status)}
console.log(`${cs.length} channels, ${fresh.length} naye alerts, ${S.changes.length} badlav`);
