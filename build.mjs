import {build} from 'esbuild';
import {readFile, readdir, mkdir, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const read=p=>readFile(p,'utf8');
const data=async(p,type)=>'data:'+type+';base64,'+(await readFile(p)).toString('base64');
const result=await build({entryPoints:['src/game.js'],bundle:true,minify:true,format:'iife',target:'es2020',legalComments:'inline',write:false});
const code=result.outputFiles[0].text;
await mkdir('dist',{recursive:true});
await writeFile('dist/game.js',code);
let css=await read('style.css'),html=await read('index.html'),credits=await read('assets/THREE-LICENSE.txt');
for(const name of (await readdir('assets/fonts')).sort()){
  const p='assets/fonts/'+name;
  if(name.endsWith('.woff2'))css=css.replaceAll(p,await data(p,'font/woff2'));
  if(name.endsWith('.txt'))credits+='\n'+await read(p);
}
const art={};
for(const name of (await readdir('assets/textures')).sort()){
  if(name.endsWith('.webp'))art[name.slice(0,-5)]=await data('assets/textures/'+name,'image/webp');
}
html=html.replace('assets/icon.svg',await data('assets/icon.svg','image/svg+xml'))
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
  .replace('<script defer src="dist/game.js"></script>','')
  .replace('</body>',()=>'<script>window.X_ART='+JSON.stringify(art)+'</script>\n<script>'+code.replaceAll('</script','<\\/script')+'</script>\n<!-- '+credits.replaceAll('--','—')+' -->\n</body>');
await mkdir('play',{recursive:true});
await writeFile('play/Xmas-Glitch.html',html);
console.log('Built the 3D game and offline edition ('+(Buffer.byteLength(html)/1048576).toFixed(1)+' MB).');
