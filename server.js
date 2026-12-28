import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
const root=fileURLToPath(new URL(".",import.meta.url));
const types={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".webp":"image/webp",".svg":"image/svg+xml",".png":"image/png"};
createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,"http://localhost");
    const path=resolve(root,"."+decodeURIComponent(url.pathname==="/"?"/index.html":url.pathname==="/admin"?"/admin.html":url.pathname));
    if(!path.startsWith(root.endsWith(sep)?root:root+sep)||!types[extname(path)]||/\/\./.test(path.slice(root.length)))throw Error("Not found");
    const data=await readFile(path);
    res.writeHead(200,{"Content-Type":types[extname(path)],"X-Content-Type-Options":"nosniff"});
    res.end(req.method==="HEAD"?undefined:data);
  }catch{res.writeHead(404,{"Content-Type":"text/plain"});res.end("Not found");}
}).listen(Number(process.env.PORT)||4173,"127.0.0.1",()=>console.log("Ormon-ov: http://127.0.0.1:"+(process.env.PORT||4173)));
