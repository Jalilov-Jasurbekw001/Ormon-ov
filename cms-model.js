import {fields} from './cms-fields.js';
import {translate} from './translations.js';
import * as initial from './content.js';
import {config} from './cms-config.js';
export {fields};
export const sections={settings:'Umumiy sozlamalar',header:'Yuqori menyu',home:'Bosh sahifa',stats:'Statistika',wildlife:'Hayvonot dunyosi',biotech:'Biotexnik tadbirlar',news:'Yangiliklar',work:'Bajarilgan ishlar',about:'Biz haqimizda',territory:'Hudud va xarita',transformation:'Oldin / keyin',nursery:'Ko‘chatxona',seasons:'Mavsumiy ishlar',team:'Jamoa',gallery:'Fotogalereya',contact:'Aloqa va e’lonlar',footer:'Pastki qism',interface:'Qidiruv va oynalar'};
export const collections={wildlife:{label:'Hayvonlar hisobi',group:'wildlife',keys:['name','latin','count','date','source','description','details','image','imageCredit']},biotech:{label:'Biotexnik tadbirlar',group:'biotech',keys:['name','date','category','description','details','image','imageCredit']},news:{label:'Yangiliklar',group:'news',keys:['name','date','category','description','details','image','imageCredit']},work:{label:'Bajarilgan ishlar',group:'work',keys:['name','date','category','description','details','image','imageCredit']},plants:{label:'Ko‘chatlar katalogi',group:'nursery',keys:['name','category','latin','purpose','form','description','details','stock','price','image','imageCredit']},seasons:{label:'Mavsumiy faoliyat',group:'seasons',keys:['name','period','description','details','image','imageCredit']},team:{label:'Xodimlar va jamoa',group:'team',keys:['name','category','description','details','image','imageCredit']},gallery:{label:'Galereya rasmlari',group:'gallery',keys:['name','category','description','image','imageCredit']},layers:{label:'Xarita qatlamlari',group:'territory',keys:['name','description','status']},siteSections:{label:'Qidiruv indekslari',group:'interface',keys:['name','description']},notices:{label:'E’lon va hisobotlar',group:'contact',keys:['name','description','image','imageCredit']}};
export const fieldLabels={count:'Taxminiy soni (bo‘sh qoldirish mumkin)',date:'Sana',source:'Hisob ma’lumotining manbasi',name:'Nomi / ism-sharifi',category:'Toifa / lavozim',latin:'Lotincha nomi',purpose:'Maqsad',form:'Turi',description:'Qisqa tavsif',details:'Batafsil ma’lumot',image:'Rasm',imageCredit:'Rasm izohi (masalan, namunaviy tasvir)',period:'Davr',status:'Holat',stock:'Zaxira',price:'Narx'};
export const localizedKeys=new Set(['name','category','purpose','form','description','details','period','status','imageCredit','stock','price','source']);
export function safeImage(value){
  if(typeof value!=='string')return '';
  if(/^assets\/[a-z0-9_-]+\.(webp|svg|png|jpg|jpeg|avif)$/i.test(value))return value;
  if(config.url&&value.startsWith(config.url+'/storage/v1/object/public/ormon-media/')&&/^[a-z0-9-]+\.(png|jpg|webp|avif)$/.test(value.split('/').pop()))return value;
  return '';
}
export function safeLink(value){try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:'';}catch{return '';}}
const imagePath=v=>v?(/^assets\//.test(v)?v:'assets/'+v+'.webp'):'';
export function defaults(){
  const values=Object.fromEntries(fields.map(f=>[f.id,f.kind==='text'?{uz:f.uz,ru:translate(f.uz,'ru')}:f.uz]));
  const data={};
  for(const key of Object.keys(collections)){
    const items=key==='notices'?Object.entries(initial.notices).map(([id,item])=>({...item,id})):(initial[key]||[]);
    data[key]=items.map((item,i)=>({...item,id:item.id||key+'-'+i,image:imagePath(item.image),imageCredit:item.image?'Namunaviy tasvir':'',ru:Object.fromEntries([...localizedKeys].map(k=>[k,translate(k==='imageCredit'?(item.image?'Namunaviy tasvir':''):(item[k]||''),'ru')]))}));
  }
  return {version:1,fields:values,collections:data};
}
export function mergeContent(input){
  const base=defaults();
  if(!input||input.version!==1||typeof input.fields!=='object'||typeof input.collections!=='object')return base;
  for(const field of fields){
    const val=input.fields?.[field.id];
    if(field.kind==='text'){if(val&&typeof val.uz==='string'&&typeof val.ru==='string')base.fields[field.id]={uz:val.uz,ru:val.ru};}
    else{const checked=(field.kind==='image'?safeImage:safeLink)(val);if(checked)base.fields[field.id]=checked;}
  }
  for(const key of Object.keys(collections)){
    if(!Array.isArray(input.collections?.[key]))continue;
    const list=input.collections[key].filter(i=>i&&typeof i.id==='string'&&typeof i.name==='string'&&i.name.length<=500).slice(0,1000);
    // System routes and notice identifiers must remain stable.
    if(key==='siteSections'||key==='notices'){
      base.collections[key]=base.collections[key].map(original=>({...original,...(list.find(i=>i.id===original.id)||{}),href:original.href,id:original.id}));continue;
    }
    base.collections[key]=list;
  }
  return base;
}
export function localizeCollection(data,key,lang){
  const list=data.collections[key].map(item=>{const copy={...item,uz:Object.fromEntries([...localizedKeys].map(k=>[k,item[k]||'']))};for(const k of localizedKeys){if(lang==='ru'&&typeof item.ru?.[k]==='string')copy[k]=item.ru[k];}copy.image=safeImage(item.image);return copy;});
  return key==='notices'?Object.fromEntries(list.map(i=>[i.id,i])):list;
}
export function applyContent(root,data,lang){
  const parts=new Map();
  for(const field of fields){
    const val=data.fields[field.id];
    if(field.id==='hero-background'){const url=safeImage(val);if(url)root.documentElement.style.setProperty('--hero-image','url("'+url+'")');continue;}
    const node=root.querySelector('[data-cms="'+field.selector+'"]');if(!node)continue;
    if(field.kind==='text'){
      const text=val?.[lang];if(typeof text!=='string')continue;
      if(/^t\d+$/.test(field.key)){if(!parts.has(node))parts.set(node,[...node.childNodes].filter(n=>n.nodeType===3&&n.nodeValue.trim()));const part=parts.get(node)[Number(field.key.slice(1))];if(part)part.nodeValue=part.nodeValue.replace(part.nodeValue.trim(),()=>text||' ');}
      else node.setAttribute(field.key,text);
    }else{const url=(field.kind==='image'?safeImage:safeLink)(val);if(url)node.setAttribute(field.key,url);}
  }
}
