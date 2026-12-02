(()=>{
const fa=n=>Number(n).toLocaleString('fa-IR');
const toman=n=>fa(n)+' تومان';
const $=s=>document.querySelector(s);
const F=[
 {id:'rp',n:'رز هلویی',d:'هلند، ساقهٔ بلند',img:'f-rose-peach',p:110000,c:['#f2b59a','#e99c7f']},
 {id:'rr',n:'رز قرمز',d:'محلات، درشت',img:'f-rose-red',p:95000,c:['#b3202a','#8f1720']},
 {id:'pe',n:'صدتومانی صورتی',d:'فصل محدود',img:'f-peony',p:280000,c:['#f3a7bd','#ea8fab']},
 {id:'pd',n:'صدتومانی زرشکی',d:'فصل محدود',img:'f-dark',p:290000,c:['#7a1630','#5e1026']},
 {id:'ra',n:'آلالهٔ سفید',d:'پر و گلبرگ‌دار',img:'f-ranun',p:140000,c:['#f7f2ea','#e9e1d2']},
 {id:'tu',n:'لالهٔ صورتی',d:'غنچه می‌رسد',img:'f-tulip',p:120000,c:['#f0a3b4','#e58aa0']},
 {id:'co',n:'گل کیهانی',d:'سبک و رقصان',img:'f-cosmos',p:65000,c:['#e78fb3','#f6f0f3']},
 {id:'la',n:'اسطوخودوس',d:'خوشبو، خشک‌شو',img:'f-lav',p:55000,c:['#8a77b8','#9c8bc6']},
 {id:'br',n:'شاخهٔ خشک',d:'برای فرم دسته',img:'f-branch',p:85000,c:['#9a7a52','#b08f63']}
];
const P=[
 {id:'kr',n:'کرافت',c:'#c9a27a',p:0},
 {id:'wh',n:'شیری',c:'#f4efe4',p:90000},
 {id:'ol',n:'سبز زیتونی',c:'#7b8a4e',p:90000},
 {id:'bl',n:'صورتی خاکی',c:'#e3b8ad',p:90000},
 {id:'no',n:'فقط روبان کنفی',c:'none',p:0}
];
const LABOR=250000,DELIV=180000,FREE=6000000,MIN=7,MAX=41;
const st={q:{},paper:'kr',slot:null};
F.forEach(f=>st.q[f.id]=0);

const ul=$('#flowers');
ul.innerHTML=F.map(f=>`<li class="fl" id="fl-${f.id}"><img src="img/${f.img}.webp" width="600" height="600" loading="lazy" alt="${f.n}"><div class="meta"><b>${f.n}</b><span>${f.d} · ${fa(f.p/1000)} هزار تومان هر شاخه</span></div><div class="step"><button type="button" data-f="${f.id}" data-d="1" aria-label="یک شاخه ${f.n} بیشتر">+</button><output id="q-${f.id}" aria-live="polite">۰</output><button type="button" data-f="${f.id}" data-d="-1" aria-label="یک شاخه ${f.n} کمتر" disabled>−</button></div></li>`).join('');
ul.addEventListener('click',e=>{const b=e.target.closest('button[data-f]');if(!b)return;const tot=total();const d=+b.dataset.d;if(d>0&&tot>=MAX){say('بیشتر از ۴۱ شاخه در یک دسته جا نمی‌شود.');return}st.q[b.dataset.f]=Math.max(0,st.q[b.dataset.f]+d);render()});

const pp=$('#papers');
pp.innerHTML=P.map(p=>`<button type="button" class="chip" data-p="${p.id}" aria-pressed="${p.id===st.paper}"><span class="sw" style="background:${p.c==='none'?'repeating-linear-gradient(45deg,#d8c7a6 0 3px,#fff 3px 6px)':p.c}"></span>${p.n}${p.p?` <small>+${fa(p.p/1000)} هزار</small>`:''}</button>`).join('');
pp.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;st.paper=b.dataset.p;pp.querySelectorAll('[data-p]').forEach(x=>x.setAttribute('aria-pressed',x===b));render()});

// slots: today + 2 days, 2-hour windows; needs 3h preparation
const W=[[10,12],[12,14],[16,18],[18,20]];
const dayF=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{weekday:'long',day:'numeric',month:'long'});
const now=new Date();const sl=$('#slots');let html='';
for(let i=0;i<3;i++){const d=new Date(now);d.setDate(d.getDate()+i);const lbl=(i===0?'امروز، ':i===1?'فردا، ':'')+dayF.format(d);
 html+=`<span class="slot-day">${lbl}</span>`;
 W.forEach(([a,b])=>{const start=new Date(d);start.setHours(a,0,0,0);const ok=start-now>=3*3600e3;html+=`<button type="button" class="chip" data-s="${i}-${a}" data-l="${lbl}، ساعت ${fa(a)} تا ${fa(b)}" aria-pressed="false" ${ok?'':'disabled'}>${fa(a)} تا ${fa(b)}</button>`});}
