'use strict';
const one = (selector, scope = document) => scope.querySelector(selector);
const many = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const root = document.documentElement.dataset.root;
const page = document.documentElement.dataset.page;
const profile = PROFILES[page];
const siteBase = new URL(root, location.href);
const localFile = location.protocol === 'file:';
const indexPage = localFile ? 'index.html' : '';
if(localFile)one('.brand').href=root+indexPage;
const paths = {
  ne: '<path d="M5 19 19 5M6 5h13v13"/>',
  arrow: '<path d="M3 12h17M13 5l7 7-7 7"/>',
  down: '<path d="M12 3v18M5 14l7 7 7-7"/>',
  menu: '<path d="M3 7h18M3 17h18"/>',
  close: '<path d="M5 5l14 14M5 19 19 5"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  print:'<path d="M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6z"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>',
  mail:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>',
  plane:'<path d="M2 11 22 3l-5 18-7-6-4 3v-5l11-7-9 8"/>',
  book:'<path d="M12 6C8 3 6 3 2 4v15c4-1 6-1 10 2 4-3 6-3 10-2V4c-4-1-6-1-10 2v15"/>',
  github:'<path d="M9 21v-3c-4 1-4-2-5-2m11 5v-4c0-1-.4-1.6-1-2 3-.5 6-1.5 6-6 0-1.5-.5-2.6-1.5-3.5.2-.9.4-2-.2-3.1-1.3 0-2.6.7-3.5 1.4a12 12 0 0 0-5.6 0C8.3 3.1 7 2.4 5.7 2.4c-.6 1.1-.4 2.2-.2 3.1C4.5 6.4 4 7.5 4 9c0 4.5 3 5.5 6 6-.6.4-1 1-1 2v1"/>'
};
const ico = name => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>';
many('[data-icon]').forEach(x=>x.outerHTML=ico(x.dataset.icon));
const ext = 'target="_blank" rel="noopener noreferrer"';
const channels = '<a href="https://t.me/'+CONTACT.telegram+'" '+ext+'>'+ico('plane')+'Telegram '+ico('ne')+'</a><a href="mailto:'+CONTACT.email+'">'+ico('mail')+CONTACT.email+ico('ne')+'</a>';

