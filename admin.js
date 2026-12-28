import {validCount,validDate} from './publications.js';
import {connected,login,logout,verifyAdmin,checkDatabase,getAdminContent,saveContent,uploadImage,listMedia} from './cms-api.js';
import {defaults,mergeContent,fields,sections,collections,fieldLabels,localizedKeys,safeImage,safeLink} from './cms-model.js';
const $=id=>document.getElementById(id);
const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const btn=(label,fn,cls='secondary')=>{const b=make('button',cls,label);b.type='button';b.addEventListener('click',fn);return b;};
let account=null,working=defaults(),rows={},dirty=false,active='overview',busy=false,selectMedia=null,mediaCache=null;
const defaultAssets=['wildlife','hero','team','landscape','planting','nursery','compare-before','compare-after','desert','desert-trees'].map(x=>({url:'assets/'+x+'.webp',name:x+'.webp'}));defaultAssets.push({name:'favicon.svg',url:'assets/favicon.svg'},{name:'O‘zbekiston davlat gerbi',url:'assets/uzbekistan-emblem.png'});
const nav=[['overview','▦','Umumiy ko‘rinish'],...Object.entries(sections).map(([id,label],i)=>[id,['⚙','☷','⌂','▥','◉','◈','▤','✓','◉','⌖','◐','♧','◴','♙','▧','✉','▤','⌕'][i]||'▤',label]),['media','▧','Media kutubxonasi']];
const markDirty=()=>{dirty=true;updateButtons();};
function notice(text,error=false){$('notice').hidden=!text;$('notice').textContent=text;$('notice').classList.toggle('error',error);}
function updateButtons(){$('save-draft').disabled=busy||!dirty;$('publish').disabled=busy;$('save-draft').textContent=dirty?'Qoralamani saqlash •':'Qoralamani saqlash';}
function setBusy(value){busy=value;$('editor').inert=value;$('navigation').inert=value;updateButtons();}
function fieldInput(value,onInput,long=false){const input=make(long?'textarea':'input');if(!long)input.type='text';input.value=value??'';input.maxLength=long?6000:500;input.addEventListener('input',()=>{onInput(input.value);markDirty();});return input;}
function textField(title,uz,ru,onChange,original=''){
 const wrapper=make('div','field'),heading=make('div','field-title',title);if(original)heading.append(make('small','',original.length>110?original.slice(0,110)+'…':original));wrapper.append(heading);
 const cols=make('div','bilingual');for(const [lang,label,value] of [['uz','UZ · O‘zbekcha',uz],['ru','RU · Русский',ru]]){const l=make('label');l.append(make('span','',label),fieldInput(value,v=>onChange(lang,v),(original||uz||ru||'').length>70||title.includes('tavsif')||title.includes('ma’lumot')));cols.append(l);}wrapper.append(cols);return wrapper;
}
function singleField(title,value,onChange,type='text'){
 const wrapper=make('div','field');const l=make('label','',title);const input=fieldInput(value,onChange);if(type!=='text')input.type=type;if(type==='number'){input.min='0';input.max='1000000000';input.step='1';}l.append(input);wrapper.append(l);return wrapper;
}
function imageField(title,value,apply,optional=false){
 const wrap=make('div','field');wrap.append(make('div','field-title',title));const line=make('div','image-field');
 const img=make('img');img.alt='Rasm ko‘rinishi';const refresh=url=>{img.hidden=!safeImage(url);if(!img.hidden)img.src=safeImage(url);status.textContent=url?url.split('/').pop():'Rasm tanlanmagan';};
 const status=make('small');line.append(img,btn('Rasm tanlash',()=>openMedia(url=>{apply(url);refresh(url);markDirty();})));if(optional)line.append(btn('Olib tashlash',()=>{apply('');refresh('');markDirty();}));line.append(status);wrap.append(line);refresh(value);return wrap;
}
function panel(title,subtitle){const wrap=make('article','panel'),head=make('div','panel-head'),left=make('div');left.append(make('h2','',title),make('p','',subtitle));head.append(left);wrap.append(head);return {wrap,head};}
function renderOverview(){
 const grid=make('div','overview-grid');for(const [icon,num,label] of [['▤',fields.length,'Boshqariladigan sayt maydonlari'],['◉',working.collections.wildlife.length,'Hayvonot dunyosi yozuvlari'],['▤',working.collections.news.length,'Yangiliklar'],['✓',working.collections.work.length,'Bajarilgan ishlar'],['◈',working.collections.biotech.length,'Biotexnik tadbirlar'],['♙',working.collections.team.length,'Jamoa katalogidagi yozuvlar'],['♧',working.collections.plants.length,'Ko‘chat katalogidagi yozuvlar'],['▧',working.collections.gallery.length,'Galereya yozuvlari'],['◐',working.collections.seasons.length,'Mavsumiy faoliyat'],['↗',rows.published?.revision??0,'Nashr versiyasi']]){const card=make('article','metric');card.append(make('div','metric-icon',icon),make('strong','',num),make('p','',label));grid.append(card);}$('editor').append(grid);
 const {wrap}=panel('Nashr holati','O‘zgarishlarni qoralamada saqlang yoki barcha bo‘limlarni birgalikda nashr qiling.');for(const [label,value] of [['Oxirgi nashr',rows.published?.updated_at?new Date(rows.published.updated_at).toLocaleString('uz-UZ'):'—'],['Qoralama versiyasi',rows.draft?.revision??'—'],['Ulanish','Supabase · faol'],['Kirish','Ruxsat berilgan administrator']]){const line=make('div','summary-line');line.append(make('span','',label),make('strong','',value));wrap.append(line);}$('editor').append(wrap);
 const links=panel('Bo‘limlar','Kerakli sahifa qismini tanlang.');const list=make('div','section-links');for(const [id,label] of Object.entries(sections))list.append(btn(label+' →',()=>navigate(id)));links.wrap.append(list);$('editor').append(links.wrap);
}
function renderFields(group){
 const list=fields.filter(f=>f.group===group);if(!list.length)return;
 const {wrap,head}=panel('Sahifa matnlari va rasmlari',list.length+' ta sozlanadigan maydon');const search=make('input','search');search.type='search';search.placeholder='Matn yoki maydon qidirish';search.setAttribute('aria-label','Maydonlarni qidirish');head.append(search);
 const content=make('div');wrap.append(content);
 for(const f of list){let node;const current=working.fields[f.id];if(f.kind==='text'){const kind=f.key.startsWith('t')?'Matn':({'alt':'Rasm tavsifi','placeholder':'Maydon ko‘rsatmasi','aria-label':'Element nomi','title':'Sarlavha','content':'Sahifa tavsifi'}[f.key]||f.key);node=textField(kind,current.uz,current.ru,(lang,v)=>working.fields[f.id][lang]=v,f.uz);}
 else if(f.kind==='image')node=imageField(f.id==='hero-background'?'Bosh sahifa fon rasmi':'Rasm · '+f.uz,current,url=>working.fields[f.id]=url);
 else node=singleField('Havola',current,v=>working.fields[f.id]=v,'url');
 node.dataset.search=(f.uz+' '+(f.kind==='text'?current.uz+' '+current.ru:current)).toLowerCase();content.append(node);
 }
 search.addEventListener('input',()=>{for(const node of content.children)node.hidden=!node.dataset.search.includes(search.value.toLowerCase());});$('editor').append(wrap);
}
function renderCollection(key){
 const cfg=collections[key],items=working.collections[key],canAdd=!['siteSections','notices','layers'].includes(key);
 const {wrap,head}=panel(cfg.label,items.length+' ta yozuv · o‘zbek va rus tilida');
 if(canAdd)head.append(btn('+ Yangi yozuv',()=>{const row={id:crypto.randomUUID(),name:'',ru:{}};for(const k of cfg.keys){row[k]='';if(localizedKeys.has(k))row.ru[k]='';}items.push(row);markDirty();renderEditor();const details=$('editor').querySelector('[data-item="'+row.id+'"]');if(details){details.open=true;details.scrollIntoView({block:'center'});details.querySelector('input,textarea')?.focus();}},'primary'));
 const list=make('div','collection-list');
 items.forEach((item,index)=>{
 const detail=make('details','collection-card');detail.dataset.item=item.id;const summary=make('summary');if(safeImage(item.image)){const im=make('img');im.src=safeImage(item.image);im.alt='';summary.append(im);}const name=make('span','',item.name||'Yangi yozuv');summary.append(name);detail.append(summary);
 const body=make('div','collection-fields');item.ru??={};for(const field of cfg.keys){if(field==='image'){body.append(imageField('Rasm',item.image,url=>item.image=url,true));continue;}if(localizedKeys.has(field)){body.append(textField(fieldLabels[field],item[field]||'',item.ru[field]||'',(lang,value)=>{if(lang==='uz'){item[field]=value;if(field==='name')name.textContent=value||'Yangi yozuv';}else item.ru[field]=value;}));}
 else body.append(singleField(fieldLabels[field]||field,item[field],v=>item[field]=v,field==='count'?'number':field==='date'?'date':'text'));}
 if(canAdd){const actions=make('div','item-actions');const up=btn('↑ Yuqoriga',()=>{[items[index-1],items[index]]=[items[index],items[index-1]];markDirty();renderEditor();});up.disabled=index===0;const down=btn('↓ Pastga',()=>{[items[index+1],items[index]]=[items[index],items[index+1]];markDirty();renderEditor();});down.disabled=index===items.length-1;actions.append(up,down,btn('O‘chirish',()=>{if(confirm('Ushbu yozuvni o‘chirasizmi?')){items.splice(index,1);markDirty();renderEditor();}},'secondary danger'));body.append(actions);}
 detail.append(body);list.append(detail);
 });
 if(!items.length)list.append(make('p','empty','Hozircha yozuv yo‘q.'));wrap.append(list);$('editor').append(wrap);
}
async function renderMediaGrid(container,choose){
 container.replaceChildren(make('p','empty','Rasmlar yuklanmoqda…'));
 try{mediaCache=mediaCache||await listMedia();container.replaceChildren();for(const asset of [...mediaCache,...defaultAssets]){const b=btn('',()=>choose?choose(asset.url):navigator.clipboard.writeText(new URL(asset.url,location.href).href).then(()=>notice('Rasm havolasi nusxalandi.')).catch(()=>notice('Havolani nusxalab bo‘lmadi.',true)));const im=make('img');im.src=asset.url;im.alt=asset.name;im.loading='lazy';b.append(im,make('span','',asset.name));container.append(b);}}catch(e){container.replaceChildren(make('p','empty',e.message));}
}
function openMedia(callback){selectMedia=callback;$('media-status').textContent='';$('upload-file').value='';$('media-dialog').showModal();renderMediaGrid($('media-grid'),url=>{selectMedia?.(url);$('media-dialog').close();});}
$('close-media').addEventListener('click',()=>$('media-dialog').close());
$('upload-file').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;$('upload-file').disabled=true;$('media-status').textContent='Yuklanmoqda…';try{const url=await uploadImage(file);mediaCache=null;$('media-status').textContent='Rasm muvaffaqiyatli yuklandi.';if(selectMedia){selectMedia(url);$('media-dialog').close();}else{renderMediaGrid($('media-grid'));if(active==='media')renderEditor();}}catch(error){$('media-status').textContent=error.message;}finally{$('upload-file').disabled=false;e.target.value='';}});
function renderEditor(){
 $('editor').replaceChildren();if(active==='overview'){renderOverview();return;}if(active==='media'){const {wrap,head}=panel('Media kutubxonasi','Rasmlarni yuklang va sayt maydonlariga tanlang. Havolani nusxalash uchun rasmni bosing.');head.append(btn('+ Rasm yuklash',()=>openMedia(null),'primary'));const grid=make('div','media-grid');wrap.append(grid);$('editor').append(wrap);renderMediaGrid(grid);return;}
 const priority=['wildlife','biotech','news','work'].includes(active);if(!priority)renderFields(active);for(const [key,cfg] of Object.entries(collections))if(cfg.group===active)renderCollection(key);if(priority)renderFields(active);
}
function navigate(id){
 active=id;const label=nav.find(n=>n[0]===id)?.[2]||'Umumiy ko‘rinish';$('page-title').textContent=label;$('breadcrumb').textContent=label;$('page-description').textContent=id==='overview'?'Sayt ma’lumotlarini boshqaring va nashr qiling.':id==='media'?'Sayt rasmlarini boshqarish.':'Matn va rasmlarni yangilang, so‘ng qoralamani saqlang yoki nashr qiling.';for(const b of $('navigation').children){b.classList.toggle('active',b.dataset.page===id);b.setAttribute('aria-current',b.dataset.page===id?'page':'false');}document.querySelector('.sidebar').classList.remove('open');$('sidebar-toggle').setAttribute('aria-expanded','false');renderEditor();window.scrollTo({top:0});
}
for(const [id,icon,label] of nav){const b=btn('',()=>navigate(id));b.dataset.page=id;b.append(make('span','ico',icon),make('span','',label));$('navigation').append(b);}
$('sidebar-toggle').addEventListener('click',()=>{const opened=document.querySelector('.sidebar').classList.toggle('open');$('sidebar-toggle').setAttribute('aria-expanded',String(opened));});
function validate(){
 for(const f of fields){const val=working.fields[f.id];if(f.kind==='url'&&!safeLink(val))throw Error('Havolalar HTTPS bo‘lishi kerak: '+f.uz);}
 for(const [key,items] of Object.entries(working.collections))for(const item of items){if(!item.name?.trim()||!item.ru?.name?.trim())throw Error(collections[key].label+': nomini ikkala tilda kiriting.');if(['biotech','news','work'].includes(key)&&!validDate(item.date))throw Error(collections[key].label+': haqiqiy sanani kiriting.');if(key==='wildlife'){if(item.count!==''&&item.count!=null&&validCount(item.count)===null)throw Error('Hayvonlar soni manfiy bo‘lmagan butun raqam bo‘lishi kerak.');if(validCount(item.count)!==null&&(!validDate(item.date)||!item.source?.trim()||!item.ru?.source?.trim()))throw Error('Hayvonlar soni kiritilsa, hisob sanasi va manbasini ikkala tilda kiriting.');}}
}
async function save(publish){
 if(busy)return;
 try{validate();}catch(e){notice(e.message,true);return;}
 if(publish&&!confirm('Barcha saqlangan va joriy o‘zgarishlar saytga chiqarilsinmi?'))return;
 const snapshot=structuredClone(working);setBusy(true);notice('Saqlanmoqda…');
 try{
   if(dirty){rows.draft=await saveContent('draft',snapshot,rows.draft.revision);dirty=false;}
   if(publish){rows.published=await saveContent('published',snapshot,rows.published.revision);}
   notice(publish?'Muvaffaqiyatli nashr qilindi. Yangilangan saytni oching.':'Qoralama saqlandi.');if(active==='overview')renderEditor();
 }catch(e){notice(e.message,true);}finally{setBusy(false);}
}
$('save-draft').addEventListener('click',()=>save(false));$('publish').addEventListener('click',()=>save(true));
async function start(user){
 account=user;const data=await getAdminContent();rows=Object.fromEntries(data.map(r=>[r.id,r]));if(!rows.draft||!rows.published)throw Error('CMS bazasi tayyorlanmagan.');working=mergeContent(rows.draft.data||rows.published.data);dirty=false;mediaCache=null;$('account').textContent=user.email||'Administrator';$('login').hidden=true;$('dashboard').hidden=false;updateButtons();navigate('overview');
}
$('login-form').addEventListener('submit',async e=>{e.preventDefault();const submit=e.target.querySelector('button');submit.disabled=true;$('login-status').textContent='Tekshirilmoqda…';try{const user=await login(e.target.elements.email.value,e.target.elements.password.value);e.target.elements.password.value='';await start(user);}catch(error){await logout();$('login-status').textContent=error.message;}finally{submit.disabled=false;}});
$('logout').addEventListener('click',async()=>{if(dirty&&!confirm('Saqlanmagan o‘zgarishlar yo‘qolishi mumkin. Chiqasizmi?'))return;await logout();location.reload();});
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
if(!connected){$('login-status').textContent='Supabase ulanishi hali sozlanmagan.';$('login-form').querySelector('button').disabled=true;}
else{
  try{await start(await verifyAdmin());}catch(e){await logout();}
  if(!$('login').hidden){
    try{await checkDatabase();}catch(error){$('login-status').textContent=error.message;}
  }
}
