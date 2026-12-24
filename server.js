const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto'),WebSocket=require('ws');
const PORT=process.env.PORT||8080,ROOT=path.join(__dirname,'public'),players=new Map();
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};

const server=http.createServer((req,res)=>{
  let p;
  try{p=decodeURIComponent(req.url.split('?')[0])}catch{res.writeHead(400);return res.end()}
  if(p==='/')p='/index.html';
  const f=path.join(ROOT,p);
  if(!f.startsWith(ROOT+path.sep)||p.includes('\0')){res.writeHead(403);return res.end()}
  fs.readFile(f,(e,d)=>{
    if(e){res.writeHead(404);return res.end('Not found')}
    res.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});
    res.end(f.endsWith('index.html')?d.toString().replace('<head>','<head><script src="/auth.js"></script>'):d);
  });
});

const wss=new WebSocket.Server({server,path:'/ws',maxPayload:2048});
function broadcast(data){const s=JSON.stringify(data);for(const c of wss.clients)if(c.readyState===WebSocket.OPEN)c.send(s)}
const list=()=>[...players.values()];
const clamp=v=>Math.max(-125,Math.min(125,Number(v)||0));
const text=(v,max,def='')=>(typeof v==='string'?v.trim().slice(0,max):'')||def;

wss.on('connection',ws=>{
  let player=null,count=0,windowStart=Date.now(),lastChat=0;
  ws.alive=true;
  ws.on('pong',()=>ws.alive=true);
  ws.on('error',()=>{});
  ws.on('message',raw=>{
    const now=Date.now();
    if(now-windowStart>1000){windowStart=now;count=0}
    if(++count>120)return;
    let m;try{m=JSON.parse(raw)}catch{return}
    if(!m||typeof m!=='object')return;
    if(m.type==='join'){
      if(player)return;
      let id=text(m.id,40)||crypto.randomUUID();
      if(players.has(id))id=crypto.randomUUID();
      player={id,name:text(m.name,20,'Jugador'),x:clamp(m.x),z:clamp(m.z)};
      players.set(id,player);
      ws.send(JSON.stringify({type:'welcome',count:players.size,players:list()}));
      broadcast({type:'state',players:list()});
      return;
    }
    if(!player)return;
    if(m.type==='move'){
      player.x=clamp(m.x);player.z=clamp(m.z);
      broadcast({type:'state',players:list()});
    }
    if(m.type==='chat'&&now-lastChat>=500){
      const t=text(m.text,180);
      if(t){lastChat=now;broadcast({type:'chat',name:player.name,text:t})}
    }
  });
  ws.on('close',()=>{if(player){players.delete(player.id);broadcast({type:'state',players:list()})}});
});

setInterval(()=>{for(const c of wss.clients){if(!c.alive){c.terminate();continue}c.alive=false;c.ping()}},30000);
server.listen(PORT,()=>console.log('NEXO LIFE PRO server listening on '+PORT));
