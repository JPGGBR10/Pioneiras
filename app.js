/**
 * app.js — Bootstrap, SEED data, Event Delegation
 * Pioneiras + Curie IA · v3.0
 */
'use strict';

import { debounce, uid, sanitize, passwordStrength } from './utils.js';
import { DB } from './storage.js';
import { initTheme, toggleTheme, toast, openDrawer, closeDrawer, toggleDd, closeDd, togglePw, updateStrength } from './ui.js';
import { navigate, onPage, currentPage } from './router.js';
import { initAuth, currentUser, isAdmin, doLogin, doRegister, doLogout, openAuth, closeAuth, switchAuthTab, openProfile, saveProfile, closeProfile, updateAuthUI } from './auth.js';
import { renderHome, renderCatalog, renderFavs, setFilter, clearFilters, setViewMode, loadMore, refreshCatalog, toggleFav, openDetail, closeDetail, openDiscModal, closeDiscModal, saveDisc, deleteDisc, openSugModal, closeSugModal, saveSug, buildCard } from './catalog.js';
import { renderAdmin, switchTab as switchAdminTab, refreshAdmin, approveSug, rejectSug, changeRole, deleteUser } from './admin.js';
import { toggleCurie, open as openCurie, close as closeCurie, clearConv as clearCurie, sendMsg as sendCurie, quickSend, applySug, fillFromCurie } from './curie.js';

// ── Expose helpers for synchronous catalog/admin use ──────────
window._pio = { uid, sanitize };
window._pwStrength = passwordStrength;
window._trap = { trapFocus: null }; // filled after ui import

// lazy import trapFocus for detail modal
import('./ui.js').then(m => { window._trap.trapFocus = m.trapFocus; });

