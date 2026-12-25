const header=document.querySelector('header')
const menu=document.querySelector('#menu')
const dialog=document.querySelector('dialog')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const hero=document.querySelector('.hero')
const desktop=matchMedia('(min-width:1051px) and (hover:hover)')
const ribbon=document.querySelector('.ribbon div')
let height=hero.offsetHeight, lastY=-1, frame=0
function update(){
  frame=0
  const y=Math.min(Math.max(0,scrollY),height*1.5)
  if(y===lastY)return
  lastY=y
  hero.style.setProperty('--sc-p',Math.min(1,y/(height*.75)))
  ribbon.style.translate=-y*.32+'px 0'
}
function schedule(){if(!frame)frame=requestAnimationFrame(update)}
function configure(){
  removeEventListener('scroll',schedule)
  cancelAnimationFrame(frame)
  frame=0
  lastY=-1
  if(desktop.matches&&!motion.matches){
    height=hero.offsetHeight
    addEventListener('scroll',schedule,{passive:true})
    schedule()
  }else{
    hero.style.removeProperty('--sc-p')
    ribbon.style.removeProperty('translate')
  }
}
desktop.addEventListener('change',configure)
motion.addEventListener('change',configure)
new ResizeObserver(configure).observe(hero)
new IntersectionObserver(([entry])=>header.classList.toggle('compact',!entry.isIntersecting)).observe(document.querySelector('.top-marker'))
configure()

// Defer below-the-fold media until it approaches the viewport.
const mediaObserver=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
    const media=entry.target
    media.src=media.dataset.src
    mediaObserver.unobserve(media)
  }
},{rootMargin:'320px 0px'})
document.querySelectorAll('[data-src]').forEach(media=>mediaObserver.observe(media))
function closeMenu(){menu.setAttribute('aria-expanded','false')}
menu.onclick=()=>menu.setAttribute('aria-expanded',menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{if(!menu.contains(e.target))closeMenu()})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus()}
})
document.querySelectorAll('[data-book]').forEach(button=>{
  button.onclick=()=>{
    if(menu.getAttribute('aria-expanded')==='true')menu.focus()
    document.querySelector('#choice').textContent=button.querySelector('strong')?button.innerText.split('\n').join(' · '):''
    const service=button.querySelector('strong')?.innerText.replace(/\s+/g,' ')
    document.querySelector('#wa').href='https://wa.me/79037751762?text='+encodeURIComponent('Здравствуйте! Хочу записаться'+(service?' на услугу «'+service+'»':'')+'. Когда есть свободное время?')
    dialog.showModal();document.querySelector('#title').focus({preventScroll:true})
  }
})
document.querySelector('#max').href=document.querySelector('.social a').href
dialog.querySelectorAll('a[href^="#"]').forEach(link=>link.onclick=()=>dialog.close())
const observer=new IntersectionObserver(entries=>{
  entries.forEach(({target,isIntersecting})=>{
    if(isIntersecting){target.classList.add('visible');observer.unobserve(target)}
  })
})
document.querySelectorAll('#services h2,.list button').forEach((item,i)=>{
  item.style.setProperty('--delay',i*35+'ms')
  observer.observe(item)
})
document.querySelectorAll('#zoom,#reviews h2').forEach(item=>observer.observe(item))
header.addEventListener('focusout',event=>{
  if(!header.contains(event.relatedTarget))closeMenu()
})
const photo=document.querySelector('#photo')
const gallery=Array.from(document.querySelectorAll('#works .track button'))
let group='0', limit=12, current=0
const more=document.querySelector('#more')
const filtered=()=>gallery.filter(b=>group==='0'||b.dataset.kind===group)
function refresh(){
  const items=filtered()
  gallery.forEach(b=>b.hidden=!items.slice(0,limit).includes(b))
  if(items.length-limit<=2){items.forEach(b=>b.hidden=false);limit=items.length}
  more.hidden=limit>=items.length
  more.textContent='Ещё фотографии · '+(items.length-limit)
}
document.querySelectorAll('[data-group]').forEach(button=>button.onclick=()=>{
  group=button.dataset.group
  document.querySelectorAll('[data-group]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
  limit=12
  refresh()
})
more.onclick=()=>{const next=filtered()[limit];limit+=12;refresh();next?.focus({preventScroll:true})}
refresh()
function showPhoto(index){
  const items=filtered()
  current=(index+items.length)%items.length
  const source=items[current].querySelector('img')
  const target=photo.querySelector('img')
  target.src=source.src
  target.alt=source.alt
  photo.querySelector('output').textContent=(current+1)+' / '+items.length
  if(!motion.matches)target.animate([{opacity:.4},{opacity:1}],{duration:280})
}
gallery.forEach(button=>button.onclick=()=>{showPhoto(filtered().indexOf(button));photo.showModal()})
photo.querySelectorAll('.pager button').forEach((b,i)=>b.onclick=()=>showPhoto(current+(i?1:-1)))
photo.onkeydown=e=>{
  if(e.key==='ArrowRight')showPhoto(current+1)
  if(e.key==='ArrowLeft')showPhoto(current-1)
}
let startX
photo.ontouchstart=e=>startX=e.touches[0].clientX
photo.ontouchend=e=>{const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>50)showPhoto(current-Math.sign(dx))}
const film=document.querySelector('#film'), player=film.querySelector('video')
const films={studio:'studio.mp4',process:'process.mp4',nude:'nude.mp4',color:'color.mp4',shine:'shine.mp4',french:'french.mp4',details:'details.mp4'}
document.querySelectorAll('[data-film]').forEach(button=>{
  button.onclick=()=>{
    player.poster=button.querySelector('img').currentSrc||button.querySelector('img').src
    player.src=films[button.dataset.film]
    film.showModal()
    player.play().catch(()=>player.focus())
  }
})
film.onclose=()=>{
  player.pause()
  player.removeAttribute('src')
  player.load()
}
document.querySelectorAll('.qualities article,#works .track button,.features button,#video button,.closing,.footgrid>div').forEach((el,i)=>{
  el.classList.add('reveal')
  el.style.setProperty('--delay',(i%3)*75+'ms')
  observer.observe(el)
})
const theme=document.querySelector('.theme')
theme.onclick=()=>{
  const light=document.querySelector('footer').classList.toggle('light')
  theme.setAttribute('aria-checked',String(!light))
}
const copy=document.querySelector('.copy')
copy.onclick=async()=>{
  const phone=document.querySelector('.phone')
  try{
    await navigator.clipboard.writeText(phone.textContent)
    copy.textContent='Номер скопирован'
  }catch{
    const range=document.createRange()
    range.selectNodeContents(phone)
    const selection=getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    copy.textContent='Номер выделен для копирования'
  }
  setTimeout(()=>copy.textContent='Скопировать номер',3500)
}

