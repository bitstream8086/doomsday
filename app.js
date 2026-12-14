/* ---------- CONTENT: edit this section to add entries ----------
   x:1 marks placeholder entries. Delete the flag (and the text) once real research replaces them.
   k = official | leak | report | rumour | evidence
   st = confirmed | supported | unverified | disputed | debunked | outdated
   cr = credibility 1-5 | im = importance 1-4 | sp = spoiler */
const D = [
 {id:'DD-001',k:'official',st:'confirmed',cr:5,im:3,sp:false,d:'2024-07-27',
  t:'Robert Downey Jr. announced as Doctor Doom',
  s:'Marvel Studios revealed the casting on stage at San Diego Comic-Con 2024. This is the official baseline every later claim is measured against.',
  src:'Marvel Studios, Hall H panel',co:'Official announcement'},
 {id:'DD-002',k:'rumour',st:'unverified',cr:2,im:4,sp:true,d:'2026-01-12',x:1,inv:'doom-stark',
  t:'Sample: claim about Doom and Tony Stark',
  s:'Placeholder text for a spoiler-flagged claim. Click the bar to reveal it, or use the toggle in the header to reveal everything.',
  src:'Original source goes here',co:'No independent corroboration yet'},
 {id:'DD-003',k:'leak',st:'disputed',cr:3,im:3,sp:true,d:'2026-02-03',x:1,
  t:'Sample: set report with conflicting accounts',
  s:'Placeholder. Disputed claims get a double border so they never read as settled either way.',
  src:'Trade report, then contradicted by a second outlet',co:'One supporting, one contradicting'},
 {id:'DD-004',k:'report',st:'supported',cr:4,im:2,sp:false,d:'2026-03-18',x:1,
  t:'Sample: independently reported production detail',
  s:'Placeholder. Strongly supported means several genuinely independent credible reports, not ten sites repeating one.',
  src:'Two outlets with separate sourcing',co:'2 independent reports'},
 {id:'DD-005',k:'evidence',st:'unverified',cr:2,im:3,sp:false,d:'2026-04-09',x:1,inv:'merch',
  t:'Sample: merchandise imagery showing an unannounced character',
  s:'Placeholder. Evidence records link to the claims they support or contradict.',
  src:'Retail listing archived at the original URL',co:'Image only, no statement from Marvel'},
 {id:'DD-006',k:'rumour',st:'debunked',cr:1,im:2,sp:true,d:'2026-05-02',x:1,
  t:'Sample: viral claim traced to a fabricated post',
  s:'Placeholder. Debunked entries stay in the archive with their history so people can see how a rumour spread and died.',
  src:'Anonymous post, no traceable origin',co:'Contradicted by the original poster'},
 {id:'DD-007',k:'leak',st:'outdated',cr:3,im:1,sp:false,d:'2025-09-10',x:1,
  t:'Sample: early report overtaken by later events',
  s:'Placeholder. Outdated claims are archived, not deleted.',src:'Earlier trade report',co:'Superseded'}
];
const IV = [
 {slug:'doom-stark',q:'Is Doctor Doom connected to Tony Stark beyond the face?',x:'Weighs the casting choice against official statements and any production evidence.'},
 {slug:'doom-goal',q:'What is Doom actually trying to accomplish?',x:'Separates what the marketing says from what the claims imply.'},
 {slug:'multiverse',q:'Is the multiverse being deliberately destroyed?',x:'Examines incursion mechanics across previous projects.'},
 {slug:'rogers',q:'What role does Steve Rogers play in the central conflict?',x:'Tracks every statement about his involvement and where each one comes from.'},
 {slug:'xmen',q:'Are the returning X-Men tied to incursions?',x:'Tests the connection claim against the Fox continuity.'},
 {slug:'secret-wars',q:'How does Doomsday lead into Secret Wars?',x:'Reconstructs the bridge using only sourced material.'}
];
const PARTS = ['The central theory','What the theory claims','Supporting evidence','Contradictory evidence','Relevant official statements','Alternative explanations','Current assessment','References and sources'];

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const CR = ['','Very low','Low','Moderate','High','Very high'];
const IM = {4:'Critical',3:'High',2:'Medium',1:'Low'};
const ST = {confirmed:'Confirmed',supported:'Strongly supported',unverified:'Unverified',disputed:'Disputed',debunked:'Debunked',outdated:'Outdated'};
const KIND = {official:'Official',leak:'Leak',report:'Report',rumour:'Rumour',evidence:'Evidence'};
const fmt = d => new Date(d+'T00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const meter = n => `<span class="cr" title="Credibility: ${CR[n]}"><s aria-hidden="true">${[1,2,3,4,5].map(i=>`<u class="${i<=n?'f':''}"></u>`).join('')}</s>${CR[n]} credibility</span>`;
const red = (txt,on) => on ? `<span class="red" tabindex="0" role="button" title="Reveal spoiler">${txt}</span>` : txt;
const byImp = (a,b) => b.im-a.im || b.d.localeCompare(a.d);

const entry = i => `<article class="entry">
  <div class="fid"><b>${i.id}</b>${KIND[i.k]}</div>
  <div>
    <h3>${i.inv?`<a href="#/investigations/${i.inv}">${i.t}</a>`:i.t}</h3>
    <div class="meta"><span class="st ${i.st}">${ST[i.st]}</span>${meter(i.cr)}<span>${IM[i.im]} importance</span><time>${fmt(i.d)}</time>${i.sp?'<span class="warn">Spoiler</span>':''}${i.x?'<span class="tag">Sample</span>':''}</div>
    <p class="sum">${red(i.s,i.sp)}</p>
    <p class="src">Source: ${i.src}</p>
  </div></article>`;

const sec = (title,body,link) => `<section class="sec"><header><h2>${title}</h2>${link?`<a href="${link[0]}">${link[1]}</a>`:''}</header>${body}</section>`;
const ivCard = (v,n) => `<a class="card" href="#/investigations/${v.slug}"><span class="st unverified" style="align-self:flex-start">Open question</span><h3>${v.q}</h3><p>${v.x}</p><span class="fid">File INV-${String(n+1).padStart(2,'0')}</span></a>`;
const head = (t,l) => `<h1 class="page">${t}</h1><p class="lede">${l}</p>`;

/* ---------- views ---------- */
const views = {
 '': () => `
  <section class="hero"><div class="rings" aria-hidden="true"><i></i><i></i>
    <svg class="mask" viewBox="0 0 300 360"><defs><linearGradient id="hd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#27553a"/><stop offset="1" stop-color="#0c1a13"/></linearGradient><linearGradient id="fp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c3ccc6"/><stop offset=".55" stop-color="#7d8a83"/><stop offset="1" stop-color="#46514b"/></linearGradient></defs>
    <path d="M150 8C55 8 14 90 14 190v160h272V190C286 90 245 8 150 8z" fill="url(#hd)"/>
    <path d="M150 58c-42 0-68 32-70 80v92c0 38 28 70 70 92 42-22 70-54 70-92v-92c-2-48-28-80-70-80z" fill="url(#fp)" stroke="#2c3630" stroke-width="3"/>
    <path class="eye" d="M102 150l36 9-4 15-30-6z"/><path class="eye" d="M198 150l-36 9 4 15 30-6z"/>
    <path d="M150 186l-7 28h14z" fill="#1a221e"/><path d="M122 258h56M132 252v12M150 252v12M168 252v12" stroke="#1a221e" stroke-width="3"/>
    <g fill="#c9a24b"><circle cx="96" cy="108" r="3.5"/><circle cx="204" cy="108" r="3.5"/><circle cx="92" cy="238" r="3.5"/><circle cx="208" cy="238" r="3.5"/></g></svg></div>
    <h1>The multiverse is under investigation.</h1>
    <p>Every leak, rumour and theory about Avengers: Doomsday, rated for how much it deserves to be believed. Sorted by what matters, not what is newest.</p>
    <div class="count" id="cd" role="timer" aria-label="Time until release"></div>
    <p class="when">In theaters <b>December 18, 2026</b>. Spoilers are hidden until you choose to reveal them.</p></section>
  ${sec('Official baseline',`<p class="lede" style="margin:0">Marvel\'s own teaser campaign. Every rumour below is measured against this.</p><div class="base"><div class="plate">Steve Rogers will return<small>Official teaser title</small></div><div class="plate">Thor will return<small>Official teaser title</small></div><div class="plate">The X-Men will return<small>Official teaser title</small></div><div class="plate">Fantastic Four<small>Teased by Kevin Feige</small></div></div>`)}
  ${sec('Latest intelligence',`<div class="list">${[...D].sort(byImp).slice(0,4).map(entry).join('')}</div>`,['#/leaks','Full leak archive'])}
  ${sec('Under investigation',`<div class="grid">${IV.slice(0,3).map(ivCard).join('')}</div>`,['#/investigations','All investigations'])}
  ${sec('Unverified reports',`<div class="list">${D.filter(i=>i.st==='unverified').sort(byImp).map(entry).join('')}</div>`)}
  ${sec('Recently resolved',`<div class="list">${D.filter(i=>['confirmed','debunked'].includes(i.st)).sort(byImp).map(entry).join('')}</div>`,['#/timeline','See the timeline'])}`,

 investigations: id => {
  if(!id) return head('Investigations','Each one starts as a question, not a conclusion. We lay out the evidence on both sides before giving an assessment.')+`<div class="grid">${IV.map(ivCard).join('')}</div>`;
  const n = IV.findIndex(v=>v.slug===id); if(n<0) return views.missing();
  const v = IV[n], rel = D.filter(i=>i.inv===id);
  return `<a class="more" href="#/investigations" style="display:inline-block;margin-top:2.5rem">All investigations</a>
   <h1 class="page" style="margin-top:1rem">${v.q}</h1><p class="lede">${v.x}</p>
   <div class="meta"><span class="st unverified">Open question</span><span class="fid">File INV-${String(n+1).padStart(2,'0')}</span></div>
   <div class="dossier">${PARTS.map((p,j)=>`<section><span class="n">${j+1}</span><div><h3>${p}</h3><p class="pending">Research pending. Write this section in Markdown or paste it here.</p></div></section>`).join('')}</div>
   ${rel.length?sec('Linked claims',`<div class="list">${rel.map(entry).join('')}</div>`):''}`;
 },

 leaks: () => head('Leak archive','One record per claim. A claim repeated by ten sites is still one source.')+`
  <div class="tools"><input id="q" type="search" placeholder="Search claims and sources" aria-label="Search"><select id="f" aria-label="Filter by status"><option value="">All statuses</option>${Object.entries(ST).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></div>
  <div class="wrap"><table><thead><tr><th>Claim</th><th>Status</th><th>Credibility</th><th>Source</th><th>First seen</th></tr></thead><tbody id="rows"></tbody></table></div>`,

 evidence: () => head('Evidence room','Primary material only. Each item is tied to the claims it supports or contradicts.')+`<div class="grid">${D.filter(i=>['official','evidence'].includes(i.k)).map(i=>`<div class="card"><div class="meta"><span class="st ${i.st}">${ST[i.st]}</span>${i.x?'<span class="tag">Sample</span>':''}</div><h3>${i.t}</h3><p>${red(i.s,i.sp)}</p><p>Source: ${i.src}</p><span class="fid">${i.id}</span></div>`).join('')}</div>`,

 timeline: () => head('Timeline','How the story developed, oldest first. Filled markers are official events.')+`<ol class="tl" style="padding:0">${[...D].sort((a,b)=>a.d.localeCompare(b.d)).map(i=>`<li class="${i.k==='official'?'official':''}"><time>${fmt(i.d)}</time><h3>${i.t}</h3><div class="meta"><span class="st ${i.st}">${ST[i.st]}</span>${i.sp?'<span class="warn">Spoiler</span>':''}</div></li>`).join('')}</ol>`,

 missing: () => head('Page not found','That record does not exist. Try the <a href="#/leaks" class="more">leak archive</a>.')
};

/* ---------- leak table ---------- */
function rows(){
  const q = ($('#q')?.value||'').toLowerCase(), f = $('#f')?.value;
  const r = D.filter(i=>(!f||i.st===f)&&(!q||(i.t+i.s+i.src).toLowerCase().includes(q))).sort(byImp);
  $('#rows').innerHTML = r.length ? r.map(i=>`<tr><td><b>${i.inv?`<a href="#/investigations/${i.inv}">${i.t}</a>`:i.t}</b><br><span style="color:var(--ash)">${red(i.s,i.sp)}</span></td><td><span class="st ${i.st}">${ST[i.st]}</span></td><td>${meter(i.cr)}</td><td>${i.src}<br><span style="color:var(--ash)">${i.co}</span></td><td>${fmt(i.d)}</td></tr>`).join('')
    : '<tr><td colspan="5">No claims match. Clear the search or choose another status.</td></tr>';
}

/* ---------- router and spoiler control ---------- */
function route(){
  const [r='',id] = location.hash.replace(/^#\/?/,'').split('/');
  $('#app').innerHTML = (views[r]||views.missing)(id);
  document.querySelectorAll('.top nav a').forEach(a=>a.classList.toggle('on',a.dataset.r===r));
  if(r==='leaks'){rows();$('#q').oninput=rows;$('#f').onchange=rows}
  window.scrollTo(0,0);
}
function setSp(on){
  document.body.classList.toggle('show',on);
  const b=$('#sp'); b.textContent = on?'Spoilers shown':'Spoilers hidden'; b.setAttribute('aria-pressed',on);
  try{localStorage.setItem('dd-sp',on?'1':'0')}catch(e){}
}
document.addEventListener('click',e=>{const r=e.target.closest('.red'); if(r) r.classList.toggle('on')});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList?.contains('red')){e.preventDefault();e.target.classList.toggle('on')}});
$('#sp').onclick = () => setSp(!document.body.classList.contains('show'));
let saved=false; try{saved=localStorage.getItem('dd-sp')==='1'}catch(e){}
setSp(saved);
addEventListener('hashchange',route); route();

/* ---------- release countdown ---------- */
const RELEASE = new Date(2026,11,18,0,0,0);
function tick(){
  const el=$('#cd'); if(!el) return;
  let s=Math.floor((RELEASE-new Date())/1000);
  if(s<=0){el.innerHTML='<div><b>Now</b><span>in theaters</span></div>';return}
  const p=[['days',86400],['hours',3600],['minutes',60],['seconds',1]];
  el.innerHTML=p.map(([n,v])=>{const x=Math.floor(s/v);s%=v;return `<div><b>${String(x).padStart(2,'0')}</b><span>${n}</span></div>`}).join('');
}
setInterval(tick,1000); addEventListener('hashchange',()=>setTimeout(tick,0)); tick();
