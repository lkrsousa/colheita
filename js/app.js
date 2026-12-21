/* Colheita: roda da vida, reflexão e metas. Tudo roda no navegador; os dados ficam no localStorage. */
"use strict";
{
const COL=['#e4572e','#f2a541','#c9a227','#d64f8a','#a0522d','#5b8c3a','#6c4ab6','#2a9d8f','#3d6fb6','#e07a5f','#8d6e63','#43aa8b'];
const KEY='colheita.roda.v1',C=380,R0=46,R=222,L=10,W=(R-R0)/L,MAX=12,MIN=3,VIEWS=['roda','reflexao','metas','checkin'];
const APP_URL=location.origin+location.pathname;
const STATUS=[['','Sem status'],['nao','Não comecei'],['andando','Andando'],['travada','Travada'],['feita','Concluída'],['largada','Deixei de lado']];
const emptyCheck=()=>({inicio:'',hora:'10:00',registros:[]});
const isDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v);
const PRAZOS=[['','Sem prazo'],['T1','1º trimestre'],['T2','2º trimestre'],['T3','3º trimestre'],['T4','4º trimestre'],['ano','Ao longo do ano']];
const MESES=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const QS=[
  ['orgulho','Do que você mais se orgulha em {ano}?','Algo que você fez, decidiu ou sustentou.'],
  ['aprendi','O que este ano te ensinou?','Sobre você, sobre trabalho, sobre as pessoas.'],
  ['naofoi','O que não saiu como você esperava?','E o que isso mostrou para você.'],
  ['pessoas','Quem marcou o seu ano, e por quê?','Quem ajudou, quem inspirou, quem chegou.'],
  ['deixar','O que você quer deixar em {ano}?','Hábitos, compromissos ou ideias que já não servem.'],
  ['levar','O que você quer levar para {prox}?','O que funcionou e merece continuar.']
];
const $=i=>document.getElementById(i);
const svg=$('wheel'),lst=$('list');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=v=>Math.max(0,Math.min(L,Math.round(+v||0)));
const uid=()=>'a'+Math.random().toString(36).slice(2,9);
const defYear=()=>{const d=new Date();return d.getMonth()<6?d.getFullYear()-1:d.getFullYear()};
const SAMPLE=[['Saúde',6,8],['Carreira',7,9],['Finanças',4,8],['Relações',7,8],['Família',8,9],['Lazer',3,7],['Crescimento',7,9],['Propósito',5,8],['Casa',6,7],['Contribuição',4,6]];
const emptyRef=()=>({resp:{},area:{},meses:Array(12).fill(''),palavra:''});
const emptyMetas=()=>({foco:null,tema:'',itens:[]});
const sid=x=>String(x??'').replace(/[^\w-]/g,'');
const sample=()=>({ano:defYear(),exemplo:true,areas:SAMPLE.map(([n,a,d],i)=>({id:uid(),nome:n,cor:COL[i],atual:a,desejado:d,nota:''})),ref:emptyRef(),metas:emptyMetas(),checkin:emptyCheck()});

function normRef(r){
  const e=emptyRef();if(!r||typeof r!=='object')return e;
  for(const [id] of QS)if(typeof r.resp?.[id]==='string')e.resp[id]=r.resp[id].slice(0,4000);
  if(r.area&&typeof r.area==='object')for(const [k,v] of Object.entries(r.area)){
    const id=k.replace(/[^\w-]/g,'');
    if(id&&v&&typeof v==='object')e.area[id]={pesou:String(v.pesou??'').slice(0,4000),seria:String(v.seria??'').slice(0,4000)};
  }
  e.meses=e.meses.map((_,i)=>String(r.meses?.[i]??'').slice(0,140));
  e.palavra=String(r.palavra??'').slice(0,40);
  return e;
}
function normMetas(m){
  const e=emptyMetas();if(!m||typeof m!=='object')return e;
  if(Array.isArray(m.foco))e.foco=m.foco.map(sid).filter(Boolean).slice(0,3);
  e.tema=String(m.tema??'').slice(0,60);
  if(Array.isArray(m.itens))e.itens=m.itens.slice(0,40).filter(g=>g&&typeof g==='object').map(g=>({id:sid(g.id)||uid(),area:sid(g.area),titulo:String(g.titulo??'').slice(0,140),porque:String(g.porque??'').slice(0,2000),passo:String(g.passo??'').slice(0,280),sinal:String(g.sinal??'').slice(0,280),prazo:PRAZOS.some(p=>p[0]===g.prazo)?g.prazo:''}));
  return e;
}
function normCheck(c){
  const e=emptyCheck();if(!c||typeof c!=='object')return e;
  if(isDate(c.inicio))e.inicio=c.inicio;
  if(typeof c.hora==='string'&&/^\d{2}:\d{2}$/.test(c.hora))e.hora=c.hora;
  if(Array.isArray(c.registros))e.registros=c.registros.slice(0,60).filter(r=>r&&isDate(r.data)).map(r=>{
    const rodas={},metas={};
    if(r.rodas&&typeof r.rodas==='object')for(const [k,v] of Object.entries(r.rodas))if(sid(k))rodas[sid(k)]=clamp(v);
    if(r.metas&&typeof r.metas==='object')for(const [k,v] of Object.entries(r.metas))if(sid(k)&&v&&typeof v==='object')metas[sid(k)]={status:STATUS.some(x=>x[0]===v.status)?v.status:'',nota:String(v.nota??'').slice(0,280)};
    return {id:sid(r.id)||uid(),data:r.data,rodas,metas,ajudou:String(r.ajudou??'').slice(0,4000),atrapalhou:String(r.atrapalhou??'').slice(0,4000),proximo:String(r.proximo??'').slice(0,4000)};
  });
  return e;
}
function norm(o){
  if(!o||!Array.isArray(o.areas)||o.areas.length<MIN)return null;
  const seen=new Set();
  return {ano:Math.round(+o.ano)||defYear(),exemplo:!!o.exemplo,areas:o.areas.slice(0,MAX).map((a,i)=>{
    let id=String(a?.id||'').replace(/[^\w-]/g,'');if(!id||seen.has(id))id=uid();seen.add(id);
    return {id,nome:String(a?.nome??'Área').slice(0,40),cor:/^#[0-9a-f]{6}$/i.test(a?.cor)?a.cor:COL[i%COL.length],atual:clamp(a?.atual),desejado:clamp(a?.desejado),nota:String(a?.nota??'').slice(0,280)};
  }),ref:normRef(o.ref),metas:normMetas(o.metas),checkin:normCheck(o.checkin)};
}
function load(){try{return norm(JSON.parse(localStorage.getItem(KEY)))}catch(e){return null}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}

let S,mode='atual',view='roda',hist=[],tt,curId=null;

function push(){const s=JSON.stringify(S);if(hist[hist.length-1]!==s)hist.push(s);if(hist.length>150)hist.shift()}
function undo(){
  const cur=JSON.stringify(S);
  while(hist.length&&hist[hist.length-1]===cur)hist.pop();
  if(!hist.length){toast('Nada para desfazer.');return}
  S=JSON.parse(hist.pop());render();save();
}
function toast(t){const m=$('msg');m.textContent=t;m.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>m.classList.remove('on'),2600)}

