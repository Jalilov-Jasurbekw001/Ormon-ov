import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {defaults,mergeContent,localizeCollection,fields,safeImage,safeLink} from '../cms-model.js';
import {isImageFile} from '../cms-api.js';
test('CMS coverage and bilingual defaults',()=>{
 const d=defaults(),html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.equal(Object.keys(d.fields).length,fields.length);
 assert.equal(new Set(fields.map(f=>f.id)).size,fields.length);
 for(const field of fields){if(field.id!=='hero-background')assert.ok(html.includes('data-cms="'+field.selector+'"'));if(field.kind==='text')assert.ok(typeof d.fields[field.id].ru==='string');}
 assert.equal(localizeCollection(d,'plants','ru')[0].name,'Саксаул');
});
test('publishing partial data preserves bundled defaults, empty catalogs are respected',()=>{
 const d=defaults();const field=fields.find(f=>f.kind==='text');
 const next=mergeContent({version:1,fields:{[field.id]:{uz:'Yangi',ru:'Новый'}},collections:{team:[]}});
 assert.equal(next.fields[field.id].ru,'Новый');assert.deepEqual(next.collections.team,[]);assert.equal(next.collections.plants.length,d.collections.plants.length);
});
test('URL safety and image upload restrictions',()=>{
 for(const value of ['javascript:alert(1)','data:image/svg+xml,x','assets/../private.webp','https://example.com/x.webp'])assert.equal(safeImage(value),'');
 assert.equal(safeImage('assets/hero.webp'),'assets/hero.webp');
 assert.equal(safeLink('javascript:alert(1)'),'');assert.equal(safeLink('https://example.com/map'),'https://example.com/map');
 assert.equal(isImageFile({type:'image/svg+xml',size:20}),false);assert.equal(isImageFile({type:'image/webp',size:9000000}),false);assert.equal(isImageFile({type:'image/png',size:20}),true);
});
test('fixed links and notices cannot be replaced by a different route',()=>{
 const d=defaults();d.collections.siteSections[0].href='javascript:alert(1)';
 assert.equal(mergeContent(d).collections.siteSections[0].href,'#home');
});

test('localized collection retains source language for search',async()=>{
 const {filterItems}=await import('../content.js');
 const items=localizeCollection(defaults(),'plants','ru');
 assert.equal(filterItems(items,'Barchasi','saksovul').length,1);
 assert.equal(filterItems(items,'Barchasi','саксаул').length,1);
});
