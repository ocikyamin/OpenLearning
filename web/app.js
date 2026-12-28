import { exercises } from './exercises.js';

const $ = selector => document.querySelector(selector);
const main = $('#main');
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const enc = encodeURIComponent;
const fileURL = path => path.split('/').map(enc).join('/');
const icon = path => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
const mark = icon('M6 4Q6 3 7 3H17Q18 3 18 4V21L12 17L6 21Z');
const next = icon('M9 5L16 12L9 19');
const back = icon('M15 5L8 12L15 19');
const search = icon('M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L21 21');
const download = icon('M12 3V15M7 10L12 15L17 10M4 16V21H20V16');
const subjects = {
  'Python Programming':['Py','Python','Dari variabel dan perulangan hingga proyek pertama dengan Python.'],
  'Web Programming':['</>','Web Programming','Susun halaman HTML, atur tampilannya dengan CSS, lalu buat interaksi dengan JavaScript.'],
  'Teknologi Web':['API','Teknologi Web','Baca spesifikasi REST API, skema basis data, dan panduan pengujian.'],
  'Mobile Programming':['Kt','Mobile Programming','Kembangkan aplikasi dengan Kotlin, Flutter, atau Ionic.'],
  'Pemrograman I (Visual Basic .Net)':['VB','Pemrograman I','Bangun aplikasi perpustakaan dengan Visual Basic .NET.'],
  'Pemrograman II (VB.Net-MySQL)':['SQL','Pemrograman II','Hubungkan formulir VB.NET dengan basis data MySQL.'],
  'Pemrograman III (PHP-MySQL)':['PHP','Pemrograman III','Buat aplikasi PHP dan MySQL dengan CodeIgniter atau Laravel.'],
  'DSS':['DSS','Sistem Pendukung Keputusan','Bandingkan alternatif dengan metode SAW dan MAUT.'],
  'Linux':['~$','Linux','Siapkan Ubuntu di Windows melalui WSL.'],
  'Praktek Komputer':['XLS','Praktik Komputer','Unduh lembar kerja untuk berlatih mengolah data di Excel.'],
  'Master Prompt FW PARTS':['{ }','Kerangka PARTS','Susun dokumen kebutuhan, rencana teknis, dan pengujian perangkat lunak.'],
  'OpenCopy':['CI','OpenCopy','Pelajari alur registrasi, login, dan pengelolaan pengaduan di CodeIgniter.'],
  'Ebook':['Aa','Buku digital','Temukan referensi tambahan dari koleksi buku pemrograman.']
};
const fallback = new Map();
function read(key,def){
  if(fallback.has(key)) return fallback.get(key);
  try {return JSON.parse(localStorage.getItem('ol:'+key)) ?? def;} catch {return def;}
}
function write(key,value){
  fallback.set(key,value);
  try {localStorage.setItem('ol:'+key,JSON.stringify(value));}
  catch {$('footer span').textContent='Penyimpanan terbatas pada tab ini.';}
}
function theme(dark){
  document.documentElement.dataset.theme=dark?'dark':'light';
  $('#theme').innerHTML=dark?icon('M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12M12 1V4M12 20V23M1 12H4M20 12H23M4 4L6 6M18 18L20 20M4 20L6 18M18 6L20 4'):icon('M20 15A9 9 0 0 1 9 4A9 9 0 1 0 20 15Z');
  $('#theme').setAttribute('aria-label',dark?'Gunakan tema terang':'Gunakan tema gelap');
}
theme(read('dark',matchMedia('(prefers-color-scheme: dark)').matches));
$('#theme').onclick=()=>{const dark=document.documentElement.dataset.theme!=='dark';theme(dark);write('dark',dark)};
const motion=matchMedia('(prefers-reduced-motion: no-preference) and (pointer: fine)');
let lenis;
function scrollMode(){
  lenis?.destroy();
  lenis=motion.matches && window.Lenis ? new window.Lenis({autoRaf:true}) : null;
}
motion.addEventListener('change',scrollMode);
scrollMode();
function jump(y){
  if(!lenis) return scrollTo(0,y);
  // The previous route may have been shorter than the requested position.
  lenis.resize();
  lenis.scrollTo(y,{immediate:true});
}
history.scrollRestoration='manual';
const catalog=new Map(), groups=new Map();
const stored=read('bookmarks',[]);
const bookmarks=new Set(Array.isArray(stored)?stored:[]);
let active,version=0,query='',size=Number(read('size',20));
if(![16,18,20,22,24,26].includes(size)) size=20;
function nav(){
  $('#saved').innerHTML=`${mark} Tersimpan${bookmarks.size?` (${bookmarks.size})`:''}`;
  $('#saved').toggleAttribute('data-active',location.hash==='#saved');
}
function badge(key){
  const [tag]=subjects[key];
  return `<span class="tag tone${Object.keys(subjects).indexOf(key)%5}" aria-hidden="true">${esc(tag)}</span>`;
}
const subject=key=>`<span class="subject">${badge(key)}${esc(subjects[key][1])}</span>`;
const parentLink=key=>`<a class="back" href="#course/${enc(key)}">${back}${esc(subjects[key][1])}</a>`;
function row(item){
  const {path,kind,key,title}=item;
  const file=kind==='file';
  const format=kind==='md'?'Materi':path.split('.').pop().toUpperCase();
  const label=read('done:'+path,false)?'Selesai':read('pos:'+path,0)>0?'Lanjutkan':format;
  const folder=path.split('/').slice(1,-1).filter(x=>!/^[-.]+$/.test(x)).join(' / ');
  return `<a class="doc row" ${file?`download href="files/${fileURL(path)}"`:`href="#read/${enc(path)}"`}>
    <span><small>${esc([subjects[key][1],folder].filter(Boolean).join(' / '))}</small><strong>${esc(title)}</strong></span>
    ${bookmarks.has(path)?mark:''}<span class="format">${esc(label)}</span>${file?download:next}</a>`;
}
function home(){
  const last=catalog.get(read('last',''));
  const featured=last || groups.get('Python Programming')?.find(i=>i.kind==='md') || [...catalog.values()].find(i=>i.kind==='md');
  const {key,path,title}=featured;
  main.innerHTML=`<section class="hero"><div>${subject(key)}<h1>${last?esc(title):'Langkah pertama dengan Python'}</h1>
    <p>${esc(subjects[key][2])}</p><a class="btn" href="#read/${enc(path)}">${last?'Lanjut membaca':'Mulai belajar'}${next}</a></div>
    <img src="art.svg" alt="" width="510" height="345"></section>
    <div class="bar"><h2>Mata kuliah</h2><label>${search}<input type="search" aria-label="Cari materi atau mata kuliah" placeholder="Cari materi atau mata kuliah"></label></div>
    <p id="count" role="status"></p><section id="list"></section>`;
  const input=$('input');input.value=query;
  function filter(){
    query=input.value;
    const q=query.trim().toLowerCase();
    $('.hero').hidden=!!q;
    $('.bar h2').textContent=q?'Hasil pencarian':'Mata kuliah';
    if(q){
      const terms=q.split(/\s+/);
      const matches=[...catalog.values()].filter(i=>terms.every(t=>i.index.includes(t))).sort((a,b)=>Number(b.title.toLowerCase().includes(q))-Number(a.title.toLowerCase().includes(q)));
      $('#count').textContent=matches.length?`${matches.length} hasil`:'Tidak ada hasil. Coba kata lain, misalnya “MySQL”.';
      $('#list').innerHTML=matches.map(row).join('');
    }else{
      $('#count').textContent='';
      $('#list').innerHTML=Object.keys(subjects).filter(k=>groups.has(k)).map(k=>`<a class="row course" href="#course/${enc(k)}">${badge(k)}<span><strong>${esc(subjects[k][1])}</strong><small>${esc(subjects[k][2])}</small></span><span class="format">${groups.get(k).length} materi</span>${next}</a>`).join('');
    }
  }
  input.oninput=filter;filter();
}
function collection(key){
  const items=groups.get(key);
  if(!items) return missing();
  const folders=[...new Set(items.map(i=>i.path.split('/').length>2?i.path.split('/')[1]:''))];
  main.innerHTML=`<section class="collection"><a class="back" href="#home">${back}Mata kuliah</a><h1>${badge(key)}${esc(subjects[key][1])}</h1><p>${esc(subjects[key][2])}</p>
    <div class="bar"><h2>Daftar materi</h2>${exercises[key]?.length?`<a class="btn" href="#quiz/${enc(key)}">Latihan mandiri${next}</a>`:''}</div>
    ${folders.length>1?'<label>Bagian <select aria-label="Filter bagian"><option value="">Semua bagian</option>'+folders.filter(Boolean).map(f=>`<option>${esc(f)}</option>`).join('')+'</select></label>':''}<section id="list">${items.map(row).join('')}</section></section>`;
  const select=$('select');if(select)select.onchange=()=>{$('#list').innerHTML=items.filter(i=>!select.value||i.path.split('/')[1]===select.value).map(row).join('')};
}
function saved(){
  const items=[...bookmarks].reverse().map(p=>catalog.get(p)).filter(Boolean);
  main.innerHTML=`<section class="collection"><a class="back" href="#home">${back}Mata kuliah</a><h1>Materi tersimpan</h1>${items.map(row).join('')||'<p>Pilih ikon penanda saat membaca untuk menyimpan materi di sini.</p>'}</section>`;
}
function quiz(key){
  const questions=exercises[key];if(!Array.isArray(questions)||!groups.has(key))return missing();
  let n=0,score=0;
  function show(){
    const q=questions[n];
    main.innerHTML=`<section class="quiz">${parentLink(key)}<h1>Latihan mandiri</h1>${q?`<p>Soal ${n+1} dari ${questions.length}</p><h2>${esc(q.question)}</h2>${q.options.map(o=>`<button class="choice">${esc(o)}</button>`).join('')}<p role="status"></p><button class="btn" hidden>${n===questions.length-1?'Lihat hasil':'Soal berikutnya'}${next}</button>`:`<p>Jawaban benar: ${score} dari ${questions.length}.</p><button class="btn">Coba lagi</button>`}</section>`;
    const choices=main.querySelectorAll('.choice');
    choices.forEach((el,j)=>el.onclick=()=>{
      choices.forEach(b=>b.disabled=true);choices[q.answer].classList.add('correct');
      if(j===q.answer)score++;else el.classList.add('wrong');
      $('.quiz [role=status]').textContent=(j===q.answer?'Benar. ':'Jawaban: '+q.options[q.answer]+'. ')+q.why;
      $('.quiz .btn').hidden=false;$('.quiz .btn').focus({preventScroll:true});
    });
    $('.quiz .btn').onclick=()=>{if(q)n++;else n=score=0;show();main.focus();jump(0)};
  }
  show();
}
function missing(){main.innerHTML='<h1>Materi tidak ditemukan</h1><a class="back" href="#home">Kembali ke beranda</a>'}
function scrollState(){
  if(!active)return;
  const limit=document.documentElement.scrollHeight-innerHeight;
  const ratio=limit>0?Math.min(1,Math.max(0,scrollY/limit)):0;
  if(!CSS.supports('animation-timeline: scroll()'))$('#progress').style.transform=`scaleX(${ratio})`;
  fallback.set('pos:'+active,ratio);
}
function persist(){if(active)write('pos:'+active,read('pos:'+active,0))}
window.addEventListener('scroll',scrollState,{passive:true});
window.addEventListener('scrollend',persist);
window.addEventListener('pagehide',persist);
function decorate(article,path){
  for(const pre of article.querySelectorAll('pre')){
    const box=document.createElement('div');box.className='snippet';
    const language=pre.querySelector('code')?.className.match(/language-([^ ]+)/)?.[1]||'Kode';
    box.innerHTML=`<div class="codebar"><span>${esc(language)}</span><button>Salin kode</button></div>`;
    pre.before(box);box.append(pre);pre.setAttribute('data-lenis-prevent','');
    const button=box.querySelector('button');
    button.onclick=async()=>{
      try{await navigator.clipboard.writeText(pre.textContent);button.textContent='Tersalin'}
      catch{window.getSelection().selectAllChildren(pre);button.textContent='Salin manual'}
      setTimeout(()=>button.textContent='Salin kode',1800);
    };
  }
  for(const link of article.querySelectorAll('a[href^="#"]')){
    const href=link.getAttribute('href');
    if(!href.startsWith('#read/'))link.href='#read/'+enc(path)+'/'+href.slice(1);
  }
  const heads=[...article.querySelectorAll('h1[id],h2[id],h3[id]')];
  if(heads.length>1){
    const details=document.createElement('details');details.className='toc';
    details.innerHTML='<summary>Daftar isi</summary><div data-lenis-prevent>'+heads.map(h=>`<a href="#read/${enc(path)}/${enc(h.id)}">${esc(h.textContent)}</a>`).join('')+'</div>';
    article.before(details);
    details.onclick=e=>{if(e.target.closest('a'))details.open=false};
    $('.reader').addEventListener('click',e=>{
      const link=e.target.closest('a');
      if(link && link.href===location.href){e.preventDefault();focusSection(article,decodeURIComponent(link.hash.split('/')[2]||''))}
    });
  }
}
async function reader(path,anchor,token){
  const item=catalog.get(path);if(!item||item.kind==='file')return missing();
  const {key,title,kind}=item;
  const url='files/'+fileURL(path);
  let body='';
  if(kind==='md'){
    const response=await fetch('content/'+fileURL(path)+'.html');
    if(!response.ok)throw Error('Materi tidak tersedia');
    body=await response.text();
  }
  if(token!==version)return;
  const items=groups.get(key).filter(i=>i.kind!=='file');
  const following=items[items.indexOf(item)+1];
  main.innerHTML=`<div id="progress" aria-hidden="true"></div><section class="reader">
    <div class="tools">${parentLink(key)}<div>${kind==='md'?'<button class="icon" id="minus" aria-label="Perkecil teks">A−</button><button class="icon" id="plus" aria-label="Perbesar teks">A+</button>':''}<button id="save" class="icon" aria-label="Simpan materi" title="Simpan materi" aria-pressed="${bookmarks.has(path)}">${mark}</button></div></div>
    ${kind==='md'?'<article class="prose"></article>':`<h1>${esc(title)}</h1><a href="${url}" target="_blank" rel="noopener" class="back">Buka PDF di tab baru</a><iframe title="${esc(title)}" src="${url}"></iframe>`}
    <div class="end"><button id="done"></button><a href="https://github.com/ocikyamin/OpenLearning/blob/main/${fileURL(path)}" rel="noreferrer">Lihat sumber</a></div>
    ${following?`<a class="row" href="#read/${enc(following.path)}"><span><small>Materi berikutnya</small><strong>${esc(following.title)}</strong></span>${next}</a>`:exercises[key]?.length?`<a class="btn" href="#quiz/${enc(key)}">Latihan mandiri${next}</a>`:parentLink(key)}</section>`;
  const save=$('#save');
  save.onclick=()=>{if(bookmarks.has(path))bookmarks.delete(path);else bookmarks.add(path);write('bookmarks',[...bookmarks]);save.setAttribute('aria-pressed',bookmarks.has(path));nav()};
  const done=$('#done');
  function completion(value){done.textContent=value?'Selesai dibaca':'Tandai selesai';done.setAttribute('aria-pressed',value)}
  completion(read('done:'+path,false));
  done.onclick=()=>{const value=done.getAttribute('aria-pressed')!=='true';write('done:'+path,value);completion(value)};
  const article=$('.prose');
  if(article){
    article.innerHTML=body;
    if(!article.querySelector('h1') || !article.firstElementChild?.matches('h1')){
      const h=document.createElement('h1');h.textContent=title;article.prepend(h);
    }
    decorate(article,path);
    function resize(step){size+=step;article.style.setProperty('--size',size+'px');$('#minus').disabled=size<=16;$('#plus').disabled=size>=26;if(step)write('size',size)}
    resize(0);$('#minus').onclick=()=>resize(-2);$('#plus').onclick=()=>resize(2);
  }
  write('last',path);
  const pos=read('pos:'+path,0);
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  if(token!==version)return;
  if(anchor)focusSection(article,anchor);
  else jump(pos*Math.max(0,document.documentElement.scrollHeight-innerHeight));
  active=path;scrollState();
}
function focusSection(article,anchor){
  const target=article?.querySelector('#'+CSS.escape(anchor || 'missing'));
  if(!target)return;
  target.tabIndex=-1;
  target.focus({preventScroll:true});
  jump(target.getBoundingClientRect().top+scrollY-84);
}
async function route(){
  const token=++version;persist();active=null;
  const [view,raw,hash]=location.hash.slice(1).split('/');
  nav();jump(0);main.innerHTML='<p role="status">Memuat materi…</p>';
  try{
    const key=decodeURIComponent(raw||'');
    if(view==='read')await reader(key,decodeURIComponent(hash||''),token);
    else if(view==='course')collection(key);
    else if(view==='saved')saved();
    else if(view==='quiz')quiz(key);
    else home();
    if(token!==version)return;
    const title=view==='read'?catalog.get(key)?.title:view==='course'?subjects[key]?.[1]:view==='saved'||view==='quiz'?$('h1')?.textContent:'';
    document.title=title?`${title} · OpenLearning`:'OpenLearning';
    if(!document.activeElement.closest('.prose'))main.focus({preventScroll:true});
  }catch(error){if(token===version)missing();console.error(error)}
}
$('.skip').onclick=e=>{e.preventDefault();main.focus()};
$('.brand').onclick=()=>{query='';if(location.hash==='#home')route()};
async function start(){
  const response=await fetch('catalog.json');if(!response.ok)throw Error('Katalog tidak tersedia');
  for(const item of await response.json()){
    item.key=item.path.split('/')[0];
    if(!Object.hasOwn(subjects,item.key))subjects[item.key]=['Aa',item.key,'Materi dan referensi'];
    item.index=[item.path,item.title,item.text,...subjects[item.key]].join(' ').toLowerCase();
    catalog.set(item.path,item);
    if(!groups.has(item.key))groups.set(item.key,[]);
    groups.get(item.key).push(item);
  }
  for(const path of bookmarks)if(!catalog.has(path))bookmarks.delete(path);
  window.addEventListener('hashchange',route);await route();
}
start().catch(error=>{main.innerHTML='<h1>Katalog belum tersedia</h1><p>Muat ulang halaman atau jalankan npm start dari folder web.</p>';console.error(error)});
