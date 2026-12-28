import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,mergeContent,localizeCollection,collections} from '../cms-model.js';
import {validCount,validDate,population,latestFirst} from '../publications.js';
test('new public collections merge older CMS data without overwriting content',()=>{
  const d=defaults(),legacy=structuredClone(d);
  for(const key of ['wildlife','biotech','news','work'])delete legacy.collections[key];
  legacy.collections.team[0].name='Existing record';
  const merged=mergeContent(legacy);
  assert.equal(merged.collections.team[0].name,'Existing record');
  for(const key of ['wildlife','biotech','news','work'])assert.deepEqual(merged.collections[key],[]);
  assert.equal(d.collections.siteSections.length,12);
});
test('counts distinguish unknown from a real zero; date validation rejects rollover',()=>{
  for(const v of ['',null,undefined,-1,'-5','1.2',true,NaN,1000000001])assert.equal(validCount(v),null);
  assert.equal(validCount('0'),0);assert.equal(validCount('23'),23);
  assert.equal(validDate('2026-02-30'),false);assert.equal(validDate('2024-02-29'),true);
});
test('population sums latest documented count for each species, never historical duplicates',()=>{
  const items=[{name:'Animal A',count:'15',date:'2025-01-01',source:'Census'},{name:'Animal A',count:'20',date:'2026-01-01',source:'Census'},{name:'Animal B',count:'0',date:'2026-01-01',source:'Survey'},{name:'Animal C',count:'',date:'2026-01-01'}];
  assert.equal(population(items).total,20);assert.equal(population(items).counted,2);assert.equal(population(items).latest.length,3);
  assert.equal(population([]).total,null);assert.equal(latestFirst(items)[0].date,'2026-01-01');
});
test('new publication content and latest counts localize without dropping date or source',()=>{
  const d=defaults();d.collections.wildlife=[{id:'one',name:'Tur',count:'7',date:'2026-12-01',source:'Hisobot',ru:{name:'Вид',source:'Отчёт'}}];
  const [item]=localizeCollection(mergeContent(d),'wildlife','ru');
  assert.equal(item.name,'Вид');assert.equal(item.source,'Отчёт');assert.equal(item.count,'7');assert.equal(item.uz.name,'Tur');
  for(const key of ['news','biotech','work'])assert.ok(collections[key].keys.includes('date'));
});
