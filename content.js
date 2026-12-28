export const plants = [
  {name:"Saksovul",category:"Cho‘l o‘simliklari",image:"desert-trees",description:"Qurg‘oqchil muhitga moslashgan cho‘l o‘simligi.",details:"Cho‘l hududlarida tuproqni mustahkamlash va yashil qoplamni shakllantirishda foydalaniladigan o‘simlik."},
  {name:"Qayrag‘och",category:"Manzarali daraxtlar",image:"nursery",description:"Ko‘kalamzorlashtirish uchun manzarali daraxt.",details:"Ko‘chatning aniq navi, o‘lchami va mavjudligi xo‘jalik tomonidan tasdiqlanadi."},
  {name:"Jiyda",category:"Manzarali daraxtlar",image:"planting",description:"Mahalliy sharoitga moslashuvchi daraxt.",details:"Ko‘kalamzorlashtirish va yashil hududlar yaratishda ko‘rib chiqiladigan turlardan biri."}
];
export const seasons = [
  {name:"Bahor — nihol ekish",image:"planting",period:"Mart – may",description:"Yer tayyorlash, nihollar ekish va ko‘chatlarni parvarishlash."},
  {name:"Yoz — parvarishlash",image:"nursery",period:"Iyun – avgust",description:"Sug‘orish, begona o‘tlardan tozalash va o‘sishni kuzatish."},
  {name:"Kuz — mavsumiy ishlar",image:"landscape",period:"Sentabr – noyabr",description:"Mavsum natijalarini baholash va keyingi ekishga tayyorgarlik."},
  {name:"Qish — rejalashtirish",image:"desert-trees",period:"Dekabr – fevral",description:"Ko‘chatlarni himoyalash va kelgusi mavsum ishlarini rejalash."}
];
export const team = [
  {name:"Boshqaruv",category:"Boshqaruv",description:"Xo‘jalik faoliyatini muvofiqlashtirish."},
  {name:"O‘rmon mutaxassislari",category:"O‘rmon xo‘jaligi",description:"O‘rmon va yashil maydonlarni parvarishlash."},
  {name:"Ko‘chatxona jamoasi",category:"Ko‘chatxona",description:"Nihollarni yetishtirish va parvarishlash."},
  {name:"Dala ishlari jamoasi",category:"Dala ishlari",description:"Ekish va hududlarni obodonlashtirish."}
];
export const gallery = [
  {name:"Tabiat uchun birlashgan jamoa",category:"Jamoa",image:"team"},
  {name:"Nihol ekish jarayoni",category:"Ish jarayoni",image:"planting"},
  {name:"Cho‘lga mos yashil nihollar",category:"Hudud",image:"desert-trees"},
  {name:"Ko‘chatxona qatorlari",category:"Ish jarayoni",image:"nursery"},
  {name:"Yashil maydonlar",category:"Hudud",image:"landscape"},
  {name:"Cho‘l manzarasi",category:"Hudud",image:"desert"}
];
export const layers = [
  {name:"Umumiy hudud",description:"3 006 gektar ajratilgan maydon",shape:"all"},
  {name:"Ko‘chatxona",description:"Ko‘chat yetishtirish uchun ajratilgan yo‘nalish",shape:"nursery"},
  {name:"Yashil maydonlar",description:"Ko‘kalamzorlashtirish yo‘nalishi",shape:"green"}
];
export function filterItems(items, category, query="") {
  const normalize = value => String(value).toLocaleLowerCase("uz").replace(/[ʻ‘’ʼ`]/g,"'");
  return items.filter(item => (category==="Barchasi" || item.category===category) && normalize(item.name+" "+(item.description||"")).includes(normalize(query.trim())));
}
