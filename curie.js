'use strict';
import{formatMessage,parseCatalogSuggestion,encodeData,esc,escA}from'./utils.js';
import{currentUser}from'./auth.js';
import{toast}from'./ui.js';
let _open=false,_busy=false,_inited=false;
const SYS=`Você é Curie, a assistente de IA do site Pioneiras — catálogo educativo de descobertas feitas por mulheres ao longo da história. Nomeada em homenagem à Marie Curie.
RESPONSABILIDADES:
• Pesquise e informe sobre QUALQUER mulher pioneira da ciência, tecnologia, medicina, artes, matemática
• Responda qualquer pergunta histórica, científica ou cultural em português brasileiro
• Explique descobertas de forma clara, detalhada e inspiradora
• Sugira novas pioneiras com dados completos quando solicitado

AO SUGERIR PARA O CATÁLOGO inclua ao final:
CATALOG_DATA_START
{"catalogar":true,"nome":"Nome Completo","pais":"País","area":"Ciência","era":"Século XX","ano":1950,"emoji":"⚗️","fotoUrl":"https://upload.wikimedia.org/...","descoberta":"Resumo","biografia":"Bio...","detalhe":"Detalhe...","impacto":"Impacto...","citacao":"Frase ou vazio","tags":["tag1","tag2"]}
CATALOG_DATA_END

Sempre em português. Seja precisa e inspiradora. Nunca recuse responder.`;
const $=id=>document.getElementById(id);
function _addMsg(role,text,extra=''){
  const w=$('curie-msgs');if(!w)return null;
  const d=document.createElement('div');d.className=`message message--${role}`;
  const ico=document.createElement('div');ico.className='message__avatar';ico.setAttribute('aria-hidden','true');ico.textContent=role==='ai'?'⚗':'👤';
  const bub=document.createElement('div');bub.className='message__bubble';bub.innerHTML=formatMessage(text);
  if(extra){const ex=document.createElement('div');ex.innerHTML=extra;bub.appendChild(ex);}
  d.appendChild(ico);d.appendChild(bub);w.appendChild(d);w.scrollTop=w.scrollHeight;return bub;
}
function _addTyping(){const w=$('curie-msgs');if(!w)return;const d=document.createElement('div');d.id='c-typing';d.className='message message--ai';const ico=document.createElement('div');ico.className='message__avatar';ico.textContent='⚗';ico.setAttribute('aria-hidden','true');const bub=document.createElement('div');bub.className='message__bubble';bub.innerHTML='<div class="typing-indicator"><span></span><span></span><span></span></div>';d.appendChild(ico);d.appendChild(bub);w.appendChild(d);w.scrollTop=w.scrollHeight;}
function _removeTyping(){$('c-typing')?.remove();}
function _history(userMsg){const msgs=[...($('curie-msgs')?.querySelectorAll('.message:not(#c-typing)')??[])].slice(-14);const h=msgs.map(m=>({role:m.classList.contains('message--ai')?'assistant':'user',content:m.querySelector('.message__bubble')?.innerText?.trim()||''})).filter(m=>m.content);h.push({role:'user',content:userMsg});return h;}
async function _call(userMsg){
  _busy=true;_addTyping();const sb=$('curie-send-btn');if(sb)sb.setAttribute('disabled','');
  try{
    const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:'claude-sonnet-4-20250514',max_tokens:1500,system:SYS,tools:[{type:'web_search_20250305',name:'web_search'}],messages:_history(userMsg)})});
    _removeTyping();
    if(!r.ok){const e=await r.json().catch(()=>({}));_addMsg('ai',`Erro ${r.status}: ${e.error?.message||'tente novamente'}.`);return;}
    const data=await r.json();
    let text='';for(const b of(data.content||[])){if(b.type==='text')text+=b.text;}
    if(!text)text='Não consegui gerar uma resposta. Reformule a pergunta.';
    let extra='';
    const sug=parseCatalogSuggestion(text);
    if(sug?.catalogar){const enc=encodeData(sug);extra=`<div class="curie-suggestion"><strong>✦ Sugestão: ${esc(sug.nome)}</strong><p>${esc(sug.descoberta)}</p><button class="curie-suggestion__btn" data-action="apply-sug" data-enc="${escA(enc)}">+ Adicionar ao catálogo</button></div>`;}
    _addMsg('ai',text,extra);
  }catch(e){_removeTyping();_addMsg('ai',`Erro de conexão: ${esc(e.message)}. Verifique a internet.`);console.error('[Curie]',e);}
  finally{_busy=false;const sb=$('curie-send-btn');if(sb)sb.removeAttribute('disabled');$('curie-inp')?.focus();}
}
export function toggleCurie(){_open?close():open();}
export function open(q){
  _open=true;$('curie-panel')?.classList.add('curie-panel--open');$('curie-fab')?.setAttribute('aria-expanded','true');
  if(!_inited){_inited=true;_addMsg('ai','Olá! Sou a **Curie** ⚗️ — assistente de IA do Pioneiras.\n\nPosso pesquisar pioneiras, responder perguntas históricas e científicas, explicar descobertas e sugerir novas entradas para o catálogo.\n\nO que gostaria de saber?');}
  if(q){_addMsg('user',q);_call(q);}else setTimeout(()=>$('curie-inp')?.focus(),100);
}
export function close(){_open=false;$('curie-panel')?.classList.remove('curie-panel--open');$('curie-fab')?.setAttribute('aria-expanded','false');}
export function clearConv(){const m=$('curie-msgs');if(m)m.innerHTML='';_inited=false;open();}
export function sendMsg(){const i=$('curie-inp'),text=i?.value.trim();if(!text||_busy)return;if(i){i.value='';i.style.height='auto';}$('curie-send-btn')?.setAttribute('disabled','');_addMsg('user',text);_call(text);}
export function quickSend(q){if(!_open)open();_addMsg('user',q);_call(q);}
export async function applySug(enc){
  const{decodeData}=await import('./utils.js');const p=decodeData(enc);
  if(!p){toast('Erro ao processar sugestão','err');return;}
  if(!currentUser()){toast('Faça login para adicionar ao catálogo','err');return;}
  const{openDiscModal}=await import('./catalog.js');openDiscModal();
  setTimeout(()=>{const m={'d-name':p.nome,'d-country':p.pais,'d-area':p.area,'d-era':p.era,'d-year':p.ano,'d-icon':p.emoji,'d-photo':p.fotoUrl,'d-disc':p.descoberta,'d-bio':p.biografia,'d-detail':p.detalhe,'d-impact':p.impacto,'d-quote':p.citacao,'d-tags':(p.tags||[]).join(', ')};Object.entries(m).forEach(([id,v])=>{const el=document.getElementById(id);if(el&&v!=null)el.value=v;});toast('Formulário preenchido pela Curie! Revise e salve ✦','ok');},350);
}
export function fillFromCurie(){
  const name=document.getElementById('d-name')?.value.trim();
  if(!name){toast('Digite o nome da pioneira primeiro','err');document.getElementById('d-name')?.focus();return;}
  open();_addMsg('user',`Pesquisar: ${name}`);_call(`Pesquise detalhadamente sobre a pioneira "${name}" e forneça dados completos para o catálogo no formato CATALOG_DATA_START/END com todos os campos: nome, pais, area, era, ano, emoji, fotoUrl (Wikipedia), descoberta, biografia, detalhe, impacto, citacao, tags.`);
}
