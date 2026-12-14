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



/* ---------- researched content layer (built on the original app) ---------- */
const R_SOURCES = {
  disney: {name:"Disney — official film page", type:"Primary source", date:"Current listing", url:"https://movies.disney.com/avengers-doomsday", note:"Official synopsis, release date, cast and production credits."},
  trailer: {name:"Disney UK Press — final trailer announcement", type:"Primary source", date:"23 Nov 2026", url:"https://press.disney.co.uk/news/final-trailer-and-poster-for-avengers-doomsday-are-here", note:"Official announcement and link to the final trailer."},
  guardian: {name:"The Guardian — new footage and spoiler trail", type:"Reporting / analysis", date:"11 Dec 2026", url:"https://www.theguardian.com/film/2026/dec/11/avengers-doomsday-spoilers-russo-brothers", note:"Reports on extra footage attached to recent rereleases and the directors’ spoiler comments."},
  multiverse: {name:"The Guardian — Steve Rogers, Earth-828 and incursions", type:"Analysis", date:"27 Nov 2026", url:"https://www.theguardian.com/film/2026/nov/27/avengers-doomsday-marvel-homework", note:"Connects trailer clues to Loki, Earth-828, incursions and Doom’s reported loss."},
  gizmodo: {name:"Gizmodo — final-trailer breakdown", type:"Trailer analysis", date:"23 Nov 2026", url:"https://gizmodo.com/everything-we-noticed-in-the-final-trailer-for-avengers-doomsday-2000843986", note:"Scene-by-scene reading of Steve and Peggy’s family, the Fantastic Four visit and Doom’s ‘stolen lives’ line. Includes a correction to its early two-Steve speculation."},
  direct: {name:"The Direct — Joe Russo on Doom’s lost child", type:"Interview reporting", date:"12 Nov 2026", url:"https://thedirect.com/article/doctor-doom-children-died-avengers-doomsday", note:"Relays Joe Russo’s Empire interview: Doom is a traumatised father who has lost a child."},
  gamesradar: {name:"GamesRadar+ — Russo brothers on undisclosed surprises", type:"Interview reporting", date:"12 Dec 2026", url:"https://www.gamesradar.com/entertainment/marvel-movies/the-russo-brothers-say-there-are-so-many-surprises-in-avengers-doomsday-that-havent-been-revealed-including-unannounced-characters-see-this-sooner-rather-than-later/", note:"The directors say the film still contains unannounced characters and surprises."},
  audit: {name:"9to5Marvel — trailer theories checked", type:"Claim audit", date:"12 Dec 2026", url:"https://www.9to5marvel.com/avengers-doomsday-trailer-theories-fact-checked/", note:"Checks claims about Spider-Man, the Infinity Gauntlet, the children, Steve and Doom’s apparent alliance."}
};
const R_KIND = {official:"Official", report:"Report", evidence:"Evidence", theory:"Theory", rumour:"Rumour", leak:"Leak"};
const R_DATA = [
 {id:"DD-001",k:"official",st:"confirmed",cr:5,im:3,sp:false,d:"2024-07-27",t:"Robert Downey Jr. is playing Victor von Doom",s:"Marvel’s official film material identifies Downey as Victor von Doom / Doctor Doom. The casting is real; a connection to Tony Stark’s identity or memories has not been established by this fact.",co:"Official character identification; no Tony Stark identity claim",sources:["disney"],inv:"doom-stark"},
 {id:"DD-002",k:"official",st:"confirmed",cr:5,im:3,sp:false,d:"2026-11-23",t:"The story is officially framed around three universes colliding",s:"Disney’s synopsis describes heroes from three distinct universes being set on a collision course. It does not identify every universe or explain the mechanism behind the collision.",co:"Official synopsis; underlying cause remains undisclosed",sources:["disney","trailer"],inv:"multiverse"},
 {id:"DD-003",k:"report",st:"supported",cr:5,im:4,sp:true,d:"2026-12-11",t:"Doom is shown collecting or pulling powerful heroes into his orbit",s:"Recent rerelease footage reportedly shows Doom arriving to collect Hulk, while an added Spider-Man: Brand New Day scene shows Strange describing a hunt for heroes before a Doom-coloured portal takes Strange and Wong. The Guardian discusses the footage; the precise extent of Doom’s control is not established.",co:"Reported footage; a portal does not by itself prove mind control",sources:["guardian"],inv:"doom-goal"},
 {id:"DD-004",k:"report",st:"supported",cr:5,im:4,sp:true,d:"2026-11-12",t:"Joe Russo says Doom has lost a child",s:"In an interview with Empire, co-director Joe Russo described Doom as a father shaped by trauma who has lost a child. This is strong evidence about Doom’s emotional background, but it does not identify the child or explain the circumstances.",co:"Director’s comment as reported from an Empire interview",sources:["direct","multiverse"],inv:"doom-goal"},
 {id:"DD-005",k:"evidence",st:"supported",cr:5,im:4,sp:true,d:"2026-11-23",t:"The ‘stolen lives’ accusation is paired with images of heroes and their children",s:"Doom’s line is followed by shots of Thor with Love and Scott Lang with Cassie; the same trailer gives Steve and Peggy a family story. The editing makes the children relevant to the accusation. It does not prove Doom intends to abduct or erase them.",co:"Observable trailer sequence; motive remains interpretation",sources:["trailer","gizmodo","audit"],inv:"doom-goal"},
 {id:"DD-006",k:"evidence",st:"supported",cr:5,im:4,sp:true,d:"2026-11-23",t:"The Fantastic Four visit Steve Rogers at his home",s:"The final trailer shows the Fantastic Four arriving at the home where Steve lives with Peggy. Steve says earlier choices had consequences. Gizmodo later corrected its initial speculation: the bearded and clean-shaven scenes are best read as one Steve at different ages.",co:"Trailer footage plus the source’s published correction",sources:["trailer","gizmodo"],inv:"rogers"},
 {id:"DD-007",k:"theory",st:"unverified",cr:3,im:4,sp:true,d:"2026-11-27",t:"Steve and Peggy may be living on Earth-828",s:"The Fantastic Four’s arrival at the Rogers home raises the possibility that Steve and Peggy are in the retro-futurist universe introduced in The Fantastic Four: First Steps. The Guardian develops this reading, including a possible link to Loki. No official source has named the home’s universe.",co:"Trailer-based hypothesis, not a confirmed location",sources:["multiverse","gizmodo"],inv:"rogers"},
 {id:"DD-008",k:"theory",st:"unverified",cr:3,im:4,sp:true,d:"2026-12-11",t:"Steve’s decision may have contributed to the incursion that cost Doom his child",s:"This combines three clues: Steve says earlier choices had consequences; the story is framed around incursions; and Joe Russo says Doom has lost a child. The missing link is causation. Nothing establishes that Steve directly caused the loss, let alone personally killed Doom’s child.",co:"Multi-step inference; the causal link is unconfirmed",sources:["multiverse","guardian","direct"],inv:"rogers"},
 {id:"DD-009",k:"evidence",st:"confirmed",cr:5,im:2,sp:false,d:"2026-11-23",t:"Marvel officially labels the masked followers ‘Latverian Witches’",s:"The official film gallery uses the caption ‘The Latverian Witches’. That confirms the group’s label, not the identities of the people beneath the masks. The Scarlet Witch connection remains speculation.",co:"Official photo caption; individual identities not disclosed",sources:["disney"],inv:"doom-goal"},
 {id:"DD-010",k:"theory",st:"unverified",cr:3,im:3,sp:true,d:"2026-11-27",t:"Doom may want Franklin Richards because of his reality-shaping power",s:"The Guardian points to The Fantastic Four: First Steps credits scene in which Doom is shown near Franklin, whose powers are described as extraordinary. This is a plausible strategic motive, but the scene does not reveal Doom’s plan or prove Franklin is his target.",co:"Character and scene clues; motive is speculative",sources:["multiverse"],inv:"doom-goal"},
 {id:"DD-011",k:"rumour",st:"unverified",cr:1,im:1,sp:false,d:"2026-12-12",t:"A Chrysler Building shot proves Tobey Maguire’s Spider-Man returns",s:"The final trailer shows Shang-Chi landing on a Chrysler Building eagle. The location is an appealing Raimi-era visual callback, but Spider-Man is not shown. The claim is not supported by that shot.",co:"Visual resemblance only; no character evidence",sources:["audit"],inv:"multiverse"},
 {id:"DD-012",k:"rumour",st:"unverified",cr:1,im:1,sp:false,d:"2026-12-12",t:"A jacket patch proves Doom will use the Infinity Gauntlet",s:"The theory comes from a ‘1-800-GAUNTLET’ patch on a D23 jacket. No cited trailer breakdown identifies Doom wearing or using the Gauntlet. The patch is not evidence of a plot device.",co:"Single promotional detail; no corroborating footage",sources:["audit"],inv:"doom-goal"},
 {id:"DD-013",k:"theory",st:"outdated",cr:1,im:1,sp:true,d:"2026-11-23",t:"The clean-shaven and bearded scenes show two different Steves",s:"An early reading suggested two versions of Steve. Gizmodo later added a correction: the simpler reading is one Steve at different ages, with Peggy using his full name for emphasis. The two-Steve claim should not be treated as a leading theory.",co:"Superseded by the source’s own correction",sources:["gizmodo"],inv:"rogers"},
 {id:"DD-014",k:"theory",st:"unverified",cr:3,im:3,sp:true,d:"2026-11-27",t:"Doom may be trying to rebuild reality rather than simply conquer it",s:"The incursion material, Doom’s personal loss and his ‘stolen lives’ accusation fit a plan to impose a replacement reality. That interpretation fits the broad Secret Wars direction, but no official synopsis confirms the exact endgame.",co:"Synthesis of official setup and reported character motivation",sources:["disney","multiverse","direct"],inv:"secret-wars"},
 {id:"DD-015",k:"report",st:"supported",cr:4,im:2,sp:false,d:"2026-12-12",t:"The Russos say some characters and surprises remain unannounced",s:"In a recent interview, Joe and Anthony Russo said the film still contains many surprises, including characters not yet announced. This supports caution around cameo claims; it does not identify who those characters are.",co:"Directors’ interview; no names provided",sources:["gamesradar"],inv:"secret-wars"}
];
const R_IV = [
 {slug:"doom-stark",q:"Is Doctor Doom connected to Tony Stark beyond the actor?",x:"The casting is confirmed. The character connection is not.",verdict:"Treat Victor von Doom as a separate character unless the film provides explicit evidence otherwise. Reusing an actor is a casting fact, not proof of a shared identity.",sections:[
  {h:"What is confirmed",p:"Marvel’s official material identifies Robert Downey Jr. as Victor von Doom / Doctor Doom. It does not identify him as Tony Stark, a Tony variant or a character carrying Tony’s memories.",refs:["disney"]},
  {h:"Why the question keeps returning",p:"The casting invites comparison with the MCU’s most important hero. That gives Marvel an obvious audience expectation to play with, whether the story acknowledges the resemblance or not.",refs:["disney"]},
  {h:"What would count as evidence",p:"An explicit identity reveal, shared history or on-screen explanation would matter. Costume similarities, fan edits and the actor’s previous role do not establish a connection.",refs:[]},
  {h:"Current assessment",p:"The best-supported reading is a new character played by a familiar actor. Keep ‘Doom is Tony’ out of the confirmed column.",refs:["disney"]}
 ]},
 {slug:"doom-goal",q:"What is Doctor Doom trying to accomplish?",x:"The strongest clues concern loss, children and the people Doom gathers around himself.",verdict:"The leading interpretation is that Doom’s plan is personal as well as multiversal. He believes the heroes’ lives and choices have taken something from him. Whether he wants restoration, revenge, control or some combination remains open.",sections:[
  {h:"A personal loss",p:"Co-director Joe Russo described Doom as a traumatised father who has lost a child. That gives the villain a specific emotional wound, but does not identify the child or prove which event caused the loss.",refs:["direct"]},
  {h:"The ‘stolen lives’ pattern",p:"The line is paired with images of Steve’s family, Thor with Love and Scott Lang with Cassie. That repeated parent-and-child framing is unlikely to be accidental, but the trailer does not show Doom taking those children.",refs:["trailer","gizmodo","audit"]},
  {h:"Doom’s growing network",p:"Reporting on added footage describes Doom collecting Hulk and a portal drawing Strange and Wong away. The official stills also label masked followers as Latverian Witches. The exact mechanism is unknown.",refs:["guardian","disney"]},
  {h:"A competing motive: Franklin Richards",p:"Doom appears near Franklin in The Fantastic Four: First Steps credits scene. Franklin’s unusual power could be useful to a character trying to restore a lost world, but the footage does not establish this as Doom’s objective.",refs:["multiverse"]},
  {h:"Current assessment",p:"A personal loss is supported. A plan involving the children or Franklin is plausible. ‘Doom wants to erase every child’ goes beyond the evidence currently available.",refs:["direct","audit"]}
 ]},
 {slug:"multiverse",q:"What is happening to the multiverse?",x:"Separate the confirmed collision from theories about who caused it.",verdict:"A multiversal crisis is official. The cause, responsibility and final solution remain unresolved.",sections:[
  {h:"Official baseline",p:"Disney describes heroes from three distinct universes being put on a collision course. This establishes the scale of the conflict, not the identities of every universe involved.",refs:["disney"]},
  {h:"The Earth-828 possibility",p:"The Fantastic Four arriving at Steve and Peggy’s home leads to the theory that the couple may be living in the Fantastic Four’s Earth-828. The Guardian connects this to Loki’s offer of help in Endgame rerelease footage. It remains a theory.",refs:["multiverse","gizmodo"]},
  {h:"Incursions and responsibility",p:"The Guardian reports added footage referring to incursions across many worlds. Steve’s line about past choices having consequences invites a causal connection, but no source establishes that Steve alone caused the collapse.",refs:["multiverse","guardian"]},
  {h:"Current assessment",p:"‘The multiverse is in danger’ is confirmed. ‘Steve destroyed Doom’s world’ is not. Do not collapse the broad crisis into one unsupported culprit.",refs:["disney","multiverse"]}
 ]},
 {slug:"rogers",q:"Why is Steve Rogers back, and what did his choices change?",x:"The trailer gives Steve a family, a home and a warning about consequences.",verdict:"Steve’s return is confirmed, and the trailer deliberately ties his private life to the multiversal plot. The claim that his decision directly caused Doom’s loss is a theory, not an established fact.",sections:[
  {h:"What the trailer shows",p:"Steve lives with Peggy and their child. The Fantastic Four arrive at their home, and Steve explains that choices made to put the world right had consequences they did not understand.",refs:["trailer","gizmodo"]},
  {h:"One Steve or two?",p:"Bearded and clean-shaven footage initially generated a two-Steve reading. Gizmodo later corrected its analysis: the scenes are best read as one Steve at different ages. The two-Steve idea is archived as outdated.",refs:["gizmodo"]},
  {h:"Could this be Earth-828?",p:"The Fantastic Four’s presence makes the Earth-828 possibility worth testing. It is not confirmed by the trailer or Disney’s synopsis.",refs:["multiverse"]},
  {h:"Did Steve cause Doom’s loss?",p:"A possible chain is that Steve’s time-travel choices affect another reality, an incursion harms that reality, and Doom loses his child. The links are theories. ‘Steve killed Doom’s child’ goes well beyond the evidence.",refs:["multiverse","direct"]}
 ]},
 {slug:"xmen",q:"What role do the X-Men have in the conflict?",x:"Their presence is real; their allegiance and survival are not settled by the cast list.",verdict:"Marvel’s official material confirms multiple returning X-Men performers and identifies characters in its gallery. Their role in the conflict and the status of their universe remain open.",sections:[
  {h:"What is confirmed",p:"The official cast includes performers associated with the Fox-era X-Men, and Marvel’s gallery identifies Cyclops and Mystique. The final trailer also features Cyclops calling his team into action.",refs:["disney","trailer"]},
  {h:"What is not confirmed",p:"A cast announcement does not tell us whether the X-Men are allies throughout, whether their world is already collapsing, or which characters survive.",refs:["disney"]},
  {h:"The useful question",p:"Watch whether the X-Men are introduced as an independent team with their own crisis or as reinforcements pulled into the Avengers’ conflict. That distinction matters more than cameo-count speculation.",refs:["trailer"]}
 ]},
 {slug:"secret-wars",q:"How could Doomsday lead into Secret Wars?",x:"The likely bridge is a multiversal crisis and a new status quo, not a simple villain hand-off.",verdict:"A Secret Wars connection is strongly expected from the wider announced story direction, but the precise ending and any Battleworld-like outcome remain theories until shown.",sections:[
  {h:"The structural clue",p:"Doomsday is built around multiple universes colliding, while Secret Wars is the next announced Avengers chapter. A larger restructuring of reality is a reasonable forecast, not a scene-by-scene prediction.",refs:["disney","multiverse"]},
  {h:"Why Doom matters",p:"A villain with a personal loss, access to powerful people and a possible interest in Franklin Richards could plausibly try to impose a new reality rather than merely rule the existing one.",refs:["direct","guardian","multiverse"]},
  {h:"What not to assume",p:"Do not assume the film will reproduce the comics’ Battleworld plot exactly, that every universe will be destroyed, or that every cameo has been kept secret for the sequel. Adaptations can change the mechanics.",refs:["gamesradar"]},
  {h:"Current assessment",p:"The sequel connection is the strongest big-picture expectation. The exact mechanism, survivors and final world are still unknown.",refs:["disney","gamesradar"]}
 ]}
];
D.splice(0, D.length, ...R_DATA);
IV.splice(0, IV.length, ...R_IV);
const R_e = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const R_links = ids => (ids || []).map(id => {
  const s = R_SOURCES[id];
  return s ? '<a href="' + R_e(s.url) + '" target="_blank" rel="noopener noreferrer">' + R_e(s.name) + '</a>' : "";
}).filter(Boolean).join(' <span aria-hidden="true">·</span> ');
const R_kind = i => R_KIND[i.k] || "Record";
const R_entry = i => '<article class="entry"><div class="fid"><b>' + R_e(i.id) + '</b>' + R_e(R_kind(i)) + '</div><div><h3>' + red(R_e(i.t), i.sp) + '</h3><div class="meta"><span class="st ' + R_e(i.st) + '">' + R_e(ST[i.st]) + '</span>' + meter(i.cr) + '<span>' + R_e(IM[i.im]) + ' importance</span><time>' + fmt(i.d) + '</time>' + (i.sp ? '<span class="warn">Spoiler</span>' : '') + '</div><p class="sum">' + red(R_e(i.s), i.sp) + '</p><p class="src">Assessment: ' + R_e(i.co) + '</p><p class="source-line">Sources: ' + R_links(i.sources) + '</p>' + (i.inv ? '<a class="more" href="#/investigations/' + R_e(i.inv) + '">Open related investigation →</a>' : '') + '</div></article>';
const R_section = (title, body, link) => '<section class="sec"><header><h2>' + title + '</h2>' + (link ? '<a href="' + link[0] + '">' + link[1] + '</a>' : '') + '</header>' + body + '</section>';
const R_ivCard = (v, n) => '<a class="card" href="#/investigations/' + R_e(v.slug) + '"><span class="st supported" style="align-self:flex-start">Active file</span><h3>' + R_e(v.q) + '</h3><p>' + R_e(v.x) + '</p><span class="fid">INV-' + String(n + 1).padStart(2, "0") + '</span></a>';