sl.innerHTML=html;
sl.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b||b.disabled)return;st.slot=b.dataset.l;sl.querySelectorAll('[data-s]').forEach(x=>x.setAttribute('aria-pressed',x===b));render()});
const firstOk=sl.querySelector('[data-s]:not([disabled])');
const tn=$('#todayNote');
const todayOpen=[...sl.querySelectorAll('[data-s^="0-"]:not([disabled])')].length;
tn.textContent=todayOpen?`امروز هنوز ${fa(todayOpen)} بازهٔ تحویل خالی داریم؛ اولینش ${firstOk.textContent}.`:'بازه‌های امروز پر شد؛ اولین تحویل، فردا ساعت ۱۰ صبح.';

const card=$('#card');card.addEventListener('input',()=>{$('#cardLen').textContent=`(${fa(card.value.length)} از ۱۲۰)`;render()});

function total(){return Object.values(st.q).reduce((a,b)=>a+b,0)}
function price(){const t=total();if(!t)return 0;let s=F.reduce((a,f)=>a+f.p*st.q[f.id],0)+LABOR+P.find(p=>p.id===st.paper).p;return s+(s>=FREE?0:DELIV)}
let msgT;function say(m){$('#warn').textContent=m;clearTimeout(msgT);msgT=setTimeout(()=>$('#warn').textContent='',3500)}