// The second copy is visual only. Keep the original cards available to assistive technology.
const viewport=document.querySelector('.viewport')
const cards=viewport.querySelector('.cards')
const pause=document.querySelector('#pause')
const copyCards=cards.cloneNode(true)
copyCards.setAttribute('aria-hidden','true')
viewport.append(copyCards)
let paused=motion.matches,hovered=false,visible=false,previous=0,offset=0
function syncPause(){
  pause.textContent=paused?'Запустить ленту':'Пауза'
}
syncPause()
pause.onclick=()=>{paused=!paused;syncPause()}
function stopReading(){paused=true;syncPause()}
viewport.onpointerenter=e=>{hovered=e.pointerType==='mouse'}
viewport.onpointerleave=()=>hovered=false
viewport.onpointerdown=stopReading
viewport.onfocus=stopReading
viewport.onwheel=e=>{if(e.deltaX)stopReading()}
motion.addEventListener('change',()=>{paused=motion.matches;syncPause()})
function roll(now){
  if(!visible)return
  const dt=Math.min(50,now-previous)
  previous=now
  if(!paused&&!hovered){
    offset+=dt*.027
    if(offset>=1){
      viewport.scrollLeft=(viewport.scrollLeft+Math.floor(offset))%cards.offsetWidth
      offset%=1
    }
  }
  requestAnimationFrame(roll)
}
new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting&&!visible){visible=true;requestAnimationFrame(roll)}
  else if(!entry.isIntersecting)visible=false
}).observe(viewport)
document.querySelectorAll('.perks article').forEach((el,i)=>{
  el.classList.add('reveal')
  el.style.setProperty('--delay',i*75+'ms')
  observer.observe(el)
})