views[""] = () => {
  const leading = D.filter(i => i.im >= 3 && i.st !== "outdated").sort(byImp).slice(0, 5);
  const weak = D.filter(i => i.k === "rumour");
  const focus = D.find(i => i.id === "DD-005");
  return '<section class="hero"><div class="rings" aria-hidden="true"><i></i><i></i><svg class="mask" viewBox="0 0 300 360"><path d="M150 8C55 8 14 90 14 190v160h272V190C286 90 245 8 150 8z" fill="#173b28"/><path d="M150 58c-42 0-68 32-70 80v92c0 38 28 70 70 92 42-22 70-54 70-92v-92c-2-48-28-80-70-80z" fill="#8b9990" stroke="#2c3630" stroke-width="3"/><path class="eye" d="M102 150l36 9-4 15-30-6zM198 150l-36 9 4 15 30-6z"/></svg></div><p class="eyebrow">FIELD NOTES / 14 DECEMBER 2026</p><h1>The multiverse is under investigation.</h1><p>Not a fan wiki. A source-led record of what Marvel has shown, what reporters have established, and which theories survive scrutiny.</p><div class="count" id="cd" role="timer" aria-label="Time until the US release"></div><p class="when">US release <b>18 December 2026</b> · UK release <b>16 December 2026</b></p></section>' +
  '<section class="focus"><div><span class="eyebrow">LEADING THREAD / DD-005</span><h2>' + red(R_e(focus.t), true) + '</h2><p>' + red(R_e(focus.s), true) + '</p><div class="meta"><span class="st supported">Strongly supported clue</span><span class="warn">Spoiler</span></div><a class="more" href="#/investigations/doom-goal">Open the Doom motive investigation →</a></div><aside><span class="eyebrow">EDITORIAL POSITION</span><strong>High signal</strong><p>' + red("Evidence links Doom’s personal loss to the heroes’ families. It does not prove he intends to take their children.", true) + '</p></aside></section>' +
  R_section("Signals worth tracking", '<div class="list">' + leading.map(R_entry).join("") + '</div>', ["#/leaks","Full claim archive"]) +
  R_section("Investigations", '<div class="grid">' + IV.map(R_ivCard).join("") + '</div>', ["#/investigations","All files"]) +
  R_section("Low-signal claims", '<p class="lede">Kept for completeness, not promoted as likely. A familiar visual callback is not proof of a character return.</p><div class="list">' + weak.map(R_entry).join("") + '</div>') +
  R_section("How to read this archive", '<div class="method-grid"><div><h3>Confirmed</h3><p>Officially stated or directly visible in official material.</p></div><div><h3>Strongly supported</h3><p>Good sourcing or independent clues, without confirmation of the interpretation.</p></div><div><h3>Unverified</h3><p>A plausible reading, single-source claim or theory with a missing link.</p></div><div><h3>Credibility</h3><p>Rates source and evidence quality, not excitement or importance.</p></div></div><p class="source-line">The same underlying source repeated by several sites counts once, not as independent corroboration.</p>', ["#/sources","Source register"]);
};
views.investigations = id => {
  if (!id) return head("Investigations", "Each file begins with a question. The assessment distinguishes what is visible, what is reported and what is inferred.") + '<div class="grid">' + IV.map(R_ivCard).join("") + '</div>';
  const n = IV.findIndex(v => v.slug === id);
  if (n < 0) return views.missing();
  const v = IV[n];
  const related = D.filter(i => i.inv === id).sort(byImp);
  const parts = v.sections.map((p, j) => '<section><span class="n">' + String(j + 1).padStart(2, "0") + '</span><div><h3>' + R_e(p.h) + '</h3><p>' + red(R_e(p.p), true) + '</p>' + (p.refs.length ? '<p class="source-line">Sources: ' + R_links(p.refs) + '</p>' : '') + '</div></section>').join("");
  return '<a class="more back-link" href="#/investigations">← All investigations</a><h1 class="page">' + R_e(v.q) + '</h1><p class="lede">' + R_e(v.x) + '</p><section class="assessment"><span class="eyebrow">CURRENT ASSESSMENT</span><p>' + red(R_e(v.verdict), true) + '</p></section><div class="dossier">' + parts + '</div>' + (related.length ? R_section("Related records", '<div class="list">' + related.map(R_entry).join("") + '</div>') : "");
};
views.leaks = () => head("Claim archive", "Official facts, reported footage, leaks and theories in one searchable register. Repetition does not create corroboration.") + '<div class="tools"><input id="q" type="search" placeholder="Search claims, notes and sources" aria-label="Search claims"><select id="f" aria-label="Filter by assessment"><option value="">All assessments</option>' + Object.entries(ST).map(([k,v]) => '<option value="' + k + '">' + v + '</option>').join("") + '</select><select id="kind" aria-label="Filter by record type"><option value="">All record types</option>' + Object.entries(R_KIND).map(([k,v]) => '<option value="' + k + '">' + v + '</option>').join("") + '</select></div><p class="source-line" id="result-count" aria-live="polite"></p><div class="list" id="rows"></div>';
rows = function() {
  const q = ($("#q")?.value || "").toLowerCase(), f = $("#f")?.value, kind = $("#kind")?.value;
  const found = D.filter(i => (!f || i.st === f) && (!kind || i.k === kind) && (!q || [i.t,i.s,i.co,i.id,...(i.sources || []).map(id => R_SOURCES[id]?.name || "")].join(" ").toLowerCase().includes(q))).sort(byImp);
  $("#rows").innerHTML = found.length ? found.map(R_entry).join("") : '<p class="empty">No records match. Clear one of the filters and try again.</p>';
  const count = $("#result-count");
  if (count) count.textContent = found.length + " of " + D.length + " records";
};
views.evidence = () => head("Evidence room", "Start with the material itself. Official pages and footage are separated from commentary about what they might mean.") +
  '<div class="evidence-grid">' + [
    ["PRIMARY / OFFICIAL","Disney’s film page","Official synopsis, release date, cast, credits and stills. The page identifies Downey as Victor von Doom and includes the Latverian Witches gallery caption.","disney"],
    ["PRIMARY / OFFICIAL","Final trailer announcement","Disney’s press notice for the final trailer and poster, published 23 November 2026.","trailer"],
    ["INTERVIEW REPORTING","Doom’s lost child","The Direct relays Joe Russo’s comments in Empire about Doom being a father who has lost a child. The identity and cause are not established.","direct"],
    ["REPORTED FOOTAGE","Additional scenes and spoiler material","The Guardian describes footage attached to rereleases, including material involving Hulk, Doctor Strange and Wong.","guardian"],
    ["TRAILER ANALYSIS","Steve, Peggy and Doom","Gizmodo’s scene-by-scene analysis notes the Fantastic Four visit, the ‘stolen lives’ line and its own correction on the two-Steve reading.","gizmodo"],
    ["CLAIM AUDIT","Weak theories checked","A counterweight to viral claims about Tobey Maguire, the Infinity Gauntlet and Doom’s possible targets.","audit"]
  ].map(x => '<article class="evidence-card"><span class="eyebrow">' + x[0] + '</span><h3>' + x[1] + '</h3><p>' + red(x[2], true) + '</p><a href="' + R_SOURCES[x[3]].url + '" target="_blank" rel="noopener noreferrer">Open source ↗</a></article>').join("") + '</div>' +
  R_section("Claims connected to evidence", '<div class="list">' + D.filter(i => ["official","evidence"].includes(i.k)).sort(byImp).map(R_entry).join("") + '</div>', ["#/leaks","All claims"]);
