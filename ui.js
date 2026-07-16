'use strict';
const $=id=>document.getElementById(id);
// Announce
export function announce(msg){const el=$('page-announcer');if(!el)return;el.textContent='';requestAnimationFrame(()=>{el.textContent=msg;});}
// Toast
export function toast(msg,type='info',dur=3200){const el=document.createElement('div');el.className=`toast toast--${type}`;el.textContent=msg;$('toasts')?.appendChild(el);setTimeout(()=>{el.style.opacity='0';el.style.transition='opacity .3s';setTimeout(()=>el.remove(),300)},dur);}
// Focus trap
const SEL='button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])';
export function trapFocus(el){
  const get=()=>[...el.querySelectorAll(SEL)].filter(n=>!n.closest('[hidden]'));
  function h(e){if(e.key!=='Tab')return;const a=get();if(!a.length)return;const f=a[0],l=a[a.length-1];if(e.shiftKey&&document.activeElement===f){e.preventDefault();l.focus();}else if(!e.shiftKey&&document.activeElement===l){e.preventDefault();f.focus();}}
  el.addEventListener('keydown',h);setTimeout(()=>get()[0]?.focus(),50);
  return()=>el.removeEventListener('keydown',h);
}
// Form helpers
export function showErr(id,msg){const e=$(`${id}-err`);if(e){e.textContent=msg;e.classList.add('form__error--visible')}$(`${id}`)?.classList.add('form__input--invalid');}
export function clearErrs(ids){ids.forEach(id=>{const e=$(`${id}-err`);if(e){e.textContent='';e.classList.remove('form__error--visible')}$(`${id}`)?.classList.remove('form__input--invalid');});}
export function togglePw(targetId,btn){const f=$(targetId);if(!f)return;f.type=f.type==='password'?'text':'password';btn.textContent=f.type==='password'?'👁':'🙈';}
export function updateStrength(p){const{score,label,color}=window._pwStrength(p);const f=$('s-fill'),h=$('s-hint');if(f)f.style.cssText=`width:${score*20}%;background-color:${color}`;if(h)h.textContent=label;}
// Theme
let _theme='light';
export function initTheme(){const s=localStorage.getItem('pio_theme')||(window.matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');_theme=s;_applyTheme(s);}
export function toggleTheme(){_theme=_theme==='dark'?'light':'dark';_applyTheme(_theme);localStorage.setItem('pio_theme',_theme);announce(_theme==='dark'?'Modo escuro ativado':'Modo claro ativado');}
function _applyTheme(t){document.documentElement.setAttribute('data-theme',t);const b=$('theme-btn');if(b)b.textContent=t==='dark'?'🌙':'☀';}
// Drawer
let _dRelease=null;
export function openDrawer(){const d=$('drawer'),o=$('drawer-overlay'),b=$('burger');d?.removeAttribute('hidden');d?.classList.add('drawer--open');o?.classList.add('drawer-overlay--open');o?.setAttribute('aria-hidden','false');b?.setAttribute('aria-expanded','true');if(d)_dRelease=trapFocus(d);}
export function closeDrawer(){$('drawer')?.classList.remove('drawer--open');$('drawer-overlay')?.classList.remove('drawer-overlay--open');$('drawer')?.setAttribute('hidden','');$('burger')?.setAttribute('aria-expanded','false');_dRelease?.();_dRelease=null;$('burger')?.focus();}
// User dropdown
let _ddOpen=false;
export function toggleDd(){_ddOpen=!_ddOpen;$('u-dd')?.classList.toggle('dropdown--open',_ddOpen);$('u-chip')?.setAttribute('aria-expanded',String(_ddOpen));}
export function closeDd(){_ddOpen=false;$('u-dd')?.classList.remove('dropdown--open');$('u-chip')?.setAttribute('aria-expanded','false');}
// Overlay
export function openOverlay(id,sel='.modal'){const o=$(id);if(!o)return()=>{};o.classList.add('overlay--open');document.body.style.overflow='hidden';const m=o.querySelector(sel);return m?trapFocus(m):()=>{};}
export function closeOverlay(id,rel){$(id)?.classList.remove('overlay--open');if(!document.querySelector('.overlay--open'))document.body.style.overflow='';rel?.();}
