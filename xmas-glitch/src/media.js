// Local URLs work at the domain root, on project Pages and with the embedded edition.
const cache=new Map()
export function media(file){
 const archive=globalThis.xmasArchive
 if(!archive)return (globalThis.document?.documentElement?.dataset.files??'./')+file
 if(cache.has(file))return cache.get(file)
 const item=document.getElementById('media-'+file)
 if(!item)throw Error('Missing packaged file '+file)
 const mime=item.dataset.mime,base64=item.textContent
 let bytes
 if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(base64)
 else{
  const raw=atob(base64);bytes=new Uint8Array(raw.length)
  for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i)
 }
 const url=URL.createObjectURL(new Blob([bytes],{type:mime}))
 cache.set(file,url);item.remove()
 return url
}