views.timeline = () => head("Publication timeline", "When significant public evidence entered the record. This is not an in-universe chronology.") + '<ol class="tl">' +
  [
    ["2024-07-27","Robert Downey Jr. announced as Doctor Doom","Marvel reveals the casting at San Diego Comic-Con.","Official event","official"],
    ["2026-07-20","Official trailer and poster campaign","Disney press material confirms the trailer campaign and December release window.","Official material","official"],
    ["2026-11-23","Final trailer released","The trailer adds the Steve-and-Peggy family thread, the Fantastic Four visit and Doom’s ‘stolen lives’ accusation.","Official material","official"],
    ["2026-11-27","Earth-828 and incursion theory develops","The Guardian connects Steve’s home, the Fantastic Four and Loki’s possible involvement. The explanation remains speculative.","Interpretation",""],
    ["2026-12-11","Rerelease footage adds plot clues","The Guardian reports new scenes involving Doom, Hulk, Doctor Strange and Wong.","Reported footage",""],
    ["2026-12-12","Russo brothers say surprises remain","GamesRadar reports the directors saying the film still contains unannounced characters and other surprises.","Interview report",""]
  ].map(x => '<li class="' + x[4] + '"><time>' + fmt(x[0]) + '</time><h3>' + x[1] + '</h3><p>' + red(x[2], true) + '</p><span class="st ' + (x[4] ? "confirmed" : "supported") + '">' + x[3] + '</span></li>').join("") + '</ol>';
views.sources = () => head("Source register", "Sources are classified by proximity to the evidence. Primary material outranks commentary; independent repetition is not corroboration.") +
  '<div class="source-register">' + Object.values(R_SOURCES).map(s => '<article class="source-record"><div><span class="eyebrow">' + R_e(s.type) + ' · ' + R_e(s.date) + '</span><h3><a href="' + R_e(s.url) + '" target="_blank" rel="noopener noreferrer">' + R_e(s.name) + ' ↗</a></h3><p>' + red(R_e(s.note), true) + '</p></div></article>').join("") + '</div>';
route();
