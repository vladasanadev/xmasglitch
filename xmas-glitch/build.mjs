// Publish from the same files the dev server uses. The hosted edition
// streams its assets. The optional standalone edition carries them as
// base64 and creates local blob URLs only when the scene requests them.
import {deferCity,hintCity} from './src/startup.js'
import {gzipSync} from 'node:zlib'
import {build} from 'vite'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {basename,dirname,join,extname} from 'node:path'
import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises'

const here=dirname(fileURLToPath(import.meta.url))
const root=dirname(here),name=basename(here)
const media=join(here,'public')
const target='./'+name+'/public/'
const ship=process.argv.includes('--offline')
const result=await build({root:here,base:'./',build:{
 write:false,cssCodeSplit:false,modulePreload:false,assetsInlineLimit:0,
 chunkSizeWarningLimit:2400,
 rollupOptions:{output:{codeSplitting:false,entryFileNames:'dist/shenzhen.js',assetFileNames:'dist/[name][extname]'}}
}})
const list=(Array.isArray(result)?result:[result]).flatMap(chunk=>chunk.output)
const text=val=>typeof val==='string'?val:Buffer.from(val).toString()
const document=text(list.find(f=>f.fileName==='index.html').source)
const script=list.find(f=>f.type==='chunk'&&f.isEntry)
const styles=list.find(f=>f.fileName.endsWith('.css'))
if(!script||!styles||list.filter(f=>f.type==='chunk').length!==1)throw Error('Expected one game bundle')
const sheet=text(styles.source)
const cssFiles=/url\(["']?\.\.\/(type|shenzhen)\/([\w.-]+)["']?\)/g
const tagAssets=/(href|src)="\.\/(mark.svg|shenzhen\/cover.webp)"/g
// Keep returning players on the same code, stylesheet and cover pair.
const version=bytes=>createHash('sha256').update(bytes).digest('hex').slice(0,12)
const posters={}
for(const path of ['shenzhen/cover.webp','shenzhen/blackout.webp','shenzhen/bellwether.webp']){
 posters[path]=version(await readFile(join(media,path)))
}
const webSheet=sheet.replace(cssFiles,(_,dir,file)=>{
 const path=dir+'/'+file
 return 'url(../'+name+'/public/'+path+(posters[path]?'?v='+posters[path]:'')+')'
})
const preload='<script>('+hintCity.toString()+')(document,navigator.connection,'+deferCity.toString()+')</script>'
const web=document.replace('<html lang="en">','<html lang="en" data-files="'+target+'">')
 .replace('</head>',()=>preload+'\n</head>')
 .replace(tagAssets,(_,attr,asset)=>attr+'="'+target+asset+(posters[asset]?'?v='+posters[asset]:'')+'"')
 .replace('./'+styles.fileName,'./dist/shenzhen.css?v='+version(webSheet))
 .replace('./'+script.fileName,'./dist/shenzhen.js?v='+version(script.code))
await mkdir(join(root,'dist'),{recursive:true})
await writeFile(join(root,'dist/shenzhen.js'),script.code)
await writeFile(join(root,'dist/shenzhen.css'),webSheet)
await writeFile(join(root,'index.html'),web)
// Originals remain available to the art tools. Serve only the lossless gzip
// streams to players. A .vol suffix prevents a second HTTP decompression.
const actors={}
for(const name of await readdir(join(media,'art'))){
 if(!name.endsWith('.glb'))continue
 const file=name.replace('.glb','.vol')
 actors[file]=gzipSync(await readFile(join(media,'art',name)),{level:9})
 await writeFile(join(root,'dist',file),actors[file])
}
console.log('Pages entry',join(root,'index.html'))

if(ship){
 const data={},types={'.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.glb':'model/gltf-binary','.mp3':'audio/mpeg'}
 for(const file of await readdir(media,{recursive:true})){
  if(file==='shenzhen/panels.webp'||file==='art/visage.webp'||file.endsWith('.glb'))continue
  if(!/\.(bin|vol|glb|webp|mp3|woff2|svg)$/.test(file)||file==='objects/alps.vol')continue
  const ext=extname(file)
  const bytes=await readFile(join(media,file))
  data[file]=[types[ext]||'application/octet-stream',bytes.toString('base64')]
 }
 for(const [name,bytes]of Object.entries(actors))data['art/'+name]=['application/octet-stream',bytes.toString('base64')]
 const inline=file=>'data:'+data[file].join(';base64,')
 const css=sheet.replace(cssFiles,(_,dir,file)=>'url('+inline(dir+'/'+file)+')')
 const icon=inline('mark.svg')
 for(const path of Object.keys(data))if(path.startsWith('type/')||path==='mark.svg'||posters[path])delete data[path]
 // Keep each payload outside the JavaScript parser. It can be released
 // independently as soon as its Blob URL has been made.
 const payloads=Object.entries(data).map(([path,[type,base64]])=>{
  if(!/^[a-z0-9_./-]+$/i.test(path))throw Error('Unsafe asset path '+path)
  return '<script type="application/octet-stream" id="media-'+path+'" data-mime="'+type+'">'+base64+'</script>'
 }).join('')
 const offline=document.replace(/<link rel="preload" [^>]+>/g,'').replace('./mark.svg',icon)
  .replace(/<link [^>]*rel="stylesheet"[^>]*>/g,()=>'<style>'+css+'</style>')
  .replace(/<script type="module"[^>]*><\/script>/,'')
  .replace('</body>',()=>payloads+'<script>globalThis.xmasArchive=true</script><script type="module">'+script.code.replaceAll('</script','<\\/script')+'</script></body>')
 if(offline.includes(' src="./dist/')||offline.includes(' href="./dist/')||!offline.includes('<style>'))throw Error('Standalone bundle still needs remote files')
 await mkdir(join(root,'play'),{recursive:true})
 const file=join(root,'play','Xmas-Glitch-3D.html')
 await writeFile(file,offline);console.log('Standalone entry',file,Buffer.byteLength(offline))
}
