'use strict';
import{uid,sanitize,hashPassword,verifyPassword,initials,avatarColor}from'./utils.js';
import{DB}from'./storage.js';
import{toast,showErr,clearErrs,openOverlay,closeOverlay}from'./ui.js';
let _CU=null;
let _rel=null;
const _attempts=new Map();
function _rateCheck(em){const k=`l:${em}`,now=Date.now();let e=_attempts.get(k)??{c:0,r:now+900000};if(now>e.r)e={c:0,r:now+900000};e.c++;_attempts.set(k,e);if(e.c>5)return`Aguarde ${Math.ceil((e.r-now)/1000)}s`;return null;}
export const currentUser=()=>_CU;
export const isLoggedIn=()=>!!_CU;
export const isAdmin=()=>_CU?.role==='admin';
export function initAuth(){const s=DB.getSess();if(s&&s.exp>Date.now())_CU=DB.getUsers().find(u=>u.id===s.uid)??null;else DB.setSess(null);_updateUI();}
export function updateAuthUI(){_updateUI();}
function _updateUI(){
  const li=isLoggedIn(),adm=isAdmin(),u=_CU;
  const ab=document.getElementById('auth-btns'),uw=document.getElementById('user-wrap');
  if(ab)ab.style.display=li?'none':'flex';if(uw)uw.hidden=!li;
  document.getElementById('sug-btn')?.toggleAttribute('hidden',!li);
  document.querySelectorAll('[data-admin-only]').forEach(el=>el.hidden=!adm);
  if(li&&u){
    const av=document.getElementById('u-av');if(av){av.textContent=initials(u.fname,u.lname);av.style.backgroundColor=avatarColor(u.email);}
    const n=document.getElementById('u-name');if(n)n.textContent=u.fname;
    const dn=document.getElementById('dd-name');if(dn)dn.textContent=`${u.fname} ${u.lname}`;
    const de=document.getElementById('dd-email');if(de)de.textContent=u.email;
  }
}
export function doLogin(){
  const em=document.getElementById('l-email')?.value.trim().toLowerCase()||'';
  const pw=document.getElementById('l-pw')?.value||'';
  clearErrs(['l-email','l-pw']);
  if(!em){showErr('l-email','Obrigatório');return;}if(!pw){showErr('l-pw','Obrigatório');return;}
  const lim=_rateCheck(em);if(lim){showErr('l-pw',lim);return;}
  const btn=document.getElementById('login-btn');if(btn){btn.disabled=true;btn.textContent='Verificando…';}
  setTimeout(()=>{
    const u=DB.getUsers().find(x=>x.email===em);
    if(!u||!verifyPassword(pw,u.hash)){showErr('l-pw','E-mail ou senha inválidos');if(btn){btn.disabled=false;btn.textContent='Entrar';}return;}
    _attempts.delete(`l:${em}`);
    DB.setSess({uid:u.id,exp:Date.now()+7*86400000});_CU=u;_updateUI();closeAuth();toast(`Bem-vinda, ${sanitize(u.fname)}! 👋`,'ok');
    if(btn){btn.disabled=false;btn.textContent='Entrar';}
  },400);
}
export function doRegister(){
  const fn=document.getElementById('r-fn')?.value.trim()||'',ln=document.getElementById('r-ln')?.value.trim()||'';
  const em=document.getElementById('r-em')?.value.trim().toLowerCase()||'';
  const pw=document.getElementById('r-pw')?.value||'',pw2=document.getElementById('r-pw2')?.value||'';
  clearErrs(['r-em','r-pw','r-pw2']);
  if(!fn||!ln){toast('Informe nome e sobrenome','err');return;}
  if(!/^\S+@\S+\.\S+$/.test(em)){showErr('r-em','E-mail inválido');return;}
  if(pw.length<8){showErr('r-pw','Mínimo 8 caracteres');return;}
  if(!/[a-zA-Z]/.test(pw)||!/[0-9]/.test(pw)){showErr('r-pw','Use letras e números');return;}
  if(pw!==pw2){showErr('r-pw2','Senhas não coincidem');return;}
  if(DB.getUsers().find(u=>u.email===em)){showErr('r-em','E-mail já cadastrado');return;}
  const btn=document.getElementById('reg-btn');if(btn){btn.disabled=true;btn.textContent='Criando…';}
  setTimeout(()=>{
    const nu={id:uid(),fname:sanitize(fn),lname:sanitize(ln),email:em,hash:hashPassword(pw),role:'reader',created:Date.now()};
    const us=DB.getUsers();us.push(nu);DB.setUsers(us);
    DB.setSess({uid:nu.id,exp:Date.now()+7*86400000});_CU=nu;_updateUI();closeAuth();toast('Conta criada! Bem-vinda ✦','ok');
    if(btn){btn.disabled=false;btn.textContent='Criar Conta';}
  },400);
}
export function doLogout(cb){DB.setSess(null);_CU=null;_updateUI();toast('Até logo!','info');cb?.();}
export function openProfile(){
  const u=_CU;if(!u)return;
  const fn=document.getElementById('pe-fn'),ln=document.getElementById('pe-ln'),pw=document.getElementById('pe-pw');
  if(fn)fn.value=u.fname;if(ln)ln.value=u.lname;if(pw)pw.value='';
  const av=document.getElementById('prof-av-big');if(av){av.textContent=initials(u.fname,u.lname);av.style.backgroundColor=avatarColor(u.email);}
  const pn=document.getElementById('prof-name-big');if(pn)pn.textContent=`${u.fname} ${u.lname}`;
  const pe=document.getElementById('prof-email-big');if(pe)pe.textContent=u.email;
  const pr=document.getElementById('prof-role-big');if(pr)pr.textContent=u.role==='admin'?'👑 Admin':'📖 Leitor';
  _rel=openOverlay('prof-overlay');
}
export function saveProfile(){
  const fn=document.getElementById('pe-fn')?.value.trim()||'',ln=document.getElementById('pe-ln')?.value.trim()||'';
  const pw=document.getElementById('pe-pw')?.value||'';
  if(!fn||!ln){toast('Nome obrigatório','err');return;}
  if(pw&&pw.length<8){toast('Mínimo 8 caracteres','err');return;}
  const us=DB.getUsers(),i=us.findIndex(u=>u.id===_CU.id);
  us[i].fname=sanitize(fn);us[i].lname=sanitize(ln);if(pw)us[i].hash=hashPassword(pw);
  DB.setUsers(us);_CU=us[i];_updateUI();closeProfile();toast('Perfil atualizado!','ok');
}
export function openAuth(tab='login'){_switchTab(tab);_rel=openOverlay('auth-overlay');}
export function closeAuth(){closeOverlay('auth-overlay',_rel);_rel=null;}
export function closeProfile(){closeOverlay('prof-overlay',_rel);_rel=null;}
export function switchAuthTab(tab){_switchTab(tab);}
function _switchTab(tab){
  document.getElementById('auth-login-panel')?.toggleAttribute('hidden',tab!=='login');
  document.getElementById('auth-reg-panel')?.toggleAttribute('hidden',tab!=='register');
  document.getElementById('at-login')?.setAttribute('aria-selected',String(tab==='login'));
  document.getElementById('at-reg')?.setAttribute('aria-selected',String(tab==='register'));
  setTimeout(()=>document.getElementById(tab==='login'?'l-email':'r-fn')?.focus(),60);
}