const pt=(r,a)=>(C+r*Math.cos(a)).toFixed(1)+' '+(C+r*Math.sin(a)).toFixed(1);
const cell=(r0,r1,a0,a1)=>`M${pt(r1,a0)}A${r1} ${r1} 0 0 1 ${pt(r1,a1)}L${pt(r0,a1)}A${r0} ${r0} 0 0 0 ${pt(r0,a0)}Z`;

function draw(el,o){
  const full=!!o.full,val=o.val||(a=>a.atual),ghost=o.ghost;
  const n=S.areas.length,step=2*Math.PI/n;let h='';
  S.areas.forEach((a,i)=>{
    const a0=-Math.PI/2+i*step,a1=a0+step,v=val(a),gv=ghost?ghost(a):0;
    for(let k=1;k<=L;k++){
      const on=k<=v,gh=!on&&k<=gv;
      h+=`<path${full?` class="c" data-i="${i}" data-k="${k}"`:''} d="${cell(R0+(k-1)*W,R0+k*W,a0,a1)}" style="${full?'':'stroke:var(--bg);stroke-width:2;'}fill:${on||gh?a.cor:'var(--cell)'};fill-opacity:${on?(0.5+k*0.05).toFixed(2):gh?0.22:1}">${full?`<title>${esc(a.nome)}: ${k}</title>`:''}</path>`;
    }
  });
  S.areas.forEach((a,i)=>{
    if(a.desejado<1)return;
    const a0=-Math.PI/2+i*step+0.05,a1=a0+step-0.1,r=R0+a.desejado*W;
    h+=`<path class="want" d="M${pt(r,a0)}A${r} ${r} 0 0 1 ${pt(r,a1)}"/>`;
  });
  if(full)S.areas.forEach((a,i)=>{
    const m=-Math.PI/2+(i+.5)*step,cs=Math.cos(m),sn=Math.sin(m);
    const anc=Math.abs(cs)<.25?'middle':cs>0?'start':'end';
    const dy=sn>.5?'.9em':sn<-.5?'-.2em':'.35em';
    h+=`<text class="lb" x="${(C+(R+16)*cs).toFixed(1)}" y="${(C+(R+16)*sn).toFixed(1)}" dy="${dy}" text-anchor="${anc}">${esc(a.nome)}</text>`;
  });
  const avg=S.areas.reduce((s,a)=>s+val(a),0)/n;
  h+=`<circle class="hub" cx="${C}" cy="${C}" r="${R0-3}"><title>Média</title></circle><text class="avg" x="${C}" y="${C}">${avg.toFixed(1).replace('.',',')}</text>`;
  el.innerHTML=h;
}

function bars(){
  const rows=S.areas.map(a=>({...a,g:a.desejado-a.atual})).sort((x,y)=>y.g-x.g);
  const top=rows[0];
  $('find').textContent=top&&top.g>0?`A maior distância está em ${top.nome||'uma área sem nome'}: de ${top.atual} para ${top.desejado}.`:'Nenhuma área está abaixo de onde você quer estar.';
  $('bars').innerHTML=rows.map(a=>`<div class="row"><span class="bn">${esc(a.nome)}</span><span class="tr" style="--c:${a.cor}"><i style="width:${a.atual*10}%"></i><b style="left:${a.desejado*10}%"></b></span><span class="bv">${a.atual} → ${a.desejado}${a.g>0?` <em>+${a.g}</em>`:''}</span></div>`).join('');
}

function list(){
  lst.innerHTML=S.areas.map(a=>`<li style="--c:${a.cor}"><span class="dot"></span><input class="nm" id="n-${a.id}" value="${esc(a.nome)}" maxlength="40" aria-label="Nome da área"><label class="la">Atual <input type="number" id="a-${a.id}" min="0" max="10" value="${a.atual}"></label><label class="lw">Quero <input type="number" id="d-${a.id}" min="0" max="10" value="${a.desejado}"></label><button class="del" id="x-${a.id}" aria-label="Remover ${esc(a.nome)}">×</button><input class="nota" id="t-${a.id}" value="${esc(a.nota)}" maxlength="280" placeholder="Por que essa nota?" aria-label="Nota sobre ${esc(a.nome)}"></li>`).join('');
  $('add').disabled=S.areas.length>=MAX;
}
function syncNums(force){
  for(const a of S.areas){
    const x=$('a-'+a.id),y=$('d-'+a.id);
    if(x&&(force||document.activeElement!==x))x.value=a.atual;
    if(y&&(force||document.activeElement!==y))y.value=a.desejado;
  }
}
function setMode(m){
  mode=m;
  $('m-atual').setAttribute('aria-pressed',m==='atual');
  $('m-desejado').setAttribute('aria-pressed',m==='desejado');
  $('mh').textContent=m==='atual'
    ?'Clique ou arraste sobre os anéis para pintar como cada área está hoje. Clicar no último anel pintado apaga um nível. A linha escura marca onde você quer estar.'
    :'Agora clique no anel até onde você quer chegar em cada área. A linha escura mostra essa meta.';
}