// ── SEED DATA ──────────────────────────────────────────────────
window.SEED = [
  {name:"Marie Curie",country:"Polônia / França",area:"Ciência",areaKey:"science",era:"Século XIX-XX",year:1898,icon:"⚗️",photo:"https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/Marie_Curie_c1920.jpg/440px-Marie_Curie_c1920.jpg",discovery:"Radioatividade e elementos Polônio e Rádio",biography:"Marie Curie (1867–1934) foi física e química polonesa-francesa. Primeira mulher a ganhar o Nobel e única pessoa com dois Nobéis em ciências distintas: Física (1903) e Química (1911).",discoveryDetail:"Em 1898, junto com Pierre Curie, identificou o polônio e o rádio. Criou as primeiras unidades móveis de raio-X na Primeira Guerra Mundial.",impact:"Fundou a radioquímica e criou as bases da radioterapia. Seus cadernos ainda são radioativos e guardados em caixas de chumbo.",quote:"Nada na vida deve ser temido; somente compreendido.",tags:["Nobel","Física","Química","Radioatividade"],featured:true},
  {name:"Ada Lovelace",country:"Reino Unido",area:"Tecnologia",areaKey:"tech",era:"Século XIX",year:1843,icon:"💻",photo:"https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Ada_Lovelace_portrait.jpg/440px-Ada_Lovelace_portrait.jpg",discovery:"Primeiro algoritmo de computador da história",biography:"Ada Lovelace (1815–1852) foi matemática britânica, filha do poeta Lord Byron. Criou o primeiro algoritmo destinado a ser processado por uma máquina.",discoveryDetail:"Em 1843, descreveu o Algoritmo de Bernoulli — o primeiro programa de computador.",impact:"A linguagem Ada foi nomeada em sua homenagem. O Ada Lovelace Day é celebrado globalmente.",quote:"A imaginação é a faculdade da descoberta.",tags:["Computação","Algoritmos","Matemática"],featured:true},
  {name:"Rosalind Franklin",country:"Reino Unido",area:"Ciência",areaKey:"science",era:"Século XX",year:1952,icon:"🧬",photo:"https://upload.wikimedia.org/wikipedia/en/e/e9/Rosalind_Franklin.jpg",discovery:"Estrutura do DNA — Foto 51",biography:"Rosalind Franklin (1920–1958) foi química britânica. Sua Foto 51 revelou a estrutura do DNA, mas foi usada sem sua autorização.",discoveryDetail:"Em 1952, produziu a imagem mais nítida do DNA já capturada. Watson e Crick utilizaram sem sua autorização.",impact:"Base de toda a biologia molecular moderna.",quote:"A ciência e a vida cotidiana não podem ser separadas.",tags:["DNA","Biologia","Genética"],featured:true},
  {name:"Katherine Johnson",country:"Estados Unidos",area:"Matemática",areaKey:"math",era:"Século XX",year:1969,icon:"🚀",photo:"https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Katherine_Johnson_1983.jpg/440px-Katherine_Johnson_1983.jpg",discovery:"Cálculos orbitais que levaram o homem à Lua",biography:"Katherine Johnson (1918–2020) foi matemática afro-americana que trabalhou na NASA por 33 anos.",discoveryDetail:"Calculou trajetórias para os primeiros voos espaciais e foi fundamental nas missões Apollo.",impact:"Medalha Presidencial da Liberdade em 2015. O filme Estrelas Além do Tempo revelou sua história.",quote:"Eu contava tudo. Os passos até o ônibus.",tags:["NASA","Matemática","Espaço","Apollo"],featured:true},
  {name:"Tu Youyou",country:"China",area:"Medicina",areaKey:"medicine",era:"Século XX",year:1972,icon:"🌿",photo:"https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Tu_Youyou_2011.jpg/440px-Tu_Youyou_2011.jpg",discovery:"Artemisinina — cura para a malária",biography:"Tu Youyou (1930–) extraiu a artemisinina do Artemisia annua, baseando-se em textos medievais do século IV.",discoveryDetail:"Voluntariou-se como cobaia nos primeiros testes clínicos.",impact:"Mais de 200 milhões de vidas salvas. Nobel de Fisiologia em 2015.",quote:"Medicina tradicional e moderna precisam trabalhar juntas.",tags:["Nobel","Malária","Farmacologia"],featured:true},
  {name:"Hedy Lamarr",country:"Áustria / EUA",area:"Tecnologia",areaKey:"tech",era:"Século XX",year:1942,icon:"📡",photo:"https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/Hedy_Lamarr_Publicity_Photo_for_The_Heavenly_Body_1944.jpg/440px-Hedy_Lamarr_Publicity_Photo_for_The_Heavenly_Body_1944.jpg",discovery:"Salto de frequência — base do Wi-Fi e Bluetooth",biography:"Hedy Lamarr (1914–2000) foi atriz austríaco-americana e inventora autodidata.",discoveryDetail:"Em 1942, patenteou sistema de salto de frequência para torpedos militares.",impact:"Base do Wi-Fi, Bluetooth e CDMA — avaliadas em trilhões de dólares.",quote:"Qualquer garota pode ser glamourosa.",tags:["Wi-Fi","Bluetooth","Telecomunicações"],featured:false},
  {name:"Wangari Maathai",country:"Quênia",area:"Meio Ambiente",areaKey:"environment",era:"Século XX-XXI",year:1977,icon:"🌳",photo:"https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Wangari_Maathai_%282010%29.jpg/440px-Wangari_Maathai_%282010%29.jpg",discovery:"Movimento Cinturão Verde — 51 milhões de árvores",biography:"Wangari Maathai (1940–2011) foi bióloga e ativista queniana, primeira doutora da África Subsaariana.",discoveryDetail:"Fundou o Movimento Cinturão Verde em 1977 organizando mulheres para plantar árvores.",impact:"Nobel da Paz 2004 — primeira africana e ambientalista a receber.",quote:"Não são os governos que vão salvar o planeta.",tags:["Nobel","Meio Ambiente","África"],featured:true},
  {name:"Grace Hopper",country:"Estados Unidos",area:"Tecnologia",areaKey:"tech",era:"Século XX",year:1952,icon:"🖥️",photo:"https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Rear_Admiral_Grace_M._Hopper%2C_USN_%28covered%29.jpg/440px-Rear_Admiral_Grace_M._Hopper%2C_USN_%28covered%29.jpg",discovery:"Primeiro compilador de computador e linguagem COBOL",biography:"Grace Hopper (1906–1992) foi matemática, cientista da computação e almirante da Marinha dos EUA.",discoveryDetail:"Em 1952, criou o primeiro compilador — fundação de todas as linguagens modernas.",impact:"O compilador é a base de Python, Java, JavaScript e todas as linguagens modernas.",quote:"A frase mais perigosa é: É assim que sempre fizemos.",tags:["Compiladores","COBOL","Programação"],featured:false},
  {name:"Lise Meitner",country:"Áustria / Suécia",area:"Física",areaKey:"physics",era:"Século XX",year:1939,icon:"☢️",photo:"https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Lise_Meitner_%281878-1968%29%2C_lecturing_at_Catholic_University%2C_1946.jpg/440px-Lise_Meitner_%281878-1968%29%2C_lecturing_at_Catholic_University%2C_1946.jpg",discovery:"Interpretação teórica da fissão nuclear",biography:"Lise Meitner (1878–1968) foi física austríaca forçada a fugir da Alemanha nazista em 1938.",discoveryDetail:"Interpretou corretamente os dados de Hahn como fissão nuclear, calculando a energia via E=mc².",impact:"Em 1997, o elemento 109 foi nomeado Meitnério em sua homenagem.",quote:"Você não precisa ter feito algo errado para ser um alvo.",tags:["Fissão Nuclear","Física"],featured:false},
  {name:"Emmy Noether",country:"Alemanha / EUA",area:"Matemática",areaKey:"math",era:"Século XX",year:1915,icon:"📊",photo:"https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Noether.jpg/440px-Noether.jpg",discovery:"Teorema de Noether — simetrias e leis de conservação",biography:"Emmy Noether (1882–1935) foi matemática alemã considerada a mais importante da história.",discoveryDetail:"Provou que cada simetria contínua corresponde a uma lei de conservação — base da física moderna.",impact:"Base de toda a física moderna: mecânica quântica, relatividade geral, física de partículas.",quote:"Minha inclinação é para a ciência abstrata.",tags:["Matemática","Física Teórica","Álgebra"],featured:true},
  {name:"Maryam Mirzakhani",country:"Irã / EUA",area:"Matemática",areaKey:"math",era:"Século XX-XXI",year:2014,icon:"🏅",photo:"https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Maryam_Mirzakhani.jpg/440px-Maryam_Mirzakhani.jpg",discovery:"Geometria de superfícies de Riemann — Medalha Fields",biography:"Maryam Mirzakhani (1977–2017) foi matemática iraniana-americana.",discoveryDetail:"Desenvolveu métodos para entender a simetria de superfícies curvas hiperbólicas.",impact:"Primeira mulher e iraniana a ganhar a Medalha Fields (2014). Morreu aos 40 anos.",quote:"A matemática não é um ato de magia. É um processo lento e árduo, mas maravilhoso.",tags:["Medalha Fields","Geometria"],featured:true},
  {name:"Katalin Karikó",country:"Hungria / EUA",area:"Medicina",areaKey:"medicine",era:"Século XX-XXI",year:2020,icon:"💉",photo:"https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/Katalin_Kari%CC%81ko%CC%81_2023_%28cropped%29.jpg/440px-Katalin_Kari%CC%81ko%CC%81_2023_%28cropped%29.jpg",discovery:"Tecnologia de mRNA — base das vacinas contra COVID-19",biography:"Katalin Karikó (1955–) passou décadas ignorada por pesquisar mRNA.",discoveryDetail:"Descobriu como modificar mRNA para evitar rejeição pelo sistema imune humano.",impact:"Vacinas de mRNA administradas em mais de 5 bilhões de pessoas. Nobel de Medicina em 2023.",quote:"Quando você acredita no que está fazendo, você não desiste.",tags:["Nobel","mRNA","COVID-19"],featured:true},
  {name:"Jennifer Doudna",country:"Estados Unidos",area:"Ciência",areaKey:"science",era:"Século XX-XXI",year:2012,icon:"✂️",photo:"https://upload.wikimedia.org/wikipedia/commons/thumb/0/02/Jennifer_Doudna_HS_by_Dianne_Bhimji.jpg/440px-Jennifer_Doudna_HS_by_Dianne_Bhimji.jpg",discovery:"CRISPR-Cas9 — edição genética de precisão",biography:"Jennifer Doudna (1964–) é bioquímica da Universidade de Berkeley.",discoveryDetail:"Em 2012, demonstrou que CRISPR-Cas9 pode editar DNA com precisão cirúrgica.",impact:"Nobel de Química em 2020 — primeira vez que duas mulheres dividiram o prêmio.",quote:"A ciência não tem fronteiras.",tags:["Nobel","CRISPR","Biotecnologia"],featured:true},
  {name:"Nise da Silveira",country:"Brasil",area:"Medicina",areaKey:"medicine",era:"Século XX",year:1946,icon:"🎨",photo:"https://upload.wikimedia.org/wikipedia/commons/thumb/5/54/Nise_da_Silveira.jpg/440px-Nise_da_Silveira.jpg",discovery:"Terapia ocupacional e arte na psiquiatria",biography:"Nise da Silveira (1905–1999) foi psiquiatra brasileira que recusou eletrochoque e lobotomia.",discoveryDetail:"A partir de 1946, introduziu a arte como instrumento terapêutico no Hospital do Engenho de Dentro.",impact:"Pioneira da psiquiatria humanizada. Fundou o Museu de Imagens do Inconsciente.",quote:"A loucura merece compreensão, não violência.",tags:["Brasil","Psiquiatria","Arte"],featured:true},
  {name:"Nísia Floresta",country:"Brasil",area:"Educação",areaKey:"social",era:"Século XIX",year:1838,icon:"✍️",photo:"https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/N%C3%ADsia_Floresta_%28retrato%29.jpg/440px-N%C3%ADsia_Floresta_%28retrato%29.jpg",discovery:"Educação feminina e direitos das mulheres no Brasil",biography:"Nísia Floresta (1810–1885) foi escritora, educadora e feminista pioneira brasileira.",discoveryDetail:"Em 1838, fundou o Colégio Augusto no Rio de Janeiro, educando meninas na era imperial.",impact:"Considerada a primeira feminista brasileira.",quote:"A educação das mulheres é o alicerce da civilização.",tags:["Brasil","Educação","Feminismo"],featured:true},
  {name:"Bertha Lutz",country:"Brasil",area:"Ciência",areaKey:"science",era:"Século XX",year:1932,icon:"🐸",photo:"https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/Bertha_Lutz_%28foto%29.jpg/440px-Bertha_Lutz_%28foto%29.jpg",discovery:"Biologia de anfíbios e sufrágio feminino no Brasil",biography:"Bertha Lutz (1894–1976) foi zoóloga e líder do movimento pelo voto feminino.",discoveryDetail:"Pioneira na biologia de anfíbios e principal líder do sufrágio feminino brasileiro.",impact:"O voto feminino foi conquistado em 1932. Garantiu direitos das mulheres na Carta da ONU.",quote:"As mulheres devem ter os mesmos direitos. Não é pedido, é direito.",tags:["Brasil","Feminismo","Biologia","Sufrágio"],featured:true},
  {name:"Rosaly Lopes",country:"Brasil / EUA",area:"Ciência",areaKey:"science",era:"Século XX-XXI",year:2001,icon:"🌋",photo:"https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/Rosaly_Lopes.jpg/440px-Rosaly_Lopes.jpg",discovery:"71 vulcões ativos na lua Io — recorde Guinness",biography:"Rosaly Lopes (1957–) é geóloga e astrobióloga brasileira no JPL/NASA.",discoveryDetail:"Descobriu 71 vulcões ativos em Io, lua de Júpiter, estabelecendo o recorde Guinness.",impact:"Revelou oceanos de metano líquido em Titã de Saturno na missão Cassini.",quote:"O espaço nos ensina que a Terra não é o único lugar especial.",tags:["Brasil","NASA","Vulcões"],featured:true},
  {name:"Florence Nightingale",country:"Reino Unido",area:"Medicina",areaKey:"medicine",era:"Século XIX",year:1854,icon:"🏥",photo:"https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Florence_Nightingale_%28H_Lenthall%29.jpg/440px-Florence_Nightingale_%28H_Lenthall%29.jpg",discovery:"Estatística aplicada à saúde — fundadora da enfermagem moderna",biography:"Florence Nightingale (1820–1910) foi enfermeira, estatística e reformadora social britânica.",discoveryDetail:"Demonstrou que 80% das mortes na Guerra da Crimeia eram evitáveis. Criou os primeiros gráficos de rosca.",impact:"Reduziu mortalidade hospitalar de 42% para 2%. Fundou a primeira escola de enfermagem.",quote:"Eu nunca pedi ao governo para ajudar. Eu ajudei o governo.",tags:["Enfermagem","Estatística","Saúde"],featured:false},
  {name:"Joan Clarke",country:"Reino Unido",area:"Tecnologia",areaKey:"tech",era:"Século XX",year:1941,icon:"🔐",photo:"https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Joan_Clarke.jpg/440px-Joan_Clarke.jpg",discovery:"Decodificação da Enigma em Bletchley Park",biography:"Joan Clarke (1917–1996) foi criptoanalista que trabalhou com Alan Turing na Segunda Guerra.",discoveryDetail:"Contribuiu decisivamente para quebrar o código Enigma nazista.",impact:"A quebra do Enigma reduziu a guerra em até 2 anos, salvando 14 milhões de vidas.",quote:"O problema não é ser mulher. O problema é ser tratada como incapaz.",tags:["Criptografia","Segunda Guerra","Enigma"],featured:false},
  {name:"Dorothy Hodgkin",country:"Reino Unido",area:"Ciência",areaKey:"science",era:"Século XX",year:1945,icon:"💉",photo:"https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Dorothy_Hodgkin.jpg/440px-Dorothy_Hodgkin.jpg",discovery:"Estrutura molecular da penicilina e insulina",biography:"Dorothy Hodgkin (1910–1994) foi bioquímica pioneira da cristalografia de raios-X.",discoveryDetail:"Confirmou a estrutura da penicilina (1945) e da insulina (1969).",impact:"Nobel de Química em 1964. A confirmação da penicilina permitiu produção industrial.",quote:"Sou sempre otimista quanto ao futuro da ciência.",tags:["Nobel","Penicilina","Cristalografia"],featured:false},
  {name:"Vera Rubin",country:"Estados Unidos",area:"Física",areaKey:"physics",era:"Século XX",year:1968,icon:"🌌",photo:"https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/Vera_Rubin.jpg/440px-Vera_Rubin.jpg",discovery:"Evidência observacional da matéria escura",biography:"Vera Rubin (1928–2016) foi astrônoma americana que enfrentou décadas de discriminação.",discoveryDetail:"Descobriu que estrelas nas bordas das galáxias violam as leis de Newton — prova de matéria invisível.",impact:"27% do universo é matéria escura. Morreu sem receber o Nobel em 2016.",quote:"Há espaço para todo mundo no universo.",tags:["Matéria Escura","Astronomia"],featured:false},
];