// svg bouquet
const svg=$('#bq');
function draw(){
 const heads=[];F.forEach(f=>{for(let i=0;i<st.q[f.id];i++)heads.push(f)});
 // interleave for natural mix
 heads.sort((a,b)=>0);const mix=[];const by={};heads.forEach(h=>(by[h.id]=by[h.id]||[]).push(h));const keys=Object.keys(by);let k=0;while(mix.length<heads.length){const a=by[keys[k%keys.length]];if(a.length)mix.push(a.pop());k++}
 const n=mix.length;let s='';
 // positions on a dome, golden angle
 const pos=[];for(let i=0;i<n;i++){const r=Math.sqrt((i+.5)/Math.max(n,1))*Math.min(40+n*2.6,115);const a=i*2.39996;pos.push([150+r*Math.cos(a),150+r*Math.sin(a)*.62- (1-r/120)*18])}
 // stems
 pos.forEach(([x,y])=>{s+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)} Q150 230 ${(150+(x-150)*.12).toFixed(1)} 345" stroke="#5f7a45" stroke-width="2" fill="none"/>`});
 // wrap
 const p=P.find(p=>p.id===st.paper);
 if(p.c!=='none'){const w=Math.min(70+n*3.2,150);s+=`<path d="M${150-w} 175 L150 345 L${150+w} 175 L${150+w*.55} 205 L150 190 L${150-w*.55} 205 Z" fill="${p.c}" stroke="rgba(0,0,0,.18)"/><path d="M150 190 L150 345" stroke="rgba(0,0,0,.08)"/>`}
 // heads, back to front
 pos.map((q,i)=>[q,mix[i]]).sort((a,b)=>a[0][1]-b[0][1]).forEach(([[x,y],f],i)=>{
  const big=f.id==='pe'||f.id==='pd'?15:f.id==='la'?0:f.id==='br'?0:12;
  if(f.id==='la'){s+=`<g fill="${f.c[0]}">${[0,1,2,3,4].map(j=>`<ellipse cx="${x}" cy="${y-j*6}" rx="3" ry="4"/>`).join('')}</g>`}
  else if(f.id==='br'){s+=`<path d="M${x} ${y+10} L${x} ${y-24} M${x} ${y-8} L${x+9} ${y-18} M${x} ${y-2} L${x-8} ${y-12}" stroke="${f.c[0]}" stroke-width="2"/>`}
  else{s+=`<g class="head"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${big}" fill="${f.c[0]}" stroke="rgba(0,0,0,.15)"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${big*.5}" fill="${f.c[1]}"/>${f.id==='co'?`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#e2b13b"/>`:''}</g>`}
 });
 // ribbon
 if(n){s+=`<path d="M138 300 q12 8 24 0 M150 302 l-12 30 M150 302 l10 32" stroke="${p.c==='#e3b8ad'?'#17332b':'#e2604a'}" stroke-width="3" fill="none" stroke-linecap="round"/>`}
 else s+=`<text x="150" y="190" text-anchor="middle" font-family="Sahel" font-size="15" fill="#4c5f57">از فهرست، اولین شاخه را اضافه کنید</text>`;
 svg.innerHTML=s;
}

const wa=$('#wa');
function render(){
 const t=total();
 F.forEach(f=>{$('#q-'+f.id).textContent=fa(st.q[f.id]);document.querySelector(`[data-f="${f.id}"][data-d="-1"]`).disabled=!st.q[f.id];$('#fl-'+f.id).classList.toggle('on',st.q[f.id]>0)});
 $('#sStems').textContent=fa(t)+' شاخه';
 $('#sPaper').textContent=P.find(p=>p.id===st.paper).n;
 $('#sSlot').textContent=st.slot||'انتخاب نشده';
 const pr=price();
 $('#sPrice').textContent=t?toman(pr):'—';
 const ready=t>=MIN&&st.slot;
 if(t&&t<MIN)$('#warn').textContent=`هنوز ${fa(MIN-t)} شاخهٔ دیگر تا حداقل دسته مانده.`;else if(t&&!st.slot)$('#warn').textContent='بازهٔ تحویل را انتخاب کنید.';else if(t){const s=pr-(pr>=FREE?0:DELIV);$('#warn').textContent=s>=FREE?'پیک این دسته رایگان است.':`با ${toman(FREE-s)} دیگر، پیک رایگان می‌شود.`}else $('#warn').textContent='';
 wa.setAttribute('aria-disabled',!ready);
 if(ready){const lines=['سلام شب‌بو، این دسته را می‌خواهم (نمونهٔ نمایشی):',...F.filter(f=>st.q[f.id]).map(f=>`- ${fa(st.q[f.id])} شاخه ${f.n}`),'کاغذ: '+P.find(p=>p.id===st.paper).n,'تحویل: '+st.slot];if(card.value.trim())lines.push('متن کارت: '+card.value.trim());lines.push('جمع: '+toman(pr));wa.href='https://wa.me/989120000000?text='+encodeURIComponent(lines.join('\n'))}else wa.href='#';
 draw();
}

// ready bouquets
const R=[
 {img:'b-red',n:'سرخِ یلدا',d:'رز قرمز و صدتومانی زرشکی',set:{rr:15,pd:3},paper:'kr',alt:'دسته‌گل سرخ در کاغذ قرمز'},
 {img:'b-ranun',n:'سطل آلاله',d:'آلاله در سطل فلزی، بدون کاغذ',set:{ra:15},paper:'no',alt:'آلاله‌های صورتی در سطل فلزی'},
 {img:'b-tulip',n:'لالهٔ عید',d:'بیست لاله، کاغذ شیری',set:{tu:20},paper:'wh',alt:'لاله‌های قرمز در گلدان'},
 {img:'b-dried',n:'ماندگار',d:'اسطوخودوس و شاخهٔ خشک؛ ماه‌ها می‌ماند',set:{la:10,br:5},paper:'bl',alt:'دسته‌گل خشک صورتی'},
 {img:'b-market',n:'بازار صبح',d:'رز هلویی و قرمز در کرافت',set:{rp:12,rr:7},paper:'kr',alt:'دسته‌های رز پیچیده در کاغذ روی بساط گل‌فروشی'},
 {img:'b-mix',n:'باغچه',d:'صدتومانی، کیهانی و آلاله',set:{pe:5,co:9,ra:5},paper:'ol',alt:'دسته‌گل‌های رنگارنگ پیچیده در کاغذ در بازار گل'}
];
function rprice(r){let s=Object.entries(r.set).reduce((a,[k,v])=>a+F.find(f=>f.id===k).p*v,0)+LABOR+P.find(p=>p.id===r.paper).p;return s}
$('#masonry').innerHTML=R.map((r,i)=>`<figure class="rb"><img src="img/${r.img}.webp" width="640" height="800" loading="lazy" alt="${r.alt}"><figcaption><div><h3>${r.n}</h3><p>${r.d}</p></div><span class="pr">${toman(rprice(r))}</span></figcaption><button type="button" data-r="${i}">باز کردن در دسته‌گل‌ساز و تغییرش</button></figure>`).join('');
$('#masonry').addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b)return;const r=R[b.dataset.r];F.forEach(f=>st.q[f.id]=r.set[f.id]||0);st.paper=r.paper;pp.querySelectorAll('[data-p]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.p===r.paper));render();$('#build').scrollIntoView();toast(`«${r.n}» در دسته‌گل‌ساز چیده شد؛ هر شاخه را کم و زیاد کنید.`)});

const tEl=document.createElement('div');tEl.className='toast';tEl.setAttribute('role','status');document.body.appendChild(tEl);
let tt;function toast(m){tEl.textContent=m;tEl.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>tEl.classList.remove('show'),3200)}

const bg=document.querySelector('.burger'),nav=$('#nav');
bg.addEventListener('click',()=>{const o=nav.classList.toggle('open');bg.setAttribute('aria-expanded',o)});
nav.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('open');bg.setAttribute('aria-expanded','false')}});
render();
})();
