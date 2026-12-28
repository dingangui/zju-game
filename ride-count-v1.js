// Only a per-page nonce. No cookies, local storage, referrer, or cross-visit identifiers.
;(() => {
  const sites = ['https://ridezju.site','https://dingangui.github.io','https://zju-game.pythagorasd.chatgpt.site']
  const which = sites.indexOf(location.origin)
  const param = new URLSearchParams(location.search)
  if (which < 0 || (which === 1 && !location.pathname.startsWith('/zju-game/')) ||
      param.has('test') || param.get('stats') === 'off' || navigator.globalPrivacyControl ||
      navigator.doNotTrack === '1' || window.rideCount || !window.crypto?.randomUUID) return
  const check = param.get('stats') === 'check'
  if (navigator.webdriver && !check) return
  const endpoint = sites[0] + '/api/ride-count'
  const id = crypto.randomUUID().replaceAll('-', '')
  const day = new Date(Date.now()+28800000).toISOString().slice(0,10).replaceAll('-','')
  let seen=false, moved=0, metres=0, ms=0, input=-Infinity, last='', sent=0, valid=false
  function flush() {
    if (!seen) return
    const data = JSON.stringify([day,id,+valid,Math.floor(metres*100),Math.floor(ms),+check])
    if (data===last) return
    last=data
    sent=performance.now()
    // A late packet cannot overwrite a newer reading. A failure never blocks rendering.
    fetch(endpoint, {method:'POST',body:data,keepalive:true,credentials:'omit',
      cache:'no-store',referrerPolicy:'no-referrer'}).then(r=>{
      if(r.status!==204 && last===data) last=''
    }).catch(()=>{if(last===data)last=''})
  }
  function visibility(){
    if (!document.hidden && !document.prerendering) seen=true
    flush()
  }
  document.addEventListener('visibilitychange',visibility)
  document.addEventListener('prerenderingchange',visibility)
  window.addEventListener('pagehide',flush)
  window.addEventListener('blur',flush)
  for(const key of ['keydown','pointerdown','wheel','pointermove']){
    window.addEventListener(key,e=>{
      if (e.isTrusted && (key!=='pointermove'||e.buttons)) input=performance.now()
    },{capture:true,passive:true})
  }
  window.rideCount=(step,ride,now,dt)=>{
    if (!seen || document.hidden || !document.hasFocus() || dt<=0) return
    if (step>.0001 || ride>0) {
      moved+=Math.max(step,ride)
      metres+=Math.max(0,ride)
      input=now
    }
    if (now-input<15000) ms+=dt
    if (!valid && moved>=1) {valid=true;flush()}
  }
  setInterval(()=>{if(!document.hidden && performance.now()-sent>=30000)flush()},5000)
  visibility()
})()
