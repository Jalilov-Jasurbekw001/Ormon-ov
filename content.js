export const plants = [
  {name:"Saksovul",category:"Cho‘l o‘simliklari",latin:"Haloxylon",purpose:"Cho‘l hududlari",form:"Daraxt va buta",image:"desert-trees",description:"Qurg‘oqchil muhitga moslashgan cho‘l o‘simligi.",details:"Cho‘l hududlarida tuproqni mustahkamlash va yashil qoplamni shakllantirishda foydalaniladigan o‘simlik."},
  {name:"Qayrag‘och",category:"Manzarali daraxtlar",latin:"Ulmus",purpose:"Ko‘kalamzorlashtirish",form:"Daraxt",image:"nursery",description:"Ko‘kalamzorlashtirish uchun manzarali daraxt.",details:"Ko‘chatning aniq navi, o‘lchami va mavjudligi xo‘jalik tomonidan tasdiqlanadi."},
  {name:"Jiyda",category:"Manzarali daraxtlar",latin:"Elaeagnus",purpose:"Yashil maydonlar",form:"Daraxt",image:"planting",description:"Mahalliy sharoitga moslashuvchi daraxt.",details:"Ko‘kalamzorlashtirish va yashil hududlar yaratishda ko‘rib chiqiladigan turlardan biri."}
];
export const seasons = [
  {name:"Bahor — nihol ekish",image:"planting",period:"Mart – may",description:"Yer tayyorlash, nihollar ekish va ko‘chatlarni parvarishlash."},
  {name:"Yoz — parvarishlash",image:"nursery",period:"Iyun – avgust",description:"Sug‘orish, begona o‘tlardan tozalash va o‘sishni kuzatish."},
  {name:"Kuz — mavsumiy ishlar",image:"landscape",period:"Sentabr – noyabr",description:"Mavsum natijalarini baholash va keyingi ekishga tayyorgarlik."},
  {name:"Qish — rejalashtirish",image:"desert-trees",period:"Dekabr – fevral",description:"Ko‘chatlarni himoyalash va kelgusi mavsum ishlarini rejalash."}
];
export const team = [
  {name:"Boshqaruv",category:"Boshqaruv",description:"Xo‘jalik faoliyatini muvofiqlashtirish.",details:"Tashkiliy ishlar, ish rejalari va xo‘jalik faoliyatini boshqarish yo‘nalishi. Rahbariyatning ism-sharifi va rasmiy aloqalari tasdiqlangach e’lon qilinadi."},
  {name:"O‘rmon mutaxassislari",category:"O‘rmon xo‘jaligi",description:"O‘rmon va yashil maydonlarni parvarishlash.",details:"Yashil maydonlarni barpo etish, mavjud o‘simliklarni asrash va mavsumiy ishlar yo‘nalishi."},
  {name:"Ko‘chatxona jamoasi",category:"Ko‘chatxona",description:"Nihollarni yetishtirish va parvarishlash.",details:"Nihollarni yetishtirish, sug‘orish va mahalliy iqlimga mos ko‘chatlarni parvarishlash yo‘nalishi."},
  {name:"Dala ishlari jamoasi",category:"Dala ishlari",description:"Ekish va hududlarni obodonlashtirish.",details:"Dala sharoitida ko‘chat ekish va parvarishlash, hudud obodonchiligi bilan bog‘liq yo‘nalish."}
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
  {name:"Umumiy hudud",description:"3 000+ gektar ajratilgan maydon",shape:"all",status:"3 000+ ga",icon:"map"},
  {name:"Ko‘chatxona",description:"Ko‘chat yetishtirish uchun ajratilgan yo‘nalish",shape:"nursery",status:"Kutilmoqda",icon:"sprout"},
  {name:"Yashil maydonlar",description:"Ko‘kalamzorlashtirish yo‘nalishi",shape:"green",status:"Kutilmoqda",icon:"tree"}
];
export function filterItems(items, category, query="", formatter=value=>value) {
  const normalize = value => String(value).toLocaleLowerCase("uz").replace(/[ʻ‘’ʼ`]/g,"'");
  return items.filter(item => (category==="Barchasi" || item.category===category) && normalize([item.name,item.description,item.latin,item.uz?.name,item.uz?.description,item.ru?.name,item.ru?.description,formatter(item.name),formatter(item.description||"")].filter(Boolean).join(" ")).includes(normalize(query.trim())));
}

export const siteSections = [
  {name:"Bosh sahifa",description:"Xo‘jalik haqida umumiy ma’lumot va ko‘rsatkichlar",href:"#home"},
  {name:"Biz haqimizda",description:"Missiya, rivojlanish va tabiatni muhofaza qilish",href:"#about"},
  {name:"Hudud xaritasi",description:"3 000+ gektar hudud va xarita qatlamlari",href:"#territory"},
  {name:"Ko‘chatlar katalogi",description:"Namuna ko‘chat turlari va qidiruv",href:"#nursery"},
  {name:"Mavsumiy ishlar",description:"Bahor, yoz, kuz va qishdagi faoliyat",href:"#seasons"},
  {name:"Jamoamiz",description:"20 nafar xodim va ish yo‘nalishlari",href:"#team"},
  {name:"Fotogalereya",description:"Ish jarayonlari va namunaviy rasmlar",href:"#gallery"},
  {name:"E’lonlar va murojaatlar",description:"Ochiq ma’lumotlar hamda murojaat tayyorlash",href:"#contact"},
  {name:"Hayvonot dunyosi",description:"Hayvonlar hisobi va muhofaza",href:"#wildlife"},
  {name:"Biotexnik tadbirlar",description:"Tadbirlar va natijalar",href:"#biotech"},
  {name:"Yangiliklar",description:"Xo‘jalikning so‘nggi xabarlari",href:"#news"},
  {name:"Bajarilgan ishlar",description:"Bajarilgan ishlar hisoboti",href:"#work"}
];
export const wildlife = [];
export const biotech = [];
export const news = [];
export const work = [];
export const notices = {
  announcements: {name:"Rasmiy xabarlar va e’lonlar",description:"Hozircha tasdiqlangan rasmiy e’lon joylashtirilmagan. Yangiliklar tayyor bo‘lganda shu bo‘limda e’lon qilinadi."},
  reports: {name:"Ochiq ma’lumotlar va hisobotlar",description:"Hozircha yuklab olish uchun tasdiqlangan hujjatlar mavjud emas. Rasmiy PDF hisobotlar kiritilgandan so‘ng ushbu bo‘limda ko‘rinadi."}
};
