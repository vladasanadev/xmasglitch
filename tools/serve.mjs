import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { extname } from 'node:path';

const port=Number(process.env.PORT||4173);
const root=new URL('../',import.meta.url);
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'};
const server=createServer(async (req,res)=>{
  try{
    const route=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
    if(!/^(index\.html|style\.css|dist\/game\.js|play\/Xmas-Glitch\.html|assets\/(?:icon\.svg|(?:textures|fonts)\/[\w.-]+))$/.test(route))throw Error();
    const body=await readFile(fileURLToPath(new URL(route,root)));
    res.writeHead(200,{'Content-Type':types[extname(route)]||'application/octet-stream','Cache-Control':'no-store'});
    res.end(body);
  }catch{
    res.writeHead(404);res.end('Not found');
  }
});
server.listen(port,'127.0.0.1',()=>console.log('XMAS GLITCH   http://127.0.0.1:'+port+'/'));
