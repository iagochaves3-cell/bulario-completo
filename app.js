import {clinicalSheet} from './documentary.js?v=3';
const $=s=>document.querySelector(s);const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
let DADOS=null,itens=[],filtroKind='anvisa',filtroLetra='',busca='',pagina=1,porPagina=50;
const LISTA=$('#list'),RES=$('#resultcount'),PAG=$('#pagination'),ALF=$('#alphabet');
function carrega(){
  fetch('index.json').then(r=>r.json()).then(d=>{DADOS=d;itens=Array.isArray(d)?d:(d.items||d.records||[]);pinta();}).catch(e=>{RES.textContent='Falha ao carregar o acervo.';console.error(e);});
}
function pinta(){
  let l=itens.filter(i=>(i.kind||'anvisa')===filtroKind);
  if(filtroLetra) l=l.filter(i=>norm(i.name||i.title||'').startsWith(norm(filtroLetra)));
  if(busca){const b=norm(busca);l=l.filter(i=>norm([i.name,i.title,(i.brands||[]).join(' '),i.search].join(' ')).includes(b));}
  RES.textContent=l.length.toLocaleString('pt-BR')+' itens';
  const ini=(pagina-1)*porPagina;
  LISTA.innerHTML=l.slice(ini,ini+porPagina).map(card).join('');
  paginar(l.length);
}
function card(i){
  const marcas=(i.brands||[]).slice(0,3).join(' · ');
  return '<button class="item" data-id="'+esc(i.id)+'"><span class="nm">'+esc(i.name||i.title)+'</span>'+(marcas?'<span class="br">'+esc(marcas)+'</span>':'')+'<span class="ct">'+(i.presentations||0)+'</span></button>';
}
function paginar(total){
  const n=Math.ceil(total/porPagina);
  PAG.innerHTML=n<=1?'':'<button data-p="'+(pagina-1)+'"'+(pagina<=1?' disabled':'')+'>‹</button><span>'+pagina+' / '+n+'</span><button data-p="'+(pagina+1)+'"'+(pagina>=n?' disabled':'')+'>›</button>';
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-p]');if(b){pagina=+b.dataset.p;pinta();window.scrollTo({top:300,behavior:'smooth'});return;}
  const t=e.target.closest('.tabs button');if(t){filtroKind=t.dataset.kind;pagina=1;document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('active',x===t));pinta();return;}
  const l=e.target.closest('[data-letra]');if(l){filtroLetra=l.dataset.letra;pagina=1;pinta();return;}
  const it=e.target.closest('.item');if(it){abre(it.dataset.id);}
});
function abre(id){
  const i=itens.find(x=>x.id===id);if(!i)return;
  const d=$('#detail');$('#detailtag').textContent=i.kind==='documental'?'Ficha pediátrica':(i.kind==='original'?'Original consultado':'Catálogo ANVISA');
  let h='<h2 id="medicine-title">'+esc(i.name||i.title)+'</h2>';
  if(i.brands&&i.brands.length)h+='<p class="dl-marcas">'+i.brands.map(esc).join(' · ')+'</p>';
  if(i.apres)h+='<h3>Apresentação</h3><p>'+esc(i.apres)+'</p>';
  if(i.bolus)h+='<h3>Dose</h3><p>'+esc(i.bolus)+'</p>';
  if(i.kind==='documental'&&typeof clinicalSheet==='function'){try{const s=clinicalSheet(i);if(s)h+=s;}catch(e){}}
  if(i.kind==='anvisa')h+='<p class="dl-nota">Vínculo de registro e apresentação à base oficial da ANVISA. Não é monografia de bula: o texto da bula exige captcha na ANVISA e não é lido automaticamente.</p>';
  $('#detailbody').innerHTML=h;d.showModal();
}
$('#close').addEventListener('click',()=>$('#detail').close());
if($('#search'))$('#search').addEventListener('input',e=>{busca=e.target.value;pagina=1;pinta();});
if($('#pagesize'))$('#pagesize').addEventListener('change',e=>{porPagina=+e.target.value;pagina=1;pinta();});
if(ALF){ALF.innerHTML='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(c=>'<button data-letra="'+c+'">'+c+'</button>').join('')+'<button data-letra="">Todos</button>';}
carrega();