/* Reflexão */
const fill=q=>q.replace('{ano}',S.ano).replace('{prox}',S.ano+1);
const focusAreas=()=>S.areas.map(a=>({...a,g:a.desejado-a.atual})).filter(a=>a.g>0).sort((x,y)=>y.g-x.g).slice(0,3);
const grow=t=>{if(CSS.supports?.('field-sizing','content'))return;t.style.height='auto';t.style.height=t.scrollHeight+2+'px'};
function progress(){
  const F=focusAreas(),R=S.ref;
  const vals=[...QS.map(([id])=>R.resp[id]),...F.flatMap(a=>[R.area[a.id]?.pesou,R.area[a.id]?.seria]),R.palavra];
  const n=vals.filter(v=>v&&v.trim()).length;
  $('prog').textContent=`${n} de ${vals.length} respondidas`;
  $('pbar').style.width=(n/vals.length*100)+'%';
}
function renderRef(){
  const F=focusAreas(),R=S.ref;
  $('r-title').textContent=`Reflexão sobre ${S.ano}`;
  $('l-palavra').textContent=`Uma palavra para ${S.ano}`;
  draw($('mini'),{});
  $('focus').innerHTML=F.length?F.map(a=>{
    const ar=R.area[a.id]||{};
    return `<article class="fa" style="--c:${a.cor}"><header><span class="dot"></span><h3>${esc(a.nome)}</h3><span class="fn">${a.atual} → ${a.desejado}</span></header>${a.nota.trim()?`<p class="q-nota">Na roda você escreveu: “${esc(a.nota)}”</p>`:''}<label for="p-${a.id}">O que segurou ${esc(a.nome)} em ${a.atual}?</label><textarea id="p-${a.id}" data-k="area:${a.id}:pesou" rows="3">${esc(ar.pesou||'')}</textarea><label for="s-${a.id}">Como seria um ${a.desejado} em ${esc(a.nome)}, na prática?</label><textarea id="s-${a.id}" data-k="area:${a.id}:seria" rows="3">${esc(ar.seria||'')}</textarea></article>`;
  }).join(''):`<p class="empty">Nenhuma área ficou abaixo de onde você quer estar. Volte à <a href="#roda">roda</a> e marque, no modo “Onde quero estar”, até onde quer chegar.</p>`;
  $('qs').innerHTML=QS.map(([id,q,h])=>`<div class="q"><label for="q-${id}">${esc(fill(q))}</label><p class="qh">${esc(h)}</p><textarea id="q-${id}" data-k="resp:${id}" rows="3">${esc(R.resp[id]||'')}</textarea></div>`).join('');
  $('meses').innerHTML=MESES.map((m,i)=>`<label for="mes-${i}">${m}<input id="mes-${i}" data-k="mes:${i}" value="${esc(R.meses[i])}" maxlength="140" placeholder="Um marco do mês" autocomplete="off"></label>`).join('');
  $('palavra').value=R.palavra;
  document.querySelectorAll('#v-reflexao textarea').forEach(grow);
  progress();
}
const vr=$('v-reflexao');
vr.addEventListener('focusin',e=>{if(e.target.dataset?.k||e.target.id==='palavra')push()});
vr.addEventListener('input',e=>{
  const t=e.target,k=t.dataset.k,R=S.ref;
  if(t.id==='palavra')R.palavra=t.value;
  else if(k){
    const [kind,a,b]=k.split(':');
    if(kind==='resp')R.resp[a]=t.value;
    else if(kind==='mes')R.meses[+a]=t.value;
    else if(kind==='area'){(R.area[a]??={})[b]=t.value}
  }else return;
  if(t.tagName==='TEXTAREA')grow(t);
  progress();save();
});

