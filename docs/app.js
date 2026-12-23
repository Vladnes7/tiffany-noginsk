const header=document.querySelector('header')
const menu=document.querySelector('#menu')
const dialog=document.querySelector('dialog')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const hero=document.querySelector('.hero')
function update(){
  header.classList.toggle('compact',scrollY>45)
  const progress=motion.matches?0:Math.min(1,scrollY/(hero.offsetHeight*.75))
  hero.style.setProperty('--sc-p',progress)
}
addEventListener('scroll',update,{passive:true})
addEventListener('resize',update)
motion.addEventListener('change',update)
update()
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
    dialog.showModal()
  }
})
dialog.querySelectorAll('a').forEach(link=>link.onclick=()=>dialog.close())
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
document.querySelectorAll('#works .track button').forEach(button=>{
  button.onclick=()=>{
    const source=button.querySelector('img')
    photo.querySelector('img').src=source.src
    photo.querySelector('img').alt=source.alt
    photo.showModal()
  }
})
const film=document.querySelector('#film'), player=film.querySelector('video')
const films={studio:'studio.mp4',process:'process.mp4'}
document.querySelectorAll('[data-film]').forEach(button=>{
  button.onclick=()=>{
    player.src=films[button.dataset.film]
    film.showModal()
    player.play().catch(()=>player.focus())
  }
})
film.onclose=()=>player.pause()
document.querySelectorAll('[data-pick]').forEach(button=>{
  button.onclick=()=>{
    document.querySelectorAll('.list button')[button.dataset.pick].click()
  }
})
const reviews=document.querySelector('#reviews .track')
const dots=document.querySelector('.controls')
function pages(){
  const count=innerWidth<=740?1:innerWidth<=1050?2:3
  const total=Math.ceil(reviews.children.length/count)
  if(dots.childElementCount===total)return
  dots.replaceChildren()
  for(let i=0;i<total;i++){
    const dot=document.createElement('button')
    dot.setAttribute('aria-label','Страница отзывов '+(i+1))
    dot.onclick=()=>reviews.scrollTo({left:reviews.children[i*count].offsetLeft-reviews.children[0].offsetLeft,behavior:motion.matches?'instant':'smooth'})
    dots.append(dot)
  }
  selected()
}
function selected(){
  const index=Math.round(reviews.scrollLeft/(reviews.scrollWidth-reviews.clientWidth)*(dots.childElementCount-1))
  Array.from(dots.children).forEach((button,i)=>button.setAttribute('aria-pressed',i===index))
}
pages()
addEventListener('resize',pages)
reviews.addEventListener('scroll',selected,{passive:true})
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