for(const link of many('a.stat[data-fact]')){
  const button=document.createElement('button');
  button.className='stat';
  button.dataset.fact=link.dataset.fact;
  button.setAttribute('aria-haspopup','dialog');
  button.innerHTML=link.innerHTML;
  link.replaceWith(button);
}
const projects=PROJECTS.map(([id,area,year,title,desc,problem,role,result,tags,position,lesson])=>({
 id,area,year,title,desc,problem,role,result,tags,position,lesson,book:BOOKS[id]||null
}));
const findCase=id=>projects.find(p=>p.id===id);
const popup=one('#popup');
function showDialog(content){
  one('.popup-body').innerHTML=content;
  document.body.classList.add('locked');
  popup.showModal();
  one('.close').focus({preventScroll:true});
  popup.scrollTop=0;
}
popup.addEventListener('close',()=>document.body.classList.remove('locked'));
popup.addEventListener('click',e=>{if(e.target===popup){
  const r=popup.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)popup.close();
}});
one('.close').onclick=()=>popup.close();
let timer;
function notify(msg){
  one('#toast').textContent=msg;
  one('#toast').classList.add('show');
  clearTimeout(timer);
  timer=setTimeout(()=>one('#toast').classList.remove('show'),3100);
}
async function copyText(str,button){
  try{
    await navigator.clipboard.writeText(str);
    if(popup.open){button.textContent='Скопировано';}
    else notify('Ссылка скопирована');
  }catch{
    if(popup.open)button.textContent=str;
    else window.prompt('Скопируйте ссылку',str);
  }
}
function contact(){
  showDialog('<p class="eyebrow">Юрий Ким · Москва</p><h2 id="popup-title">Связаться со мной</h2><p>Быстрее всего отвечаю в Telegram. Готов обсудить руководящую роль, задачи команды и формат работы.</p><div class="contact-links">'+channels+'</div><button class="quiet" id="copyMail">'+ico('copy')+' Скопировать почту</button>');
  one('#copyMail').onclick=e=>copyText(CONTACT.email,e.currentTarget);
}
function readingURL(p){
  const shown=filter==='all'||PROFILES[filter].projects.includes(p.id);
  const source=new URLSearchParams({from:page||'home',filter:shown?filter:'all'});
  const file = 'books/'+p.id+'/'+indexPage;
  return root+file+'?'+source.toString();
}
function details(p){
  const actions='<a class="primary" href="'+readingURL(p)+'">'+ico('book')+'Читать книгу</a>'+
    '<a class="quiet" href="'+readingURL(p)+'#results">Результаты '+ico('arrow')+'</a>';
  const brief=BRIEFS[p.id];
  const labels=brief?.labels || ['Операционная задача','Мой вклад','Что изменилось'];
  const sections=labels.map((h,i)=>'<h3>'+h+'</h3><p>'+[p.problem,p.role,p.result][i]+'</p>').join('');
  const lesson=p.lesson ? '<div class="lesson"><h3>Что это значит для вас</h3><p>'+p.lesson+'</p></div>' : '';
  showDialog('<div class="minute"><p class="eyebrow">'+p.area+' · '+p.year+'</p><h2 id="popup-title">'+p.title+'</h2>'+
    '<p class="mandate">'+p.position+'</p>'+sections+lesson+
    '<div class="actions">'+actions+'</div></div>');
}
const tracks=Object.entries(PROFILES);
const requestedFilter=new URLSearchParams(location.search).get('filter');
let filter=requestedFilter==='all'||Object.hasOwn(PROFILES,requestedFilter)?requestedFilter:(profile?page:'all');
const filters=one('#filters');
filters.innerHTML=[['all',{short:'Все кейсы'}],...tracks].map(([key,obj])=>'<button data-filter="'+key+'" aria-pressed="false">'+obj.short+'</button>').join('');
function bookCard(p,i,selection){
  const focus=filter==='all' && p.id==='service-center-repairs';
  const url=readingURL(p);
  const wide=filter==='all'?p.id==='support-strategy':(selection.length%3===1&&i===0);
  const half=filter!=='all' && selection.length%3===2 && i<2;
  const mode=wide?' wide':half?' half':'';
  return '<article id="book-'+p.id+'" class="feature'+mode+(focus?' flagship':'')+'">'+
    '<a class="cover" data-book="'+String(p.book).padStart(2,'0')+'" href="'+url+'" aria-label="Читать книгу «'+p.title+'»">'+
      '<img width="300" height="384" loading="lazy" src="'+root+'assets/cover-'+p.book+'.svg" alt="">'+
      (focus?'<span class="flag">Главный кейс</span>':'')+'</a>'+
    '<div class="feature-main"><div class="meta">'+p.area+'<span> · '+p.year+'</span></div><h3>'+p.title+'</h3><p>'+p.desc+'</p>'+
    '<div class="book-actions"><button aria-haspopup="dialog" data-case="'+p.id+'" aria-label="Кейс за минуту. '+p.title+'">Кейс за минуту '+ico('arrow')+'</button><a href="'+url+'">Читать книгу</a></div></div></article>';
}
function renderCases(){
  const selection=filter==='all'?projects:PROFILES[filter].projects.map(findCase);
  many('button',filters).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
  const books=one('#books');
  books.classList.toggle('general',filter==='all');
  books.classList.toggle('shelf',selection.length>=3);
  books.innerHTML=selection.map(bookCard).join('');
  one('#filter-note').textContent='Показано '+selection.length+' из '+projects.length;
  const here=one('.impact');
  many('a',here).forEach(a=>{
    const chapter=a.hash;
    a.href=readingURL(findCase('support-strategy'))+chapter;
  });
}
renderCases();
function showSkill(key){
  const item=PROFILES[key];
  const nav=one('.skill-nav');
  many('button',nav).forEach(button=>{
    button.setAttribute('aria-selected',String(key===button.dataset.skill));
    button.tabIndex=key===button.dataset.skill?0:-1;
  });
  const panel=one('#skill-body');
  panel.setAttribute('aria-labelledby','tab-'+key);
  panel.innerHTML='<h3>'+item.poem+'</h3><p>'+item.note+'</p><div class="pointers">'+item.projects.slice(0,2).map(findCase).map(p=>'<button data-case="'+p.id+'">'+ico('arrow')+p.title+'</button>').join('')+'</div><div class="skill-bottom"><a class="quiet" href="'+root+key+'/'+indexPage+'" >Профиль по направлению '+ico('ne')+'</a><button class="copy" aria-label="Скопировать ссылку на профиль" title="Скопировать ссылку на профиль" data-copy="'+key+'">'+ico('copy')+'</button></div>';
}
const tablist=one('.skill-nav');
tablist.innerHTML=tracks.map(([key,item],i)=>'<button role="tab" id="tab-'+key+'" data-skill="'+key+'" aria-controls="skill-body"><small>0'+(i+1)+'</small>'+ item.name+ico('arrow')+'</button>').join('');
tablist.onkeydown=e=>{
  const buttons=many('button',tablist);
  let i=buttons.indexOf(e.target);
  if(i<0||!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
  e.preventDefault();
  i= e.key==='Home'?0:e.key==='End'?buttons.length-1:(i+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length;
  showSkill(buttons[i].dataset.skill);
  buttons[i].focus();
};
showSkill(profile?page:'operations');
one('#steps').innerHTML=CAREER.map(([period,label,description,note,id],i)=>
  '<details'+(!i?' open':'')+'><summary><span class="when">'+period+'</span><span><b>'+label+'</b><small>'+description+'</small></span>'+ico('plus')+'</summary><div class="job"><p>'+note+'</p>'+(id?'<button class="quiet" data-case="'+id+'">Пример работы '+ico('arrow')+'</button>':'')+'</div></details>').join('');
for(const a of many('.decisions a[href*="books/"]')){
  const key=a.getAttribute('href').split('books/')[1].split('/')[0];
  a.href=readingURL(findCase(key))+a.hash;
}
const burger=one('#hamburger'),menu=one('#menu');
function setMenu(open){
  burger.setAttribute('aria-expanded',String(open));menu.classList.toggle('open',open);
  burger.innerHTML=ico(open?'close':'menu');
}
burger.onclick=event=>{
  event.stopPropagation();
  setMenu(!menu.classList.contains('open'));
};
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && menu.classList.contains('open')){setMenu(false);burger.focus()}
  if(e.key==='Tab' && menu.classList.contains('open')){
    if(e.target===burger && !e.shiftKey){e.preventDefault();one('a',menu).focus()}
    else if(e.target===one('a',menu)&&e.shiftKey){e.preventDefault();burger.focus()}
    else if(e.target===menu.lastElementChild && !e.shiftKey){setMenu(false)}
  }
});
document.addEventListener('click',e=>{
  if(!burger.contains(e.target))setMenu(false);
  const button=e.target.closest('button');
  if(!button)return;
  if(button.hasAttribute('data-contact'))contact();
  if(button.hasAttribute('data-fact')){
    const [title,scope,result,path]=FACTS[Number(button.dataset.fact)];
    showDialog('<p class="eyebrow">Опыт в цифрах</p><h2 id="popup-title">'+title+'</h2><p>'+scope+'</p><p>'+result+'</p><div class="actions"><a class="primary" href="'+root+path+'/'+indexPage+'">'+PROFILES[path].name+ico('arrow')+'</a></div>');
  }
  if(button.dataset.filter){
    filter=button.dataset.filter;
    renderCases();
    // При возврате кнопкой браузера восстанавливаем выбранное направление.
    if(!localFile){
      const url=new URL(location.href);
      url.searchParams.set('filter',filter);
      url.hash='cases';
      history.replaceState(null,'',url);
    }
  }
  if(button.dataset.skill)showSkill(button.dataset.skill);
  if(button.dataset.copy)copyText(new URL(button.dataset.copy+'/'+indexPage,siteBase).href,button);
  if(button.dataset.case)details(findCase(button.dataset.case));
});
function nav(){
  let current='profile';
  for(let key of ['profile','cases','skills','career'])if(one('#'+key).getBoundingClientRect().top<=Math.min(260,innerHeight*.32))current=key;
  many('a',menu).forEach(x=>x.hash==='#'+current?x.setAttribute('aria-current','location'):x.removeAttribute('aria-current'));
}
window.addEventListener('scroll',nav,{passive:true});
nav();
one('#paper').innerHTML='<h1>Юрий Ким</h1><h2>'+(profile?profile.name:SITE_TITLE)+'</h2><p>Москва · '+CONTACT.email+' · t.me/'+CONTACT.telegram+'</p><p>'+one('#lead').textContent+'</p><h3>Масштаб работы</h3><p>'+many('.stat').map(stat=>many('strong,span',stat).map(c=>c.textContent).join(' ')).join(' · ')+'</p><h3>Опыт работы</h3>'+[0,3,4].map(i=>'<b>'+CAREER[i][0]+' · '+CAREER[i][1]+'</b><p>'+CAREER[i][3]+'</p>').join('')+'<h3>Проекты</h3>'+(profile?profile.projects.slice(0,2).map(findCase):projects.slice(0,3)).map(p=>'<b>'+p.title+'</b><p>'+p.desc+'</p>').join('')+'<p>'+document.querySelector('link[rel=canonical]').href+'</p>';
one('#print').onclick=()=>window.print();
if(page==='cases'||page==='about'){
  const target=page==='cases'?'cases':'career';
  if(!location.hash)requestAnimationFrame(()=>one('#'+target).scrollIntoView({behavior:'instant'}));
}

if(location.hash.startsWith('#book-') && !document.getElementById(location.hash.slice(1))){
  requestAnimationFrame(()=>one('#cases').scrollIntoView({behavior:'instant'}));
}