/* Metas */
const pl=(n,s,p)=>`${n} ${n===1?s:p}`;
const foco=()=>{const ids=S.areas.map(a=>a.id);return(S.metas.foco??focusAreas().map(a=>a.id)).filter(id=>ids.includes(id))};
const areaOf=id=>S.areas.find(a=>a.id===id);
const prazoTxt=v=>v?PRAZOS.find(p=>p[0]===v)[1]:'';
function copy(text,ok){
  const o=$('out');
  Promise.resolve().then(()=>navigator.clipboard.writeText(text)).then(
    ()=>{o.hidden=true;toast(ok)},
    ()=>{o.hidden=false;o.value=text;o.focus();o.select();toast('Não deu para copiar direto: o texto está no rodapé.')}
  );
}
const goalHTML=g=>`<article class="goal" data-g="${g.id}"><div class="gt"><input class="gtit" id="g-${g.id}-titulo" data-f="titulo" value="${esc(g.titulo)}" maxlength="140" placeholder="Qual é a meta?" aria-label="Meta"><button class="del" data-del="${g.id}" aria-label="Remover meta">×</button></div><label for="g-${g.id}-porque">Por que importa<textarea id="g-${g.id}-porque" data-f="porque" rows="2">${esc(g.porque)}</textarea></label><div class="g2"><label for="g-${g.id}-passo">Primeiro passo<input id="g-${g.id}-passo" data-f="passo" value="${esc(g.passo)}" maxlength="280" placeholder="Algo para fazer já na primeira semana"></label><label for="g-${g.id}-sinal">Como vou saber que deu certo<input id="g-${g.id}-sinal" data-f="sinal" value="${esc(g.sinal)}" maxlength="280" placeholder="Um sinal concreto"></label><label for="g-${g.id}-prazo">Prazo<select id="g-${g.id}-prazo" data-f="prazo">${PRAZOS.map(([v,t])=>`<option value="${v}"${g.prazo===v?' selected':''}>${t}</option>`).join('')}</select></label></div></article>`;
function stats(){
  const F=foco(),gs=S.metas.itens.filter(g=>F.includes(g.area)),p=gs.filter(g=>g.passo.trim()).length;
  $('mstat').textContent=`${pl(gs.length,'meta','metas')} em ${pl(F.length,'área de foco','áreas de foco')} · ${pl(p,'com primeiro passo definido','com primeiro passo definido')}`;
}
function resumo(){
  const F=foco(),M=S.metas,R=S.ref;
  $('h-res').textContent=`Sua colheita de ${S.ano}`;
  $('res').innerHTML=`<div class="rtop"><div><span class="k">Palavra de ${S.ano}</span><strong>${esc(R.palavra.trim()||'—')}</strong></div><div><span class="k">Tema de ${S.ano+1}</span><strong>${esc(M.tema.trim()||'—')}</strong></div></div>`+
  F.map(id=>{const a=areaOf(id),gs=M.itens.filter(g=>g.area===id);
    return `<div class="ra" style="--c:${a.cor}"><h3><span class="dot"></span>${esc(a.nome)}<span>${a.atual} → ${a.desejado}</span></h3>${gs.length?`<ul>${gs.map(g=>`<li><b>${esc(g.titulo.trim()||'Meta sem título')}</b>${g.prazo?` · ${prazoTxt(g.prazo)}`:''}${g.passo.trim()?`<span class="pp">Primeiro passo: ${esc(g.passo)}</span>`:''}</li>`).join('')}</ul>`:'<p class="hint">Ainda sem metas.</p>'}</div>`}).join('');
}
function renderMetas(){
  const M=S.metas,F=foco(),prox=S.ano+1;
  $('m-title').textContent=`Metas para ${prox}`;
  $('l-tema').textContent=`Tema de ${prox}`;
  $('tema').value=M.tema;
  $('chips').innerHTML=S.areas.map(a=>`<button class="chip" data-a="${a.id}" aria-pressed="${F.includes(a.id)}" style="--c:${a.cor}"><span class="dot"></span>${esc(a.nome)}<small>${a.atual} → ${a.desejado}</small></button>`).join('');
  $('mareas').innerHTML=F.length?F.map(id=>{
    const a=areaOf(id),gs=M.itens.filter(g=>g.area===id),pr=(S.ref.area[id]?.seria||'').trim();
    return `<section class="ma" style="--c:${a.cor}"><div class="mh"><span class="dot"></span><h3>${esc(a.nome)}</h3><span class="fn">${a.atual} → ${a.desejado}</span></div>${pr?`<p class="q-nota">Na reflexão, um ${a.desejado} seria: “${esc(pr)}”</p>`:''}<div class="gl">${gs.map(goalHTML).join('')}</div><button class="addg" data-add="${id}"${gs.length>=3?' disabled':''}>${gs.length>=3?'Até 3 metas por área':`+ Meta em ${esc(a.nome)}`}</button></section>`;
  }).join(''):'<p class="empty">Escolha acima até 3 áreas de foco para criar metas.</p>';
  const sem=S.areas.filter(a=>!F.includes(a.id));
  $('fora').textContent=sem.length?`Fora do foco neste ano: ${sem.map(a=>a.nome||'sem nome').join(', ')}. Manter também é uma escolha.`:'';
  document.querySelectorAll('#v-metas textarea').forEach(grow);
  stats();resumo();
}
const vm=$('v-metas');
vm.addEventListener('focusin',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))push()});
const onField=e=>{
  const t=e.target,M=S.metas;
  if(t.id==='tema')M.tema=t.value;
  else if(t.dataset.f){const g=M.itens.find(x=>x.id===t.closest('.goal')?.dataset.g);if(!g)return;g[t.dataset.f]=t.value}
  else return;
  if(t.tagName==='TEXTAREA')grow(t);
  stats();resumo();save();
};
vm.addEventListener('input',onField);vm.addEventListener('change',onField);
vm.addEventListener('click',e=>{
  const M=S.metas,c=e.target.closest('.chip'),ad=e.target.closest('[data-add]'),dl=e.target.closest('[data-del]');
  if(c){
    const id=c.dataset.a,F=foco(),on=F.includes(id),nf=on?F.filter(x=>x!==id):[...F,id];
    if(nf.length>3){toast('Escolha até 3 áreas de foco. Menos áreas, mais chance de avançar.');return}
    push();M.foco=nf;renderMetas();save();
    if(on&&M.itens.some(g=>g.area===id))toast('As metas dessa área ficam guardadas se ela voltar ao foco.');
  }else if(ad){
    push();const g={id:uid(),area:ad.dataset.add,titulo:'',porque:'',passo:'',sinal:'',prazo:''};
    M.itens.push(g);renderMetas();save();$(`g-${g.id}-titulo`)?.focus();
  }else if(dl){
    push();M.itens=M.itens.filter(g=>g.id!==dl.dataset.del);renderMetas();save();toast('Meta removida. Desfazer traz de volta.');
  }
});
$('cp-cultivo').addEventListener('click',()=>{
  const F=foco(),M=S.metas;
  const metas=M.itens.filter(g=>F.includes(g.area)&&g.titulo.trim()).map(g=>{const a=areaOf(g.area);return{area:{nome:a.nome,atual:a.atual,desejado:a.desejado},titulo:g.titulo.trim(),porque:g.porque.trim(),primeiro_passo:g.passo.trim(),sinal_de_sucesso:g.sinal.trim(),prazo:g.prazo||null}});
  if(!metas.length){toast('Dê um título a pelo menos uma meta primeiro.');return}
  copy(JSON.stringify({formato:'colheita.metas',versao:1,ano:S.ano+1,tema:M.tema.trim(),metas},null,2),`${pl(metas.length,'meta copiada','metas copiadas')} no formato do Cultivo.`);
});
$('cp-texto').addEventListener('click',()=>{
  const F=foco(),M=S.metas,R=S.ref;let t=`# Colheita ${S.ano}\n\nPalavra de ${S.ano}: ${R.palavra.trim()||'—'}\nTema de ${S.ano+1}: ${M.tema.trim()||'—'}\n`;
  for(const id of F){const a=areaOf(id);t+=`\n## ${a.nome} (${a.atual} → ${a.desejado})\n`;
    const gs=M.itens.filter(g=>g.area===id);if(!gs.length)t+='- Ainda sem metas\n';
    for(const g of gs){t+=`- ${g.titulo.trim()||'Meta sem título'}${g.prazo?` (${prazoTxt(g.prazo)})`:''}\n`;
      if(g.porque.trim())t+=`  - Por que: ${g.porque.trim()}\n`;
      if(g.passo.trim())t+=`  - Primeiro passo: ${g.passo.trim()}\n`;
      if(g.sinal.trim())t+=`  - Sinal de sucesso: ${g.sinal.trim()}\n`;}
  }
  copy(t,'Resumo copiado.');
});

