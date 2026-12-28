import test from 'node:test';
import assert from 'node:assert/strict';
import {translate,languageFrom,russian} from '../translations.js';
import {plants,team,gallery,layers,seasons,siteSections,notices,filterItems} from '../content.js';
test('language selection and fallback',()=>{
  assert.equal(languageFrom('https://example.com/?lang=ru','uz'),'ru');
  assert.equal(languageFrom('https://example.com/?lang=uz','ru'),'uz');
  assert.equal(languageFrom('https://example.com/','ru'),'ru');
  assert.equal(languageFrom('https://example.com/?lang=en','en'),'uz');
});
test('translated content and whitespace',()=>{
  assert.equal(translate('  Bosh sahifa  ','ru'),'  Главная  ');
  assert.equal(translate('Bosh sahifa','uz'),'Bosh sahifa');
  for(const items of [plants,team,gallery,layers,seasons,siteSections,Object.values(notices)]) {
    for(const item of items) for(const key of ['name','description','details','category','form','purpose','period','status']) {
      if(item[key])assert.ok(Object.hasOwn(russian,item[key]),item[key]);
    }
  }
});
test('Russian search matches catalog and Uzbek search still works',()=>{
  assert.ok(filterItems(plants,'Barchasi','саксаул',x=>translate(x,'ru')).length);
  assert.ok(filterItems(plants,'Barchasi','saksovul').length);
});
