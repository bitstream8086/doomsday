/* ---------- CONTENT: edit the researched records in R_DATA and R_IV below ----------
   D and IV are initialised here for the original app structure, then populated
   by the source-linked research layer before the final initial render.
   k = official | report | evidence | theory | rumour | leak
   st = confirmed | supported | unverified | disputed | debunked | outdated
   cr = credibility 1-5 | im = importance 1-4 | sp = spoiler
*/
const D = [];
const IV = [];
const PARTS = [];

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
  if(r==='leaks'){rows();$('#q').oninput=rows;$('#f').onchange=rows;$('#kind').onchange=rows}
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
const RELEASE = new Date("2026-12-17T13:00:00+05:30");
function tick(){
  const el=$('#cd'); if(!el) return;
  let s=Math.floor((RELEASE-new Date())/1000);
  if(s<=0){el.innerHTML='<div><b>Now</b><span>screening time</span></div>';return}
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
  audit: {name:"9to5Marvel — trailer theories checked", type:"Claim audit", date:"12 Dec 2026", url:"https://www.9to5marvel.com/avengers-doomsday-trailer-theories-fact-checked/", note:"Checks claims about Spider-Man, the Infinity Gauntlet, the children, Steve and Doom’s apparent alliance."},
  encore: {name:"The Walt Disney Company — Endgame Encore footage and Russo interview", type:"Primary / official", date:"25 Sep 2026", url:"https://thewaltdisneycompany.com/news/russo-brothers-avengers-endgame-doomsday/", note:"The Russos describe the Loki scene, Doom collecting Bruce Banner, and the TVA watching thousands of universes end in seconds."},
  lokiSteve: {name:"GamesRadar+ — Anthony Russo explains the Loki scene", type:"Interview reporting", date:"25 Sep 2026", url:"https://www.gamesradar.com/entertainment/marvel-movies/anthony-russo-breaks-down-the-steve-and-peggy-avengers-endgame-encore-bonus-footage-thats-where-doomsday-is-born/", note:"Anthony Russo calls the added Steve-and-Peggy scene the moment where Doomsday is born; the report also identifies the TVA card in the trailer."},
  strange: {name:"Entertainment Weekly — Brand New Day extended-cut tie-ins", type:"Reporting / scene description", date:"4 Dec 2026", url:"https://ew.com/avengers-doomsday-x-men-post-credits-scenes-spider-man-brand-new-day-extended-cut-12295922", note:"Describes Strange accusing Doom of triggering incursions, taking Hulk and Captain Marvel, and attempting to take Strange; also reports Doom reviving Wanda in the VisionQuest tag."},
  witchesOfficial: {name:"Disney Parks Blog — the Haazareth witches", type:"Official franchise material", date:"11 Dec 2026", url:"https://disneyparksblog.com/disney-experiences/avengers-doomsday-at-disney-parks/", note:"Names Emerald, Amethyst and Heliodor Haazareth and describes them as Doom’s trusted Latverian allies, ancient-magic practitioners and obedient subordinates."},
  witchesEW: {name:"Entertainment Weekly — what the Latverian witches may mean", type:"Interview / comics context", date:"Dec 2026", url:"https://ew.com/latverian-witches-avengers-doomsday-explained-12284981", note:"Joe Russo discusses Doom’s occult magic; the article connects the Haazareth name to comic lore and distinguishes known facts from Wanda/Sylvie/Clea speculation."},
  insideEW: {name:"Entertainment Weekly — Avengers: Doomsday cover story", type:"Cast and director interviews", date:"Dec 2026", url:"https://ew.com/avengers-doomsday-cover-story-exclusive-12274201", note:"Interviews Feige, the Russos, Downey and Pascal about Doom’s relationship with Reed, his loss, the comics informing the two-film story, and the MCU transition."},
  magneto: {name:"Tom’s Guide — Magneto and the incursion theory", type:"Rumour analysis", date:"5 Dec 2026", url:"https://www.tomsguide.com/entertainment/disney-plus/new-avengers-doomsday-tv-spot-may-confirm-a-major-magneto-plot-leak", note:"Reports a Magneto shot before a threatened world and a circulating leak theory; the article does not provide direct proof that Magneto caused the collision."},
  feige: {name:"Entertainment Weekly — Secret Wars as the next MCU era", type:"Executive interview", date:"24 Nov 2026", url:"https://ew.com/avengers-secret-wars-launching-pad-2028-movies-imagination-gone-wild-exclusive-12263231", note:"Kevin Feige distinguishes Doomsday as culmination from Secret Wars as the launch of a new 2028 MCU era; discusses Hickman’s Time Runs Out and Battleworld."},
  mutants: {name:"Entertainment Weekly — mutant clues in Brand New Day", type:"Reporting / scene description", date:"4 Dec 2026", url:"https://ew.com/avengers-doomsday-x-men-post-credits-scenes-spider-man-brand-new-day-extended-cut-12295922", note:"The Metzger tag includes Peter’s universal inhibitor and a Damage Control genetics-project news report, setting up a possible bridge to mutant suppression."},
  comics: {name:"Secret Arc — comic-book source comparison", type:"Secondary comics analysis", date:"26 Nov 2026", url:"https://secretarc.com/avengers-doomsday-final-trailer-comics-explained/", note:"Compares the trailer with Hickman’s New Avengers, Time Runs Out and Secret Wars; useful for comic parallels, not proof of film plot."},
  encoreDetail: {name:"9to5Marvel — Endgame Encore scene breakdown", type:"Scene-by-scene reporting", date:"14 Dec 2026", url:"https://www.9to5marvel.com/avengers-endgame-encore/", note:"Provides a detailed account of the Loki, Doom/Banner and TVA scenes, including the Earth-10005 and Earth-1127 labels; universe identification remains subject to the film’s on-screen labels."}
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
 {id:"DD-015",k:"report",st:"supported",cr:4,im:2,sp:false,d:"2026-12-12",t:"The Russos say some characters and surprises remain unannounced",s:"In a recent interview, Joe and Anthony Russo said the film still contains many surprises, including characters not yet announced. This supports caution around cameo claims; it does not identify who those characters are.",co:"Directors’ interview; no names provided",sources:["gamesradar"],inv:"secret-wars"},
 {id:"DD-016",k:"official",st:"confirmed",cr:5,im:4,sp:true,d:"2026-09-25",t:"Loki visits Steve and Peggy after the Endgame dance",s:"The Endgame Encore ending continues the dance scene: TVA-agent Loki arrives and offers to help both Steve and Peggy. The Russos deliberately added this beat to bridge Endgame into Doomsday. Anthony Russo later called it the moment where Doomsday is born.",co:"Released footage plus director explanation; Loki’s precise mission is still undisclosed",sources:["encore","lokiSteve"],inv:"loki-steve"},
 {id:"DD-017",k:"official",st:"confirmed",cr:5,im:4,sp:true,d:"2026-09-25",t:"The TVA witnesses thousands of universes ending in seconds",s:"In Endgame Encore, Mobius, Casey and O.B. watch concurrent incursions. Joe Russo describes the footage as thousands of universes ending in seconds and a catastrophe beyond the TVA’s normal containment role.",co:"Released footage and direct director commentary; the cause remains unknown",sources:["encore"],inv:"multiverse"},
 {id:"DD-018",k:"report",st:"supported",cr:5,im:4,sp:true,d:"2026-12-04",t:"Strange says Doom triggered the incursions and is removing potential defenders",s:"In the Brand New Day extended-cut scene, Strange tells Wong that Doom triggered the incursions and is taking away everyone capable of stopping them. Strange names Hulk and Captain Marvel as already taken and describes Doom trying to take him too. This is a character’s warning, not an omniscient confirmation of Doom’s full plan.",co:"Specific dialogue reported from an official tie-in scene; motive still comes through Strange’s interpretation",sources:["strange","encore"],inv:"doom-campaign"},
 {id:"DD-019",k:"theory",st:"unverified",cr:4,im:4,sp:true,d:"2026-12-04",t:"Doom may be dismantling the multiverse’s response network before the crisis peaks",s:"The pattern is unusually selective: Hulk represents overwhelming physical force, Captain Marvel represents immense cosmic power, and Strange understands incursions and magic. If Strange’s account is accurate, Doom is not merely assembling an army; he is removing the people most able to oppose or diagnose him. The motive could be strategic, defensive or preparatory—the scenes do not yet decide which.",co:"Original synthesis of separate tie-in scenes; strong pattern, unconfirmed intent",sources:["strange","encore"],inv:"doom-campaign"},
 {id:"DD-020",k:"report",st:"supported",cr:4,im:4,sp:true,d:"2026-12-04",t:"Doom revives Wanda after the VisionQuest finale",s:"Entertainment Weekly reports that the VisionQuest finale’s post-credits scene shows Doom reviving Wanda Maximoff. That makes Wanda’s return a plot clue, not merely a cast rumour. It does not establish whether she is a prisoner, an ally, a weapon, or one of the Haazareth.",co:"Reported description of an official post-credits scene; Doom’s purpose is unknown",sources:["strange","witchesEW"],inv:"witches"},
 {id:"DD-021",k:"official",st:"confirmed",cr:5,im:3,sp:true,d:"2026-12-11",t:"The three Haazareth are named Emerald, Amethyst and Heliodor",s:"Disney Parks Blog identifies the trio as Doom’s trusted Latverian allies and ancient-magic practitioners, describing them as obedient subordinates who share his vision. This is official franchise material about the characters; it does not reveal the performers beneath the film’s masks.",co:"Official Disney Parks character descriptions; film casting/identities remain undisclosed",sources:["witchesOfficial"],inv:"witches"},
 {id:"DD-022",k:"report",st:"supported",cr:5,im:4,sp:true,d:"2026-12-04",t:"Doom and Reed were university friends before becoming ideological opposites",s:"Joe Russo says the mutual love and respect between Victor and Reed is critical to the story. Pedro Pascal frames the contrast as two similarly extraordinary intellects used for different ends: Reed to protect family and humanity, Doom for questionable power. Sue is described as more cautious because Reed has blind spots.",co:"Director and actor interviews; exact shared history is not fully disclosed",sources:["insideEW"],inv:"doom-goal"},
 {id:"DD-023",k:"report",st:"supported",cr:4,im:4,sp:true,d:"2026-11-26",t:"Promotional material names Valeria and Malachi on a Doom memorial",s:"Entertainment Weekly notes a memorial visible in the film’s promotional material bearing the names Valeria and Malachi, with Malachi presumed to be Doom’s son. Combined with Joe Russo’s lost-child comments, this strengthens the family-loss reading; it still does not prove the names’ relationship or how they died.",co:"Promotional image interpretation reported by EW; family details remain partly inferred",sources:["witchesEW","insideEW","direct"],inv:"doom-goal"},
 {id:"DD-024",k:"theory",st:"unverified",cr:2,im:3,sp:true,d:"2026-12-05",t:"Magneto may be responsible for one of the incursions",s:"A TV spot places Magneto immediately before imagery of a threatened parallel Earth, while a circulating leak claims he causes a collision involving the Fox X-Men universe. The edit is suggestive, but sequence is not causation. Ian McKellen’s New Jersey remark indicates large-scale action, not that he triggers an incursion.",co:"Unverified leak plus trailer juxtaposition; no direct causal evidence",sources:["magneto"],inv:"magneto"},
 {id:"DD-025",k:"report",st:"supported",cr:4,im:3,sp:true,d:"2026-12-04",t:"Brand New Day links Peter’s universal inhibitor to a mutant genetics investigation",s:"The extended cut shows Bill Metzger escaping with Peter’s universal inhibitor while a radio report reveals Damage Control’s genetics project and suggests other enhanced people may be living unnoticed. EW notes that the device resembles the mutant-suppressing inhibitors from X-Men comics. This is more clearly a bridge toward the coming X-Men era than a Doomsday plot clue.",co:"Official tie-in scene as described by EW; future use of the device is not confirmed",sources:["mutants","feige"],inv:"xmen"},
 {id:"DD-026",k:"report",st:"supported",cr:5,im:4,sp:false,d:"2026-11-24",t:"Marvel frames Secret Wars as a new beginning, not only Doomsday’s epilogue",s:"Kevin Feige describes Doomsday as a culmination and Secret Wars as the launch of a new MCU era in 2028. He also says the adaptation draws heavily on Hickman’s Time Runs Out and the 2015 Secret Wars, while the Russos describe the two films as a two-part story rather than a strict panel-for-panel adaptation.",co:"Executive and director interviews; exact reset mechanics remain undisclosed",sources:["feige","insideEW"],inv:"secret-wars"}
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
 ]},
 {slug:"loki-steve",q:"What did Loki offer Steve and Peggy, and why does that matter?",x:"The new Endgame ending, the TVA card and Steve’s language about consequences form a deliberately connected chain.",verdict:"The Loki visit is a confirmed bridge between Endgame and Doomsday, and Anthony Russo explicitly calls it the moment where Doomsday is born. The most defensible reading is that Loki intervenes to move or protect Steve and Peggy as the multiverse crisis unfolds. It is not established that Steve personally caused the incursions.",sections:[
  {h:"The new ending changes the function of the old ending",p:"Endgame originally used Steve and Peggy’s dance as emotional closure. Encore adds one beat: TVA-agent Loki knocks, recognises that Steve is hiding, and offers help to both of them. This turns a closed personal ending into an active hand-off to the next saga.",refs:["encore","lokiSteve"]},
  {h:"The director’s wording matters—but do not over-read it",p:"Anthony Russo called the added moment the place where Doomsday is born. That confirms narrative importance. It does not say Steve caused the collapse, that Loki caused it, or that Loki already knows how to stop it.",refs:["lokiSteve"]},
  {h:"The TVA card is a continuity marker",p:"The trailer shows Steve holding a TVA card bearing the Yggdrasil design. GamesRadar links it to Loki’s visit. This is a persuasive continuity connection, but the card itself does not reveal the mission, the destination or whether Steve is travelling voluntarily.",refs:["lokiSteve"]},
  {h:"The consequence line is about a choice, not necessarily guilt",p:"Steve says the choices that made the world right had consequences. The new ending gives the phrase a concrete scene to point back to: his decision to remain with Peggy, and Loki’s intervention in that life. The film may frame Steve as responsible for a branch without treating him as morally culpable for the multiverse collapsing.",refs:["trailer","encore","insideEW"]},
  {h:"A stronger interpretation",p:"The story may be using Steve’s private timeline as the human-scale entry point into a crisis that is much larger than him. Loki’s arrival connects the personal branch to the TVA’s systemic failure; Doom’s actions then turn that crisis into an immediate threat.",refs:["encore","feige"]},
  {h:"What would settle it",p:"The key missing facts are what Loki tells Steve off-screen, whether the farmhouse is Earth-616 or another universe, and whether the incursion crisis predates Loki’s visit. Until those are shown, ‘Steve caused Doomsday’ is too strong.",refs:[]}
 ]},
 {slug:"doom-campaign",q:"Is Doom causing the incursions while neutralising everyone who could stop him?",x:"The tie-in footage gives Doom a more coherent operational pattern than the trailers alone reveal.",verdict:"This is currently one of the strongest strategic readings: Strange explicitly accuses Doom of triggering incursions and removing the people capable of stopping them. The pattern is supported by separate scenes involving Hulk, Captain Marvel and Strange. The uncertainty is whether Doom is the original cause, an opportunist exploiting the crisis, or both.",sections:[
  {h:"The accusation is unusually specific",p:"Strange does not merely say Doom is powerful or dangerous. He identifies Doom as the one who triggered the incursions and says he is taking away everyone capable of stopping them. That gives the film a concrete antagonist objective before the main ensemble even meets.",refs:["strange"]},
  {h:"The target list has an internal logic",p:"Hulk is a physical powerhouse and a difficult opponent to contain. Captain Marvel brings immense cosmic-level power. Strange is an expert on magic and incursions. Removing those three would weaken a response coalition across different domains, not simply add three trophies to Doom’s collection.",refs:["encore","strange"]},
  {h:"The scenes are spread across separate releases",p:"Doom collects Banner in Endgame Encore; Strange’s later warning confirms Captain Marvel has also been taken and that Doom tried to seize Strange. The staggered release makes the audience reconstruct the pattern rather than receive one explanatory scene.",refs:["encore","strange"]},
  {h:"What this does not prove",p:"No source establishes that Doom absorbs their powers, needs them as batteries, or intends to use them as soldiers. ‘Taking away’ could mean imprisonment, recruitment, protection, experimentation or preventing them from interfering. Do not treat one mechanism as settled.",refs:["strange"]},
  {h:"The central strategic question",p:"If Doom is creating incursions and removing the specialists who could stop them, why leave the Avengers, Fantastic Four and X-Men alive long enough to unite? Possible answers include that the crisis is already beyond control, that Doom needs something only the combined teams can provide, or that the apparent strategy is incomplete.",refs:["insideEW","feige"]},
  {h:"Current assessment",p:"A deliberate campaign against powerful defenders is more strongly supported than a generic ‘Doom recruits an army’ theory. The exact objective behind that campaign is still unknown.",refs:["strange","encore"]}
 ]},
 {slug:"witches",q:"Who are the Haazareth—and what is Wanda’s connection to them?",x:"The names and role of Doom’s coven are now public. Their masked identities are not.",verdict:"The Haazareth are officially described as three named Latverian magic users who serve Doom. Wanda’s revival is separately reported in the VisionQuest tag. The theory that Wanda is one of the three is possible, but it is not the default conclusion from the evidence.",sections:[
  {h:"The three names are official",p:"Disney Parks identifies Emerald, Amethyst and Heliodor Haazareth as Doom’s trusted Latverian allies, ancient-magic practitioners and obedient subordinates. This is more concrete than the earlier generic ‘three witches’ description, although the park material does not name their film performers.",refs:["witchesOfficial"]},
  {h:"Joe Russo has described the design principle",p:"Russo says his interpretation of Victor is a very powerful sorcerer who studied dark, ancient magic, and that the witches extend that occult world. He also says the figures have both comic-book history and a surprising history in the film. The surprise is deliberately withheld.",refs:["witchesEW","insideEW"]},
  {h:"The comic name has a specific history",p:"EW traces Haazareth to the Haazareth Three, demonic entities associated with Mephisto. In the comics, Doom makes a terrible bargain with them for mystical power. That is useful source context, not proof that the MCU version will preserve the demon origin or the exact bargain.",refs:["witchesEW","comics"]},
  {h:"Wanda is a separate confirmed clue",p:"EW reports that the VisionQuest tag shows Doom reviving Wanda. That makes her involvement real at the level of the setup, but it does not tell us whether she is a captive, collaborator, magical asset or adversary.",refs:["strange","witchesEW"]},
  {h:"Why the ‘Wanda is one of the witches’ theory is weaker than it sounds",p:"The witches are presented as a named trio with their own Haazareth identities and an established subordinate role. Wanda could still be hidden among them, but the revival scene does not establish that, and the trio’s official names do not identify the actors behind the masks.",refs:["witchesOfficial","witchesEW"]},
  {h:"The Children’s Crusade connection",p:"EW notes the comic story in which Wanda’s children find her in the company of Doom while she has amnesia. The MCU has already positioned Billy and Tommy as searching for Wanda. This is a meaningful thematic parallel—family, lost identity and Doom’s manipulation—but it is not a promise of a direct adaptation.",refs:["witchesEW"]},
  {h:"Current assessment",p:"Treat the Haazareth as Doom’s magical command structure. Treat Wanda as a separate person Doom has revived until the film proves she is one of the three.",refs:["witchesOfficial","witchesEW"]}
 ]},
 {slug:"magneto",q:"Is Magneto responsible for an incursion—or is the trailer misleading us?",x:"A circulating leak theory links Magneto to a collision between universes. The available evidence is much less decisive than the headlines imply.",verdict:"Unverified and low confidence. A TV spot places Magneto near imagery of a threatened world, and Ian McKellen has hinted at large-scale destruction in New Jersey. Neither establishes that Magneto causes an incursion. The specific claim that the second universe is Tobey Maguire’s Spider-Man world is not established by the source material currently cited.",sections:[
  {h:"What the current evidence actually is",p:"Tom’s Guide reports a blink-and-miss-it Magneto shot before a parallel Earth on the brink of destruction, alongside a circulating leak that says Magneto is behind an incursion. It also reports McKellen joking that he destroyed New Jersey. This supports a large Magneto sequence, not the causal claim.",refs:["magneto"]},
  {h:"Sequence is not causation",p:"A trailer cut can put a character before a disaster because they caused it, are trying to stop it, are witnessing it, or are simply part of the same sequence. The shot alone cannot distinguish those explanations.",refs:["magneto"]},
  {h:"The universe-label problem",p:"The Endgame Encore TVA scene is described as showing Earth-10005 colliding with Earth-1127. Earth-10005 is the Fox X-Men continuity; the reporting cited here does not establish Earth-1127 as the Raimi Spider-Man universe. The ‘Magneto makes the X-Men world collide with Tobey’s world’ version therefore contains an unsupported identification.",refs:["encore","encoreDetail","magneto"]},
  {h:"Alternative explanations",p:"Magneto could be defending Earth-10005 from an incoming collision, responding after an incursion has already begun, or using his powers in a battle unrelated to the cause. The trailer gives no reliable way to choose among these.",refs:["magneto"]},
  {h:"What would upgrade the theory",p:"A clear line of dialogue attributing the event to Magneto, a scene showing him initiating the collision, or a reliable on-set report with independent corroboration would materially change the assessment. Another edited trailer shot would not be enough.",refs:[]},
  {h:"Current assessment",p:"Keep Magneto’s role in the crisis open. Do not repeat ‘Magneto causes the incursions’ as a confirmed leak, and do not identify Earth-1127 without a source.",refs:["magneto","encore"]}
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
    ["2026-09-25","Endgame Encore reframes Steve and Peggy’s ending","Loki visits Steve and Peggy; Disney’s Russo interview also describes Doom collecting Banner and the TVA watching mass incursions.","Official tie-in material","official"],
    ["2026-11-24","Feige explains the Doomsday–Secret Wars hand-off","Feige says Doomsday is a culmination and Secret Wars will launch a new MCU era.","Executive interview","official"],
    ["2026-12-04","Brand New Day extended cut adds Strange’s warning","Strange accuses Doom of triggering incursions and taking people capable of stopping them; the tag also sets up the mutant storyline.","Official tie-in material","official"],
    ["2026-12-11","Disney names the Haazareth","The three Latverian witches are identified as Emerald, Amethyst and Heliodor, Doom’s magical subordinates.","Official franchise material","official"],
    ["2026-12-12","Magneto-incursion theory receives renewed attention","A TV spot and earlier leak claims prompt speculation; the causal link remains unverified.","Rumour analysis",""],
    ["2026-12-12","Russo brothers say surprises remain","GamesRadar reports the directors saying the film still contains unannounced characters and other surprises.","Interview report",""]
  ].map(x => '<li class="' + x[4] + '"><time>' + fmt(x[0]) + '</time><h3>' + x[1] + '</h3><p>' + red(x[2], true) + '</p><span class="st ' + (x[4] ? "confirmed" : "supported") + '">' + x[3] + '</span></li>').join("") + '</ol>';
views.sources = () => head("Source register", "Sources are classified by proximity to the evidence. Primary material outranks commentary; independent repetition is not corroboration.") +
  '<div class="source-register">' + Object.values(R_SOURCES).map(s => '<article class="source-record"><div><span class="eyebrow">' + R_e(s.type) + ' · ' + R_e(s.date) + '</span><h3><a href="' + R_e(s.url) + '" target="_blank" rel="noopener noreferrer">' + R_e(s.name) + ' ↗</a></h3><p>' + red(R_e(s.note), true) + '</p></div></article>').join("") + '</div>';

/* ---------- Doomsday cinematic front end ---------- */
const R_MEDIA = [
 {title:"Doctor Doom",kind:"CHARACTER STILL",caption:"Victor von Doom, as revealed in Marvel Studios’ official gallery.",src:"https://lumiere-a.akamaihd.net/v1/images/g_disneymovies_avengersdoomsday_dr_doom_6cc246af.jpeg?region=0%2C0%2C1300%2C730",alt:"Doctor Doom in green hood and metal armour, with figures behind him."},
 {title:"The Latverian Witches",kind:"OFFICIAL STILL",caption:"The masked figures identified in Disney material as the Latverian Witches.",src:"https://lumiere-a.akamaihd.net/v1/images/g_disneymovies_avengers_doomsday_15_409f5c7c.jpeg?region=0%2C0%2C1300%2C730",alt:"The Latverian Witches standing in a dim green-lit hall."},
 {title:"The collision of teams",kind:"OFFICIAL STILL",caption:"Avengers, Fantastic Four and other heroes assembled in one room.",src:"https://lumiere-a.akamaihd.net/v1/images/g_disneymovies_avengers_doomsday_1_9269927f.jpeg?region=0%2C0%2C1300%2C730",alt:"A large group of Avengers and Fantastic Four characters gathered in a high-tech room."},
 {title:"Steve Rogers and Thor",kind:"OFFICIAL STILL",caption:"Two generations of the Avengers in the same frame.",src:"https://lumiere-a.akamaihd.net/v1/images/g_disneymovies_avengers_doomsday_8_05bacfcb.jpeg?region=0%2C0%2C1300%2C730",alt:"Steve Rogers reaching for Thor's hammer aboard a spacecraft."},
 {title:"The Doom poster",kind:"KEY ART",caption:"Marvel Studios’ portrait-led Doomsday poster.",src:"https://lumiere-a.akamaihd.net/v1/images/g_movies_avengersdoomsday_final_poster_53e86aac.jpeg?region=0%2C0%2C1300%2C730",alt:"Close-up poster of Doctor Doom's metal mask and green hood."},
 {title:"Mystique",kind:"OFFICIAL STILL",caption:"A returning face from another universe.",src:"https://lumiere-a.akamaihd.net/v1/images/g_disneymovies_avengers_doomsday_4_99d2c6b0.jpeg?region=0%2C0%2C1300%2C730",alt:"Mystique in blue skin and red hair holding a staff."},
 {title:"Steve and Peggy",kind:"OFFICIAL STILL",caption:"Steve Rogers and Peggy Carter in a quiet scene from the film.",src:"https://lumiere-a.akamaihd.net/v1/images/g_disneymovies_avengers_doomsday_5_c1d9ef16.jpeg?region=0%2C0%2C1300%2C730",alt:"Steve Rogers and Peggy Carter standing close together."},
 {title:"Peggy Carter",kind:"OFFICIAL STILL",caption:"Peggy Carter in an image from the official film gallery.",src:"https://lumiere-a.akamaihd.net/v1/images/g_disneymovies_avengers_doomsday_13_1a170d61.jpeg?region=0%2C0%2C1300%2C730",alt:"Peggy Carter standing beside a vehicle."}
];
const R_MEDIA_SOURCE = "https://movies.disney.com/avengers-doomsday";
const R_mediaCard = (m,n) => '<a class="media-card media-card--' + (n%3+1) + '" href="' + R_e(m.src) + '" target="_blank" rel="noopener noreferrer"><img src="' + R_e(m.src) + '" alt="' + R_e(m.alt) + '" loading="lazy" decoding="async"><span class="media-card__shade"></span><span class="media-card__meta"><small>' + R_e(m.kind) + '</small><b>' + R_e(m.title) + '</b><span>' + R_e(m.caption) + '</span></span><span class="media-card__open" aria-hidden="true">↗</span></a>';

views[""] = () => {
  const picks = ["doom-campaign","loki-steve","witches","magneto"].map(slug => IV.find(v => v.slug === slug)).filter(Boolean);
  const artwork = [R_MEDIA[1],R_MEDIA[2],R_MEDIA[5]];
  const hero = [
    '<section class="doom-hero"><img class="doom-hero__image" src="', R_e(R_MEDIA[0].src), '" alt="" fetchpriority="high">',
    '<div class="doom-hero__veil"></div><div class="doom-hero__grain"></div><div class="doom-hero__content">',
    '<div class="doom-hero__topline"><span>LATVERIAN INTELLIGENCE / FIELD ARCHIVE</span><span>CLASSIFICATION: RESTRICTED</span></div>',
    '<div class="doom-hero__titlemark"><span class="doom-sigil">D</span><span>DOOMSDAY INTELLIGENCE</span></div>',
    '<h1>THE END<br><em>IS A BEGINNING.</em></h1>',
    '<p class="doom-hero__dek">A source-led investigation into the collision of worlds, the rise of Victor von Doom, and the evidence hiding in plain sight.</p>',
    '<div class="doom-hero__actions"><a class="doom-button doom-button--primary" href="#/media">WATCH THE FINAL TRAILER <span>↗</span></a><a class="doom-button doom-button--ghost" href="#/investigations/doom-campaign">OPEN THE DOSSIERS <span>→</span></a></div>',
    '<div class="screening-clock"><div class="screening-clock__heading"><span>YOUR SCREENING</span><span>17 DEC 2026 / SRI LANKA</span></div>',
    '<div class="count" id="cd" role="timer" aria-label="Countdown to 17 December 2026 at 1 PM Sri Lanka time"></div>',
    '<div class="screening-clock__foot"><span>01:00 PM</span><span>UTC +05:30</span></div></div></div>',
    '<div class="doom-hero__edition">THE MULTIVERSE FILES <span>VOL. 01</span></div><div class="doom-hero__vertical">VICTOR VON DOOM / THE COMING COLLISION</div></section>'
  ].join("");
  const ticker = '<div class="intel-ticker"><span class="intel-ticker__live"></span><b>INTELLIGENCE UPDATE</b><span>26 RECORDS</span><i></i><span>10 INVESTIGATION FILES</span><i></i><span>19 SOURCES</span><i></i><span>LAST REVIEWED 14 DEC 2026</span></div>';
  const feature = [
    '<section class="home-feature"><div class="home-feature__image"><img src="',R_e(R_MEDIA[4].src),'" alt="Official Avengers: Doomsday Doctor Doom poster" loading="lazy"><span>PRIMARY THREAT / SUBJECT 001</span></div>',
    '<div class="home-feature__copy"><div class="eyebrow">LEAD INVESTIGATION / DD-018</div><h2>DOOM IS NOT<br>GATHERING AN ARMY.<br><em>HE IS CLEARING THE BOARD.</em></h2>',
    '<p>Doctor Strange’s warning, Doom’s pursuit of Banner, and the absence of several major defenders suggest a strategic pattern: remove the people capable of understanding or stopping the incursions.</p>',
    '<div class="home-feature__status"><span class="st supported">STRONGLY SUPPORTED CLUE</span><span>THEORY: INTENT REMAINS OPEN</span></div>',
    '<a class="text-link" href="#/investigations/doom-campaign">READ THE FULL CASE FILE <b>→</b></a></div></section>'
  ].join("");
  const cases = '<section class="sec cinematic-section"><header><div><span class="eyebrow">THE INVESTIGATION</span><h2>Choose your thread.</h2></div><a href="#/investigations">ALL CASE FILES ↗</a></header><div class="case-grid">' +
    picks.map((v,n)=>'<a class="case-tile case-tile--'+(n+1)+'" href="#/investigations/'+R_e(v.slug)+'"><span class="case-tile__number">FILE '+String(n+1).padStart(2,"0")+'</span><span class="case-tile__icon">'+["◈","⌘","✧","◉"][n]+'</span><h3>'+R_e(v.q)+'</h3><p>'+R_e(v.x)+'</p><span class="case-tile__open">OPEN FILE →</span></a>').join("") +
    '</div></section>';
  const gallery = '<section class="media-preview"><div class="media-preview__head"><div><span class="eyebrow">VISUAL INTELLIGENCE</span><h2>Frames from the collision.</h2><p>Official stills and key art. Every image opens at its original source.</p></div><a class="text-link" href="#/media">ENTER THE MEDIA ROOM →</a></div><div class="media-preview__grid">' +
    artwork.map((m,n)=>R_mediaCard(m,n)).join("") + '</div></section>';
  const latest = R_section("Evidence, not noise",'<div class="list">'+[...D].filter(x=>x.im>=3 && x.st!=="outdated").sort(byImp).slice(0,4).map(R_entry).join("")+'</div>',["#/leaks","OPEN ARCHIVE"]);
  const pledge = '<section class="source-pledge"><span class="source-pledge__seal">DI</span><div><span class="eyebrow">THE ARCHIVE RULE</span><h2>Every claim has a source.<br>Every theory has an exit.</h2><p>Official material, reported information, leaked claims and original inference stay visibly separate. When the evidence changes, the assessment changes with it.</p></div><a class="text-link" href="#/sources">READ THE SOURCE REGISTER →</a></section>';
  return hero + ticker + feature + cases + gallery + '<section class="sec"><header><div><span class="eyebrow">LATEST INTELLIGENCE</span><h2>Recent findings.</h2></div></header>'+latest+'</section>' + pledge;
};

views.media = () => head("Media room","Official trailers, released clips, posters and stills. Visual material is presented as evidence, not as proof of every theory.") +
  '<section class="media-feature"><div class="media-feature__heading"><span class="eyebrow">MARVEL STUDIOS / OFFICIAL VIDEO</span><span class="media-feature__duration">FINAL TRAILER · 03:15</span></div>' +
  '<div class="media-video"><iframe src="https://www.youtube-nocookie.com/embed/hGaXQ8L_Z28?rel=0" title="Marvel Studios Avengers: Doomsday official final trailer" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div>' +
  '<div class="media-feature__caption"><div><h2>The final trailer.</h2><p>Watch the official release, then use the investigations to separate what the footage shows from what its editing suggests.</p></div><a class="doom-button doom-button--primary" href="https://press.disney.co.uk/news/final-trailer-and-poster-for-avengers-doomsday-are-here" target="_blank" rel="noopener noreferrer">TRAILER SOURCE ↗</a></div></section>' +
  '<section class="sec media-clips"><header><div><span class="eyebrow">OFFICIAL CLIPS</span><h2>More transmissions.</h2></div></header><div class="clip-grid">' +
  '<a href="https://video.disney.com/watch/avengers-doomsday-official-clip-we-ve-got-trust-issues-6623d2b242bc548631e50a15" target="_blank" rel="noopener noreferrer"><span>00:48 / OFFICIAL CLIP</span><b>“We’ve Got Trust Issues”</b><small>Open on Disney Video ↗</small></a>' +
  '<a href="https://video.disney.com/watch/avengers-doomsday-official-clip-thor-and-steve-662121f4397f1deb74851fcd" target="_blank" rel="noopener noreferrer"><span>00:47 / OFFICIAL CLIP</span><b>“Thor &amp; Steve”</b><small>Open on Disney Video ↗</small></a>' +
  '<a href="https://video.disney.com/watch/avengers-doomsday-special-look-in-theaters-december-18-6590e687598031d27d85088d" target="_blank" rel="noopener noreferrer"><span>02:09 / SPECIAL LOOK</span><b>“He used to be different.”</b><small>Open on Disney Video ↗</small></a>' +
  '</div></section><section class="sec"><header><div><span class="eyebrow">OFFICIAL IMAGE GALLERY</span><h2>Faces of the crisis.</h2></div><a href="' + R_MEDIA_SOURCE + '" target="_blank" rel="noopener noreferrer">DISNEY FILM PAGE ↗</a></header>' +
  '<div class="media-gallery">' + R_MEDIA.map(R_mediaCard).join("") + '</div><p class="media-credit">Images © Marvel Studios / Disney. Images are remotely embedded from Disney-hosted media and open at their original source.</p></section>';

route();