/* Check-ins */
const two=n=>String(n).padStart(2,'0');
const ymd=d=>`${d.getFullYear()}-${two(d.getMonth()+1)}-${two(d.getDate())}`;
const pd=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const fmt=(d,o)=>d.toLocaleDateString('pt-BR',o||{day:'numeric',month:'long',year:'numeric'});
const lastWd=(y,m,wd)=>{const d=new Date(y,m+1,0);d.setDate(d.getDate()-((d.getDay()-wd+7)%7));return d};
const DAYS=['SU','MO','TU','WE','TH','FR','SA'],DNOME=['domingo','segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira','sábado'];
function sched(){
  const C0=S.checkin,ini=pd(isDate(C0.inicio)?C0.inicio:ymd(lastWd(S.ano+1,2,0))),wd=ini.getDay();
  const last=ini.getDate()+7>new Date(ini.getFullYear(),ini.getMonth()+1,0).getDate();
  const datas=[0,1,2,3].map(i=>{
    const m=ini.getMonth()+3*i,y=ini.getFullYear();
    if(last)return lastWd(y,m,wd);
    const dim=new Date(y,m+1,0).getDate();return new Date(y,m,Math.min(ini.getDate(),dim));
  });
  const rule='RRULE:FREQ=MONTHLY;INTERVAL=3;COUNT=4'+(last?`;BYDAY=-1${DAYS[wd]}`:'');
  const txt=last?`Último ${DNOME[wd]} do mês, a cada 3 meses, 4 vezes.`:`Dia ${ini.getDate()}, a cada 3 meses, 4 vezes.`;
  return {ini,datas,rule,txt};
}
function evTimes(d){
  const [h,mi]=(S.checkin.hora||'10:00').split(':').map(Number);
  const a=new Date(d);a.setHours(h,mi,0,0);const b=new Date(a.getTime()+36e5);
  const f=x=>`${x.getFullYear()}${two(x.getMonth()+1)}${two(x.getDate())}T${two(x.getHours())}${two(x.getMinutes())}00`;
  return [f(a),f(b)];
}
function evText(){
  const F=foco().map(id=>areaOf(id).nome).filter(Boolean),prox=S.ano+1;
  return `Hora do check-in do Colheita: repinte a roda, atualize o status das metas e escolha o próximo passo.`+
    (S.metas.tema.trim()?`\n\nTema de ${prox}: ${S.metas.tema.trim()}`:'')+
    (F.length?`\nÁreas de foco: ${F.join(', ')}`:'')+`\n\nAbrir o Colheita: ${APP_URL}`;
}
const evTitle=()=>`Check-in do Colheita ${S.ano+1}`;
function gcalURL(){
  const {ini,rule}=sched(),[a,b]=evTimes(ini);
  const p=new URLSearchParams({action:'TEMPLATE',text:evTitle(),dates:`${a}/${b}`,details:evText(),recur:rule});
  try{p.set('ctz',Intl.DateTimeFormat().resolvedOptions().timeZone)}catch(_){}
  return 'https://calendar.google.com/calendar/render?'+p.toString();
}
function icsText(){
  const {ini,rule}=sched(),[a,b]=evTimes(ini);
  const e=t=>t.replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\n/g,'\\n');
  const fold=l=>{let o='';while(l.length>60){o+=l.slice(0,60)+'\r\n ';l=l.slice(60)}return o+l};
  const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Colheita//PT-BR','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VEVENT',`UID:${uid()}-${Date.now()}@colheita`,`DTSTAMP:${stamp}`,`DTSTART:${a}`,`DTEND:${b}`,rule,`SUMMARY:${e(evTitle())}`,`DESCRIPTION:${e(evText())}`,'BEGIN:VALARM','ACTION:DISPLAY',`DESCRIPTION:${e(evTitle())}`,'TRIGGER:-P1D','END:VALARM','END:VEVENT','END:VCALENDAR'].map(fold).join('\r\n')+'\r\n';
}
const regs=()=>[...S.checkin.registros].sort((x,y)=>x.data<y.data?-1:x.data>y.data?1:0);
const curReg=()=>S.checkin.registros.find(r=>r.id===curId);
const metasFoco=()=>{const F=foco();return S.metas.itens.filter(g=>F.includes(g.area)&&g.titulo.trim())};
function renderSched(){
  const {ini,datas,txt}=sched(),t0=today();
  $('c-ini').value=ymd(ini);$('c-hora').value=S.checkin.hora;
  const nx=datas.find(d=>d>=t0);
  $('c-dates').innerHTML=datas.map((d,i)=>`<li class="${d<t0?'past':d===nx?'nx':''}">${i===3?'Colheita · ':''}${fmt(d,{day:'numeric',month:'short',year:'numeric'})}</li>`).join('');
  if(nx){const dd=Math.round((nx-t0)/864e5);$('c-next').textContent=dd===0?'O check-in é hoje.':`Próximo check-in: ${fmt(nx)}, ${dd===1?'amanhã':`daqui a ${dd} dias`}.`}
  else $('c-next').textContent='Os check-ins deste ciclo já passaram. Hora de uma nova colheita.';
  $('c-rule').textContent=`${txt} O último é a colheita do ano, junto com a reflexão seguinte.`;
  $('gcal').href=gcalURL();
}
function renderList(){
  const R=regs(),{datas}=sched();
  $('c-list').innerHTML=R.length?R.map(r=>{
    const avg=S.areas.reduce((s,a)=>s+(r.rodas[a.id]??a.atual),0)/S.areas.length;
    const cnt={};for(const g of metasFoco()){const st=r.metas[g.id]?.status;if(st)cnt[st]=(cnt[st]||0)+1}
    const sts=STATUS.filter(([k])=>cnt[k]).map(([k,t])=>`${cnt[k]} ${t.toLowerCase()}`).join(' · ');
    return `<button class="ci" data-r="${r.id}" aria-current="${r.id===curId}"><strong>${esc(fmt(pd(r.data)))}</strong><span>Média da roda ${avg.toFixed(1).replace('.',',')}${sts?` · ${esc(sts)}`:''}</span></button>`;
  }).join(''):`<p class="empty">Nenhum check-in ainda. O primeiro está marcado para ${esc(fmt(datas[0]))}, mas dá para começar quando quiser.</p>`;
}
function drawCheck(){const r=curReg();if(r)draw($('cwheel'),{full:true,val:a=>r.rodas[a.id]??a.atual,ghost:a=>a.atual})}
function renderForm(){
  const r=curReg();$('c-form').hidden=!r;$('c-new').hidden=!!r;if(!r)return;
  $('cf-data').value=r.data;
  drawCheck();
  const gs=metasFoco();
  $('cf-metas').innerHTML=gs.length?gs.map(g=>{const a=areaOf(g.area),m=r.metas[g.id]||{};return `<div class="cmi" style="--c:${a.cor}"><span class="dot"></span><b>${esc(g.titulo)}</b><select id="cm-${g.id}" data-gid="${g.id}" data-f="status" aria-label="Status de ${esc(g.titulo)}">${STATUS.map(([v,t])=>`<option value="${v}"${(m.status||'')===v?' selected':''}>${t}</option>`).join('')}</select><input id="cn-${g.id}" data-gid="${g.id}" data-f="nota" value="${esc(m.nota||'')}" maxlength="280" placeholder="Uma linha sobre o andamento" aria-label="Nota sobre ${esc(g.titulo)}"></div>`}).join(''):'<p class="empty" style="margin:0">Nenhuma meta com título nas áreas de foco. Crie as metas na etapa <a href="#metas">Metas</a>.</p>';
  for(const k of ['ajudou','atrapalhou','proximo'])$('cf-'+k).value=r[k];
  document.querySelectorAll('#c-form textarea').forEach(grow);
}
function evol(){
  const R=regs(),F=foco(),areas=[...S.areas].sort((x,y)=>(F.includes(y.id)-F.includes(x.id)));
  const pts=[{l:'Início',v:a=>a.atual},...R.map(r=>({l:fmt(pd(r.data),{day:'numeric',month:'short'}).replace(' de ',' ').replace('.',''),v:a=>r.rodas[a.id]??a.atual}))];
  $('ev-hint').textContent=R.length?'Barras: o nível em cada momento. Linha tracejada: onde você quer chegar. Áreas de foco primeiro.':'A evolução aparece a partir do primeiro check-in. Por enquanto, só o início do ano.';
  $('evol').innerHTML=areas.map(a=>`<div class="ev" style="--c:${a.cor}"><div class="evn"><span class="dot"></span>${esc(a.nome)}${F.includes(a.id)?' · foco':''}<small>quero ${a.desejado}</small></div><div class="evb">${pts.map(p=>{const v=p.v(a);return `<span class="col"><em>${v}</em><span class="bx"><i style="height:${v*10}%"></i><b style="bottom:${a.desejado*10}%"></b></span><small>${esc(p.l)}</small></span>`}).join('')}</div></div>`).join('');
}
function renderCheck(){
  $('c-title').textContent=`Check-ins de ${S.ano+1}`;
  if(curId&&!curReg())curId=null;
  renderSched();renderList();renderForm();evol();
}
bindPaint($('cwheel'),a=>{const r=curReg();return r?(r.rodas[a.id]??a.atual):0},(a,v)=>{const r=curReg();if(r)r.rodas[a.id]=v},()=>{drawCheck();renderList();evol();save()});
const vc=$('v-checkin');
vc.addEventListener('focusin',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))push()});
const onCheck=e=>{
  const t=e.target,C0=S.checkin,r=curReg();
  if(t.id==='c-ini'){if(isDate(t.value)){C0.inicio=t.value;renderSched();renderList()}}
  else if(t.id==='c-hora'){if(/^\d{2}:\d{2}$/.test(t.value)){C0.hora=t.value;renderSched()}}
  else if(!r)return;
  else if(t.id==='cf-data'){if(isDate(t.value)){r.data=t.value;renderList();evol()}}
  else if(t.dataset.c){r[t.dataset.c]=t.value;grow(t)}
  else if(t.dataset.gid){(r.metas[t.dataset.gid]??={status:'',nota:''})[t.dataset.f]=t.value;if(t.dataset.f==='status')renderList()}
  else return;
  save();
};
vc.addEventListener('input',onCheck);vc.addEventListener('change',onCheck);
vc.addEventListener('click',e=>{
  const ci=e.target.closest('.ci');
  if(ci){curId=ci.dataset.r;renderList();renderForm();$('c-form').scrollIntoView({block:'start'});return}
  if(e.target.id==='c-new'){
    push();const last=regs().at(-1);
    const r={id:uid(),data:ymd(today()),rodas:Object.fromEntries(S.areas.map(a=>[a.id,last?.rodas[a.id]??a.atual])),metas:last?JSON.parse(JSON.stringify(last.metas)):{},ajudou:'',atrapalhou:'',proximo:''};
    S.checkin.registros.push(r);curId=r.id;save();renderList();renderForm();evol();
    $('c-form').scrollIntoView({block:'start'});return;
  }
  if(e.target.id==='cf-ok'){curId=null;renderList();renderForm();toast('Check-in salvo.');return}
  if(e.target.id==='cf-del'){push();S.checkin.registros=S.checkin.registros.filter(r=>r.id!==curId);curId=null;save();renderCheck();toast('Check-in excluído. Desfazer traz de volta.')}
});
$('ics').addEventListener('click',()=>{
  baixar(`colheita-checkins-${S.ano+1}.ics`,icsText(),'text/calendar');
  toast('Arquivo .ics baixado. Abra para importar na sua agenda.');
});
/* PDF */
let jsp=null;
function baixar(nome,data,tipo){
  const b=data instanceof Blob?data:new Blob([data],{type:tipo}),u=URL.createObjectURL(b),a=document.createElement('a');
  a.href=u;a.download=nome;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(u),5000);
}
function loadJsPDF(){
  if(window.jspdf)return Promise.resolve();
  if(jsp)return jsp;
  jsp=new Promise((res,rej)=>{const s=document.createElement('script');s.src='js/vendor/jspdf.umd.min.js';s.onload=()=>res();s.onerror=()=>{jsp=null;rej(new Error('load'))};document.head.appendChild(s)});
  return jsp;
}
const WIN='€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ';
const clean=s=>[...String(s??'').replace(/→/g,'->').replace(/\t/g,' ')].filter(c=>c==='\n'||(c.charCodeAt(0)>=32&&c.charCodeAt(0)<=255&&!(c.charCodeAt(0)>=127&&c.charCodeAt(0)<160))||WIN.includes(c)).join('').trim();
function buildPDF(){
  const {jsPDF}=window.jspdf,doc=new jsPDF({unit:'mm',format:'a4'});
  const PW=210,PH=297,M=18,CW=PW-2*M,prox=S.ano+1;let y=M;
  const INK='#24180c',MUT='#6b5a45',BAND='#f3c34b',CELL='#f1ebdf';
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const mix=(h,t)=>rgb(h).map(c=>Math.round(c*t+255*(1-t)));
  const lh=sz=>sz*0.3528*1.38;
  const font=(st,sz,col)=>{doc.setFont('helvetica',st);doc.setFontSize(sz);doc.setTextColor(...rgb(col||INK))};
  const page=()=>{doc.addPage();y=M};
  const ensure=h=>{if(y+h>PH-M-6)page()};
  function text(t,o={}){
    t=clean(t);if(!t)return;
    const sz=o.size||10.5,ind=o.indent||0;font(o.style||'normal',sz,o.color);
    for(const ln of doc.splitTextToSize(t,CW-ind)){ensure(lh(sz));doc.text(ln,M+ind,y+lh(sz)*0.75);y+=lh(sz)}
    y+=o.gap??1.6;
  }
  const h1=(t,np=true)=>{if(np&&y>M+1)page();else ensure(28);text(t,{size:24,style:'bold',gap:5})};
  const h2=t=>{ensure(22);y+=3;text(t,{size:15,style:'bold',gap:3})};
  const dot=(x,yc,c)=>{doc.setFillColor(...rgb(c));doc.circle(x,yc,1.7,'F')};
  function areaHead(a,extra){
    ensure(16);dot(M+1.7,y+2.9,a.cor);font('bold',13);doc.text(clean(a.nome)||'Área',M+5.5,y+4.4);
    if(extra){font('normal',10,MUT);doc.text(clean(extra),PW-M,y+4.4,{align:'right'})}
    y+=8.5;
  }
  const poly=(P,st,closed=true)=>{const Ls=[];for(let i=1;i<P.length;i++)Ls.push([P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]]);doc.lines(Ls,P[0][0],P[0][1],[1,1],st,closed)};
  function wheel(cx,cy,Rm){
    const n=S.areas.length,step=2*Math.PI/n,r0=Rm*R0/R,w=(Rm-r0)/L;
    const arc=(r,a0,a1)=>{const P=[];for(let s=0;s<=10;s++){const a=a0+(a1-a0)*s/10;P.push([cx+r*Math.cos(a),cy+r*Math.sin(a)])}return P};
    doc.setDrawColor(255,255,255);doc.setLineWidth(0.35);
    S.areas.forEach((a,i)=>{
      const a0=-Math.PI/2+i*step,a1=a0+step;
      for(let k=1;k<=L;k++){doc.setFillColor(...(k<=a.atual?mix(a.cor,0.5+k*0.05):rgb(CELL)));poly([...arc(r0+k*w,a0,a1),...arc(r0+(k-1)*w,a1,a0)],'FD')}
    });
    doc.setDrawColor(...rgb(INK));doc.setLineWidth(0.9);
    S.areas.forEach((a,i)=>{if(a.desejado<1)return;const a0=-Math.PI/2+i*step+0.05;poly(arc(r0+a.desejado*w,a0,a0+step-0.1),'S',false)});
    doc.setFillColor(...rgb(BAND));doc.circle(cx,cy,r0-0.5,'F');
    const avg=S.areas.reduce((s,a)=>s+a.atual,0)/n;
    font('bold',13);doc.text(avg.toFixed(1).replace('.',','),cx,cy+1.6,{align:'center'});
    S.areas.forEach((a,i)=>{
      const m=-Math.PI/2+(i+.5)*step,cs=Math.cos(m),sn=Math.sin(m);
      const al=Math.abs(cs)<.25?'center':cs>0?'left':'right';
      font('bold',9);doc.text(clean(a.nome),cx+(Rm+3)*cs,cy+(Rm+3)*sn+(sn>.5?3:sn<-.5?-0.5:1.2),{align:al});
    });
  }
  /* Capa */
  doc.setFillColor(...rgb(BAND));doc.rect(0,0,PW,118,'F');
  font('bold',13);doc.text('Colheita',M,26);
  font('bold',72);doc.text(String(S.ano),M,58);
  font('normal',13);doc.text(`Roda da vida, reflexão e metas para ${prox}`,M,70);
  [[`Palavra de ${S.ano}`,S.ref.palavra],[`Tema de ${prox}`,S.metas.tema]].forEach(([k,v],i)=>{
    const x=M+i*CW/2;font('normal',9.5,MUT);doc.text(k,x,90);
    font('bold',20);doc.text(doc.splitTextToSize(clean(v)||'—',CW/2-6).slice(0,2),x,100);
  });
  wheel(PW/2,192,58);
  font('normal',9,MUT);doc.text(`Gerado em ${fmt(new Date())}. A linha escura marca onde você quer chegar; o número no centro é a média.`,M,PH-14);
  /* Roda */
  page();h1('A roda da vida',false);
  const rows=S.areas.map(a=>({...a,g:a.desejado-a.atual})),top=[...rows].sort((x,y)=>y.g-x.g)[0];
  if(top&&top.g>0)text(`A maior distância está em ${top.nome}: de ${top.atual} para ${top.desejado}.`,{size:12,gap:5});
  for(const a of rows){
    areaHead(a,`hoje ${a.atual} · quero ${a.desejado}${a.g>0?` · distância ${a.g}`:''}`);
    doc.setFillColor(...rgb(CELL));doc.roundedRect(M+5.5,y,CW-5.5,3,1.5,1.5,'F');
    if(a.atual>0){doc.setFillColor(...rgb(a.cor));doc.roundedRect(M+5.5,y,(CW-5.5)*a.atual/10,3,1.5,1.5,'F')}
    doc.setFillColor(...rgb(INK));doc.rect(M+5.5+(CW-5.5)*a.desejado/10-0.5,y-1.2,1,5.4,'F');
    y+=6.5;
    if(a.nota.trim())text(`“${a.nota.trim()}”`,{style:'italic',color:MUT,indent:5.5,size:10});
    y+=2.5;
  }
  /* Reflexão */
  const RF=S.ref,F=focusAreas();
  h1(`Reflexão sobre ${S.ano}`);
  if(RF.palavra.trim())text(`Palavra do ano: ${RF.palavra.trim()}`,{size:13,style:'bold',gap:4});
  const qa=(q,v)=>{text(q,{style:'bold',gap:0.6});text(v&&v.trim()?v:'—',{gap:4.5,color:v&&v.trim()?INK:MUT})};
  if(F.length){
    h2('Onde a roda pedia atenção');
    for(const a of F){const ar=RF.area[a.id]||{};areaHead(a,`de ${a.atual} para ${a.desejado}`);qa(`O que segurou ${a.nome} em ${a.atual}?`,ar.pesou);qa(`Como seria um ${a.desejado} em ${a.nome}, na prática?`,ar.seria);y+=1}
  }
  h2('O ano em perguntas');
  for(const [id,q] of QS)qa(fill(q),RF.resp[id]);
  if(RF.meses.some(m=>m.trim())){h2('Mês a mês');RF.meses.forEach((m,i)=>{if(m.trim())text(`${MESES[i]}: ${m.trim()}`,{gap:1.4})})}
  /* Metas */
  const Mt=S.metas,FF=foco();
  h1(`Metas para ${prox}`);
  if(Mt.tema.trim())text(`Tema: ${Mt.tema.trim()}`,{size:13,style:'bold',gap:4});
  if(!FF.length)text('Nenhuma área de foco escolhida.',{color:MUT});
  for(const id of FF){
    const a=areaOf(id),gs=Mt.itens.filter(g=>g.area===id);
    y+=2;areaHead(a,`de ${a.atual} para ${a.desejado}`);
    if(!gs.length)text('Sem metas ainda.',{color:MUT,indent:5.5});
    for(const g of gs){
      text(g.titulo.trim()||'Meta sem título',{size:12,style:'bold',indent:5.5,gap:1});
      for(const [k,v] of [['Por que importa',g.porque],['Primeiro passo',g.passo],['Como vou saber que deu certo',g.sinal],['Prazo',prazoTxt(g.prazo)]])if(v&&v.trim())text(`${k}: ${v.trim()}`,{indent:5.5,gap:0.8});
      y+=3;
    }
  }
  const sem=S.areas.filter(a=>!FF.includes(a.id));
  if(sem.length)text(`Fora do foco: ${sem.map(a=>a.nome).join(', ')}. Manter também é uma escolha.`,{color:MUT,gap:3});
  /* Check-ins */
  const {datas,txt}=sched(),RG=regs();
  h1('Check-ins',false);
  datas.forEach((d,i)=>text(`${i===3?'Colheita: ':''}${fmt(d)}`,{style:i===3?'bold':'normal',gap:0.8}));
  text(`${txt} Horário: ${S.checkin.hora}.`,{color:MUT,gap:4});
  for(const r of RG){
    y+=2;const avg=S.areas.reduce((s,a)=>s+(r.rodas[a.id]??a.atual),0)/S.areas.length;
    text(`Check-in de ${fmt(pd(r.data))} · média da roda ${avg.toFixed(1).replace('.',',')}`,{size:12,style:'bold',gap:1.5});
    for(const g of metasFoco()){const m=r.metas[g.id];if(m&&(m.status||m.nota.trim()))text(`${g.titulo.trim()}: ${STATUS.find(s=>s[0]===m.status)?.[1]||'Sem status'}${m.nota.trim()?` — ${m.nota.trim()}`:''}`,{gap:0.8})}
    for(const [k,q] of [['ajudou','O que ajudou'],['atrapalhou','O que atrapalhou'],['proximo','Próximo passo']])if(r[k].trim())text(`${q}: ${r[k].trim()}`,{gap:0.8});
  }
  y+=8;text('Até a próxima colheita.',{size:14,style:'bold'});
  const n=doc.getNumberOfPages();
  for(let p=2;p<=n;p++){doc.setPage(p);font('normal',8.5,MUT);doc.text(`Colheita ${S.ano} · ${p}/${n}`,PW-M,PH-8,{align:'right'})}
  return doc;
}
let pdfBusy=false;
function savePDF(){
  if(pdfBusy)return;
  pdfBusy=true;toast('Montando o PDF…');
  loadJsPDF().then(()=>{baixar(`colheita-${S.ano}.pdf`,buildPDF().output('blob'));toast('PDF pronto.')})
    .catch(err=>{console.error(err);toast(err?.message==='load'?'Não deu para carregar o gerador de PDF. Tente de novo.':'Não deu para gerar o PDF.')})
    .finally(()=>{pdfBusy=false});
}
$('pdf').addEventListener('click',savePDF);$('pdf2').addEventListener('click',savePDF);