// ── Route Handlers ────────────────────────────────────────────
onPage('home',      () => renderHome());
onPage('catalog',   () => renderCatalog());
onPage('favorites', () => renderFavs());
onPage('admin',     () => renderAdmin());

// ── Event Delegation ──────────────────────────────────────────
document.addEventListener('click', e => {
  if (!document.getElementById('u-wrap')?.contains(e.target)) closeDd();

  const el = e.target.closest('[data-action]');
  if (!el) return;
  const { action, page, tab, id, key, val, view, q, area, name, uid: userId, enc, tag } = el.dataset;

  switch (action) {
    case 'nav':
      navigate(page, (p) => {
        if (p === 'admin' && !isAdmin()) { openAuth('login'); toast('Acesso restrito', 'err'); return false; }
        return true;
      });
      closeDrawer(); closeDd(); break;
    case 'toggle-theme':   toggleTheme(); break;
    case 'open-drawer':    openDrawer(); break;
    case 'close-drawer':   closeDrawer(); break;
    case 'toggle-user-menu': toggleDd(); break;
    case 'open-auth':      openAuth(tab ?? 'login'); closeDd(); break;
    case 'close-auth':     closeAuth(); break;
    case 'switch-auth-tab': switchAuthTab(tab); break;
    case 'do-login':       doLogin(); break;
    case 'do-register':    doRegister(); break;
    case 'logout':
      doLogout(() => { if (['admin','favorites'].includes(currentPage())) navigate('home'); });
      closeDd(); break;
    case 'open-profile':   openProfile(); closeDd(); break;
    case 'save-profile':   saveProfile(); break;
    case 'close-profile':  closeProfile(); break;
    case 'open-detail':    openDetail(id); break;
    case 'close-detail':   closeDetail(); break;
    case 'toggle-fav':
      e.stopPropagation(); toggleFav(id);
      if (currentPage() === 'favorites') renderFavs(); break;
    case 'clear-filters':  clearFilters(); break;
    case 'set-filter':     setFilter(key, val); break;
    case 'rm-filter':      setFilter(key, undefined); break;
    case 'set-view':       setViewMode(view); break;
    case 'load-more':      loadMore(); break;
    case 'filter-area':
      navigate('catalog');
      setTimeout(() => setFilter('area', area), 100); break;
    case 'filter-tag':
      navigate('catalog');
      setTimeout(() => { const i = document.getElementById('cat-search-inp'); if (i) { i.value = tag; i.dispatchEvent(new Event('input')); } }, 100); break;
    case 'open-disc-modal': openDiscModal(id ?? null); break;
    case 'close-disc-modal': closeDiscModal(); break;
    case 'save-disc':      saveDisc(); break;
    case 'delete-disc':    deleteDisc(id); break;
    case 'edit-disc':      closeDetail(); openDiscModal(id); break;
    case 'curie-fill':     fillFromCurie(); break;
    case 'open-suggest':   openSugModal(); break;
    case 'close-suggest':  closeSugModal(); break;
    case 'save-sug':       saveSug(); break;
    case 'apply-sug':      applySug(enc); break;
    case 'admin-tab':      switchAdminTab(tab); break;
    case 'approve-sug':    approveSug(id); break;
    case 'reject-sug':     rejectSug(id); break;
    case 'delete-user':    deleteUser(userId); break;
    case 'toggle-curie':   toggleCurie(); break;
    case 'open-curie':     openCurie(q ?? null); closeDrawer(); break;
    case 'close-curie':    closeCurie(); break;
    case 'clear-curie':    clearCurie(); break;
    case 'send-curie':     sendCurie(); break;
    case 'quick-send':     quickSend(q); break;
    case 'ask-curie':
      openCurie(`Me conte tudo sobre ${name}: quem foi ela, o que descobriu, qual foi o impacto e por que é importante lembrar dela?`); break;
    case 'copy-link':
      navigator.clipboard?.writeText(location.href).then(() => toast('Link copiado!', 'info')).catch(() => {}); break;
    case 'toggle-eye':     togglePw(el.dataset.target, el); break;
  }
});

