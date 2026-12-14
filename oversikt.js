// Binderdex Översikt + Köp & leveranser.
// Köpen sparas i localStorage 'bdx_kop' (synkas med kontot när Supabase är på) – aldrig i repot,
// eftersom säljarnamn och spårning är privata. Första fyllningen sker med en importlänk (#import=…).
const KOP=(()=>{
  let D=null;
  const load=()=>{if(D)return D;try{D=JSON.parse(localStorage.getItem('bdx_kop')||'null')}catch(e){D=null}if(!D||!Array.isArray(D.o))D={o:[]};return D};
  const save=()=>{try{localStorage.setItem('bdx_kop',JSON.stringify(D))}catch(e){}};
  return {
    all:()=>load().o,
    get:id=>load().o.find(o=>o.id===id),
    put(o){load();const i=D.o.findIndex(x=>x.id===o.id);if(i>=0)D.o[i]=o;else D.o.unshift(o);save()},
    del(id){load();D.o=D.o.filter(o=>o.id!==id);save()},
    merge(list){load();for(const o of list){const i=D.o.findIndex(x=>x.id===o.id);if(i>=0)D.o[i]=o;else D.o.push(o)}D.o.sort((a,b)=>(b.d||'').localeCompare(a.d||''));save()},
  };
})();
const KST={vag:'På väg',betala:'Ej betald',framme:'Framme'};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
const okr=n=>n==null||n===''?'–':Math.round(n).toLocaleString('sv-SE')+' kr';
const kcard=k=>DATA.cards.find(c=>key(c)===k);
const ksum=o=>(o.k||[]).reduce((a,x)=>a+(+x.p||0),0)+(+o.x||0);
const ktot=o=>ksum(o)+(+o.f||0);
// Kortens status följer köpet: på väg/ej betald → På väg, framme → Har
function kopSetCards(o){
  let ch=false;
  for(const x of o.k||[]){if(!x.c)continue;const c=kcard(x.c);if(!c)continue;
    const cur=st(c);
    if(o.s==='framme'){if(cur!=='h'&&cur!=='e1'){OV[x.c]='h';ch=true}}
    else if(cur!=='h'&&cur!=='e1'&&cur!=='v'){OV[x.c]='v';ch=true}}
  if(ch)try{localStorage.setItem('pk151ov',JSON.stringify(OV))}catch(e){}
}
// Importlänk: #import=<base64 av JSON {o:[…]}>
(function(){
  const h=location.hash;if(!h.startsWith('#import='))return;
  try{const j=JSON.parse(decodeURIComponent(escape(atob(h.slice(8).replace(/-/g,'+').replace(/_/g,'/')))));
    KOP.merge(j.o||[]);sessionStorage.setItem('bdx_imported',String((j.o||[]).length));}catch(e){sessionStorage.setItem('bdx_imported','fel')}
  history.replaceState(null,'',location.pathname+'#oversikt');
})();