/* Navegação */
function route(){
  const h=location.hash.slice(1);
  view=VIEWS.includes(h)?h:'roda';
  for(const v of VIEWS){
    $('v-'+v).hidden=v!==view;
    if(v===view)$('t-'+v).setAttribute('aria-current','page');else $('t-'+v).removeAttribute('aria-current');
  }
  $('clear').textContent={roda:'Limpar roda',reflexao:'Limpar reflexão',metas:'Limpar metas',checkin:'Limpar check-ins'}[view];
  if(view==='reflexao')renderRef();
  if(view==='metas')renderMetas();
  if(view==='checkin')renderCheck();
}
addEventListener('hashchange',()=>{route();scrollTo(0,0)});

function render(){
  $('ano').value=S.ano;
  setMode(mode);draw(svg,{full:true});bars();list();
  $('sample').hidden=!S.exemplo;
  if(view==='reflexao')renderRef();
  if(view==='metas')renderMetas();
  if(view==='checkin')renderCheck();
}
function commit(rebuild){
  S.exemplo=false;$('sample').hidden=true;
  draw(svg,{full:true});bars();
  if(rebuild)list();else syncNums();
  save();
}

function bindPaint(el,get,set,after){
  let on=false;
  const at=(t,first)=>{
    if(!t||!t.dataset||t.dataset.k===undefined||t.ownerSVGElement!==el)return;
    const a=S.areas[+t.dataset.i],k=+t.dataset.k;if(!a)return;
    const cur=get(a),v=first&&cur===k?k-1:k;
    if(cur===v)return;
    set(a,v);after();
  };
  el.addEventListener('pointerdown',e=>{
    if(e.target.dataset?.k===undefined)return;
    e.preventDefault();push();on=true;
    try{el.setPointerCapture(e.pointerId)}catch(_){}
    at(e.target,true);
  });
  el.addEventListener('pointermove',e=>{if(on)at(document.elementFromPoint(e.clientX,e.clientY),false)});
  const st=()=>{on=false};
  el.addEventListener('pointerup',st);el.addEventListener('pointercancel',st);
}
bindPaint(svg,a=>a[mode],(a,v)=>{a[mode]=v},()=>commit());

