'use strict';
import{esc,escA,formatYear,debounce,groupBy,uniqueBy,encodeData}from'./utils.js';
import{DB}from'./storage.js';
import{toast,openOverlay,closeOverlay,showErr,clearErrs,announce}from'./ui.js';
import{currentUser,isAdmin,openAuth}from'./auth.js';
import{navigate,currentPage}from'./router.js';
const PER=12;
const AKEY={Ciência:'science',Tecnologia:'tech',Medicina:'medicine',Matemática:'math',Física:'physics','Meio Ambiente':'environment',Educação:'social',Artes:'arts',Outra:'science'};
const AICO={Ciência:'🔬',Tecnologia:'💡',Medicina:'🩺',Matemática:'📐',Física:'⚛️','Meio Ambiente':'🌿',Educação:'📚',Artes:'🎨',Outra:'✦'};
let _f={},_view='grid',_off=0,_res=[];
const _obs=new IntersectionObserver((entries,o)=>{entries.forEach(({isIntersecting,target})=>{if(!isIntersecting)return;const img=target.querySelector('img[data-src]');if(img){img.src=img.dataset.src;delete img.dataset.src;}o.unobserve(target);});},{rootMargin:'200px'});
function _$lazy(el){el.querySelectorAll('[data-lazy]').forEach(c=>_obs.observe(c));}
// ── CARD BUILDERS ──
export function buildCard(d){
  const yr=formatYear(d.year),fav=isFav(d.id),adm=isAdmin();
  const img=d.photo?`<img data-src="${escA(d.photo)}" src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=" alt="Foto de ${escA(d.name)}" loading="lazy" onerror="this.style.display='none'">`:'';
  const adminBtns=adm?`<button class="btn btn--ghost btn--sm" style="padding:.28rem .6rem;font-size:.72rem" data-action="edit-disc" data-id="${d.id}" aria-label="Editar">✏️</button><button class="btn btn--red btn--sm" style="padding:.28rem .6rem;font-size:.72rem" data-action="delete-disc" data-id="${d.id}" aria-label="Excluir">🗑</button>`:'';
  return`<article class="card area-${escA(d.areaKey||'science')}" role="listitem" data-lazy>
    <div class="card__image">${img}<div class="card__fallback" aria-hidden="true"><div class="card__fallback-bg"></div><span class="card__fallback-ico">${d.icon||'✦'}</span></div>
    <span class="card__area-badge" aria-hidden="true">${esc(d.area)}</span>
    ${d.status==='pending'?'<span class="card__area-badge" style="left:.65rem;right:auto;color:var(--gold);border-color:var(--gold)">⏳</span>':''}
    <button class="card__fav" data-action="toggle-fav" data-id="${d.id}" aria-label="${fav?'Remover':'Adicionar'} favorito" aria-pressed="${fav}">${fav?'♥':'♡'}</button></div>
    <div class="card__body"><div class="card__meta"><span class="card__year">${esc(yr)}</span><span class="card__country">🌍 ${esc(d.country)}</span></div>
    <h3 class="card__name">${esc(d.name)}</h3><p class="card__discovery">${esc(d.discovery)}</p></div>
    <div class="card__footer">
      <button class="card__read" data-action="open-detail" data-id="${d.id}" aria-label="Ver detalhes de ${escA(d.name)}">Ler mais <span aria-hidden="true">→</span></button>
      <div class="card__footer-actions"><button class="card__curie-btn" data-action="ask-curie" data-name="${escA(d.name)}">✨ Curie</button>${adminBtns}</div>
    </div></article>`;
}
export function buildFeatCard(d){
  const img=d.photo?`<img data-src="${escA(d.photo)}" src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=" alt="${escA(d.name)}" loading="lazy" onerror="this.style.display='none'">`:'';
  return`<button class="feat-card area-${escA(d.areaKey||'science')}" data-action="open-detail" data-id="${d.id}" role="listitem" aria-label="${escA(d.name)}" data-lazy>
    <div class="feat-card__image">${img}<div class="feat-card__fallback" aria-hidden="true"><div class="feat-card__fallback-bg"></div><span>${d.icon||'✦'}</span></div></div>
    <div class="feat-card__body"><div class="feat-card__name">${esc(d.name)}</div><div class="feat-card__disc">${esc(d.discovery)}</div></div></button>`;
}
export function buildSkeletons(n=8){return Array(n).fill(`<div class="skeleton-card" aria-hidden="true"><div class="skeleton-image"></div><div class="skeleton-line" style="width:45%;margin-top:14px"></div><div class="skeleton-line" style="width:80%;margin-top:8px"></div><div class="skeleton-line" style="width:65%"></div></div>`).join('');}
// ── HOME ──
export function renderHome(){
  const disc=DB.getDiscs().filter(d=>d.status==='published');
  _setTxt('st-total',disc.length);_setTxt('st-areas',uniqueBy(disc,'area').length);
  _setTxt('st-countries',uniqueBy(disc,'country').length);_setTxt('st-users',DB.getUsers().length);
  const fr=document.getElementById('feat-row');if(fr){fr.innerHTML=disc.filter(d=>d.featured).slice(0,8).map(buildFeatCard).join('');_$lazy(fr);}
  const ch=document.getElementById('area-chips-home');
  if(ch){const cnt=groupBy(disc,'area');ch.innerHTML=uniqueBy(disc,'area').map(a=>`<button class="area-chip" data-action="filter-area" data-area="${escA(a)}" aria-pressed="false">${AICO[a]||'✦'} ${esc(a)} <small style="opacity:.6">${cnt[a]||0}</small></button>`).join('');}
  const rg=document.getElementById('recent-grid');if(rg){rg.innerHTML=[...disc].sort((a,b)=>(b.created||0)-(a.created||0)).slice(0,8).map(buildCard).join('');_$lazy(rg);}
}
function _setTxt(id,v){const el=document.getElementById(id);if(el)el.textContent=v;}
// ── CATALOG ──
export function renderCatalog(){_renderFilters();_doFilter(true);document.getElementById('sug-btn')?.toggleAttribute('hidden',!currentUser());document.getElementById('f-status-sec')?.toggleAttribute('hidden',!isAdmin());_bindSearch();}
export function setFilter(k,v){_f[k]=_f[k]===v?undefined:v;_renderFilters();_doFilter(true);}
export function clearFilters(){_f={};const i=document.getElementById('cat-search-inp');if(i)i.value='';_renderFilters();_doFilter(true);}
export function loadMore(){_off+=PER;_renderPage(false);}
export function setViewMode(v){_view=v;const g=document.getElementById('cat-grid');if(g)g.style.gridTemplateColumns=v==='list'?'1fr':'';document.getElementById('vg-btn')?.setAttribute('aria-pressed',String(v==='grid'));document.getElementById('vl-btn')?.setAttribute('aria-pressed',String(v==='list'));}
export function refreshCatalog(){_renderFilters();_doFilter(true);}
function _renderFilters(){
  const adm=isAdmin(),disc=adm?DB.getDiscs():DB.getDiscs().filter(d=>d.status==='published');
  _bldSec('f-area','area',uniqueBy(disc,'area'),groupBy(disc,'area'));
  _bldSec('f-era','era',uniqueBy(disc,'era'),groupBy(disc,'era'));
  _bldSec('f-country','country',uniqueBy(disc,'country').sort().slice(0,14),groupBy(disc,'country'));
  document.getElementById('f-status-sec')?.toggleAttribute('hidden',!adm);
  if(adm)_bldSec('f-status','status',['published','pending'],{published:disc.filter(d=>d.status==='published').length,pending:disc.filter(d=>d.status==='pending').length});
  const af=Object.entries(_f).filter(([,v])=>v!=null);
  const at=document.getElementById('act-tags');
  if(at)at.innerHTML=af.map(([k,v])=>`<span class="active-filter">${esc(v)}<button class="active-filter__remove" data-action="rm-filter" data-key="${k}" aria-label="Remover ${escA(v)}">×</button></span>`).join('');
}
function _bldSec(elId,key,vals,cnt){const el=document.getElementById(elId);if(!el)return;el.innerHTML=vals.map(v=>`<button class="filter-option" data-action="set-filter" data-key="${key}" data-val="${escA(v)}" aria-pressed="${_f[key]===v}">${AICO[v]||esc(v)}<span class="filter-count">${cnt[v]||0}</span></button>`).join('');}
function _getRes(){
  const q=(document.getElementById('cat-search-inp')?.value||'').toLowerCase().trim();
  const adm=isAdmin();
  let disc=DB.getDiscs();if(!adm)disc=disc.filter(d=>d.status==='published');
  return disc.filter(d=>{const ms=!q||[d.name,d.discovery,d.area,d.country,...(d.tags||[])].some(s=>String(s).toLowerCase().includes(q));return ms&&(!_f.area||d.area===_f.area)&&(!_f.era||d.era===_f.era)&&(!_f.country||d.country===_f.country)&&(!_f.status||d.status===_f.status);});
}
const _dbFilter=debounce(()=>_doFilter(true),300);
function _bindSearch(){const i=document.getElementById('cat-search-inp');if(!i||i._b)return;i._b=true;i.addEventListener('input',_dbFilter);}
function _doFilter(reset){if(reset)_off=0;const g=document.getElementById('cat-grid');if(!g)return;g.innerHTML=buildSkeletons(8);requestAnimationFrame(()=>{_res=_getRes();_renderPage(reset);const c=document.getElementById('cat-count');if(c)c.innerHTML=`<strong>${_res.length}</strong> resultado${_res.length!==1?'s':''}`;});}
function _renderPage(reset){
  const g=document.getElementById('cat-grid');if(!g)return;
  const items=_res.slice(0,_off+PER);
  if(!items.length){g.innerHTML=`<div class="empty-state"><span class="empty-state__icon">🔭</span><div class="empty-state__title">Nenhuma pioneira encontrada</div><p style="font-size:.84rem;margin-bottom:1rem;color:var(--muted)">Tente outros termos ou use a Curie IA.</p><button class="btn btn--rose-outline btn--sm" data-action="clear-filters">Limpar</button> <button class="btn btn--curie btn--sm" data-action="open-curie">✨ Curie</button></div>`;return;}
  g.innerHTML=items.map(buildCard).join('');_$lazy(g);
  const lm=document.getElementById('load-more-wrap');if(lm)lm.classList.toggle('load-more--visible',_res.length>_off+PER);
}
// ── FAVORITES ──
export function isFav(id){return DB.getFavs().includes(id);}
export function toggleFav(id){
  if(!currentUser()){toast('Faça login para favoritar','err');openAuth('login');return;}
  const favs=DB.getFavs(),had=favs.includes(id);
  DB.setFavs(had?favs.filter(f=>f!==id):[...favs,id]);
  const next=!had;
  document.querySelectorAll(`[data-action="toggle-fav"][data-id="${id}"]`).forEach(b=>{b.textContent=next?'♥':'♡';b.setAttribute('aria-pressed',String(next));b.setAttribute('aria-label',`${next?'Remover':'Adicionar'} favorito`);});
  const dfb=document.getElementById('det-fav-btn');if(dfb&&dfb.dataset.id===id){dfb.textContent=next?'♥ Salvo':'♡ Salvar';dfb.setAttribute('aria-pressed',String(next));}
  toast(had?'Removido dos favoritos':'Adicionado aos favoritos ♥',had?'info':'ok');
}
export function renderFavs(){
  const g=document.getElementById('fav-grid');if(!g)return;
  if(!currentUser()){g.innerHTML=`<div class="fav-empty"><span class="fav-empty__icon">♡</span><h2 class="fav-empty__title">Faça login para ver favoritos</h2><button class="btn btn--rose" data-action="open-auth" data-tab="login">Entrar</button></div>`;return;}
  const favs=DB.getDiscs().filter(d=>d.status==='published'&&DB.getFavs().includes(d.id));
  if(!favs.length){g.innerHTML=`<div class="fav-empty"><span class="fav-empty__icon">♡</span><h2 class="fav-empty__title">Nenhum favorito ainda</h2><p style="font-size:.85rem;color:var(--muted);margin-bottom:1rem">Clique em ♡ em qualquer card para salvar.</p><button class="btn btn--rose" data-action="nav" data-page="catalog">Explorar catálogo</button></div>`;return;}
  g.innerHTML=favs.map(buildCard).join('');_$lazy(g);
}
// ── DETAIL ──
let _detRel=null;
export function openDetail(id){
  const d=DB.getDiscs().find(x=>x.id===id);if(!d)return;
  const yr=formatYear(d.year),fav=isFav(d.id),adm=isAdmin();
  const tags=(d.tags??[]).map(t=>`<button class="detail-tag" data-action="filter-tag" data-tag="${escA(t)}">${esc(t)}</button>`).join('');
  const rel=DB.getDiscs().filter(x=>x.area===d.area&&x.id!==id&&x.status==='published').slice(0,3);
  const relHtml=rel.length?`<div class="detail-section" style="border-top:1px solid var(--border);padding-top:1.5rem"><div class="detail-section__title">✦ Também em ${esc(d.area)}</div><div class="grid-tight" style="grid-template-columns:repeat(auto-fill,minmax(200px,1fr))">${rel.map(buildCard).join('')}</div></div>`:'';
  const con=document.getElementById('det-content');if(!con)return;
  con.innerHTML=`<div class="detail-hero"><div class="detail-photo area-${escA(d.areaKey||'science')}">${d.photo?`<img src="${escA(d.photo)}" alt="Foto de ${escA(d.name)}" loading="lazy" style="width:100%;height:100%;object-fit:cover;object-position:top center" onerror="this.style.display='none'">`:''}
    <div class="detail-photo__fallback" aria-hidden="true"><div class="detail-photo__fallback-bg"></div><span style="position:relative;z-index:1;font-size:5rem">${d.icon||'✦'}</span></div></div>
    <div class="detail-info">
      <div class="detail-info__badges"><span class="badge badge--rose">${AICO[d.area]||'✦'} ${esc(d.area)}</span><span class="badge badge--gold">📅 ${esc(yr)}</span><span class="badge badge--neutral">🌍 ${esc(d.country)}</span><span class="badge badge--neutral">🕰 ${esc(d.era)}</span>${d.status==='pending'?'<span class="badge badge--gold">⏳ Pendente</span>':''}</div>
      <h2 class="detail-info__name">${esc(d.name)}</h2>
      <p class="detail-info__discovery">${esc(d.discovery)}</p>
      <div class="detail-info__actions">
        <button class="btn btn--curie btn--sm" data-action="ask-curie" data-name="${escA(d.name)}">✨ Curie</button>
        <button class="btn btn--ghost btn--sm" id="det-fav-btn" data-action="toggle-fav" data-id="${d.id}" aria-pressed="${fav}">${fav?'♥ Salvo':'♡ Salvar'}</button>
        ${adm?`<button class="btn btn--ghost btn--sm" data-action="edit-disc" data-id="${d.id}">✏️ Editar</button>`:''}
      </div>
    </div></div>
    <div class="detail-body"><div>
      <div class="detail-section"><div class="detail-section__title">👤 Biografia</div><p class="detail-section__text">${esc(d.biography||'Biografia não disponível.')}</p></div>
      ${d.quote?`<div class="detail-quote">"${esc(d.quote)}"<footer>— ${esc(d.name)}</footer></div>`:''}
      <div class="detail-section"><div class="detail-section__title">💡 A Descoberta</div><p class="detail-section__text">${esc(d.discoveryDetail||d.discovery)}</p></div>
      <div class="detail-section"><div class="detail-section__title">🌍 Impacto</div><div class="detail-impact"><p>${esc(d.impact||'A complementar.')}</p></div></div>
      ${relHtml}</div>
      <div>
        <div class="detail-panel"><div class="detail-panel__title">Informações</div>${[['Nome',d.name],['País',d.country],['Área',d.area],['Época',d.era],['Ano',yr],['Status',d.status==='published'?'✅':'⏳']].map(([l,v])=>`<div class="detail-fact"><span class="detail-fact__label">${l}</span><span class="detail-fact__value">${esc(String(v))}</span></div>`).join('')}</div>
        ${tags?`<div class="detail-panel"><div class="detail-panel__title">Tags</div><div class="detail-tags">${tags}</div></div>`:''}
        <div class="detail-panel"><div class="detail-panel__title">Curie IA</div><p style="font-size:.78rem;color:var(--muted);margin-bottom:.65rem">Quer saber mais?</p><button class="btn btn--curie btn--full btn--sm" data-action="ask-curie" data-name="${escA(d.name)}">✨ Perguntar à Curie</button></div>
        <div class="detail-panel"><button class="btn btn--ghost btn--full btn--sm" data-action="copy-link">🔗 Copiar link</button></div>
      </div></div>`;
  const ov=document.getElementById('det-overlay');ov?.classList.add('overlay--open');
  const mo=ov?.querySelector('.modal');
  if(mo){const{trapFocus}=window._trap??{trapFocus:()=>()=>{}};_detRel=trapFocus(mo);}
  document.getElementById('det-modal')?.scrollTo(0,0);_$lazy(con);
}
export function closeDetail(){document.getElementById('det-overlay')?.classList.remove('overlay--open');document.body.style.overflow='';_detRel?.();_detRel=null;}
// ── DISCOVERY CRUD ──
let _discRel=null,_sugRel=null;
const FMAP={'d-name':'name','d-country':'country','d-area':'area','d-era':'era','d-year':'year','d-icon':'icon','d-photo':'photo','d-disc':'discovery','d-bio':'biography','d-detail':'discoveryDetail','d-impact':'impact','d-quote':'quote','d-tags':'tags'};
export function openDiscModal(id=null){
  const d=id?DB.getDiscs().find(x=>x.id===id):null;
  const t=document.getElementById('disc-form-title');if(t)t.textContent=id?'Editar Pioneira':'Nova Pioneira';
  const di=document.getElementById('disc-id');if(di)di.value=id||'';
  Object.entries(FMAP).forEach(([fid,key])=>{const el=document.getElementById(fid);if(el)el.value=d?(key==='tags'?(d.tags||[]).join(', '):(d[key]??'')):''});
  const fe=document.getElementById('d-featured');if(fe)fe.value=String(!!d?.featured);
  _discRel=openOverlay('disc-overlay');setTimeout(()=>document.getElementById('d-name')?.focus(),60);
}
export function closeDiscModal(){closeOverlay('disc-overlay',_discRel);_discRel=null;}
export function saveDisc(){
  const req=['d-name','d-country','d-area','d-year','d-disc','d-bio','d-detail','d-impact'];
  clearErrs(req);let ok=true;
  req.forEach(fid=>{if(!document.getElementById(fid)?.value.trim()){showErr(fid,'Obrigatório');ok=false;}});
  if(!ok)return;
  const{uid,sanitize}=window._pio??{uid:()=>Date.now().toString(36),sanitize:s=>s};
  const area=document.getElementById('d-area').value;
  const data={name:sanitize(document.getElementById('d-name').value.trim()),country:sanitize(document.getElementById('d-country').value.trim()),area,areaKey:AKEY[area]||'science',era:document.getElementById('d-era').value,year:parseInt(document.getElementById('d-year').value)||0,icon:document.getElementById('d-icon').value.trim()||'✦',photo:document.getElementById('d-photo').value.trim(),discovery:sanitize(document.getElementById('d-disc').value.trim()),biography:sanitize(document.getElementById('d-bio').value.trim()),discoveryDetail:sanitize(document.getElementById('d-detail').value.trim()),impact:sanitize(document.getElementById('d-impact').value.trim()),quote:sanitize(document.getElementById('d-quote').value.trim()),tags:document.getElementById('d-tags').value.split(',').map(t=>t.trim()).filter(Boolean),featured:document.getElementById('d-featured').value==='true',status:'published',updated:Date.now(),by:currentUser()?.email||'admin'};
  const disc=DB.getDiscs(),eid=document.getElementById('disc-id').value;
  if(eid){const i=disc.findIndex(x=>x.id===eid);if(i>-1)disc[i]={...disc[i],...data};}else disc.push({...data,id:uid(),created:Date.now()});
  DB.setDiscs(disc);closeDiscModal();toast(eid?'Atualizada!':'Adicionada! ✦','ok');
}
export function deleteDisc(id){if(!confirm('Excluir?'))return;DB.setDiscs(DB.getDiscs().filter(x=>x.id!==id));toast('Excluída','err');closeDetail();}
export function openSugModal(){_sugRel=openOverlay('sug-overlay');}
export function closeSugModal(){closeOverlay('sug-overlay',_sugRel);_sugRel=null;}
export function saveSug(){
  const n=document.getElementById('s-name')?.value.trim(),a=document.getElementById('s-area')?.value,c=document.getElementById('s-country')?.value.trim(),d=document.getElementById('s-disc')?.value.trim(),ds=document.getElementById('s-desc')?.value.trim();
  if(!n||!a||!c||!d||!ds){toast('Preencha todos os campos','err');return;}
  const{uid}=window._pio??{uid:()=>Date.now().toString(36)};
  const u=currentUser();const sugs=DB.getSugs();
  sugs.push({id:uid(),name:n,area:a,country:c,discovery:d,desc:ds,status:'pending',created:Date.now(),authorId:u?.id,authorEmail:u?.email,authorName:`${u?.fname} ${u?.lname}`});
  DB.setSugs(sugs);closeSugModal();toast('Sugestão enviada! ✦','ok');
}
