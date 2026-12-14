const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws');
const srv=http.createServer((q,r)=>{let f=path.basename(q.url.split('?')[0])||'index.html';fs.readFile(path.join(__dirname,'public',f),(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':f.endsWith('html')?'text/html; charset=utf-8':'model/gltf-binary'});r.end(d)})});
const P=new Map();let n=0,game=null,timer=null;
const all=m=>{const s=JSON.stringify(m);for(const w of P.values())w.readyState==1&&w.send(s)};
function start(){timer=null;if(!P.size)return;const ids=[...P.keys()],monster=ids[Math.random()*ids.length|0];
 game={monster,map:1+(Math.random()*2|0),parts:{},ids:ids.length<2?[...ids,'bot']:ids,end:setTimeout(()=>over('Игроки выжили'),240000)};
 all({t:'start',monster,map:game.map,ids:game.ids})}
function over(text){if(!game)return;clearTimeout(game.end);game=null;all({t:'over',text});queue()}
function queue(){if(!game&&!timer&&P.size){timer=setTimeout(start,10000);all({t:'wait'})}}
function check(){if(game&&game.ids.every(i=>i===game.monster||(game.parts[i]||0)>=5))over('Монстр победил')}
new WebSocketServer({server:srv}).on('connection',w=>{const id=String(++n);P.set(id,w);w.send(JSON.stringify({t:'id',id}));queue();
 w.on('message',b=>{let m;try{m=JSON.parse(b)}catch{return}
  if(m.t==='pos')all({...m,id});
  if(m.t==='rip'&&game&&game.monster===id&&game.ids.includes(m.v)&&m.v!==id){const k=game.parts[m.v]||0;if(k<5){game.parts[m.v]=k+1;all({t:'rip',v:m.v,k});check()}}});
 w.on('close',()=>{P.delete(id);all({t:'left',id});if(game){if(game.monster===id)over('Монстр вышел');else{game.ids=game.ids.filter(i=>i!==id);check()}}})});
srv.listen(process.env.PORT||3000);
