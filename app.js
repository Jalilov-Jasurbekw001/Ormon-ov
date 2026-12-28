import { plants, seasons, team, gallery, layers, filterItems } from "./content.js";
const $ = id => document.getElementById(id);
const element = (tag, className, text) => {
  const node = document.createElement(tag);
  if(className) node.className = className;
  if(text !== undefined) node.textContent = text;
  return node;
};
const photo = (name, alt) => {
  const img = element("img"); img.src = "assets/"+name+".webp"; img.alt=alt; img.loading="lazy"; img.width=768; img.height=512; return img;
};
const dialog=$("detail-dialog");
let lastFocus;
function showDetail(item, type){
  lastFocus=document.activeElement;
  const area=$("dialog-content"); area.replaceChildren();
  if(item.image) area.append(photo(item.image,item.name+" — namunaviy tasvir"));
  const body=element("div","dialog-body");
  const heading=element("h2","",item.name); heading.id="dialog-title";
  body.append(heading,element("p","",item.details||item.description||"Namunaviy tasvir. Xo‘jalikning haqiqiy fotosurati emas."));
  if(type==="plant"){
    const link=element("a","btn primary","Ko‘chat haqida murojaat");link.href="#contact";
    link.addEventListener("click",()=>{dialog.close();$("contact-form").elements.subject.value="Ko‘chatlar haqida";$("contact-form").elements.message.value=item.name+" ko‘chati haqida ma’lumot olmoqchiman.";});
    body.append(link);
  }
  area.append(body);dialog.showModal();
}
dialog.querySelector(".dialog-close").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
dialog.addEventListener("close",()=>lastFocus?.focus());
function setupFilter(items, filterId, listId, render, searchId){
  let category="Barchasi";
  const bar=$(filterId),list=$(listId),search=searchId?$(searchId):null;
  function update(){
    const result=filterItems(items,category,search?.value);
    list.replaceChildren(...result.map(render));
    if(!result.length)list.append(element("p","empty","Hozircha mos natija topilmadi."));
  }
  for(const label of ["Barchasi",...new Set(items.map(item=>item.category))]){
    const button=element("button","filter",label);button.type="button";button.setAttribute("aria-pressed",String(label===category));
    button.addEventListener("click",()=>{category=label;bar.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));update();});
    bar.append(button);
  }
  search?.addEventListener("input",update);update();
}
setupFilter(plants,"plant-filters","plant-list",item=>{
  const article=element("article","item-card"), media=element("div","item-media");media.append(photo(item.image,item.name+" — namunaviy tasvir"),element("span","tag",item.category));article.append(media);
  const body=element("div","item-body");body.append(element("h3","",item.name),element("p","",item.description),element("span","small muted","Mavjudligi tasdiqlanadi"));
  const button=element("button","btn primary","Batafsil ↗");button.type="button";button.addEventListener("click",()=>showDetail(item,"plant"));body.append(button);article.append(body);return article;
},"plant-search");
$("season-list").append(...seasons.map(item=>{
  const card=element("article","season-card");card.append(photo(item.image,item.name),element("span","period",item.period),element("h3","",item.name),element("p","",item.description));return card;
}));
setupFilter(team,"team-filters","team-list",item=>{
  const card=element("article","team-card");card.append(element("span","avatar","♧"),element("h3","",item.name),element("p","",item.description));return card;
},"team-search");
setupFilter(gallery,"gallery-filters","gallery-list",item=>{
  const button=element("button","gallery-card");button.type="button";const caption=element("span","gallery-caption");caption.append(element("span","",item.name),element("span","","↗"));button.append(photo(item.image,item.name+" — namunaviy tasvir"),caption);button.addEventListener("click",()=>showDetail(item,"gallery"));return button;
});
layers.forEach((layer,index)=>{
  const button=element("button","layer",layer.name);button.type="button";button.setAttribute("aria-pressed",String(index===0));
  button.addEventListener("click",()=>{$("map-controls").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));$("map-title").textContent=layer.name;$("map-description").textContent=layer.description;document.querySelector(".map-art").dataset.layer=layer.shape;});
  $("map-controls").append(button);
});
$("compare-range").addEventListener("input",e=>$("compare").style.setProperty("--split",e.target.value+"%"));
const menu=$("menu"),nav=$("nav-links");
menu.addEventListener("click",()=>{const open=menu.getAttribute("aria-expanded")!=="true";menu.setAttribute("aria-expanded",String(open));nav.classList.toggle("open",open);});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{menu.setAttribute("aria-expanded","false");nav.classList.remove("open");}));
$("contact-form").addEventListener("submit",event=>{
  event.preventDefault();const data=new FormData(event.currentTarget);
  const message=["ELEKTRON MUROJAAT","F.I.Sh.: "+data.get("name"),"Telefon: "+data.get("phone"),"Mavzu: "+data.get("subject"),"",data.get("message"),"","Bu hujjat sayt orqali tayyorlangan, serverga yuborilmagan."].join("\n");
  const url=URL.createObjectURL(new Blob([message],{type:"text/plain;charset=utf-8"}));const a=element("a");a.href=url;a.download="murojaat.txt";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);$("form-status").textContent="Murojaat fayli tayyorlandi. Serverga yuborilmadi.";
});
$("year").textContent=String(new Date().getFullYear());
