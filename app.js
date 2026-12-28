import {initMotion,scrollToTarget,animateMenu} from "./motion.js";
import {validCount,validDate,latestFirst,population} from "./publications.js";
import { filterItems } from "./content.js";
import { getPublished } from "./cms-api.js";
import { defaults, mergeContent, localizeCollection, applyContent, safeImage } from "./cms-model.js";
import { icon, hydrateIcons } from "./icons.js";
import { translate, languageFrom, translateDocument } from "./translations.js";
let storedLanguage="uz";try{storedLanguage=localStorage.getItem("ormon-language")||"uz";}catch{}
const language=languageFrom(location.href,storedLanguage);
const t=text=>translate(text,language);
document.documentElement.lang=language;
translateDocument(document,language);
let cms=defaults();
try{const row=await getPublished();if(row){cms=mergeContent(row.data);applyContent(document,cms,language);}}catch(error){console.warn('CMS is unavailable; bundled content is shown.',error.message);}
const [plants,seasons,team,gallery,layers,siteSections,notices,wildlife,biotech,news,work]=['plants','seasons','team','gallery','layers','siteSections','notices','wildlife','biotech','news','work'].map(key=>localizeCollection(cms,key,language));
for(const btn of document.querySelectorAll("[data-lang]")){
  btn.setAttribute("aria-pressed",String(btn.dataset.lang===language));
  btn.addEventListener("click",()=>{if(btn.dataset.lang===language)return;try{localStorage.setItem("ormon-language",btn.dataset.lang);}catch{}const url=new URL(location.href);url.searchParams.set("lang",btn.dataset.lang);location.assign(url.href);});
}
try{localStorage.setItem("ormon-language",language);}catch{}
const $ = id => document.getElementById(id);
const element = (tag, className, text) => {
  const node = document.createElement(tag);
  if(className) node.className = className;
  if(text !== undefined) node.textContent = t(text);
  return node;
};
const photo = (name, alt) => {
  const img = element("img");img.src=safeImage(name)||"assets/landscape.webp";img.alt=t(alt);img.loading="lazy";img.decoding="async";img.width=768;img.height=432;return img;
};
const button = (label, className, handler, glyph) => {
  const b=element("button",className,label);b.type="button";if(glyph)b.append(icon(glyph));b.addEventListener("click",handler);return b;
};
hydrateIcons();
const dialog=$("detail-dialog"),searchDialog=$("site-search-dialog");
let lastFocus, galleryIndex=-1, closingForNavigation=false;
function plantSpecs(item){
  const dl=element("dl","plant-specs");
  for(const [label,value] of [["Turi",item.form],["Maqsad",item.purpose],["Zaxira",item.stock||"Tasdiqlanadi"],["Narx",item.price||"So‘rov asosida"]]){
    const group=element("div");group.append(element("dt","",label),element("dd","",value));dl.append(group);
  }
  return dl;
}
function updateMessageCount(){$("message-count").textContent=$("message-input").value.length+" / 2000";}
function inquire(item){
  if(dialog.open){closingForNavigation=true;dialog.close();}
  const form=$("contact-form");form.elements.subject.value="Ko‘chatlar haqida";
  form.elements.message.value=language==="ru"?"Прошу уточнить наличие, размер и стоимость саженцев: "+t(item.name)+".":item.name+" ko‘chati haqida: mavjudligi, o‘lchami va narxi bo‘yicha ma’lumot olmoqchiman.";
  updateMessageCount();scrollToTarget(document.getElementById("contact"));form.elements.name.focus({preventScroll:true});
}
function showDetail(item,type){
  if(!dialog.open) lastFocus=document.activeElement;
  const area=$("dialog-content");area.replaceChildren();
  if(item.image)area.append(photo(item.image,t(item.name)+(item.imageCredit?" — "+t(item.imageCredit):"")));
  const body=element("div","dialog-body");
  if(item.category)body.append(element("div","dialog-meta",t(item.category)+(item.latin?" · "+item.latin:"")));
  const heading=element("h2","",item.name);heading.id="dialog-title";
  body.append(heading,element("p","",item.details||item.description||item.imageCredit||""));
  if(['wildlife','biotech','news','work'].includes(type)){
    if(validDate(item.date))body.append(element("p","publication-meta",t(type==="wildlife"?"Hisob sanasi":"Sana")+": "+displayDate(item.date)));
    if(type==="wildlife"&&validCount(item.count)!==null)body.append(element("p","publication-meta",t("Taxminiy soni")+": "+numberFormat.format(validCount(item.count))));
    if(item.source)body.append(element("p","publication-meta",t("Manba")+": "+item.source));
    if(item.imageCredit)body.append(element("p","publication-meta",item.imageCredit));
  }
  if(type==="plant"){
    body.append(plantSpecs(item),button("So‘rov tayyorlash","btn primary",()=>inquire(item),"arrow"));
  }
  if(type==="gallery"){
    galleryIndex=gallery.indexOf(item);
    const nav=element("div","lightbox-nav");
    nav.append(button("‹ Oldingi","btn primary",()=>showDetail(gallery[(galleryIndex+gallery.length-1)%gallery.length],"gallery")),
      element("span","small muted",(galleryIndex+1)+" / "+gallery.length),
      button("Keyingi ›","btn primary",()=>showDetail(gallery[(galleryIndex+1)%gallery.length],"gallery")));
    body.append(nav);
  }else galleryIndex=-1;
  area.append(body);if(!dialog.open)dialog.showModal();
}
dialog.querySelector(".dialog-close").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
dialog.addEventListener("close",()=>{if(!closingForNavigation)lastFocus?.focus();closingForNavigation=false;galleryIndex=-1;});
dialog.addEventListener("keydown",e=>{if(galleryIndex<0)return;if(e.key==="ArrowRight")showDetail(gallery[(galleryIndex+1)%gallery.length],"gallery");if(e.key==="ArrowLeft")showDetail(gallery[(galleryIndex+gallery.length-1)%gallery.length],"gallery");});
const numberFormat=new Intl.NumberFormat(language==='ru'?'ru-RU':'uz-UZ');
const displayDate=value=>validDate(value)?new Intl.DateTimeFormat(language==='ru'?'ru-RU':'uz-UZ',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(value+'T00:00:00Z')):'';
const pop=population(wildlife);
$('wildlife-total').textContent=pop.total===null?'—':numberFormat.format(pop.total);
$('wildlife-summary').textContent=pop.total===null?t('Hozircha hisob kiritilmagan'):t('Hisobi kiritilgan turlar')+': '+pop.counted+' / '+pop.latest.length;
function publicationCard(item,type){
  const card=element('article','publication-card');
  if(item.image){const fig=element('figure','publication-image');fig.append(photo(item.image,item.name));if(item.imageCredit)fig.append(element('figcaption','',item.imageCredit));card.append(fig);}
  const body=element('div','publication-body');
  const meta=[item.category,displayDate(item.date)].filter(Boolean).join(' · ');
  if(meta)body.append(element('span','publication-meta',meta));
  body.append(element('h3','',item.name));
  if(type==='wildlife'){
    if(item.latin)body.append(element('p','latin',item.latin));
    const count=validCount(item.count);
    body.append(element('strong','species-count',count===null?'—':numberFormat.format(count)),element('span','publication-meta',count===null?'Hozircha hisob kiritilmagan':'Taxminiy soni'));
    if(item.source)body.append(element('p','publication-meta',t('Manba')+': '+item.source));
  }
  if(item.description)body.append(element('p','',item.description));
  if(item.details||item.description||item.image||type==='wildlife')body.append(button('Batafsil','text-button publication-link',()=>showDetail(item,type),'arrow'));
  card.append(body);return card;
}
for(const [key,items] of [['wildlife',pop.latest],['biotech',latestFirst(biotech)],['news',latestFirst(news)],['work',latestFirst(work)]]){
  $(key+'-list').replaceChildren(...items.map(item=>publicationCard(item,key)));
  $(key+'-empty').hidden=items.length>0;
}

