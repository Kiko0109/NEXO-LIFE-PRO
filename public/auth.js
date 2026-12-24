// Cuenta y guardado en la nube (Supabase). La clave publishable es pública por diseño.
(()=>{
const URL_='https://ouvetjpalpenvasotopg.supabase.co',KEY='sb_publishable_0oY6qWHZYq9zik36ku5pmw_ZCHiruo0';
const SAVE='nexo-life-pro-save',SES='nexo-session',PEND='nexo-cloud';
const get=(s,k)=>{try{return JSON.parse(s.getItem(k))}catch{return null}};
const pend=get(sessionStorage,PEND);
if(pend){localStorage.setItem(SAVE,JSON.stringify(pend));sessionStorage.removeItem(PEND)}
async function api(path,opt={},token){
  const r=await fetch(URL_+path,{...opt,headers:{apikey:KEY,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{}),...opt.headers}});
  const t=await r.text(),d=t?JSON.parse(t):null;
  if(!r.ok)throw new Error(d?.msg||d?.error_description||d?.message||'Error '+r.status);
  return d;
}
let session=get(localStorage,SES),ready=false;
const keep=s=>{session={access_token:s.access_token,refresh_token:s.refresh_token};localStorage.setItem(SES,JSON.stringify(session))};
const refresh=async()=>keep(await api('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:session.refresh_token})}));
async function upload(){
  const data=get(localStorage,SAVE);
  if(!session||!ready||!data)return;
  const send=()=>api('/rest/v1/nexo_saves?on_conflict=user_id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates'},body:JSON.stringify({data,updated_at:new Date().toISOString()})},session.access_token);
  try{await send()}catch{try{await refresh();await send()}catch(e){console.warn('No se pudo guardar en la nube',e)}}
}
async function login(email,password){
  keep(await api('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email,password})}));
  const rows=await api('/rest/v1/nexo_saves?select=data',{},session.access_token);
  if(rows[0])sessionStorage.setItem(PEND,JSON.stringify(rows[0].data));
  location.reload();
}
addEventListener('DOMContentLoaded',()=>{
  const b=document.createElement('button');
  b.textContent=session?'👤 Salir':'👤 Entrar';
  b.style.cssText='position:fixed;top:100px;left:10px;z-index:10';
  const box=document.createElement('div');
  box.style.cssText='display:none;position:fixed;inset:20% 8% auto;z-index:11;background:#0a1b29;color:#fff;padding:16px;border-radius:14px';
  box.innerHTML='<input type="email" placeholder="Correo"><input type="password" placeholder="Contraseña (mín. 6)"><button>Entrar</button> <button>Crear cuenta</button> <button>✕</button><p></p>';
  box.querySelectorAll('input').forEach(i=>{i.style.cssText='width:100%;padding:10px;margin:4px 0';i.onkeydown=e=>e.stopPropagation()});
  const [email,pass]=box.querySelectorAll('input'),[inBtn,upBtn,x]=box.querySelectorAll('button'),msg=box.querySelector('p');
  const run=async f=>{msg.textContent='Un momento...';try{await f()}catch(e){msg.textContent=e.message}};
  inBtn.onclick=()=>run(()=>login(email.value,pass.value));
  upBtn.onclick=()=>run(async()=>{await api('/auth/v1/signup',{method:'POST',body:JSON.stringify({email:email.value,password:pass.value})});msg.textContent='Cuenta creada. Confirma el correo que te llegó y luego pulsa Entrar.'});
  x.onclick=()=>box.style.display='none';
  b.onclick=async()=>{if(!session){box.style.display='block';return}await upload();localStorage.removeItem(SES);localStorage.removeItem(SAVE);session=null;ready=false;location.reload()};
  document.body.append(b,box);
  ready=true;
  setInterval(upload,10000);
});
})();