function ovCss(){if(document.getElementById('ovcss'))return;const s=document.createElement('style');s.id='ovcss';s.textContent=`
.ov{padding:12px 10px 110px;max-width:1180px;margin:0 auto}
.ov .ovh{display:flex;justify-content:space-between;align-items:flex-end;gap:10px;margin:4px 4px 12px}
.ov .ovh small{display:block;font-size:11px;font-weight:700;color:var(--mute);text-transform:uppercase;letter-spacing:.5px}
.ovhr{display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:flex-end}
.ovpick{display:flex;align-items:center;gap:6px;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:0 4px 0 10px}
.ovpick span{font-size:11px;font-weight:800;color:var(--mute);text-transform:uppercase;letter-spacing:.5px}
.ovpick select{font:inherit;font-size:13.5px;font-weight:700;border:0;background:transparent;color:var(--ink);padding:8px 4px;max-width:200px}
.ov .ovh h1{margin:0;font-size:26px;letter-spacing:-.5px}
.ovg{display:grid;gap:12px}
@media(min-width:900px){.ovg{grid-template-columns:1.15fr 1fr;align-items:start}.ovg .wide{grid-column:1/-1}}
.box{background:var(--card);border-radius:18px;box-shadow:0 1px 2px rgba(16,24,40,.05),0 4px 14px rgba(16,24,40,.06);padding:16px}
.box h2{margin:0 0 12px;font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:.6px;color:var(--mute);display:flex;justify-content:space-between;align-items:center}
.box h2 a,.box h2 button{font:inherit;text-transform:none;letter-spacing:0;font-size:12.5px;color:var(--acc,#D7262E);text-decoration:none;background:none;border:0;cursor:pointer;font-weight:700}
.big{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
@media(max-width:620px){.big{grid-template-columns:repeat(2,1fr)}}
.big div{background:var(--bg);border-radius:14px;padding:12px}
.big small{display:block;font-size:11px;font-weight:700;color:var(--mute)}
.big b{display:block;font-size:26px;font-weight:800;letter-spacing:-.8px;font-variant-numeric:tabular-nums;line-height:1.15}
.big b span{font-size:14px;color:var(--mute);font-weight:700;letter-spacing:0}
.big em{font-style:normal;font-size:11.5px;font-weight:700;color:var(--mute)}
.big em.v{color:var(--vag)}
.srow{display:grid;grid-template-columns:110px 1fr 74px;gap:10px;align-items:center;padding:9px 0;border-top:1px solid var(--line);text-decoration:none;color:var(--ink)}
.srow:first-of-type{border-top:0}
.srow b{font-size:14px;color:var(--c)}.srow small{display:block;font-size:11.5px;color:var(--mute)}
.ovseg{display:flex;height:10px;border-radius:6px;overflow:hidden;background:var(--sak)}
.ovseg i{display:block;height:100%}
.srow .n{text-align:right;font-weight:800;font-size:15px;font-variant-numeric:tabular-nums}.srow .n small{font-weight:600}
.leg{display:flex;gap:14px;font-size:11.5px;color:var(--mute);margin-top:10px;flex-wrap:wrap}.leg i{display:inline-block;width:9px;height:9px;border-radius:3px;margin-right:5px;vertical-align:-1px}
.prow{display:grid;grid-template-columns:42px 1fr auto;gap:10px;align-items:center;padding:8px 0;border-top:1px solid var(--line);color:var(--ink);text-decoration:none}
.prow:first-of-type{border-top:0}
.prow .pb{font-weight:800;font-size:12px;border-radius:7px;padding:3px 0;text-align:center;background:var(--bg)}
.prow .pb.p1{background:var(--acc,#D7262E);color:#fff}
.prow small{display:block;color:var(--mute);font-size:11.5px}
.prow .n{text-align:right;font-weight:800;font-variant-numeric:tabular-nums}.prow .n small{font-weight:600}
.strip{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:8px}
.strip a{display:block;text-decoration:none;color:var(--ink);font-size:10.5px;text-align:center;cursor:pointer}
.strip img{width:100%;aspect-ratio:63/88;object-fit:cover;border-radius:5px;display:block;background:var(--bg)}
.strip a.m img{filter:grayscale(1);opacity:.55}
.strip span{display:block;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.strip b{display:block;font-size:10.5px}
.order{border-top:1px solid var(--line);padding:12px 0}
.order:first-of-type{border-top:0;padding-top:0}
.order .oh{display:flex;justify-content:space-between;gap:8px;align-items:baseline}
.order .oh b{font-size:14.5px}.order .oh small{color:var(--mute);font-size:12px}
.order .meta{font-size:12px;color:var(--mute);margin:3px 0 8px}
.order .meta a{color:var(--vag)}
.tag{display:inline-block;white-space:nowrap;font-size:11px;font-weight:800;border-radius:999px;padding:2px 8px;background:var(--bg)}
.tag::before{content:'';display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:5px;background:var(--mute);vertical-align:0}.tag.vag::before{background:var(--vag)}.tag.betala::before{background:var(--warn)}.tag.framme::before{background:var(--har)}
.order .kl{display:flex;gap:6px;flex-wrap:wrap}
.order .kl span{font-size:12px;background:var(--bg);border-radius:8px;padding:4px 8px}
.order .kl span em{font-style:normal;color:var(--mute)}
.order .acts{display:flex;gap:8px;margin-top:9px;flex-wrap:wrap}
.obtn{font:inherit;font-size:12.5px;font-weight:700;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:10px;padding:7px 11px;cursor:pointer}
.obtn.pri{background:var(--ink);border-color:var(--ink);color:var(--bg)}
.obtn.add{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.ktab{width:100%;border-collapse:collapse;font-size:13px}
.ktab td,.ktab th{padding:7px 4px;border-top:1px solid var(--line);text-align:left;vertical-align:top}
.ktab th{font-size:11px;color:var(--mute);text-transform:uppercase;letter-spacing:.4px;border-top:0}
.ktab td:first-child{white-space:nowrap}
.ktab td.r,.ktab th.r{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.ktab small{color:var(--mute)}
.ktab .kk{display:none}
@media(max-width:620px){.ktab .kc{display:none}.ktab .kk{display:inline}.ktab td:first-child{white-space:normal;font-size:12px}}
.good{color:var(--har);font-weight:700}.bad{color:var(--acc,#D7262E);font-weight:700}
.empty{color:var(--mute);font-size:13px}
.kform label{display:block;font-size:12px;font-weight:700;color:var(--mute);margin:10px 0 4px}
.kform input,.kform select,.kform textarea{width:100%;font:inherit;font-size:14px;padding:9px 10px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink)}
.kform .two{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.kform .krow{display:grid;grid-template-columns:96px 58px 1fr 70px 26px;gap:6px;margin-bottom:6px;align-items:center}
.kform .krow input,.kform .krow select{padding:7px 6px;font-size:13px}
.kform .krow small{font-size:11.5px;color:var(--mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.kform .x{border:0;background:none;color:var(--mute);font-size:18px;cursor:pointer}
.toast{background:var(--ink);color:var(--bg);border-radius:12px;padding:10px 14px;font-weight:700;font-size:13px;margin:0 4px 12px}
`;document.head.appendChild(s)}

