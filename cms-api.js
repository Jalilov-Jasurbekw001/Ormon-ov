import {config} from './cms-config.js';
export const connected=Boolean(config.url&&config.key);
export const BUCKET='ormon-media';
let session=null;
const storageKey='ormon-admin-session-v1';
try{session=JSON.parse(sessionStorage.getItem(storageKey)||'null');}catch{}
function setSession(value){session=value;try{if(value)sessionStorage.setItem(storageKey,JSON.stringify(value));else sessionStorage.removeItem(storageKey);}catch{}}
async function request(path,{method='GET',body,token,headers={},signal}={}){
  if(!connected)throw new Error('Supabase hali ulanmagan.');
  const h={apikey:config.key,...headers};
  if(token)h.Authorization='Bearer '+token;
  if(body!==undefined&&! (body instanceof Blob)){h['Content-Type']='application/json';body=JSON.stringify(body);}
  const response=await fetch(config.url+path,{method,body,headers:h,signal});
  const raw=await response.text();let result=null;try{result=raw?JSON.parse(raw):null;}catch{result=raw;}
  if(!response.ok)throw new Error(result?.message||result?.msg||result?.error_description||'So‘rov bajarilmadi ('+response.status+').');
  return result;
}
function saveAuth(result){if(!result?.access_token||!result?.refresh_token)throw Error('Sessiya olinmadi.');setSession({...result,expires_at:Math.floor(Date.now()/1000)+(result.expires_in||3600)});}
export async function login(email,password){const data=await request('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password}});saveAuth(data);try{await verifyAdmin();}catch(e){await logout();throw e;}return session.user;}
async function accessToken(){
  if(!session?.access_token)throw Error('Qayta tizimga kiring.');
  if(session.expires_at<Math.floor(Date.now()/1000)+60){
    try{saveAuth(await request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:session.refresh_token}}));}catch(e){setSession(null);throw e;}
  }
  return session.access_token;
}
export async function verifyAdmin(){
  const token=await accessToken();
  const user=await request('/auth/v1/user',{token});
  const roles=await request('/rest/v1/ormon_admins?select=user_id&user_id=eq.'+encodeURIComponent(user.id),{token});
  if(!roles?.length)throw Error('Bu hisobga administrator ruxsati berilmagan.');
  return user;
}
export async function logout(){try{if(session?.access_token)await request('/auth/v1/logout',{method:'POST',token:session.access_token});}catch{}finally{setSession(null);}}
export async function getPublished(){if(!connected)return null;return (await request('/rest/v1/ormon_content?select=data,revision,updated_at&id=eq.published',{signal:AbortSignal.timeout(4500)}))?.[0]||null;}
export async function getAdminContent(){return await request('/rest/v1/ormon_content?select=id,data,revision,updated_at',{token:await accessToken()});}
export async function saveContent(id,data,revision){
  const result=await request('/rest/v1/ormon_content?id=eq.'+id+'&revision=eq.'+revision,{method:'PATCH',token:await accessToken(),headers:{Prefer:'return=representation'},body:{data,revision:revision+1,updated_at:new Date().toISOString()}});
  if(!result?.length)throw Error('Ma’lumot boshqa oynada o‘zgargan. Sahifani yangilang.');
  return result[0];
}
export const isImageFile=file=>['image/png','image/jpeg','image/webp','image/avif'].includes(file.type)&&file.size>0&&file.size<=8*1024*1024;
export async function uploadImage(file){
  if(!isImageFile(file))throw Error('PNG, JPG, WebP yoki AVIF (8 MB gacha) tanlang.');
  const ext={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/avif':'avif'}[file.type];
  const path=crypto.randomUUID()+'.'+ext;
  await request('/storage/v1/object/'+BUCKET+'/'+path,{method:'POST',token:await accessToken(),headers:{'Content-Type':file.type,'x-upsert':'false'},body:file});
  return config.url+'/storage/v1/object/public/'+BUCKET+'/'+path;
}
export async function listMedia(){
  const data=await request('/storage/v1/object/list/'+BUCKET,{method:'POST',token:await accessToken(),body:{prefix:'',limit:1000,offset:0,sortBy:{column:'created_at',order:'desc'}}});
  return data.filter(x=>x.id&&/^[a-z0-9-]+\.(png|jpg|webp|avif)$/.test(x.name)).map(x=>({name:x.name,url:config.url+'/storage/v1/object/public/'+BUCKET+'/'+x.name}));
}
