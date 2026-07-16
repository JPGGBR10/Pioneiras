'use strict';
import{esc,escA,formatDate,avatarColor,initials,uid}from'./utils.js';
import{DB}from'./storage.js';
import{toast}from'./ui.js';
import{currentUser}from'./auth.js';
let _tab='overview';
const AKEY={Ciência:'science',Tecnologia:'tech',Medicina:'medicine',Matemática:'math',Física:'physics','Meio Ambiente':'environment',Educação:'social',Artes:'arts',Outra:'science'};
export function renderAdmin(){_show(_tab);}
export function switchTab(tab){
  _tab=tab;
  document.querySelectorAll('.admin-tab').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.tab===tab)));
  document.querySelectorAll('.admin-panel').forEach(p=>p.classList.toggle('admin-panel--active',p.id===`tab-${tab}`));
  _show(tab);
}
export function refreshAdmin(){_show(_tab);}
function _show(tab){({overview:_overview,pioneers:_pioneers,pending:_pending,users:_users})[tab]?.();}
function _overview(){
  const disc=DB.getDiscs(),users=DB.getUsers(),sugs=DB.getSugs(),pub=disc.filter(d=>d.status==='published').length,pend=sugs.filter(s=>s.status==='pending').length;
  const s=document.getElementById('a-stats');if(s)s.innerHTML=[['Total',disc.length,'var(--rose)'],['Publicadas',pub,'var(--rose)'],['Usuários',users.length,'var(--rose)'],['Pendentes',pend,pend>0?'var(--gold)':'var(--rose)']].map(([l,n,c])=>`<div class="stat-box"><span class="stat-box__number" style="color:${c}">${n}</span><span class="stat-box__label">${l}</span></div>`).join('');
  const r=document.getElementById('a-recent');if(r)r.innerHTML=`<h3 style="font-family:var(--ff);font-size:1.05rem;font-weight:700;margin-bottom:.9rem">Adicionadas recentemente</h3><div class="tbl-wrap"><table class="data-table"><thead><tr><th>Nome</th><th>Área</th><th>Status</th><th>Data</th></tr></thead><tbody>${[...disc].sort((a,b)=>(b.created||0)-(a.created||0)).slice(0,6).map(d=>`<tr><td class="data-table__name">${esc(d.name)}</td><td>${esc(d.area)}</td><td><span class="badge ${d.status==='published'?'badge--rose':'badge--gold'}" style="font-size:.62rem">${d.status==='published'?'✅':'⏳'}</span></td><td style="font-size:.74rem;color:var(--muted)">${formatDate(d.created)}</td></tr>`).join('')}</tbody></table></div>`;
}
function _pioneers(){
  const disc=DB.getDiscs().sort((a,b)=>(b.created||0)-(a.created||0));
  const el=document.getElementById('a-pioneers');if(!el)return;
  el.innerHTML=`<div class="tbl-head"><span class="tbl-head__title">Pioneiras (${disc.length})</span><button class="btn btn--rose btn--sm" data-action="open-disc-modal">+ Nova</button></div><div style="overflow-x:auto"><table class="data-table"><thead><tr><th>Nome</th><th>Área</th><th>Ano</th><th>Status</th><th>Ações</th></tr></thead><tbody>${disc.map(d=>`<tr><td class="data-table__name">${esc(d.name)}</td><td>${esc(d.area)}</td><td>${d.year<0?Math.abs(d.year)+'aC':d.year}</td><td><span class="badge ${d.status==='published'?'badge--rose':'badge--gold'}" style="font-size:.62rem">${d.status==='published'?'✅':'⏳'}</span></td><td><div class="data-table__actions"><button class="btn btn--ghost btn--sm" data-action="open-detail" data-id="${d.id}" aria-label="Ver">👁</button><button class="btn btn--ghost btn--sm" data-action="edit-disc" data-id="${d.id}" aria-label="Editar">✏️</button><button class="btn btn--red btn--sm" data-action="delete-disc" data-id="${d.id}" aria-label="Excluir">🗑</button></div></td></tr>`).join('')}</tbody></table></div>`;
}
function _pending(){
  const pend=DB.getSugs().filter(s=>s.status==='pending');
  const el=document.getElementById('a-pending');if(!el)return;
  el.innerHTML=pend.length?`<div class="tbl-head"><span class="tbl-head__title">Pendentes (${pend.length})</span></div><div style="overflow-x:auto"><table class="data-table"><thead><tr><th>Nome</th><th>Área</th><th>Por</th><th>Ações</th></tr></thead><tbody>${pend.map(s=>`<tr style="background:var(--gold-l)"><td class="data-table__name">${esc(s.name)}</td><td>${esc(s.area)}</td><td style="font-size:.78rem">${esc(s.authorName||'—')}</td><td><div class="data-table__actions"><button class="btn btn--green btn--sm" data-action="approve-sug" data-id="${s.id}">✅ Aprovar</button><button class="btn btn--red btn--sm" data-action="reject-sug" data-id="${s.id}">✕</button></div></td></tr>`).join('')}</tbody></table></div>`:
    `<p style="padding:2rem;text-align:center;color:var(--muted)">Nenhuma sugestão pendente. ✓</p>`;
}
function _users(){
  const users=DB.getUsers().sort((a,b)=>a.fname.localeCompare(b.fname));
  const el=document.getElementById('a-users');if(!el)return;
  el.innerHTML=`<div class="tbl-head"><span class="tbl-head__title">Usuários (${users.length})</span></div><div style="overflow-x:auto"><table class="data-table"><thead><tr><th>Nome</th><th>E-mail</th><th>Papel</th><th>Ações</th></tr></thead><tbody>${users.map(u=>{const self=u.id===currentUser()?.id;return`<tr><td><div style="display:flex;align-items:center;gap:.5rem"><div style="width:28px;height:28px;border-radius:50%;background:${avatarColor(u.email)};color:#fff;display:flex;align-items:center;justify-content:center;font-size:.68rem;font-weight:700;flex-shrink:0">${initials(u.fname,u.lname)}</div><span class="data-table__name">${esc(u.fname+' '+u.lname)}</span></div></td><td style="font-size:.78rem;color:var(--muted)">${esc(u.email)}</td><td><select style="padding:.28rem .45rem;border-radius:var(--r);border:1.5px solid var(--border);font-size:.75rem;background:var(--cream)" data-action="change-role" data-uid="${u.id}" ${self?'disabled':''}><option value="reader" ${u.role==='reader'?'selected':''}>📖 Leitor</option><option value="admin" ${u.role==='admin'?'selected':''}>👑 Admin</option></select></td><td><button class="btn btn--red btn--sm" data-action="delete-user" data-uid="${u.id}" ${self?'disabled':''}aria-label="Excluir">🗑</button></td></tr>`;}).join('')}</tbody></table></div>`;
}
export function approveSug(id){
  const sugs=DB.getSugs(),s=sugs.find(x=>x.id===id);if(!s)return;
  const disc=DB.getDiscs();disc.push({id:uid(),name:s.name,country:s.country,area:s.area,areaKey:AKEY[s.area]||'science',era:'Século XXI',year:new Date().getFullYear(),icon:'✦',photo:'',discovery:s.discovery,biography:s.desc,discoveryDetail:s.desc,impact:'A complementar.',quote:'',tags:[],featured:false,status:'published',created:Date.now(),by:s.authorEmail||'system'});
  DB.setDiscs(disc);s.status='approved';DB.setSugs(sugs);toast('Aprovada e publicada! ✦','ok');_show('pending');
}
export function rejectSug(id){if(!confirm('Rejeitar?'))return;const s=DB.getSugs();s.find(x=>x.id===id).status='rejected';DB.setSugs(s);toast('Rejeitada','err');_show('pending');}
export function changeRole(uid,role){const u=DB.getUsers(),i=u.findIndex(x=>x.id===uid);if(i>-1){u[i].role=role;DB.setUsers(u);}toast('Atualizado','ok');}
export function deleteUser(userId){if(userId===currentUser()?.id){toast('Não pode excluir a própria conta','err');return;}if(!confirm('Excluir usuário?'))return;DB.setUsers(DB.getUsers().filter(u=>u.id!==userId));toast('Excluído','err');_show('users');}
