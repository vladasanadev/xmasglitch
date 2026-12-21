// The browser can classify a fast link with high latency as 3G. Reserve
// click-to-download for Data Saver and genuinely constrained connections.
export function deferCity(connection){
 return !!connection?.saveData||['slow-2g','2g'].includes(connection?.effectiveType)
}

// These exact URLs and credentials are reused by fetch(). Start the shared
// archives while the engine is still parsing. Never speculate about which
// texture resolution or character voice a player will need.
export function hintCity(document,connection,defer){
 if(defer(connection))return
 const base=document.documentElement.dataset.files
 for(const path of ['./dist/vesper.vol','./dist/hunter.vol','./dist/echo.vol',
  base+'objects/market.vol',base+'light/winter.vol',base+'light/fault.vol']){
  const hint=document.createElement('link')
  hint.rel='preload';hint.as='fetch';hint.crossOrigin='anonymous'
  hint.fetchPriority='low';hint.href=path
  document.head.append(hint)
 }
}