const OVP={get(){try{return localStorage.getItem('bdx_ovp')||'master'}catch(e){return 'master'}},set(v){try{localStorage.setItem('bdx_ovp',v)}catch(e){}}};
function ovScopes(){return [['master','Masterset (Base–Rocket)'],...ORD.map(s=>[s,SETS[s].name]),...LST.all().map(l=>['lst:'+l.id,l.nm])]}
function ovPicker(cur){const sc=ovScopes();if(!sc.some(x=>x[0]===cur))cur='master';
  return `<label class="ovpick"><span>Pärm</span><select data-ovp>${sc.map(([v,n],i)=>`${i===1?'<optgroup label="Set">':''}${i===5?'</optgroup><optgroup label="Egna pärmar och listor">':''}<option value="${v}"${v===cur?' selected':''}>${esc(n)}</option>`).join('')}</optgroup></select></label>`}
function renderOversikt(){
  ovCss();prio();
  let scope=OVP.get();if(!ovScopes().some(x=>x[0]===scope))scope='master';
  if(scope.startsWith('lst:'))return renderOvList(scope.slice(4));
  const one=SETS[scope]?scope:null;
  const sets=(one?[one]:ORD).map(s=>{const cs=DATA.cards.filter(c=>c.s===s),h=cs.filter(has),v=cs.filter(c=>st(c)==='v'),m=cs.filter(c=>!has(c)&&st(c)!=='v');
    return {s,cs,h,v,m,val:h.reduce((a,c)=>a+c.r,0),rest:m.reduce((a,c)=>a+c.r,0)}});
  const all=one?DATA.cards.filter(c=>c.s===one):DATA.cards,hAll=all.filter(has),vAll=all.filter(c=>st(c)==='v'),mAll=all.filter(c=>!has(c)&&st(c)!=='v');
  const g1=DATA.dex.filter(d=>DATA.cards.some(c=>c.d===d.d&&c.s!=='rocket'&&has(c))).length;
  const g1v=DATA.dex.filter(d=>!DATA.cards.some(c=>c.d===d.d&&c.s!=='rocket'&&has(c))&&DATA.cards.some(c=>c.d===d.d&&c.s!=='rocket'&&st(c)==='v')).length;
  const val=hAll.reduce((a,c)=>a+c.r,0),rest=mAll.reduce((a,c)=>a+c.r,0);
  // moderna set (allt utom de fyra vintage-seten)
  let mq=0,mu=0,mv=0,mn=0;try{for(const x of DB.sets){if(SETMAP[x.id])continue;const s=setStat(x);if(s.q){mn++;mq+=s.q;mu+=s.u;mv+=s.val}}}catch(e){}
  const orders=KOP.all(),open=orders.filter(o=>o.s!=='framme');
  const imp=sessionStorage.getItem('bdx_imported');if(imp)sessionStorage.removeItem('bdx_imported');
  const pc=(a,b)=>b?Math.round(a/b*100):0;
  let h=`<div class="ov">
  <div class="ovh"><div><small>Översikt</small><h1>${one?esc(SETS[one].name):'Masterset'}</h1></div><div class="ovhr">${ovPicker(scope)}<button class="obtn add" data-newkop>+ Nytt köp</button></div></div>
  ${imp?`<div class="toast">${imp==='fel'?'Importlänken gick inte att läsa.':`${imp} köp importerade.`}</div>`:''}
  <div class="ovg">
  <div class="box wide"><div class="big">
    <div><small>Kort i pärmen</small><b>${hAll.length}<span>/${all.length}</span></b><em>${pc(hAll.length,all.length)} % ${one?'av setet':'av fyra set'}</em></div>
    ${one?`<div><small>Saknas</small><b>${mAll.length}</b><em>${mAll.filter(c=>c.d).length} Pokémon, ${mAll.filter(c=>!c.d).length} tränare/energi</em></div>`:`<div><small>Gen 1-arter (B/J/F)</small><b>${g1}<span>/151</span></b>${g1v?`<em class="v">+${g1v} på väg</em>`:`<em>${151-g1} saknas</em>`}</div>`}
    <div><small>På väg</small><b>${vAll.length}</b><em class="v">${open.length} försändelser</em></div>
    <div><small>Värde · kvar att köpa</small><b>${okr(val)}</b><em>${okr(rest)} för resten</em></div>
  </div></div>
  ${one?`<div class="box"><h2>Saknas i ${esc(SETS[one].name)} <a href="#${one}">Öppna setet →</a></h2>${mAll.length||vAll.length?`<div class="strip">${all.filter(c=>!has(c)).sort((a,b)=>a.n-b.n).map(c=>`<a class="${st(c)==='v'?'':'m'}" data-k="${key(c)}"><img loading="lazy" src="${uimg(c)}" alt=""><span>${c.n} ${esc(c.nm)}</span><b>${st(c)==='v'?'<em style="color:var(--vag);font-style:normal">på väg</em>':c.r+' kr'}</b></a>`).join('')}</div>`:'<p class="empty">Komplett!</p>'}</div>`:`<div class="box"><h2>Set <a href="#base">Öppna set →</a></h2>
    ${sets.map(x=>{const t=x.cs.length;return `<a class="srow" href="#${x.s}" style="--c:var(--ink)"><div><b>${SETS[x.s].name}</b><small>${pc(x.h.length,t)} % klart</small></div>
      <div><div class="ovseg"><i style="width:${x.h.length/t*100}%;background:var(--ink)"></i><i style="width:${x.v.length/t*100}%;background:var(--vag)"></i></div><small style="margin-top:5px">${x.m.length?`${x.m.length} saknas · ${okr(x.rest)}`:'Komplett!'}</small></div>
      <div class="n">${x.h.length}<small>/${t}</small></div></a>`}).join('')}
    <div class="leg"><span><i style="background:var(--ink)"></i>Har</span><span><i style="background:var(--vag)"></i>På väg</span><span><i style="background:var(--sak)"></i>Saknas</span></div>
    ${mn?`<a class="srow" href="#samling" style="--c:var(--ink)"><div><b>Moderna set</b><small>${mn} set</small></div><div><small>${mq.toLocaleString('sv-SE')} kort, ${mu} unika</small></div><div class="n">${okr(mv)}</div></a>`:''}
  </div>`}
  <div class="box"><h2>Saknas, efter prio <a href="#lista">Köplistan →</a></h2>
    ${[1,2,3,4,5].map(p=>{const cs=all.filter(c=>pr(c)===p);if(!cs.length)return '';return `<a class="prow" href="#lista"><span class="pb p${p}">P${p}</span><div><b>${TIERS[p][0]}</b><small>${cs.length} kort</small></div><div class="n">${okr(cs.reduce((a,c)=>a+c.r,0))}</div></a>`}).join('')||'<p class="empty">Inget saknas.</p>'}
  </div>
  ${(()=>{const p1=one?[]:all.filter(c=>pr(c)===1).sort((a,b)=>a.r-b.r);return p1.length?`<div class="box wide"><h2>Gen 1-arter som saknas helt <span style="text-transform:none;letter-spacing:0;font-weight:700">${p1.length} st</span></h2><div class="strip">${p1.map(c=>`<a class="m" data-k="${key(c)}"><img loading="lazy" src="${uimg(c)}" alt=""><span>${esc(c.nm)}</span><b>${c.r} kr</b></a>`).join('')}</div></div>`:''})()}
  <div class="box"><h2>På väg <button data-newkop>+ Nytt köp</button></h2>
    ${open.length?open.map(orderHtml).join(''):`<p class="empty">Inga försändelser på väg.${vAll.length?` ${vAll.length} kort är markerade På väg utan köp kopplat.`:''}</p>`}
    ${(()=>{const linked=new Set(open.flatMap(o=>(o.k||[]).map(x=>x.c)));const loose=vAll.filter(c=>!linked.has(key(c)));return loose.length&&open.length?`<p class="empty" style="margin-top:10px">Även markerade På väg utan köp: ${loose.map(c=>esc(c.nm)).join(', ')}.</p>`:''})()}
  </div>
  <div class="box"><h2>Dyraste korten du har</h2><div class="strip">${hAll.slice().sort((a,b)=>b.r-a.r).slice(0,12).map(c=>`<a data-k="${key(c)}"><img loading="lazy" src="${uimg(c,st(c)==='e1')}" alt=""><span>${esc(c.nm)}</span><b>${c.r} kr</b></a>`).join('')}</div></div>
  <div class="box wide"><h2>Köp <span><button data-csv>Exportera CSV</button></span></h2>${kopTable(orders)}</div>
  </div></div>`;
  return h;
}
function renderOvList(id){
  const T=LST.items(id),sum=T.reduce((a,t)=>a+(t.r||0),0),nm=LST.name(id),orders=KOP.all(),open=orders.filter(o=>o.s!=='framme');
  const top=T.slice().sort((a,b)=>(b.r||0)-(a.r||0));
  return `<div class="ov"><div class="ovh"><div><small>Översikt</small><h1>${esc(nm)}</h1></div><div class="ovhr">${ovPicker('lst:'+id)}<button class="obtn add" data-newkop>+ Nytt köp</button></div></div>
  <div class="ovg"><div class="box wide"><div class="big">
    <div><small>Kort</small><b>${T.length}</b><em>${new Set(T.map(t=>t.id)).size} unika</em></div>
    <div><small>Värde</small><b>${okr(sum)}</b><em>riktpris</em></div>
    <div><small>Dyraste</small><b>${top[0]&&top[0].r?okr(top[0].r):'–'}</b><em>${top[0]?esc(top[0].nm||''):''}</em></div>
    <div><small>På väg</small><b>${open.length}</b><em class="v">försändelser totalt</em></div>
  </div></div>
  <div class="box wide"><h2>Kort i ${esc(nm)} <a href="#lista-${id}">Öppna pärmen →</a></h2>${T.length?`<div class="strip">${top.map(t=>`<a href="#lista-${id}"><img loading="lazy" data-tid="${esc(t.id)}" data-ted="${t.ed?1:''}" alt=""><span>${esc(t.nm||t.id)}</span><b>${t.r!=null?t.r+' kr':'–'}</b></a>`).join('')}</div>`:'<p class="empty">Pärmen är tom. Skanna kort till den från Samling.</p>'}</div>
  <div class="box"><h2>På väg <button data-newkop>+ Nytt köp</button></h2>${open.length?open.map(orderHtml).join(''):'<p class="empty">Inga försändelser på väg.</p>'}</div>
  <div class="box"><h2>Köp <button data-csv>Exportera CSV</button></h2>${kopTable(orders)}</div></div></div>`;
}
function orderHtml(o){
  const cards=(o.k||[]).map(x=>{const c=x.c&&kcard(x.c);return `<span>${esc(c?c.nm:x.n)}${c?` <em>${c.n}/${SETS[c.s].tot}</em>`:''}${x.p?` <em>${x.p} kr</em>`:''}</span>`}).join('');
  const trk=o.tr?(o.tu?`<a href="${esc(o.tu)}" target="_blank" rel="noopener">${esc(o.tr)}</a>`:esc(o.tr)):'';
  return `<div class="order"><div class="oh"><b>${esc(o.sa)}</b><span class="tag ${o.s}">${KST[o.s]||o.s}</span></div>
   <div class="meta">${esc(o.pl||'')}${o.d?` · beställt ${o.d}`:''}${o.sk?` · skickat ${esc(o.sk)}`:''}${o.fb?` · ${esc(o.fb)}`:''}${trk?` · ${trk}`:''} · ${okr(ktot(o))}</div>
   <div class="kl">${cards}</div>${o.no?`<div class="meta" style="margin-top:6px">${esc(o.no)}</div>`:''}
   <div class="acts">${o.s!=='framme'?`<button class="obtn pri" data-fram="${o.id}">✓ Framme</button>`:''}${o.s==='betala'?`<button class="obtn" data-paid="${o.id}">Betald, på väg</button>`:''}<button class="obtn" data-edit="${o.id}">Ändra</button></div></div>`;
}
function kopTable(orders){
  if(!orders.length)return `<p class="empty">Inga köp registrerade än. Tryck på + Nytt köp.</p>`;
  let sp=0,rv=0;
  const rows=orders.map(o=>{const r=(o.k||[]).reduce((a,x)=>{const c=x.c&&kcard(x.c);return a+(c?c.r:0)},0);const t=ktot(o);sp+=t;rv+=r;
    const diff=r?Math.round((1-ksum(o)/r)*100):null;
    return `<tr><td>${esc(o.d||'')}</td><td><b>${esc(o.sa)}</b><br><small>${esc(o.pl||'')}</small><small class="kk"><br>${(o.k||[]).map(x=>{const c=x.c&&kcard(x.c);return esc(c?c.nm:x.n)}).join(', ')}</small></td><td class="kc">${(o.k||[]).map(x=>{const c=x.c&&kcard(x.c);return esc(c?c.nm:x.n)}).join(', ')}</td><td class="r">${okr(t)}</td><td class="r">${r?okr(r):'–'}${diff!=null&&ksum(o)?`<br><small class="${diff>=20?'good':diff<0?'bad':''}">${diff>0?diff+' % under':diff<0?(-diff)+' % över':'som riktpris'}</small>`:''}</td><td><span class="tag ${o.s}">${KST[o.s]||o.s}</span></td><td><button class="obtn" data-edit="${o.id}">Ändra</button></td></tr>`}).join('');
  return `<div style="overflow-x:auto"><table class="ktab"><thead><tr><th>Datum</th><th>Säljare</th><th class="kc">Kort</th><th class="r">Betalt</th><th class="r">Riktpris</th><th>Status</th><th></th></tr></thead><tbody>${rows}</tbody>
   <tfoot><tr><td></td><td><b>Totalt</b><small class="kk"><br>${orders.reduce((a,o)=>a+(o.k||[]).length,0)} kort</small></td><td class="kc">${orders.reduce((a,o)=>a+(o.k||[]).length,0)} kort</td><td class="r"><b>${okr(sp)}</b></td><td class="r"><b>${okr(rv)}</b></td><td colspan="2"></td></tr></tfoot></table></div>`;
}
function kopCsv(){
  const q=v=>{v=String(v==null?'':v);return /[",\n;]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
  const L=[['datum','saljare','plattform','status','skickat','fraktbolag','tracking','set','nr','namn','pris_kr','riktpris_kr','frakt_kr','totalt_order_kr','anteckning'].join(',')];
  for(const o of KOP.all()){const ks=(o.k&&o.k.length)?o.k:[{}];ks.forEach((x,i)=>{const c=x.c&&kcard(x.c);
    L.push([o.d,o.sa,o.pl,KST[o.s]||o.s,o.sk,o.fb,o.tr,c?SETS[c.s].name:'',c?c.n:'',c?c.nm:(x.n||''),x.p,c?c.r:'',i?'':o.f,i?'':ktot(o),i?'':o.no].map(q).join(','))})}
  const b=new Blob(['﻿'+L.join('\n')],{type:'text/csv'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='binderdex_kop_'+new Date().toISOString().slice(0,10)+'.csv';a.click();
}
function kopForm(o){
  o=o||{id:'k'+Date.now().toString(36),d:new Date().toISOString().slice(0,10),s:'vag',k:[{}]};
  const setOpt=v=>ORD.map(s=>`<option value="${s}"${v===s?' selected':''}>${SETS[s].name}</option>`).join('')+`<option value=""${v===''?' selected':''}>Annat</option>`;
  const row=x=>{const c=x.c&&kcard(x.c);const s=c?c.s:(x.c===undefined&&!x.n?'base':'');return `<div class="krow"><select data-ks>${setOpt(s)}</select><input data-kn placeholder="nr" inputmode="numeric" value="${c?c.n:''}" ${s?'':'style="display:none"'}><input data-knm placeholder="kortets namn" value="${esc(c?c.nm:(x.n||''))}" ${s?'readonly':''}><input data-kp placeholder="kr" inputmode="numeric" value="${x.p==null?'':x.p}"><button class="x" data-krm>×</button></div>`};
  document.getElementById('sheet').innerHTML=`<div class="kform"><h3>${KOP.get(o.id)?'Ändra köp':'Nytt köp'}</h3>
   <div class="two"><div><label>Säljare</label><input data-f="sa" value="${esc(o.sa||'')}"></div><div><label>Plattform</label><input data-f="pl" list="plat" value="${esc(o.pl||'')}"><datalist id="plat"><option>Tradera</option><option>Facebook Messenger</option><option>Butik</option><option>Byte</option><option>Catawiki</option><option>Cardmarket</option></datalist></div></div>
   <div class="two"><div><label>Beställt</label><input type="date" data-f="d" value="${esc(o.d||'')}"></div><div><label>Status</label><select data-f="s">${Object.entries(KST).map(([k,v])=>`<option value="${k}"${o.s===k?' selected':''}>${v}</option>`).join('')}</select></div></div>
   <label>Kort (set, nr, pris)</label><div id="krows">${(o.k&&o.k.length?o.k:[{}]).map(row).join('')}</div><button class="obtn" data-kadd>+ Kort</button>
   <div class="two"><div><label>Frakt och avgifter (kr)</label><input data-f="f" inputmode="numeric" value="${o.f==null?'':o.f}"></div><div><label>Skickat</label><input data-f="sk" value="${esc(o.sk||'')}"></div></div>
   <div class="two"><div><label>Fraktbolag</label><input data-f="fb" value="${esc(o.fb||'')}"></div><div><label>Spårningsnummer</label><input data-f="tr" value="${esc(o.tr||'')}"></div></div>
   <label>Spårningslänk</label><input data-f="tu" value="${esc(o.tu||'')}" placeholder="https://…">
   <label>Anteckning</label><textarea data-f="no" rows="2">${esc(o.no||'')}</textarea>
   <div class="acts" style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap"><button class="obtn pri" data-ksave>Spara</button><button class="obtn" data-kclose>Avbryt</button>${KOP.get(o.id)?`<button class="obtn" data-kdel style="margin-left:auto">Ta bort</button>`:''}</div></div>`;
  document.getElementById('modal').classList.add('open');
  const sh=document.getElementById('sheet');
  const look=r=>{const s=r.querySelector('[data-ks]').value,n=r.querySelector('[data-kn]'),nm=r.querySelector('[data-knm]');
    n.style.display=s?'':'none';nm.readOnly=!!s;if(s){const c=kcard(s+'-'+parseInt(n.value,10));nm.value=c?c.nm:''}};
  sh.oninput=e=>{const r=e.target.closest('.krow');if(r&&(e.target.matches('[data-kn]')))look(r)};
  sh.onchange=e=>{const r=e.target.closest('.krow');if(r&&e.target.matches('[data-ks]'))look(r)};
  sh.onclick=e=>{const q=s=>e.target.closest(s);
    if(q('[data-kadd]')){document.getElementById('krows').insertAdjacentHTML('beforeend',row({}));return}
    if(q('[data-krm]')){q('[data-krm]').closest('.krow').remove();return}
    if(q('[data-kclose]')){close_();return}
    if(q('[data-kdel]')){if(confirm('Ta bort köpet? Kortens status ändras inte.')){KOP.del(o.id);close_();render()}return}
    if(q('[data-ksave]')){const n={id:o.id};sh.querySelectorAll('[data-f]').forEach(i=>{const v=i.value.trim();if(v!=='')n[i.dataset.f]=['f'].includes(i.dataset.f)?+v:v});
      if(o.x!=null)n.x=o.x;
      n.k=[...sh.querySelectorAll('.krow')].map(r=>{const s=r.querySelector('[data-ks]').value,nr=parseInt(r.querySelector('[data-kn]').value,10),nm=r.querySelector('[data-knm]').value.trim(),p=r.querySelector('[data-kp]').value.trim();
        const x={};if(s&&nr&&kcard(s+'-'+nr))x.c=s+'-'+nr;else if(nm)x.n=nm;else return null;if(p!=='')x.p=+p;return x}).filter(Boolean);
      if(!n.sa){alert('Skriv vem du köpte av.');return}
      KOP.put(n);kopSetCards(n);close_();render();return}
  };
}
function bindOversikt(m){
  const sel=m.querySelector('[data-ovp]');if(sel)sel.onchange=()=>{OVP.set(sel.value);render();window.scrollTo(0,0)};
  m.querySelectorAll('img[data-tid]').forEach(i=>{try{scImg(i.dataset.tid,!!i.dataset.ted).then(u=>{if(u)i.src=u})}catch(e){}});
  m.onclick=e=>{const q=s=>e.target.closest(s);let t;
    if(q('[data-newkop]')){kopForm();return}
    if(t=q('[data-edit]')){kopForm(JSON.parse(JSON.stringify(KOP.get(t.dataset.edit))));return}
    if(t=q('[data-fram]')){const o=KOP.get(t.dataset.fram);o.s='framme';KOP.put(o);kopSetCards(o);render();return}
    if(t=q('[data-paid]')){const o=KOP.get(t.dataset.paid);o.s='vag';KOP.put(o);kopSetCards(o);render();return}
    if(q('[data-csv]')){kopCsv();return}
    if(t=q('[data-k]')){open_(t.dataset.k);return}
  };
}
