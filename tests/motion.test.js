import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { scrollDestination, scrollProgress } from '../motion.js';
import { defaults } from '../cms-model.js';
test('scroll destination accounts for sticky header and cannot be negative',()=>{
 assert.equal(scrollDestination(480,115),349);
 assert.equal(scrollDestination(0,115),0);
});
test('reading progress is bounded, including short documents',()=>{
 assert.equal(scrollProgress(300,1000,400),.5);
 assert.equal(scrollProgress(-100,1000,400),0);
 assert.equal(scrollProgress(2000,1000,400),1);
 assert.equal(scrollProgress(0,400,400),0);
});
test('header, footer and favicon use the correct local emblem defaults',()=>{
 const d=defaults();for(const id of ['c3-href','c9-src','c148-src'])assert.equal(d.fields[id],'assets/uzbekistan-emblem.png');
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(html,/<link rel="icon" href="assets\/uzbekistan-emblem\.png" type="image\/png"/);
 assert.match(html,/<footer[\s\S]*?src="assets\/uzbekistan-emblem\.png"/);
});
test('official motion builds are bundled and correctly referenced',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 for(const file of ['gsap.min.js','ScrollTrigger.min.js','lenis.min.js','lenis.css']){
   assert.ok(existsSync(new URL('../vendor/'+file,import.meta.url)));
   assert.ok(html.includes('vendor/'+file));
 }
 assert.match(readFileSync(new URL('../vendor/gsap.min.js',import.meta.url),'utf8'),/GSAP 3\.13\.0/);
 assert.match(readFileSync(new URL('../vendor/ScrollTrigger.min.js',import.meta.url),'utf8'),/ScrollTrigger 3\.13\.0/);
});
