'use strict';
export const esc=(s)=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
export const escA=(s)=>String(s??'').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
export const sanitize=(s)=>String(s??'').trim().replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]));
export const uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(6))).map(b=>b.toString(16).padStart(2,'0')).join('');
export const debounce=(fn,ms)=>{let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>fn(...a),ms);}};
export const initials=(f,l)=>((f?.[0]??'?')+(l?.[0]??'')).toUpperCase();
export const avatarColor=(s)=>{const p=['#8B1A4A','#2563EB','#059669','#D97706','#7C3AED','#DC2626','#0891B2'];let h=0;for(const c of String(s))h=((h<<5)-h)+c.charCodeAt(0);return p[Math.abs(h)%p.length]};
export const formatYear=(y)=>y<0?`${Math.abs(y)} a.C.`:String(y);
export const formatDate=(ts)=>new Date(ts??0).toLocaleDateString('pt-BR');
export const groupBy=(arr,key)=>arr.reduce((a,x)=>{a[x[key]]=(a[x[key]]??0)+1;return a},{});
export const uniqueBy=(arr,key)=>[...new Set(arr.map(x=>x[key]))];
export const encodeData=(obj)=>btoa(unescape(encodeURIComponent(JSON.stringify(obj))));
export const decodeData=(s)=>{try{return JSON.parse(decodeURIComponent(escape(atob(s))))}catch{return null}};
export function hashPassword(p){let h=5381;for(let i=0;i<p.length;i++)h=((h<<5)+h)^p.charCodeAt(i);const salt=p.length.toString(16)+p.slice(-2).split('').map(c=>c.charCodeAt(0).toString(16)).join('');return(h>>>0).toString(36)+'_'+salt;}
export const verifyPassword=(p,h)=>hashPassword(p)===h;
export function formatMessage(t){return String(t??'').replace(/CATALOG_DATA_START[\s\S]*?CATALOG_DATA_END/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>').replace(/\*(.*?)\*/g,'<em>$1</em>').replace(/\n\n+/g,'</p><p>').replace(/\n/g,'<br>').replace(/^/,'<p>').replace(/$/,'</p>').replace(/<p><\/p>/g,'');}
export function parseCatalogSuggestion(text){const m=text.match(/CATALOG_DATA_START\s*([\s\S]*?)\s*CATALOG_DATA_END/);if(!m)return null;try{return JSON.parse(m[1].trim())}catch{return null}}
export function passwordStrength(p){let s=0;if(p.length>=8)s++;if(p.length>=12)s++;if(/[A-Z]/.test(p))s++;if(/[0-9]/.test(p))s++;if(/[^a-zA-Z0-9]/.test(p))s++;const l=['','Muito fraca','Fraca','Razoável','Forte','Muito forte'];const c=['transparent','#C0392B','#D97706','#2563EB','#1A6B3C','#1A6B3C'];return{score:s,label:l[s]??'',color:c[s]??'transparent'};}
