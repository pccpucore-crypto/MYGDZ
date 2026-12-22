const $=s=>document.querySelector(s)
const paths={bookmark:'M6 4Q6 3 7 3H17Q18 3 18 4V21L12 17L6 21Z',search:'M18 10.5A7.5 7.5 0 1 1 3 10.5A7.5 7.5 0 1 1 18 10.5M16 16L21 21',list:'M8 5H21M8 12H21M8 19H21M3 5H3.5M3 12H3.5M3 19H3.5',photo:'M5 4H19Q21 4 21 6V18Q21 20 19 20H5Q3 20 3 18V6Q3 4 5 4ZM4 17L10 11L14 15L17 12L21 16M16 8a1 1 0 1 1-2 0a1 1 0 1 1 2 0',right:'M5 12H19M13 6L19 12L13 18',left:'M19 12H5M11 6L5 12L11 18',copy:'M9 9H20V21H9ZM15 5V3H4V15H5'}
const icon=(name,fill=false)=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`
$('#saved').insertAdjacentHTML('afterbegin',icon('bookmark'))
$('.search').insertAdjacentHTML('afterbegin',icon('search'))
const layout=$('#layout'),modal=$('#modal'),viewer=$('#viewer'),input=$('#query'),results=$('#results')
let saved=[]
try{saved=JSON.parse(localStorage.getItem('rus6')||'[]')}catch{}
const items=[]
const sectionTag=n=>/^\d/.test(n)?'§ '+n:n
const chapterLabel=(num,title)=>/^\d/.test(num)?sectionTag(num):title
const chapterCount=n=>n+' '+(n===1?'задание':n<5?'задания':'заданий')
// В этих упражнениях вторая часть содержит продолжение ответа.
const multipart=new Set(['a-0-11','a-0-13','a-1-0','a-1-1','a-1-5','a-1-6','a-2-1','a-2-7','a-3-1','a-3-2','a-4-0'])
const range=(a,b)=>a===b?String(a):a+'–'+b
const span=([p,,, ,end=p])=>'Стр. '+range(p,end)
for(const [mode,groups] of [['a',lessons],['n',notes]])groups.forEach(([num,title,content,more],i)=>{
 const entries=mode==='a'?content:[[0,title,content,more]]
 entries.forEach((entry,j)=>{
 const [p,name,answer,detail,end=p]=entry
 const key=mode+'-'+i+'-'+j
 const [prompt,reason,table]=p?walkthroughs[i][j]:[]
 const fullAnswer=!p||multipart.has(key)
 const rows=parts[key]
 const written=rows?rows.map(([title,text])=>title+'\n'+text.replace(/[\[\]_]/g,'')).join('\n\n'):fullAnswer?[answer,detail].filter(Boolean).join('\n\n'):answer
 items.push({key,rows,prompt,reason,table,fullAnswer,written,mode,i,j,num,title,p,name,answer,detail,end,entry,label:chapterLabel(num,title)+' · '+(p?'Задание '+(j+1)+' · '+span(entry):'Конспект')})
 })
})
const link=x=>`<a href="#${x.key}">${x.name}<small>${x.label}</small></a>`
function clearSearch(){results.hidden=true;input.value=''}
function diagram(key){
 if(key==='a-3-6'){
 const rows=[['Рюрик','Олег Вещий'],['Игорь','Ольга'],['Святослав'],['Ярополк','Олег','Владимир'],['Святополк','Ярослав','Мстислав','Борис','Глеб']]
 return `<div class="scheme"><svg viewBox="0 0 640 300" role="img" aria-label="Родословная Рюриковичей"><path d="M230 45V75 M285 90H355 M320 90V134 M320 165V179H160V196 M320 179H480V196 M320 179V196 M480 225V239H68V257 M194 239V257 M320 239V257 M446 239V257 M480 239H572V257" fill="none" stroke="#7195c4" stroke-width="2"/>${rows.map((row,y)=>row.map((name,x)=>{
 const cx=320+(x-(row.length-1)/2)*[180,180,0,160,126][y]
 return `<rect x="${cx-56}" y="${14+60*y}" width="112" height="32" fill="#eaf2ff" rx="8"/><text x="${cx}" y="${35+60*y}">${name}</text>`
 }).join('')).join('')}</svg></div>`
 }
 if(key==='a-0-4'){
 const house='<path d="M-17 0V24H17V0" fill="#ffda94"/><path d="M-23 0L0 -19L23 0Z" fill="#bd5c3a"/><path d="M-5 24V9H5V24" fill="#845132"/>'
 return `<div class="scheme"><svg viewBox="0 0 640 206" role="img" aria-label="Общее поле у рода и отдельные участки у соседей">${['Родовая община','Соседская община'].map((name,i)=>`<g transform="translate(${i*320},0)"><text x="160" y="23">${name}</text><rect x="14" y="34" width="292" height="166" fill="#f3f8ee" rx="12"/>${[68,160,252].map(x=>`<g transform="translate(${x},69)">${house}</g>`).join('')}${(i?[68,160,252]:[160]).map(x=>`<rect x="${x-(i?40:132)}" y="102" width="${i?80:264}" height="48" rx="5" fill="#f5d894"/><text x="${x}" y="132">${i?'Участок':'Общее поле'}</text>`).join('')}<text x="160" y="181">Общий луг</text></g>`).join('')}</svg></div>`
 }
 return ''
}
function answerSteps(rows){
 const format=text=>text.replace(/\[([^\]]+)\]/g,'<mark>$1</mark>').replace(/_([^_]+)_/g,'<u>$1</u>')
 const hint=rows.some(([,text])=>text.includes('['))?'<div class="insertHint"><mark>Выделено</mark> то, что нужно вписать.</div>':''
 return hint+'<ol class="answerSteps">'+rows.map(([title,text,,note])=>'<li><strong>'+title+'</strong>'+(note?'<small>'+note+'</small>':'')+'<div>'+format(text)+'</div></li>').join('')+'</ol>'
}
function solution(item){
 const {key,p,answer,detail,prompt,reason,table,fullAnswer}=item
 if(!p)return `<p class="answer">${answer}</p><p class="answer">${detail}</p>`
 const grid=table?`<div class="gridbox"><table><thead><tr>${table[0].map(t=>`<th scope="col">${t}</th>`).join('')}</tr></thead><tbody>${table.slice(1).map(row=>`<tr>${row.map(cell=>`<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:''
 const paragraphs=text=>text.split('\n\n').map(part=>`<p>${part}</p>`).join('')
 const explanation=[detail&&!fullAnswer?detail:'',reason].filter(Boolean).join('\n\n')
 return `<section class="condition"><h4>Что нужно сделать</h4><p>${prompt}</p></section>
 <section class="written"><h4>Ответ для тетради</h4>${diagram(key)}${mapFigure(key)}<div class="answer">${item.rows?answerSteps(item.rows):paragraphs(item.written)}</div></section>
 <details open class="reason"><summary>Подробный разбор</summary>${paragraphs(explanation)}${grid}</details>`
}
function catalog(groups,mode){
 const solutions=mode==='a'
 layout.innerHTML=`<section class="catalog"><h2>${solutions?'Выбери параграф':'Выбери тему конспекта'}</h2>
 ${groups.map(([num,title,entries],i)=>{
 const count=entries.length
 return `<a href="#${mode}-${i}-0"><b>${sectionTag(num)}</b><strong>${title}</strong>
 ${solutions?`<small>Стр. ${range(entries[0][0],entries.at(-1)[4]||entries.at(-1)[0])} · ${chapterCount(count)}</small>`:''}
 ${icon('right')}</a>`
 }).join('')}</section>`
}
function arrow(id,dir,label,target){
 const attrs=`class="icon" id="${id}" title="${label}" aria-label="${label}"`
 return target?`<a ${attrs} href="#${target}">${icon(dir)}</a>`:`<button ${attrs} disabled>${icon(dir)}</button>`
}
function render(){
 const hash=location.hash.slice(1),collection=hash==='saved'
 stopVoice()
 const map=contours.find(x=>x.key===hash)
 const mapping=hash==='maps'||!!map
 $('#mapNav').classList.toggle('on',mapping)
 document.body.classList.toggle('mapping',mapping)
 const guide=study.find(s=>s.key===hash)
 const learning=hash==='notes'||!!guide
 input.placeholder=learning?'Поиск по году, термину или §':'Поиск по теме или странице'
 if(learning){
  for(const el of document.querySelectorAll('#answers,#saved,#retellNav'))el.classList.remove('on')
  $('#summaries').classList.add('on')
  document.body.classList.toggle('reading',!!guide)
  $('.meta').lastChild.textContent='Учебник'
  $('.hero > p').textContent='В. Р. Мединский, А. В. Торкунов'
  return renderStudy(guide)
 }
 if(mapping){
  for(const el of document.querySelectorAll('#answers,#summaries,#saved,#retellNav'))el.classList.remove('on')
  document.body.classList.toggle('reading',!!map)
  $('.meta').lastChild.textContent='Контурные карты'
  $('.hero > p').textContent='Страницы 2–14 · 60 заданий'
  return renderContours(map)
 }
 const book=/^(stories|read)(-|$)/.test(hash)
 $('#retellNav').classList.toggle('on',book)
 $('.meta').lastChild.textContent=book?'Учебник':'Рабочая тетрадь'
 $('.hero > p').innerHTML=book?'В. Р. Мединский, А. В. Торкунов':'Е. С. Чиликина <span>•</span> Просвещение'
 if(book){
 for(const el of document.querySelectorAll('#answers,#summaries,#saved'))el.classList.remove('on')
 document.body.classList.toggle('reading',hash.startsWith('read-'))
 return renderStories(hash)
 }
 const current=items.find(x=>x.key===hash)
 const mode=current?.mode||(hash==='short'?'n':'a')
 const isAnswer=mode==='a',groups=isAnswer?lessons:notes
 document.body.classList.toggle('reading',Boolean(current))
 for(const [id,on] of [['answers',isAnswer&&!collection],['summaries',!isAnswer&&!collection],['saved',collection]])$('#'+id).classList.toggle('on',on)
 if(collection){
 layout.innerHTML='<section class="collection"><h2>Закладки</h2>'+(saved.length?saved.map(k=>items.find(x=>x.key===k)||contours.find(x=>x.key===k)||study.find(x=>x.key===k)).filter(Boolean).map(link).join(''):'<p>Пока нет закладок. Нажми на значок '+icon('bookmark')+' у решения или конспекта, чтобы сохранить его здесь.</p>')+'</section>'
 return
 }
 if(!current){
 catalog(groups,mode)
 if(!isAnswer)layout.querySelector('.catalog h2').innerHTML='<a href="#notes" class="back">Подробные конспекты по учебнику</a>Краткие конспекты по тетради'
 return
 }
 const {key,i,j,num,title,p,answer,detail,end,entry}=current
 const count=isAnswer?groups[i][2].length:0
 const chapter=k=>groups[k]&&mode+'-'+k+'-0'
 const task=k=>k>=0&&k<count&&'a-'+i+'-'+k
 layout.innerHTML=`<article>
 <div class="row"><a class="back" href="${p?'#answers':'#short'}">${icon('list')}${p?'Все параграфы':'Краткие конспекты'}</a>
 ${p?`<button class="photo">${icon('photo')}Фото тетради</button>`:'Конспект'}</div>
 <div class="chapter">
 ${arrow('prevChapter','left','Предыдущий параграф',chapter(i-1))}
 <h2><span>${sectionTag(num)}</span> ${title}</h2>
 ${arrow('nextChapter','right','Следующий параграф',chapter(i+1))}
 </div>
 ${storyButton(num)}
 ${topicMap[num]?`<div class="noteLinks">${topicMap[num].map(i=>`<a href="#${study[i].key}">Конспект · § ${study[i].num}</a>`).join('')}</div>`:''}
 ${p?`<div class="taskbar">
 ${arrow('prevTask','left','Предыдущее задание',task(j-1))}
 <form id="jump" novalidate>
 <label for="task">Задание</label>
 <input id="task" inputmode="numeric" enterkeyhint="go" autocomplete="off" aria-label="Номер задания" aria-describedby="warning" value="${j+1}">
 <span>из ${count}</span><button>Перейти</button>
 </form>
 ${arrow('nextTask','right','Следующее задание',task(j+1))}
 </div><div role="alert" id="warning"></div>
 <div class="numbers">${groups[i][2].map((e,k)=>`<a class="number ${k===j?'selected':''}" aria-label="Задание ${k+1}" href="#${task(k)}">${k+1}</a>`).join('')}</div>`:''}
 <div class="rule"></div>
 <div class="row"><h3>${p?current.name:'Главное по теме'}</h3><div class="pages">${p?span(entry):''}<button class="icon" id="mark"></button></div></div>
 ${solution(current)}
 <div class="actions"><button id="copy">${icon('copy')}Копировать</button>
 ${p&&task(j+1)?`<a class="next" href="#${task(j+1)}">Задание ${j+2}${icon('right')}</a>`:chapter(i+1)?`<a class="next" href="#${chapter(i+1)}">${sectionTag(groups[i+1][0])}${icon('right')}</a>`:`<a class="next" href="${p?'#answers':'#short'}">К списку</a>`}</div></article>`
 if(num==='Проект'){for(const el of layout.querySelectorAll('.taskbar,.numbers'))el.style.display='none'}
 if(p){
 const field=$('#task')
 field.onfocus=()=>field.select()
 field.oninput=()=>{$('#warning').textContent='';field.removeAttribute('aria-invalid')}
 $('#jump').onsubmit=e=>{
 e.preventDefault()
 const value=field.value.trim(),n=Number(value)
 if(!/^\d+$/.test(value)||n<1||n>count){
 $('#warning').textContent='Введи номер от 1 до '+count
 field.setAttribute('aria-invalid','true')
 field.focus()
 field.select()
 return
 }
 field.value=n
 field.blur()
 location.hash=task(n-1)
 }
 }
 layout.querySelectorAll('.atlas button').forEach(button=>button.onclick=()=>{
  show(button.getAttribute('aria-label'),button.querySelector('svg').outerHTML,false)
  const map=viewer.querySelector('svg')
  map.setAttribute('tabindex','0')
  map.onclick=()=>map.classList.toggle('zoom')
  map.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();map.onclick()}}
 })
 bindActions(current)
 if(p)openPhotoHandler(p,end,entry)
}
function bindActions(current){
 const {key,p}=current
 const mark=$('#mark')
 function update(){
 const on=saved.includes(key)
 mark.classList.toggle('on',on)
 mark.innerHTML=icon('bookmark',on)
 mark.setAttribute('aria-pressed',on)
 mark.title=on?'Убрать из закладок':'Добавить в закладки'
 mark.setAttribute('aria-label',mark.title)
 }
 update()
 mark.onclick=()=>{
 saved=saved.includes(key)?saved.filter(k=>k!==key):[key,...saved]
 try{localStorage.setItem('rus6',JSON.stringify(saved))}catch{}
 update()
 }
 if(p){
 $('.written h4').append($('#copy'))
 $('#copy').title='Скопировать ответ для тетради'
 }
 $('#copy').onclick=async e=>{
 const btn=e.currentTarget,original=btn.innerHTML
 try{await navigator.clipboard.writeText(current.written);btn.textContent='Скопировано'}catch{btn.textContent='Выдели текст вручную'}
 setTimeout(()=>{if(btn.textContent==='Скопировано'||btn.textContent==='Выдели текст вручную')btn.innerHTML=original},1800)
 }
}
function openPhotoHandler(p,end,entry){
 $('.photo').onclick=()=>{
 let images=''
 for(let s=p-p%2;s<=end;s+=2){
 const src=s>=28?'pages/'+s+'.jpg':'IMG2026122114'+photos[(s-6)/2]+'.jpg'
 images+=`<div class="spread ${s===20?'turned':''}"><img alt="${s===94?'Страница 94':'Страницы '+s+'–'+(s+1)}" src="${src}" style="${s===20?'image-orientation:from-image;transform:rotate(-90deg);aspect-ratio:1;object-fit:contain;display:block;':''}"></div>`
 }
 show('Фото тетради · '+span(entry),images,false)
 viewer.querySelectorAll('img').forEach(img=>img.onclick=()=>img.parentElement.classList.toggle('zoom'))
 }
}
function show(title,html,info=true){
 modal.classList.toggle('info',info)
 $('#caption').textContent=title
 viewer.innerHTML=html
 modal.showModal()
 viewer.scrollTo(0,0)
}
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
$('#about').onclick=()=>show('О материалах','<p>Е. С. Чиликина. «История России с древнейших времён до начала XVI века». Рабочая тетрадь для 6 класса, «Просвещение».</p><p>Решения составлены по фото страниц 6–94. В отдельном разделе — 12 контурных карт на страницах 2–14 с ответами и примерными схемами. Включены три блока ВПР и два примера проектных отчётов. Для карт и творческих работ приведены варианты выполнения.</p><p>Подробные конспекты § 1–43 опираются на учебник В. Р. Мединского и А. В. Торкунова 2025 года. Краткие конспекты § 11–29 составлены по темам <a href="https://trojden.com/books/russian-history/russian-history-6-class-chernikova-2021/" target="_blank" rel="noopener">учебника Т. В. Черниковой</a>. Закладки хранятся в этом браузере.</p>')
const clean=s=>s.toLowerCase().replaceAll('ё','е').trim()
input.oninput=()=>{
 const q=clean(input.value)
 results.hidden=!q
 const page=q.match(/^(?:стр(?:аница)?\.?\s*)?(\d+)$/),par=q.match(/^§\s*(\d+)$/)
 const hits=items.filter(x=>{
 if(page)return x.p&&+page[1]>=x.p&&+page[1]<=x.end
 if(par){if(!/^\d/.test(x.num))return false;let [a,b=a]=x.num.split('–');return +par[1]>=+a&&+par[1]<=+b}
 return clean([x.name,x.title,x.written,x.answer,x.detail,x.label,x.prompt,x.reason,x.table].join(' ')).includes(q)
 })
 const bookHits=stories.filter(s=>{
 if(page){const [from,to]=s.pages.split('–').map(Number);return +page[1]>=from&&+page[1]<=to}
 if(par){const [a,b=a]=s.num.split('–').map(Number);return +par[1]>=a&&+par[1]<=b}
 return clean(s.title+' '+s.first+' '+s.last).includes(q)
 }).map(s=>`<a href="${storyHash([s.i])}">${s.title}<small>Пересказ · Учебник § ${s.num} · С. ${s.pages}</small></a>`).join('')
 const mapHits=contours.filter(m=>page?+page[1]>=m.page&&+page[1]<=m.end:clean([m.label,m.name,m.written].join(' ')).includes(q)).map(link).join('')
 const answers=document.body.classList.contains('mapping')?mapHits+hits.map(link).join(''):hits.map(link).join('')+mapHits
 const studyHits=findStudy(q,page,par)
 results.innerHTML=($('#summaries').classList.contains('on')?studyHits+answers+bookHits:$('#retellNav').classList.contains('on')?bookHits+studyHits+answers:answers+studyHits+bookHits)||'<p>Ничего не найдено. Попробуй тему, § или страницу из тетради или учебника.</p>'
 results.scrollTop=0
}
document.addEventListener('keydown',e=>{
 if(modal.open)return
 if(e.target.id==='task')return
 if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&e.target.tagName!=='INPUT'&&['ArrowLeft','ArrowRight'].includes(e.key)){
 const control=$('#'+(e.key==='ArrowLeft'?'prev':'next')+(e.shiftKey||!$('#task')?'Chapter':'Task'))
 if(control){e.preventDefault();control.click()}
 }
 if(e.key==='Escape')clearSearch()
 if(e.key==='/'&&document.activeElement!==input){e.preventDefault();input.focus()}
 if(document.activeElement===input&&['Enter','ArrowDown'].includes(e.key)&&!results.hidden){
 e.preventDefault();const first=results.querySelector('a')
 if(e.key==='Enter')first?.click();else first?.focus()
 }
})
document.addEventListener('click',e=>{
 if(!e.target.closest('.search')||e.target.closest('a'))clearSearch()
 if(e.target.closest('#results a')){input.blur();layout.scrollIntoView()}
})
window.onhashchange=()=>{
 render()
 window.scrollTo(0,0)
}
render()