lst.addEventListener('focusin',e=>{if(e.target.tagName==='INPUT')push()});
lst.addEventListener('input',e=>{
  const t=e.target,parts=t.id.split('-'),p=parts.shift(),id=parts.join('-'),a=S.areas.find(x=>x.id===id);
  if(!a)return;
  if(p==='n')a.nome=t.value;
  else if(p==='t')a.nota=t.value;
  else if(p==='a'||p==='d'){if(t.value==='')return;a[p==='a'?'atual':'desejado']=clamp(t.value)}
  commit();
});
lst.addEventListener('change',()=>syncNums(true));
lst.addEventListener('click',e=>{
  const b=e.target.closest('.del');if(!b)return;
  if(S.areas.length<=MIN){toast('A roda precisa de pelo menos 3 áreas.');return}
  push();S.areas=S.areas.filter(x=>'x-'+x.id!==b.id);commit(true);
  toast('Área removida. Desfazer traz de volta.');
});

$('add').addEventListener('click',()=>{
  if(S.areas.length>=MAX)return;
  push();
  const cor=COL.find(c=>!S.areas.some(a=>a.cor===c))||COL[S.areas.length%COL.length],id=uid();
  S.areas.push({id,nome:'Nova área',cor,atual:0,desejado:0,nota:''});
  commit(true);
  const f=$('n-'+id);if(f){f.focus();f.select()}
});
$('m-atual').addEventListener('click',()=>setMode('atual'));
$('m-desejado').addEventListener('click',()=>setMode('desejado'));
$('undo').addEventListener('click',undo);
$('clear').addEventListener('click',()=>{
  push();
  if(view==='reflexao'){S.ref=emptyRef();renderRef();save();toast('Reflexão limpa. Desfazer traz de volta.');return}
  if(view==='metas'){S.metas=emptyMetas();renderMetas();save();toast('Metas limpas. Desfazer traz de volta.');return}
  if(view==='checkin'){S.checkin.registros=[];curId=null;renderCheck();save();toast('Check-ins apagados. Desfazer traz de volta.');return}
  for(const a of S.areas){a.atual=0;a.desejado=0;a.nota=''}
  setMode('atual');commit(true);
  toast('Roda limpa. Agora é a sua vez.');
});
$('ano').addEventListener('focus',push);
$('ano').addEventListener('input',e=>{
  const v=Math.round(+e.target.value);
  if(v>=2000&&v<=2100){S.ano=v;save();if(view==='reflexao')renderRef();if(view==='metas')renderMetas();if(view==='checkin')renderCheck()}
});
$('exp').addEventListener('click',()=>{
  copy(JSON.stringify({app:'colheita',versao:3,...S},null,2),'JSON copiado.');
});
$('imp').addEventListener('change',e=>{
  const f=e.target.files?.[0];e.target.value='';if(!f)return;
  f.text().then(t=>{
    const o=norm(JSON.parse(t));if(!o)throw new Error('formato');
    push();S=o;S.exemplo=false;render();save();toast('Dados importados.');
  }).catch(()=>toast('Esse arquivo não parece um JSON do Colheita.'));
});
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&e.key.toLowerCase()==='z'){
    const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;
    e.preventDefault();undo();
  }
});

S=load()||sample();
route();render();
}