// change events (admin role selects)
document.addEventListener('change', e => {
  const el = e.target.closest('[data-action="change-role"]');
  if (el) changeRole(el.dataset.uid, el.value);
});

// overlay backdrops
['det-overlay','auth-overlay','disc-overlay','sug-overlay','prof-overlay'].forEach(oid => {
  document.getElementById(oid)?.addEventListener('click', e => {
    if (e.target.id !== oid) return;
    if (oid === 'det-overlay')   closeDetail();
    if (oid === 'auth-overlay')  closeAuth();
    if (oid === 'disc-overlay')  closeDiscModal();
    if (oid === 'sug-overlay')   closeSugModal();
    if (oid === 'prof-overlay')  closeProfile();
  });
});
document.getElementById('drawer-overlay')?.addEventListener('click', closeDrawer);

// Hero search
document.getElementById('hero-search-inp')?.addEventListener('input', debounce(e => {
  if (e.target.value.trim().length < 2) return;
  navigate('catalog');
  setTimeout(() => {
    const i = document.getElementById('cat-search-inp');
    if (i) { i.value = e.target.value; i.dispatchEvent(new Event('input')); }
  }, 100);
}, 400));

// Curie textarea
const cinp = document.getElementById('curie-inp');
if (cinp) {
  cinp.addEventListener('input', function () {
    this.style.height = 'auto';
    this.style.height = Math.min(this.scrollHeight, 80) + 'px';
    const sb = document.getElementById('curie-send-btn');
    if (sb) sb.disabled = !this.value.trim();
  });
  cinp.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendCurie(); }
  });
}

// Password strength
document.getElementById('r-pw')?.addEventListener('input', e => updateStrength(e.target.value));

// Global keyboard shortcuts
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeDetail(); closeAuth(); closeDiscModal(); closeSugModal(); closeProfile();
    closeDrawer(); closeDd(); closeCurie();
  }
  if (e.altKey && (e.key === 'i' || e.key === 'I')) { e.preventDefault(); toggleCurie(); }
  if (e.altKey && (e.key === 'c' || e.key === 'C')) { e.preventDefault(); navigate('catalog'); }
  if (e.altKey && (e.key === 'h' || e.key === 'H')) { e.preventDefault(); navigate('home'); }
  if (e.altKey && (e.key === 't' || e.key === 'T')) { e.preventDefault(); toggleTheme(); }
});

// ── Bootstrap ─────────────────────────────────────────────────
DB.init();
initTheme();
initAuth();
renderHome();