function setupFilter(items,filterId,listId,render,searchId,resultId){
  let category="Barchasi";
  const bar=$(filterId),list=$(listId),search=searchId?$(searchId):null,resultCount=$(resultId);
  function update(){
    const result=filterItems(items,category,search?.value,t);
    list.replaceChildren(...result.map(render));
    if(resultCount)resultCount.textContent=result.length+" / "+items.length+" "+t("ta natija");
    if(!result.length){const empty=element("div","empty");empty.append(element("p","","Mos natija topilmadi."),button("Filtrni tozalash","text-button",()=>{category="Barchasi";if(search)search.value="";bar.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.textContent===t(category))));update();}));list.append(empty);}
  }
  for(const label of ["Barchasi",...new Set(items.map(item=>item.category))]){
    const b=button(label,"filter",()=>{category=label;bar.querySelectorAll("button").forEach(btn=>btn.setAttribute("aria-pressed",String(btn===b)));update();});
    b.setAttribute("aria-pressed",String(label===category));bar.append(b);
  }
  search?.addEventListener("input",update);update();
}
setupFilter(plants,"plant-filters","plant-list",item=>{
  const article=element("article","item-card"),media=element("div","item-media");
  media.append(photo(item.image,t(item.name)+(item.imageCredit?" — "+t(item.imageCredit):"")),element("span","tag",item.category));article.append(media);
  const body=element("div","item-body"),heading=element("div","item-title");
  heading.append(element("h3","",item.name),element("span","plant-latin",item.latin));
  body.append(heading,element("p","",item.description),plantSpecs(item));
  const actions=element("div","item-actions");
  actions.append(button("Batafsil","text-button",()=>showDetail(item,"plant"),"arrow"),button("So‘rov tayyorlash","btn primary",()=>inquire(item),"arrow"));
  body.append(actions);article.append(body);return article;
},"plant-search","plant-result");
$("season-list").append(...seasons.map(item=>{
  const card=element("article","season-card");card.append(photo(item.image,t(item.name)+(item.imageCredit?" — "+t(item.imageCredit):"")),element("span","period",item.period),element("h3","",item.name),element("p","",item.description));return card;
}));
setupFilter(team,"team-filters","team-list",item=>{
  const card=element("article","team-card"),avatar=element("span","avatar");if(item.image)avatar.append(photo(item.image,t(item.name)));else avatar.append(icon("user"));
  card.append(avatar,element("span","team-category",item.category),element("h3","",item.name),element("p","",item.description));
  const footer=element("div","team-card-footer");footer.append(element("span","","Ish yo‘nalishi"),button("Batafsil","",()=>showDetail(item,"team"),"arrow"));card.append(footer);return card;
},"team-search","team-result");
setupFilter(gallery,"gallery-filters","gallery-list",item=>{
  const b=button("","gallery-card",()=>showDetail(item,"gallery")),caption=element("span","gallery-caption"),labels=element("span");
  labels.append(element("span","",item.name),element("small","gallery-category",item.category));caption.append(labels,icon("expand"));b.append(photo(item.image,t(item.name)+(item.imageCredit?" — "+t(item.imageCredit):"")),caption);return b;
},null,"gallery-result");
layers.forEach((layer,index)=>{
  const b=button("","layer",()=>{$("map-controls").querySelectorAll("button").forEach(btn=>btn.setAttribute("aria-pressed",String(btn===b)));$("map-title").textContent=t(layer.name);$("map-description").textContent=t(layer.description);});
  b.append(icon(layer.icon),element("span","",layer.name),element("span","layer-status",layer.status));b.setAttribute("aria-pressed",String(index===0));$("map-controls").append(b);
});
const mapExpand=$("map-expand"),mapView=document.querySelector(".map-view");
function expandMap(expanded){
  mapView.classList.toggle("expanded",expanded);mapExpand.replaceChildren(icon(expanded?"check":"expand"),document.createTextNode(" "+t(expanded?"Yopish":"Kengaytirish")));
  mapExpand.setAttribute("aria-label",t(expanded?"Xaritani yopish":"Xaritani kengaytirish"));mapExpand.setAttribute("aria-expanded",String(expanded));mapExpand.focus();
}
mapExpand.addEventListener("click",()=>expandMap(!mapView.classList.contains("expanded")));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&mapView.classList.contains("expanded"))expandMap(false);});
$("compare-range").addEventListener("input",e=>$("compare").style.setProperty("--split",e.target.value+"%"));
$("compare-reset").addEventListener("click",()=>{$("compare-range").value="50";$("compare").style.setProperty("--split","50%");});
const menu=$("menu"),nav=$("nav-links");
function closeMenu(){if(!nav.classList.contains("open"))return;menu.setAttribute("aria-expanded","false");nav.classList.remove("open");animateMenu(nav,false);}
menu.addEventListener("click",()=>{const open=menu.getAttribute("aria-expanded")!=="true";menu.setAttribute("aria-expanded",String(open));nav.classList.toggle("open",open);animateMenu(nav,open);});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",closeMenu));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&nav.classList.contains("open")){closeMenu();menu.focus();}});
document.addEventListener("click",e=>{if(nav.classList.contains("open")&&!nav.contains(e.target)&&!menu.contains(e.target))closeMenu();});
const navLinks=[...nav.querySelectorAll("a")],navSections=navLinks.map(a=>document.querySelector(a.getAttribute("href"))).filter(Boolean);
function trackScroll(){
  const marker=window.scrollY+(document.querySelector("header")?.offsetHeight||110)+52;let current=navSections[0];
  for(const section of navSections){if(section.offsetTop<=marker)current=section;}
  navLinks.forEach(a=>{if(a.getAttribute("href")==="#"+current.id)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current");});
  $("back-to-top").classList.toggle("visible",window.scrollY>550);
}
let ticking=false;window.addEventListener("scroll",()=>{if(!ticking){ticking=true;requestAnimationFrame(()=>{trackScroll();ticking=false;});}},{passive:true});trackScroll();
$("back-to-top").addEventListener("click",()=>scrollToTarget(0));
function setupPreference(id,className){
  const b=$(id);
  let active=false;try{active=localStorage.getItem("ormon-"+className)==="1";}catch{}
  function apply(){document.documentElement.classList.toggle(className,active);b.setAttribute("aria-pressed",String(active));}
  b.addEventListener("click",()=>{active=!active;apply();try{localStorage.setItem("ormon-"+className,active?"1":"0");}catch{}});apply();
}
setupPreference("font-toggle","large-text");setupPreference("contrast-toggle","high-contrast");
const siteSearch=$("site-search-input");
function updateSiteSearch(){
  const entries=[...siteSections,...plants.map(item=>({...item,plant:item})),...[[wildlife,"#wildlife"],[biotech,"#biotech"],[news,"#news"],[work,"#work"]].flatMap(([items,href])=>items.map(item=>({...item,href})))];
  const matches=filterItems(entries,"Barchasi",siteSearch.value,t);
  const results=$("site-search-results");results.replaceChildren();
  for(const item of matches){
    const b=button("","search-result",()=>{searchDialog.close();if(item.plant){showDetail(item.plant,"plant");}else scrollToTarget(document.querySelector(item.href));});
    const label=element("div");label.append(element("strong","",item.name),element("small","",item.description));b.append(label,icon("arrow"));results.append(b);
  }
  if(!matches.length)results.append(element("p","empty","Qidiruv bo‘yicha natija topilmadi."));
}
$("site-search-button").addEventListener("click",()=>{closeMenu();siteSearch.value="";updateSiteSearch();searchDialog.showModal();siteSearch.focus();});
searchDialog.querySelector(".dialog-close").addEventListener("click",()=>searchDialog.close());
searchDialog.addEventListener("click",e=>{if(e.target===searchDialog)searchDialog.close();});
siteSearch.addEventListener("input",updateSiteSearch);
document.querySelectorAll("[data-notice]").forEach(b=>b.addEventListener("click",()=>showDetail(notices[b.dataset.notice],"notice")));
$("message-input").addEventListener("input",updateMessageCount);
$("contact-form").addEventListener("submit",event=>{
  event.preventDefault();const data=new FormData(event.currentTarget);
  const message=[t("ELEKTRON MUROJAAT"),t("F.I.Sh.:")+" "+data.get("name"),t("Telefon:")+" "+data.get("phone"),t("Mavzu:")+" "+t(data.get("subject")),"",data.get("message"),"",t("Bu hujjat sayt orqali tayyorlangan, serverga yuborilmagan.")].join("\n");
  const url=URL.createObjectURL(new Blob([message],{type:"text/plain;charset=utf-8"}));const a=element("a");a.href=url;a.download=language==="ru"?"obrashchenie.txt":"murojaat.txt";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);$("form-status").textContent=t("Murojaat fayli tayyorlandi. Serverga yuborilmadi.");
});
$("year").textContent=String(new Date().getFullYear());

initMotion();
