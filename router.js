'use strict';
import{announce}from'./ui.js';
let _cur='home';
const _handlers=new Map();
const LABELS={home:'Início',catalog:'Catálogo',favorites:'Favoritos',about:'Sobre',admin:'Admin'};
export function onPage(id,fn){_handlers.set(id,fn);}
export function navigate(id,check){
  if(check&&!check(id))return;
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('page--active'));
  document.getElementById(`page-${id}`)?.classList.add('page--active');
  document.querySelectorAll('[data-page-key]').forEach(el=>el.setAttribute('aria-current',el.dataset.pageKey===id?'page':'false'));
  document.querySelectorAll('.drawer__nav-item[data-page]').forEach(el=>el.setAttribute('aria-current',el.dataset.page===id?'page':'false'));
  _cur=id;
  window.scrollTo({top:0,behavior:'smooth'});
  document.getElementById('main')?.focus();
  announce(`Página: ${LABELS[id]??id}`);
  _handlers.get(id)?.();
}
export const currentPage=()=>_cur;
