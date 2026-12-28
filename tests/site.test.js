import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { plants, seasons, gallery } from "../content.js";
const html=await readFile(new URL("../index.html",import.meta.url),"utf8");
const css=await readFile(new URL("../styles.css",import.meta.url),"utf8");
const mobile=await readFile(new URL("../mobile.css",import.meta.url),"utf8");
const app=await readFile(new URL("../app.js",import.meta.url),"utf8");
test("HTML ids are unique, navigation anchors resolve",()=>{
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for(const match of html.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(match[1]),match[1]);
  for(const match of app.matchAll(/\$\("([^"]+)"\)/g))assert.ok(ids.includes(match[1]),match[1]);
});
test("all referenced assets exist",async()=>{
  const sources=[...html.matchAll(/(?:src|href)="((?:assets\/|styles\.css|mobile\.css|app\.js)[^"]*)"/g)].map(m=>m[1]);
  sources.push(...[...(css+mobile).matchAll(/url\((assets\/[^)]+)\)/g)].map(m=>m[1]));
  sources.push(...[...plants,...seasons,...gallery].map(i=>"assets/"+i.image+".webp"));
  for(const source of new Set(sources))await access(new URL("../"+source.split("?")[0],import.meta.url));
});
test("server delivers HTML, CSS, JS, imagery and rejects missing files",async()=>{
  const child=spawn(process.execPath,["server.js"],{cwd:new URL("../",import.meta.url),env:{...process.env,PORT:"4192"},stdio:["ignore","pipe","pipe"]});
  try{
    await Promise.race([once(child.stdout,"data"),once(child,"exit").then(()=>{throw Error("server exited");})]);
    for(const [path,type] of [["/","text/html"],["/styles.css","text/css"],["/mobile.css","text/css"],["/app.js","text/javascript"],["/assets/team.webp","image/webp"],["/assets/uzbekistan-emblem.png","image/png"],["/vendor/gsap.min.js","text/javascript"],["/vendor/lenis.min.js","text/javascript"],["/vendor/lenis.css","text/css"],["/motion.js","text/javascript"]]){
      const response=await fetch("http://127.0.0.1:4192"+path);assert.equal(response.status,200);assert.ok(response.headers.get("content-type").startsWith(type));assert.ok((await response.arrayBuffer()).byteLength>0);
    }
    assert.equal((await fetch("http://127.0.0.1:4192/nonexistent")).status,404);
  }finally{child.kill();}
});

test("mobile styles load after base styles and respect reduced motion",()=>{
  assert.ok(html.indexOf("mobile.css")>html.indexOf("styles.css"));
  assert.match(mobile,/max-width: 700px/);
  assert.match(mobile,/prefers-reduced-motion: reduce/);
  assert.match(mobile,/100dvh/);
});
