import test from 'node:test';
import assert from 'node:assert/strict';
import {login,logout,getPublished,checkDatabase,getAdminContent,saveContent,uploadImage,listMedia} from '../cms-api.js';

const auth={access_token:'mock-access',refresh_token:'mock-refresh',expires_in:3600,user:{id:'mock-id',email:'admin@example.test'}};
const response=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json'}});
test('CMS API: public read, authorization, draft/publish, conflicts, media upload/list and logout',async()=>{
 const original=globalThis.fetch;
 let allowed=true,revision=1;const seen=[];const data={version:1,fields:{},collections:{}};
 globalThis.fetch=async(url,opt={})=>{
  const u=new URL(url);seen.push({url:u.pathname,method:opt.method,headers:opt.headers,body:opt.body});
  if(u.pathname==='/auth/v1/token')return response(auth);
  if(u.pathname==='/auth/v1/user')return response(auth.user);
  if(u.pathname==='/auth/v1/logout')return response({});
  if(u.pathname==='/rest/v1/ormon_admins')return response(allowed?[{user_id:'mock-id'}]:[]);
  if(u.pathname==='/rest/v1/ormon_content'){
   if(opt.method==='PATCH'){
    assert.equal(opt.headers.Authorization,'Bearer mock-access');
    assert.equal(opt.headers.Prefer,'return=representation');
    const payload=JSON.parse(opt.body);
    if(u.searchParams.get('revision')!==('eq.'+revision))return response([]);
    revision++;assert.equal(payload.revision,revision);
    return response([{id:u.searchParams.get('id').slice(3),revision,data:payload.data}]);
   }
   if(u.searchParams.get('id')==='eq.published')return response([{id:'published',revision,data}]);
   return response([{id:'draft',revision,data},{id:'published',revision,data}]);
  }
  if(u.pathname==='/storage/v1/object/list/ormon-media')return response([{id:'x',name:'abcdef-1234.webp'},{id:'z',name:'not-allowed.svg'}]);
  if(u.pathname.startsWith('/storage/v1/object/ormon-media/')){assert.equal(opt.headers['Content-Type'],'image/webp');assert.equal(opt.headers['x-upsert'],'false');assert.ok(opt.body instanceof Blob);return response({Key:'mock'});}
  throw Error('Unexpected route: '+u.pathname);
 };
 try{
  assert.equal((await checkDatabase()).id,'published');
  assert.deepEqual((await getPublished()).data,data);
  assert.equal(seen[0].headers.Authorization,undefined);
  allowed=false;await assert.rejects(login('other@example.test','mock-password'),/ruxsati berilmagan/);
  await assert.rejects(getAdminContent(),/Qayta tizimga kiring/);
  allowed=true;assert.equal((await login('admin@example.test','mock-password')).email,auth.user.email);
  assert.equal((await getAdminContent()).length,2);
  assert.equal((await saveContent('draft',data,1)).revision,2);
  assert.equal((await saveContent('published',data,2)).revision,3);
  await assert.rejects(saveContent('published',data,1),/boshqa oynada/);
  await assert.rejects(saveContent('other',data,3),/noto‘g‘ri/);
  const url=await uploadImage(new Blob(['mock'],{type:'image/webp'}));assert.match(url,/\/storage\/v1\/object\/public\/ormon-media\/[a-f0-9-]+\.webp$/);
  await assert.rejects(uploadImage(new Blob(['mock'],{type:'image/svg+xml'})),/8 MB/);
  assert.equal((await listMedia()).length,1);
  await logout();await assert.rejects(getAdminContent(),/Qayta tizimga kiring/);
 }finally{globalThis.fetch=original;}
});
test('CMS missing schema displays actionable error',async()=>{
 const original=globalThis.fetch;
 globalThis.fetch=async()=>response({code:'PGRST205',message:'Could not find the table'},404);
 try{await assert.rejects(checkDatabase(),/setup.sql/);await assert.rejects(getPublished(),/CMS jadvali topilmadi/);}
 finally{globalThis.fetch=original;}
});
