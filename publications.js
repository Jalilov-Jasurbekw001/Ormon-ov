// Pure publication helpers shared by the public site and editor.
export function validCount(value){
  if(value===''||value===null||value===undefined||typeof value==='boolean')return null;
  if(typeof value==='string'&&!/^\d+$/.test(value))return null;
  const n=Number(value);return Number.isSafeInteger(n)&&n>=0&&n<=1000000000?n:null;
}
export function validDate(value){
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
  const date=new Date(value+'T00:00:00Z');
  return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===value;
}
export function latestFirst(items){return [...items].sort((a,b)=>(validDate(b.date)?b.date:'').localeCompare(validDate(a.date)?a.date:''));}
export function population(items){
  // Only the latest dated record per species contributes to the total.
  const seen=new Set(),latest=[];
  for(const item of latestFirst(items)){
    const key=(item.latin?.trim()||item.uz?.name?.trim()||item.name?.trim()||item.id).toLowerCase();
    if(seen.has(key))continue;seen.add(key);latest.push(item);
  }
  const counted=latest.filter(i=>validDate(i.date)&&validCount(i.count)!==null&&i.source?.trim());
  return {latest,counted:counted.length,total:counted.length?counted.reduce((sum,i)=>sum+validCount(i.count),0):null};
}