let touch
layout.addEventListener('touchstart',e=>{
 touch=e.touches.length===1&&!e.target.closest('input,.atlas,.scheme,.gridbox,button,a,summary')?e.touches[0]:null
},{passive:true})
layout.addEventListener('touchend',e=>{
 if(!touch)return
 const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY
 touch=null
 if(Math.abs(dx)>65&&Math.abs(dx)>2*Math.abs(dy)&&!window.getSelection().toString()){
 const type=e.target.closest('.chapter')||!$('#task')?'Chapter':'Task'
 $('#'+(dx>0?'prev':'next')+type)?.click()
 }
},{passive:true})

function renderContours(map){
 const pageNav=()=>'<div class="pageSelect" aria-label="Страницы карт">'+contours.map(m=>`<a href="#${m.key}" ${m===map?'aria-current="page"':''} aria-label="Страница ${m.range}">${m.range}</a>`).join('')+'</div>'
 if(!map){
  layout.innerHTML=`<section class="catalog contourList"><h2>Контурные карты</h2>${pageNav()}${contours.map(m=>`<a href="#${m.key}"><b>С. ${m.range}</b><strong>${m.name}</strong><small>${m.steps.length} заданий</small>${icon('right')}</a>`).join('')}</section>`
  return
 }
 const i=contours.indexOf(map),prev=contours[i-1],next=contours[i+1]
 const image=map.page===14?`<image href="${map.file}" width="675" height="900"/>`:`<image href="${map.file}" width="900" height="1200" transform="translate(0 900) rotate(-90)"/>`
 const modes=['Все задания','Оригинал',...map.steps.map((_,n)=>'№ '+(n+1))]
 const source='https://pomogalka.me/6-klass/istoriya/medinskij-istoriya-rossii-konturnaya-karta/stranica-'+(map.page===10||map.page===11?'10-11':map.range.replace('–','-'))+'/'
 layout.innerHTML=`<article class="contour"><div class="row"><a class="back" href="#maps">${icon('list')}Все карты</a><button class="photo">${icon('photo')}Фото задания</button><button class="icon" id="mark"></button></div>
 ${pageNav()}
 <div class="chapter">${arrow('prevChapter','left','Предыдущая карта',prev?.key)}<h2><span>С. ${map.range}</span> ${map.name}</h2>${arrow('nextChapter','right','Следующая карта',next?.key)}</div>
 <div class="contourGrid">
 <div class="contourStage">
 <div class="modes" role="group" aria-label="Что показать на карте">${modes.map((t,k)=>`<button data-mode="${k}">${t}</button>`).join('')}</div>
 <button class="contourPicture" aria-label="Увеличить карту"><svg class="mapImage" role="img" aria-label="${map.name}" viewBox="${map.view}">${image}<g class="overlay"><rect width="1200" height="900" fill="white" opacity=".19"/>${map.steps.map(r=>'<g class="layer">'+r[2]+'</g>').join('')}</g></svg><span>Увеличить карту ↗</span></button>
 <p class="mapNote">Границы и маршруты показаны схематично. При обводке ориентируйся на контуры в атласе.</p></div>
 <section class="mapAnswers" aria-live="polite"><h3>Ответы по заданиям</h3>${map.steps.map(([title,text],j)=>`<section class="mapStep"><button data-mode="${j+2}"><b>${j+1}</b><strong>${title}</strong></button><p>${text}</p></section>`).join('')}</section></div>
 <div class="actions"><button id="copy">${icon('copy')}Копировать ответы</button>${next?`<a class="next" href="#${next.key}">С. ${next.range} ${icon('right')}</a>`:'<a class="next" href="#maps">Все карты</a>'}</div>
 <details class="mapNote"><summary>Материалы для сверки</summary><a href="${source}" target="_blank" rel="noopener">Помогалка · карта на с. ${map.range}</a>${map.page===12?'<br><a href="https://militera.lib.ru/h/kargalov_vv/06.html" target="_blank" rel="noopener">В. В. Каргалов о казанских походах</a>':''}</details></article>`
 // Подписи остаются над линиями соседних заданий.
 const overlay=$('.overlay')
 const textGroups=[...overlay.querySelectorAll('.layer')].map(group=>{
  const labels=document.createElementNS('http://www.w3.org/2000/svg','g')
  labels.classList.add('mapNames')
  labels.append(...group.querySelectorAll('text'))
  overlay.append(labels)
  return labels
 })
 // В общем виде совпадающие подписи разных заданий оставляем один раз.
 const seen=new Set(),duplicates=[]
 for(const group of textGroups)for(const text of group.children){
  const id=text.outerHTML
  if(seen.has(id))duplicates.push(text)
  seen.add(id)
 }
 const stage=$('.contourStage')
 const picture=$('.contourPicture svg')
 let mode=0
 function select(k){
  mode=k
  layout.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.mode===mode))
  duplicates.forEach(text=>text.style.display=k===0?'none':'')
  $('.overlay').style.display=k===1?'none':''
  layout.querySelectorAll('.layer').forEach((el,j)=>textGroups[j].style.display=el.style.display=k>1&&j!==k-2?'none':'')
  layout.querySelectorAll('.mapStep').forEach((el,j)=>el.hidden=k>1&&j!==k-2)
  $('.mapAnswers h3').textContent=k>1?'Ответ к заданию':'Ответы по заданиям'
  mapCopy.written=k>1?(k-1)+'. '+map.steps[k-2].slice(0,2).join('\n'):map.written
  $('#copy').innerHTML=icon('copy')+(k>1?'Копировать ответ':'Копировать ответы')
 }
 const mapCopy={...map}
 bindActions(mapCopy)
 select(2)
 layout.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{
  const k=+b.dataset.mode
  select(k)
  if(stage.getBoundingClientRect().top<0)stage.scrollIntoView({block:'start'})
 })
 const enlarge=(title,svg)=>{
  show(title,svg,false)
  const el=viewer.querySelector('svg')
  el.classList.add('contourZoom')
  el.tabIndex=0
  el.onclick=e=>{
   const rect=el.getBoundingClientRect()
   const x=(e.clientX-rect.x)/rect.width,y=(e.clientY-rect.y)/rect.height
   el.classList.toggle('zoom')
   viewer.scrollTo(el.clientWidth*x-viewer.clientWidth/2,el.clientHeight*y-viewer.clientHeight/2)
  }
  el.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();el.classList.toggle('zoom')}}
 }
 $('.contourPicture').onclick=()=>enlarge(map.label+' · '+modes[mode],picture.outerHTML)
 $('.photo').onclick=()=>enlarge('Фото задания · С. '+map.range,`<svg class="mapImage" viewBox="0 0 ${map.page===14?'675':'1200'} 900">${image}</svg>`)
}
