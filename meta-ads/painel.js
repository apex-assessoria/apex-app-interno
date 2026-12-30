/* TELAS: desenha o painel a partir de calc() (contas.js) e da leitura pronta do período (LT). Não sabe de onde os dados vêm. */
(()=>{
const $=i=>document.getElementById(i),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const IC={lapis:'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',pausa:'M8 5v14M16 5v14',soma:'M12 5v14M5 12h14',insta:'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM17 7h.01',casa:'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z',hoje:'M13 3L5 14h6l-1 7 8-11h-6z',camp:'M4 10v4h3l8 5V5L7 10zM18.5 9a4 4 0 0 1 0 6',cria:'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 4M15.5 9h.01',pub:'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.500 3-6 6.500-6s6.500 2.500 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .8 3.500 2.800 3.500 5.500',hora:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.500 2',sino:'M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 21h4',lupa:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l4.500 4.500',copia:'M9 9h11v11H9zM5 15H4V4h11v1',olho:'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',atual:'M20 11a8 8 0 1 0-1 5M20 5v6h-6',tema:'M20 14.5A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z',mais:'M5 7h14M5 12h14M5 17h14',x:'M6 6l12 12M18 6L6 18',ok:'M5 13l4 4L19 7',baixo:'M6 9l6 6 6-6',dir:'M9 6l6 6-6 6',esq:'M15 6l-6 6 6 6',info:'M12 11v6M12 7.500h.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',cart:'M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l12-4v4M17 13.500h.01',cmp:'M4 5h6v14H4zM14 5h6v14h-6z',play:'M8 5l11 7-11 7z'};
const ic=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
let D,dias=14,met='conversas',filtro='',ordem='gasto',ate=0,LG=[],oculto=false,recarga=0,LT=null,LE='',diaSel=-1,pedido=0,rota='',comp=null,mHoje='cliques',mPub='conversas',mHora='conversas',G=null,ultimo=null;
const nf=(v,d=0)=>isFinite(v)?v.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d}):'0';
const rs=v=>oculto?'R$\u00a0••••':isFinite(v)?'R$\u00a0'+nf(v,2):'sem dados';
const pl=(n,a,b)=>nf(n)+' '+(Math.round(n)==1?a:b),q=(a,b)=>b?a/b:NaN;
const dt=s=>{const[a,m,d]=s.split('-');return new Date(a,m-1,d)};
const dc=d=>d.toLocaleDateString('pt-BR',{day:'numeric',month:'short'}).replace('.','').replace(' de ',' ');
const K=[ // boa: 1 subir é bom, -1 cair é bom, 0 neutro
 {k:'gasto',n:'Investido',d:'total em anúncios',f:rs,v:m=>m.gasto,boa:0},
 {k:'conversas',n:'Conversas',d:'iniciadas no WhatsApp',f:v=>nf(v),v:m=>m.conversas,boa:1},
 {k:'cpr',n:'Custo por conversa',d:'só campanhas de conversa',f:rs,v:m=>q(m.gasto_conv,m.conversas),boa:-1},
 {k:'ctr',n:'CTR',d:'de quem viu, quantos clicaram',f:v=>nf(v,2)+'%',v:m=>q(m.cliques,m.impressoes)*100,boa:1},
 {k:'cpm',n:'CPM',d:'custo de mil exibições',f:rs,v:m=>q(m.gasto,m.impressoes)*1000,boa:-1},
 {k:'cpc',n:'CPC',d:'custo de cada clique',f:rs,v:m=>q(m.gasto,m.cliques),boa:-1},
 {k:'alcance',n:'Alcance',d:'pessoas que viram',f:v=>SEM(v),v:m=>m.alcance,boa:1},
 {k:'freq',n:'Frequência',d:'vezes que cada um viu',f:v=>isFinite(v)?nf(v,2):'indisponível',v:m=>q(m.impressoes,m.alcance),boa:0}];
const kp=k=>K.find(x=>x.k==k),val=(k,m)=>{const v=kp(k).v(m);return isFinite(v)||k=='alcance'||k=='freq'?kp(k).f(v):'nenhuma'};
const delta=(x,a,b)=>{const p=(x.v(a)/x.v(b)-1)*100;if(!isFinite(p))return'<em class="dl">sem comparação</em>';if(Math.abs(p)<.5)return'<em class="dl">estável</em>';return`<em class="dl ${!x.boa?'':p*x.boa>0?'b':'r'}">${p>0?'▲':'▼'} ${nf(Math.abs(p))}%</em>`};
const orc=()=>D.campanhas.reduce((s,c)=>s+c.orcamento,0);
const arte=(a,x='')=>`<span class="arte">${pv(a)}${a.imagem?`<img data-foto="${E(a.imagem)}" alt="">`:''}${a.video?`<span class="tri" aria-hidden="true">${ic('play')}</span>`:''}${x}</span>`;
const camp=a=>D.campanhas.find(c=>c.id==a.campanha),ehConv=a=>camp(a).tipo=='conversas';
const seg=(id,at,l,r)=>`<div class="seg" id="${id}" role="group" aria-label="${r}">${l.map(z=>`<button data-v="${z[0]}" aria-pressed="${z[0]==at}">${z[1]}</button>`).join('')}</div>`;
const mm=l=>`<span class="mm">${l.map(z=>`<span>${z[0]}<b>${z[1]}</b></span>`).join('')}</span>`;
const fala=t=>{const a=$('aviso');a.textContent=t;a.hidden=false;clearTimeout(fala.t);fala.t=setTimeout(()=>a.hidden=true,2600)};

/* leitura do período: textos prontos, mostrados como chegam */
const TX=t=>{const h=E(t);return oculto?h.replace(/R\$[\s\u00a0]?[\d.]+(,\d+)?/g,'R$\u00a0••••'):h};
const ab=o=>!o?'':o.detalhe&&LT?.detalhes?.[o.detalhe]?`data-det="${E(o.detalhe)}"`:o.anuncio&&D.anuncios.some(a=>a.id==o.anuncio)?`data-ad="${E(o.anuncio)}"`:o.campanha&&D.campanhas.some(c=>c.id==o.campanha)?`data-ca="${E(o.campanha)}"`:T[o.tela]?`data-ir="${E(o.tela)}"`:'';
const IA={saldo:'cart',hora:'hora',hoje:'hoje',criativo:'cria',instagram:'insta',publico:'pub',ok:'ok',info:'info'},avisos=()=>{const L=LT?.avisos||[],z=LT?.avisos&&semPost();return z?[...L.filter(a=>a.tipo=='agir'),z,...L.filter(a=>a.tipo!='agir'&&!(a.icone=='instagram'&&/sem (post|publica)/i.test(a.titulo)))]:L},nAgir=()=>avisos().filter(a=>a.tipo=='agir').length;
const espera=()=>LE=='lendo'?'<p class="p q lendo">Lendo este período</p>':LE=='erro'?'<p class="p q">Não deu para ler esta parte agora.</p><p><button class="bt" data-reler>Tentar de novo</button></p>':`<p class="p q">${BASE.exemplo?'No exemplo, esta parte só aparece nos períodos prontos do menu.':'Indisponível neste período.'}</p>`;
const av=a=>`<button class="av ${/^(agir|saber|bom)$/.test(a.tipo)?a.tipo:'saber'}" ${ab(a.abre)}><span>${ic(IA[a.icone]||'info')}</span><b>${TX(a.titulo)}</b><p>${TX(a.texto)}</p></button>`;
const cartao=(a,top,rot)=>{const c=ehConv(a),l=[...(c?[['Conversas',nf(a.m.conversas)],['Por conversa',val('cpr',a.m)]]:[['Alcance',nf(a.m.alcance)],['CPM',val('cpm',a.m)]]),['CTR',val('ctr',a.m)],['Gasto',rs(a.m.gasto)]];
  return`<button class="ad${top?' top':''}" data-ad="${E(a.id)}" ${comp?`aria-pressed="${comp.includes(a.id)}"`:''}><span class="et${top?' o':''}">${rot||E(a.formato)}</span><span class="ck">${ic('ok')}</span>${arte(a)}<h3>${E(a.nome)}</h3>${D.anuncios.some(z=>z.id!=a.id&&z.nome==a.nome&&z.m.impressoes>0)?`<small class="q">${E(camp(a).conjuntos.find(z=>z.id==a.conjunto)?.nome||camp(a).nome)}</small>`:''}${vd(a)}${top?mm(l):`<span>${l.map(z=>`<span class="r">${z[0]} <b>${z[1]}</b></span>`).join('')}</span>`}</button>`};

/* gráfico de linha */
function grafico(anima){
  const s=$('svg');if(!s||!D)return;const W=s.clientWidth,H=s.clientHeight,x=kp(met);if(!W)return;
  $('gNome').textContent=x.n+' por dia';
  const lim=v=>isFinite(v)?v:0,A=D.diario.map(d=>lim(x.v(d))),B=D.anterior.map(d=>lim(x.v(d))),mx=Math.max(...A,...B,.01),e=10**Math.floor(Math.log10(mx/3)),st=[1,2,2.5,5,10].map(z=>z*e).find(z=>mx/z<=4),top=Math.ceil(mx/st)*st,rr=x.f==rs;
  const tk=v=>rr&&oculto?'••':(rr?'R$ ':'')+v.toLocaleString('pt-BR',{maximumFractionDigits:2})+(x.k=='ctr'?'%':'');
  const L=56,R=10,To=12,Bo=28,n=A.length,X=i=>L+(W-L-R)*(n>1?i/(n-1):.5),Y=v=>To+(H-To-Bo)*(1-v/top);
  let o='<defs><linearGradient id="deg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--traco)" stop-opacity=".34"/><stop offset="1" stop-color="var(--traco)" stop-opacity="0"/></linearGradient></defs>';
  for(let v=0;v<=top+st/9;v+=st)o+=`<path d="M${L} ${Y(v)}H${W-R}" stroke="var(--linha)"/><text x="${L-10}" y="${Y(v)+4}" text-anchor="end">${tk(v)}</text>`;
  const p=l=>l.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join(''),pas=Math.ceil(n/Math.max(2,Math.floor((W-L)/76)));
  for(let i=n-1;i>=0;i-=pas)o+=`<text x="${X(i)}" y="${H-6}" text-anchor="${i==n-1?'end':'middle'}">${dc(dt(D.diario[i].data))}</text>`;
  o+=`<path d="${p(A)}L${X(n-1)} ${Y(0)}L${X(0)} ${Y(0)}Z" fill="url(#deg)"/><path d="${p(B)}" fill="none" stroke="var(--antes)" stroke-width="2" stroke-dasharray="5 5"/><path ${anima?'class="risco" pathLength="1"':''} d="${p(A)}" fill="none" stroke="var(--traco)" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/><g id="mira"></g>`;
  s.innerHTML=o;G={A,B,X,Y,n,W,x,y0:H-Bo,To,i:diaSel<0?n-1:diaSel};pousa();
}
const bola=(i,r)=>`<circle cx="${G.X(i)}" cy="${G.Y(G.A[i])}" r="${r}" fill="var(--traco)" stroke="var(--placa)" stroke-width="3"/>`;
function pousa(){if(!$('svg')||!G)return;$('dica').hidden=true;const i=diaSel<0?G.n-1:diaSel;$('mira').innerHTML=(diaSel<0?'':`<path d="M${G.X(i)} ${G.To}V${G.y0}" stroke="var(--tinta)" stroke-width="2"/>`)+bola(i,7)}
function mira(i){G.i=i=Math.max(0,Math.min(G.n-1,i));$('mira').innerHTML=`<path d="M${G.X(i)} ${G.To}V${G.y0}" stroke="var(--tinta)"/>${G.B.length?`<circle cx="${G.X(i)}" cy="${G.Y(G.B[i])}" r="4" fill="var(--antes)"/>`:""}`+bola(i,8);
  const d=$('dica');d.hidden=false;d.innerHTML=`${dc(dt(D.diario[i].data))}<b>${G.x.f(G.A[i])}</b>${G.B.length?`antes: ${G.x.f(G.B[i])}`:'sem comparação'}`;const w=d.offsetWidth;d.style.left=(G.X(i)+14+w>G.W?G.X(i)-w-14:G.X(i)+14)+'px'}
function dia(){
  const c=$('dia');c.hidden=diaSel<0;if(diaSel<0)return;const d=D.diario[diaSel],s=dt(d.data).toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});
  c.innerHTML=`<header><h3>${s[0].toUpperCase()+s.slice(1)}</h3><button class="ic" id="fDia" aria-label="Fechar o dia">${ic('x')}</button></header><ul>${D.campanhas.map(k=>{const m=d.campanhas?.[k.id]||{gasto:0,conversas:0,cliques:0};return`<li><span>${E(k.nome)}</span><b>${rs(m.gasto)}</b><b>${k.tipo=='conversas'?pl(m.conversas,'conversa','conversas'):pl(m.cliques,'clique','cliques')}</b></li>`}).join('')}</ul>`;
}
/* próximos dias com verba: um quadro por dia, a partir de amanhã, cheio enquanto o saldo cobre */
const folha=(n,dias,base=dias)=>Array.from({length:n},(_,i)=>{const d=new Date(iso2(BASE.hoje)+(i+1)*DIA),c=Math.max(0,Math.min(1,dias-i)),b=Math.max(0,Math.min(1,base-i));return`<span class="${b>.05?'tem':c>.05?'mais_':''}" style="--c:${(b>.05?b:c)*100}%"><small>${'DSTQQSS'[d.getUTCDay()]}</small><b>${d.getUTCDate()}</b></span>`}).join('');
function tanque(){
  const l=LT.saldo.recargas,z=l[recarga]||l[0],r=$('recarga');
  $('tanque').innerHTML=folha(28,z.dias,l[0].dias);
  $('rVal').textContent=recarga?'+ '+rs0(z.valor):'arraste';r.style.setProperty('--v',recarga/r.max*100+'%');r.setAttribute('aria-valuetext',rs0(z.valor));$('sim').innerHTML=TX(z.texto);
}
/* cartão de número do período: valor, barra com a marca do período anterior e uma linha de leitura */
function cartaoN(k){
  const a=D.resumo.atual,b=D.resumo.anterior,z=kp(k),x=z.v(a),y=z.v(b),mx=Math.max(isFinite(x)?x:0,isFinite(y)?y:0),w=v=>mx&&isFinite(v)?v/mx*96:0;
  return`<button data-met="${k}" aria-pressed="${k==met}"><span>${z.n}</span><b class="n" data-c="${k}">${val(k,a)}</b><i class="reg"><i style="--w:${w(x)}%"></i>${isFinite(y)?`<u style="--m:${w(y)}%"></u>`:''}</i>${delta(z,a,b)}<small class="q">${isFinite(y)?'antes: '+z.f(y):z.d}</small></button>`;
}
/* dia sem anúncio no ar: vale a lista da API; sem ela, dia sem gasto */
const parado=(d,g)=>BASE.parados?BASE.parados.includes(d):!(g>0);
/* números de um dia fechado e médias que não mudam com o período escolhido */
const DSL=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'],conv=i=>BASE.conta[i]?.[3]||0;
function semana(){ // média de conversas por dia da semana, nos últimos 28 dias fechados
  const de=Math.max(0,HJ-28),l=Array.from({length:7},()=>[0,0]);for(let i=de;i<HJ;i++){const d=dt(isoD(i)).getDay();l[d][0]+=conv(i);l[d][1]++}
  const m=[1,2,3,4,5,6,0].filter(d=>l[d][1]).map(d=>({d,v:l[d][0]/l[d][1]}));return m.length<7||!m.some(z=>z.v>0)?null:{m,n:HJ-de,alto:m.reduce((p,z)=>z.v>p.v?z:p),baixo:m.reduce((p,z)=>z.v<p.v?z:p)};
}
function heroi(){
  const i=HJ-1;if(i<0)return'';const v=BASE.conta[i],d=dt(isoD(i)),de=Math.max(0,i-14),nd=i-de,md=nd?Array.from({length:nd},(_,k)=>conv(de+k)).reduce((p,z)=>p+z,0)/nd:0,df=md?(v[3]/md-1)*100:NaN,S=LT?.saldo,h=BASE.conta[HJ],o=orc();
  const mel=D.diario.reduce((p,z)=>z.conversas>(p?.conversas||0)?z:p,null),sem=D.diario.filter(z=>z.data<BASE.hoje&&parado(z.data,z.gasto)).length,dd=dt(mel?.data||'2000-01-01');
  return`<section class="heroi"><p class="on"><i></i>Ontem, ${DSL[d.getDay()].toLowerCase()}, ${dc(d)}</p><div class="gigante"><b class="n">${nf(v[3])}</b><span>${v[3]==1?'conversa':'conversas'}<br>no WhatsApp</span></div>
  <p class="cmpr">${isFinite(df)?`<em class="${Math.abs(df)<.5?'':df>0?'b':'r'}">${Math.abs(df)<.5?'na média':`${nf(Math.abs(df))}% ${df>0?'acima':'abaixo'} da média`}</em> normal: <b>${nf(md,md<10?1:0)} por dia</b>`:''}</p>
  <div class="dupla"><a href="#hoje"><span>Hoje, até ${BASE.lido.slice(11,13)}h${BASE.lido.slice(14,16)}</span><b class="n">${pl(h[3],'conversa','conversas')}</b><small>${h[0]<100?rs(h[0]):rs0(h[0])}${o?` de ${rs0(o)}`:''} gastos</small>${o?`<i class="reg"><i style="--w:${Math.min(100,h[0]/o*100)}%"></i></i>`:''}</a><a class="so-comp" href="#campanhas"><span>Cada conversa de ontem</span><b class="n">${v[3]?rs(v[0]/v[3]):'nenhuma'}</b><small>gasto do dia dividido pelas conversas</small></a><a class="so-cel" href="#avisos"><span>${S?TX(S.titulo):'Saldo'}</span><b class="n">${S?rs0(S.valor):LE=='lendo'?'lendo':'indisponível'}</b>${S?`<em>${TX(S.curto)}</em>`:''}</a></div>
  <dl>${[['Gasto de ontem',rs(v[0])],['Melhor dia do período',mel?`${DSL[dd.getDay()].slice(0,3).toLowerCase()} ${dc(dd)}, ${nf(mel.conversas)}`:'nenhum'],['Dias sem anúncio no período',sem?nf(sem):'nenhum']].map(z=>`<div><dt>${z[0]}</dt><dd>${z[1]}</dd></div>`).join('')}</dl></section>`;
}
/* últimas atualizações da conta: pedidas uma vez; sem elas, o bloco não aparece. Na Visão geral, só com mudança nos últimos 7 dias; em Campanhas, sempre */
let AT=null;
const IU={verba:'cart',pausou:'pausa',ativou:'play',criou:'soma',editou:'lapis',publico:'pub'},quemU=z=>z.quem||{meta:'Meta',integracao:'Integração'}[z.origem]||'Equipe';
const diaU=s=>{const n=HJ-Math.round((Date.parse(s.slice(0,10))-Date.parse(BASE.inicio))/864e5);return n==0?'Hoje':n==1?'Ontem':n>1&&n<7?DSL[dt(s.slice(0,10)).getDay()]+', '+dc(dt(s.slice(0,10))):dc(dt(s.slice(0,10)))};
const itemU=(z,d)=>{const l=ab(z.abre),g=l?'button':'div',n=quemU(z);return`<${g} class="atu" ${l}><span class="quem${z.quem?'':' s'}">${z.quem?E(n[0].toUpperCase()):ic(IU[z.tipo]||'lapis')}${z.quem?`<i>${ic(IU[z.tipo]||'lapis')}</i>`:''}</span><small><b>${E(n)}</b>, ${d?diaU(z.em).toLowerCase()+' às ':''}${z.em.slice(11,13)}h${z.em.slice(14,16)}</small><b>${TX(z.titulo)}</b>${z.campanha?`<p class="cam">${ic('camp')}<span>${TX(z.campanha)}</span></p>`:''}${z.onde&&z.onde!=z.campanha?`<p>${TX(z.onde)}</p>`:''}${z.depois?`<p class="ade">${z.antes?`<s>${TX(z.antes)}</s><span>para</span>`:''}<em>${TX(z.depois)}</em></p>`:''}</${g}>`};
function atu(){
  const e=$('atu'),L=AT?.itens||[];if(!e)return;
  const lim=isoD(Math.max(0,HJ-6)),n=L.filter(z=>z.em.slice(0,10)>=lim).length;e.hidden=!L.length||(rota=='visao'&&!n);if(e.hidden)return;
  e.innerHTML=`<div class="tit"><div><h2>Últimas atualizações</h2><p class="p q">${n?`${pl(n,'mudança','mudanças')} na conta nos últimos 7 dias`:`A mais recente foi em ${dc(dt(L[0].em.slice(0,10)))}`}</p></div>${L.length>4?'<button class="lk" data-atu>Ver todas</button>':''}</div><div class="atus">${L.slice(0,4).map(z=>itemU(z,1)).join('')}</div>`;
}
function todasU(){
  const g=[];AT.itens.forEach(z=>{const d=z.em.slice(0,10);if(g.at(-1)?.d!=d)g.push({d,l:[]});g.at(-1).l.push(z)});
  gaveta(topo('Últimas atualizações')+`<div class="jc">${g.map(z=>`<section class="diau"><h3>${diaU(z.d)}</h3>${z.l.map(y=>itemU(y)).join('')}</section>`).join('')}${AT.desde?`<small class="q">Mudanças feitas na conta de anúncios desde ${dc(dt(AT.desde))}.</small>`:''}</div>`);
}

/* como a Meta conta o resultado da campanha: frases prontas da API; a que não veio não aparece */
const medicao=c=>{const L=['Prazo','Na prática','Origem'].map((n,i)=>[n,c.medicao[i]]).filter(z=>z[1]);return L.length?`<aside class="medi"><h3>Como a Meta conta o resultado</h3>${L.map(z=>`<p><small>${z[0]}</small>${TX(z[1])}</p>`).join('')}</aside>`:''};

/* API de Conversões: sem o campo na API não aparece; leitura que falhou nunca vira "não tem" */
const capi=()=>{const z={tem:['b','Tem','Nos últimos 7 dias, a Meta recebeu informações por ela.'],nao_tem:['','Não tem','Nos últimos 7 dias, nada chegou por ela. As conversas deste painel são contadas mesmo assim.'],nao_lido:['','Não foi possível verificar','A leitura desta informação falhou. O resto do painel não muda.']}[BASE.capi];return z?`<section class="placa g1 capi"><div><h2>API de Conversões (CAPI)</h2><b class="${z[0]}">${z[1]}</b></div><p>É uma ligação direta entre o sistema da empresa e a Meta, que pode avisar, por exemplo, quais contatos viraram venda. ${z[2]}</p></section>`:''};

/* frases curtas de leitura: só contam o que os números mostram */
function frases(W){
  const a=D.resumo.atual,b=D.resumo.anterior,p=(x,y)=>(x/y-1)*100,L=[],c=p(a.conversas,b.conversas),u=p(kp('cpr').v(a),kp('cpr').v(b));
  if(isFinite(c))L.push(['camp',Math.abs(c)<.5?'Conversas <b>no mesmo ritmo</b> do período anterior':`Conversas <b>${nf(Math.abs(c))}% ${c>0?'acima':'abaixo'}</b> do período anterior`]);
  if(isFinite(u))L.push(['cart',Math.abs(u)<.5?'Cada conversa custa <b>o mesmo</b> que antes':`Cada conversa ficou <b>${nf(Math.abs(u))}% mais ${u<0?'barata':'cara'}</b>`]);
  if(W)L.push(['hora',`<b>${DSL[W.alto.d]}</b> é o melhor dia (média ${nf(W.alto.v,1)}) e <b>${DSL[W.baixo.d].toLowerCase()}</b> o mais fraco (${nf(W.baixo.v,1)})`]);
  return L.map(z=>`<p>${ic(z[0])}<span>${z[1]}</span></p>`).join('');
}

/* rosca: para onde foi o dinheiro */
const CORES=['var(--traco)','var(--dois)','var(--tinta)','var(--antes)'];
function rosca(){
  const t=D.resumo.atual.gasto,C=[...D.campanhas].filter(c=>c.m.gasto>0).sort((a,b)=>b.m.gasto-a.m.gasto),L=C.slice(0,C.length>4?3:4).map((c,i)=>({n:c.nome,g:c.m.gasto,c:c.m.conversas,id:c.id,cor:CORES[i]})),o=C.slice(L.length);
  if(o.length)L.push({n:pl(o.length,'outra campanha','outras campanhas'),g:o.reduce((z,c)=>z+c.m.gasto,0),c:o.reduce((z,c)=>z+c.m.conversas,0),cor:CORES[3]});
  if(D.fora.campanhas>.5)L.push({n:'Campanhas já pausadas',g:D.fora.campanhas,c:D.fora.conv,cor:'var(--linha)'});
  let ac=0;const f=L.map(z=>{const p=q(z.g,t)*100,d=`<circle cx="60" cy="60" r="48" pathLength="100" stroke="${z.cor}" stroke-dasharray="${Math.max(0,p-(L.length>1?1.2:0))} 200" stroke-dashoffset="${-ac}"/>`;ac+=p;return d}).join('');
  return`<section class="placa"><div class="tit"><h2>Para onde foi o dinheiro</h2><a href="#campanhas">Ver todas</a></div>${L.length?`<div class="rosca"><div><svg viewBox="0 0 120 120" role="img" aria-label="${L.map(z=>`${E(z.n)}: ${nf(q(z.g,t)*100)}%`).join(', ')}"><g transform="rotate(-90 60 60)">${f}</g></svg><span><small class="q">Investido</small><b class="n">${oculto?rs(t):rs0(t)}</b></span></div><ul>${L.map(z=>`<li><button ${z.id?`data-ca="${E(z.id)}"`:'data-ir="campanhas"'}><i style="background:${z.cor}"></i><span>${E(z.n)}<small class="q">${z.c?rs(z.g/z.c)+' por conversa':'sem conversas'}</small></span><b class="n">${nf(q(z.g,t)*100)}%</b></button></li>`).join('')}</ul></div>`:'<p class="q">Não houve gasto neste período.</p>'}</section>`;
}
/* funil: do anúncio à conversa. As larguras são só o desenho do funil, os números é que contam */
function funil(){
  const a=D.resumo.atual,cada=(x,y)=>y?Math.max(1,Math.round(x/y)):0,k1=cada(a.impressoes,a.cliques),k2=cada(a.cliques,a.conversas);
  return`<section class="placa"><div class="tit"><h2>Do anúncio à conversa</h2></div><div class="funil"><div><b class="n">${nf(a.impressoes)}</b><span>vezes o anúncio apareceu</span></div><p>${k1?`a cada ${pl(k1,'vez','vezes')}, 1 clique`:'nenhum clique ainda'}</p><div><b class="n">${nf(a.cliques)}</b><span>${Math.round(a.cliques)==1?'clique':'cliques'} no anúncio</span></div><p>${k2?`a cada ${pl(k2,'clique','cliques')}, 1 conversa`:'nenhuma conversa ainda'}</p><div><b class="n">${nf(a.conversas)}</b><span>${Math.round(a.conversas)==1?'conversa':'conversas'} no WhatsApp</span></div></div><small class="q">A venda acontece depois, no atendimento, e não aparece aqui.</small></section>`;
}
/* vigia de verba: saldo, gasto de cada dia e até quando dura */
function vigia(){
  const S=LT?.saldo,rc=S?.recargas?.length>1;recarga=rc?Math.min(recarga,S.recargas.length-1):0;
  const de=Math.max(0,HJ-14),l=BASE.conta.slice(de,HJ).map((v,i)=>({d:dt(isoD(de+i)),g:v[0],p:parado(isoD(de+i),v[0])})),mx=Math.max(...l.map(z=>z.g),orc(),1),com=l.filter(z=>!z.p),md=q(com.reduce((t,z)=>t+z.g,0),com.length),sem=l.length-com.length;
  return`<div class="g vig"><section class="sal ouro"><h2>${S?TX(S.titulo):'Saldo'}</h2>${S?`<div class="n">${rs0(S.valor)}</div><p class="ate">${TX(S.texto)}</p>${rc?`<div class="folha" id="tanque" role="img" aria-label="O saldo cobre cerca de ${nf(S.dias,1)} dos próximos 28 dias"></div><label for="recarga">E se eu recarregar? <b id="rVal"></b></label><input type="range" id="recarga" min="0" max="${S.recargas.length-1}" step="1" value="${recarga}"><p class="sim" id="sim"></p>`:`<div class="folha">${folha(28,S.dias)}</div>`}${S.nota?`<button class="p lkp" ${ab(S.abre)}>${TX(S.nota)}</button>`:''}`:espera()+(LT?.detalhes?.saldo?'<button class="p lkp" data-det="saldo">Entenda por quê</button>':'')}</section>
  <section class="placa gd"><div class="tit"><h2>Gasto de cada dia</h2></div><div class="tres"><div><span class="p">Média por dia</span><b class="n">${isFinite(md)?rs(md):'sem gasto'}</b><small class="q">nos dias com anúncio no ar</small></div><div><span class="p">Limite por dia</span><b class="n">${rs(orc())}</b><small class="q">soma das campanhas ativas</small></div><div><span class="p">Dias parados</span><b class="n">${nf(sem)}</b><small class="q">nos últimos ${l.length} dias</small></div></div>
  <div class="gdb" role="img" aria-label="Gasto por dia nos últimos ${l.length} dias">${l.map((z,i)=>`<span class="${z.p?'zero':''}" title="${dc(z.d)}: ${rs(z.g)}"><i style="--h:${z.g/mx*100}%;animation-delay:${i*22}ms"></i><small>${z.d.getDate()}</small></span>`).join('')}</div><small class="q">Últimos ${l.length} dias fechados. ${sem?'O traço vermelho marca dia sem anúncio no ar.':'Houve anúncio no ar em todos eles.'}</small></section></div>`;
}

const T={
visao(){
  const a=D.resumo.atual,b=D.resumo.anterior,S=LT?.saldo,P=LT?.prioridades,L=avisos();
  const mini=k=>{const z=kp(k);return`<button data-met="${k}" aria-pressed="${k==met}"><span>${z.n}</span><b class="n" data-c="${k}">${z.f(z.v(a))}</b><small class="q">${z.d}</small></button>`};
  const pod=D.anuncios.filter(ehConv).sort((p,r)=>r.m.conversas-p.m.conversas).slice(0,5);
  const W=semana(),mw=W?W.alto.v:1,ant=D.temAnt?', comparado com '+(D.n==1?'o dia anterior':`os ${D.n} dias anteriores`):'';
  return`<div class="cabe curto"><div><h1 tabindex="-1">${pl(a.conversas,'conversa','conversas')} no WhatsApp ${noP()}</h1></div></div>
  <div class="painel">${heroi()}<section class="placa resumo"><header><h2>O período até agora</h2><p class="p q">${faixaP(PER.a,PER.b)}${ant}</p></header>
  <div class="tiles">${['gasto','conversas','cpr','alcance'].map(cartaoN).join('')}</div>
  <a class="verba" href="#avisos"><div><span>${S?TX(S.titulo):'Saldo'}</span>${S?`<b class="n">${rs0(S.valor)}</b><p>${TX(S.texto)}</p>`:espera()}</div>${S?`<div><div class="folha" role="img" aria-label="O saldo cobre cerca de ${nf(S.dias,1)} dos próximos 14 dias">${folha(14,S.dias)}</div><small>Quadro escuro é dia com verba</small></div>`:''}<u>Abrir o vigia de verba</u></a>
  <div class="ler"><div class="frases">${frases(W)}</div>${W?`<div class="sema"><header><span>Conversas por dia da semana</span><b>${DSL[W.alto.d]} puxa a semana</b></header><div role="img" aria-label="${W.m.map(z=>DSL[z.d]+': '+nf(z.v,1)).join(', ')}">${W.m.map(z=>`<span class="${z==W.alto?'alto':''}"><small>${nf(z.v,z.v<10?1:0)}</small><i style="--h:${z.v/mw*100}%"></i><small>${DSL[z.d].slice(0,3)}</small></span>`).join('')}</div><small class="q">Média dos últimos ${W.n} dias fechados</small></div>`:''}</div></section></div>
  <div class="g v4"><section class="placa gr"><div class="corpo"><div class="leg"><b id="gNome"></b><span><i></i>Este período</span><span><i class="a"></i>Anterior</span></div>
    <div class="graf" id="graf"><svg id="svg" tabindex="0" role="img" aria-label="Gráfico por dia. Use as setas para percorrer e Enter para abrir o dia."></svg><div class="dica" id="dica" hidden></div></div>
    <div class="dia" id="dia" hidden></div></div><div class="sec">${['ctr','cpm','cpc','freq'].map(mini).join('')}</div></section>${rosca()}</div>
  <section class="placa g1" id="atu" hidden></section>
  <div class="g v3">${funil()}<section class="placa"><div class="tit"><h2>O que fazer agora</h2>${L.length?`<a href="#avisos">Ver ${nAgir()?pl(nAgir(),'aviso','avisos'):'avisos'}</a>`:''}</div>${P?.length?`<div class="faz">${P.slice(0,3).map(z=>{const p=PRI[z.tipo]||PRI.gargalo;return`<button class="${p[0]}" ${ab(z.abre)}><span>${ic(p[2])}</span><small>${p[1]}</small><b class="n">${TX(z.destaque)}</b><p>${TX(z.titulo)}</p></button>`}).join('')}</div>`:P?'<p class="p q">Nada pedindo atenção agora.</p>':espera()}</section>${miniIG()}</div>
  <div class="g"><section class="placa"><div class="tit"><h2>Criativos que mais trazem conversa</h2><a href="#criativos">Ver todos</a></div><div class="podio cinco">${pod.map((p,i)=>`<button class="ad" data-ad="${E(p.id)}"><span class="et${i?'':' o'}">${i+1}º lugar</span>${arte(p)}<h3>${E(p.nome)}</h3><span class="p q">${pl(p.m.conversas,'conversa','conversas')}, ${val('cpr',p.m)} cada</span>${vd(p)}</button>`).join('')}</div></section></div>`},
hoje(){
  const h=D.hoje,tot={gasto:BASE.conta[HJ][0],cliques:BASE.conta[HJ][2],conversas:BASE.conta[HJ][3]},sh=k=>h.horas.reduce((t,z)=>t+z[k],0),s=k=>tot[k],md=k=>h.media.slice(0,h.horas.length).reduce((t,z)=>t+z[k],0),o=orc(),p=Math.min(1,s('gasto')/o),pr=s('gasto')/o;
  const cmp=k=>{const x=sh(k),m=md(k),z=(x/m-1)*100;return!isFinite(z)?'':Math.abs(z)<3?'no ritmo de sempre':`${nf(Math.abs(z))}% ${z>0?'acima':'abaixo'} do normal a esta hora`};
  return`<div class="cabe"><div><h1 tabindex="-1">Hoje, até ${String(h.horas.length).padStart(2,'0')}h: ${pl(s('conversas'),'conversa','conversas')}</h1><p>O dia ainda está correndo. A Meta pode levar algumas horas para fechar os números.</p></div></div>
  <div class="g h1"><section class="placa anel"><svg viewBox="0 0 200 200" role="img" aria-label="${nf(pr*100)}% do orçamento de hoje usado"><circle cx="100" cy="100" r="86"/><circle class="v" cx="100" cy="100" r="86" pathLength="1" stroke-dasharray="${p} 1.1" transform="rotate(-90 100 100)"/><text x="100" y="106" text-anchor="middle" font-family="Red Hat Display,sans-serif" font-weight="900" font-size="46" letter-spacing="-2" fill="var(--tinta)">${nf(pr*100)}%</text><text x="100" y="130" text-anchor="middle" font-size="14" fill="var(--cinza)">do orçamento</text></svg><p><b class="n">${rs(s('gasto'))}</b> de ${rs(o)}</p></section>
  <section class="placa"><div class="tres">${[['Conversas','conversas',nf],['Cliques','cliques',nf],['Investido','gasto',rs]].map(z=>`<div><span class="p">${z[0]}</span><b class="n">${z[2](s(z[1]))}</b><small class="q">${cmp(z[1])}</small></div>`).join('')}</div>
  <div class="tit"><h2>Hora a hora</h2>${seg('sHoje',mHoje,[['cliques','Cliques'],['conversas','Conversas'],['gasto','Investido']],'Métrica')}</div><div id="hh"></div></section></div>`},
campanhas(){
  const t=D.resumo.atual.gasto,nc=D.campanhas.reduce((s,c)=>s+c.conjuntos.length,0);
  return`<div class="cabe"><div><h1 tabindex="-1">${pl(D.campanhas.length,'campanha ativa','campanhas ativas')}</h1><p>${pl(nc,'conjunto de público','conjuntos de público')} e ${pl(D.anuncios.length,'criativo','criativos')} no ar. Para onde foi cada real ${noP()}:</p></div></div>
  <div class="fatia">${D.campanhas.map(c=>`<button style="--f:${q(c.m.gasto,t)}" data-ca="${E(c.id)}"><b class="n">${nf(q(c.m.gasto,t)*100)}%</b><small>${E(c.nome)}</small></button>`).join('')}</div>
  <div>${D.campanhas.map((c,i)=>{const cv=c.tipo=='conversas';return`<details class="camp" id="k-${E(c.id)}" ${i?'':'open'}><summary><div><span class="st">Ativa</span><h2>${E(c.nome)}</h2><small class="q">${E(c.objetivo)}</small></div><dl>${[['Gasto',rs(c.m.gasto)],cv?['Conversas',nf(c.m.conversas)]:['Alcance',nf(c.m.alcance)],cv?['Por conversa',val('cpr',c.m)]:['CPM',val('cpm',c.m)],['Por dia',rs(c.orcamento)]].map(z=>`<div><dt>${z[0]}</dt><dd>${z[1]}</dd></div>`).join('')}</dl>${ic('baixo')}</summary>
  <div class="dentro">${c.conjuntos.map(s=>`<section class="conj"><span class="st${s.aprendizado?' ap':''}">${s.aprendizado?'Em aprendizado':'Ativo'}</span><h3>${E(s.nome)}</h3><small class="q">${E(s.publico)}</small>${mm([['Gasto',rs(s.m.gasto)],cv?['Por conversa',val('cpr',s.m)]:['Frequência',val('freq',s.m)],['CTR',val('ctr',s.m)],['CPM',val('cpm',s.m)]])}${D.anuncios.filter(a=>a.conjunto==s.id).map((a,k,l)=>`<button class="lin" ${k>=PAR&&l.length>PAR+1?'hidden':''} data-ad="${E(a.id)}">${arte(a)}<span><b>${E(a.nome)}</b><small class="q">${E(a.formato)}</small></span><span><b>${cv?nf(a.m.conversas):nf(a.m.alcance)}</b><small class="q">${cv?(a.m.conversas==1?'conversa':'conversas'):'pessoas'}</small></span>${ic('dir')}</button>${k==l.length-1&&l.length>PAR+1?`<button class="bt" data-lm>Ver mais ${l.length-PAR}</button>`:''}`).join('')}</section>`).join('')}</div>${medicao(c)}</details>`}).join('')}</div>${capi()}<section class="placa g1" id="atu" hidden></section>`},
criativos(){
  return`<div class="cabe"><div><h1 tabindex="-1">${pl(D.anuncios.filter(a=>a.m.impressoes>0).length,'criativo ativo apareceu','criativos ativos apareceram')} ${noP()}</h1><p id="cDica"></p></div></div>
  <div class="ctl"><div class="chips" id="chips" role="group" aria-label="Filtrar por campanha">${[{id:'',nome:'Todos'},...D.campanhas].map(c=>`<button class="bt" data-fi="${E(c.id)}" aria-pressed="${c.id==filtro}">${E(c.nome)}</button>`).join('')}</div>
  <button class="bt" id="bComp" aria-pressed="${!!comp}">${ic('cmp')}Comparar dois</button><select id="ordem" aria-label="Ordenar criativos">${[['gasto','Maior gasto'],['conversas','Mais conversas'],['cpr','Conversa mais barata'],['ctr','Maior CTR']].map(o=>`<option value="${o[0]}"${o[0]==ordem?' selected':''}>${o[1]}</option>`).join('')}</select></div><div class="gal" id="gal"></div><div class="vmais" id="gMais"></div>`},
publico(){
  const I=D.publico.idades;let b=null;I.forEach(z=>['f','m'].forEach(s=>{if(!b||z[s].conversas>b.v)b={v:z[s].conversas,t:(s=='f'?'Mulheres':'Homens')+' de '+z.faixa.replace('-',' a ').replace(/^65\+/,'65 ou mais')+' anos'}}));
  return`<div class="cabe"><div><h1 tabindex="-1">${b.v?b.t+' são quem mais chama':'Sem conversas neste período'}</h1><p>Quem está respondendo aos anúncios e em que lugar do Instagram e do Facebook isso acontece.</p></div>${seg('sPub',mPub,[['conversas','Conversas'],['gasto','Investido']],'Métrica')}</div><div class="g p1" id="pub"></div>`},
horarios(){
  return`<div class="cabe"><div><h1 tabindex="-1" id="hT"></h1><p>Bom momento para ter alguém pronto para responder no WhatsApp.</p><p class="q" id="hD" hidden></p></div>${seg('sHora',mHora,[['conversas','Conversas'],['cliques','Cliques']],'Métrica')}</div><section class="placa"><div class="calor" id="calor"></div><div class="leitura"><p id="lei"></p><span class="esc">menos <i></i> mais</span></div></section>`},
avisos(){
  const L=avisos(),g=[['agir','Pede atenção'],['saber','Bom saber'],['bom','Indo bem']];
  return`<div class="cabe"><div><h1 tabindex="-1">${!LT?.avisos?'Avisos':L.some(a=>a.tipo=='agir')?pl(L.filter(a=>a.tipo=='agir').length,'ponto pede atenção','pontos pedem atenção'):'Nada pedindo atenção agora'}</h1><p>Avisos sobre o período escolhido. Toque para abrir o que cada um cita.</p></div></div>${vigia()}${blocoPri()}${LT?.avisos?'':`<section class="placa">${espera()}</section>`}<div class="g" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));align-items:start">${g.map(z=>{const l=L.filter(a=>a.tipo==z[0]);return l.length?`<section class="placa"><div class="tit"><h2>${z[1]}</h2></div><div class="avs">${l.map(av).join('')}</div></section>`:''}).join('')}</div>`}
};
/* muitos criativos: mostra os primeiros e abre o resto aos poucos. Quem a API marca com poucos dados vai para o fim das ordens de custo e CTR */
const LOTE=()=>innerWidth>1180?[12,15]:[13,12],PAR=5;
function galeria(){
  const x=kp(ordem),pouco=a=>/cpr|ctr/.test(ordem)&&LT?.vereditos?.[a.id]?.tom=='pouco'?1:0,nota=a=>{const v=x.v(a.m);return ordem=='cpr'?(a.m.conversas?v:1e9):-(isFinite(v)?v:0)};
  LG=D.anuncios.filter(a=>a.m.impressoes>0&&(!filtro||a.campanha==filtro)).sort((a,b)=>pouco(a)-pouco(b)||nota(a)-nota(b));
  const [um,mais]=LOTE();ate=Math.max(ate,um);const L=LG.slice(0,ate),falta=LG.length-L.length;
  $('gal').className='gal'+(comp?' cmp':'');$('cDica').textContent=comp?`Escolha dois criativos para colocar lado a lado (${comp.length} de 2).`:`Toque para ver o anúncio completo. ${LT?.legenda_vereditos||''}`;
  $('gal').innerHTML=L.map((a,i)=>cartao(a,!i&&L.length>1,!i&&L.length>1?$('ordem').selectedOptions[0].text:'')).join('');
  $('gMais').innerHTML=LG.length>um?`<p class="p q">Mostrando ${nf(L.length)} de ${nf(LG.length)} criativos</p>${falta?`<button class="bt" data-gm="${mais}">Ver mais ${nf(Math.min(mais,falta))}</button>`:''}`:'';
}
function horas(){
  const h=D.hoje,f=mHoje=='gasto'?rs:v=>nf(v,v%1?1:0),mx=Math.max(...h.horas.map(z=>z[mHoje]),...h.media.map(z=>z[mHoje]),.01);
  $('hh').innerHTML=`<div class="horas">${h.media.map((m,i)=>{const z=h.horas[i];return`<button class="${z?'':'fut'}" data-t="${i}h às ${i+1}h: ${z?f(z[mHoje]):'ainda não chegou'}. Média: ${f(m[mHoje])}">${z?`<i style="--h:${z[mHoje]/mx*100}%;animation-delay:${i*18}ms"></i>`:''}<u style="--m:${m[mHoje]/mx*100}%"></u></button>`}).join('')}</div><div class="eixo">${h.media.map((_,i)=>`<span>${i%4?'':i+'h'}</span>`).join('')}</div><p class="p q" id="lH" style="margin-top:12px">Coluna é hoje. Traço é a média do mesmo horário nos 14 dias anteriores. Toque em uma hora para ver os números.</p>`;
  $$('#hh button').forEach(b=>{b.setAttribute('aria-label',b.dataset.t);b.onmouseenter=b.onfocus=b.onclick=()=>$('lH').textContent=b.dataset.t});
}
function publico(){
  const I=D.publico.idades,P=D.publico.lugares,f=mPub=='gasto'?rs:v=>nf(v),mx=Math.max(...I.flatMap(z=>[z.f[mPub],z.m[mPub]]),1),tp=P.reduce((s,z)=>s+z[mPub],0),mp=Math.max(...P.map(z=>z[mPub]),1);
  const bt=(z,s,c)=>`<button class="${c}" data-t="${s=='f'?'Mulheres':'Homens'}, ${z.faixa}: ${pl(z[s].conversas,'conversa','conversas')}, ${rs(z[s].gasto)} investidos${z[s].conversas?`, ${rs(z[s].gasto/z[s].conversas)} por conversa`:''}."><i style="--w:${z[s][mPub]/mx*68}%"></i>${f(z[s][mPub])}</button>`;
  $('pub').innerHTML=`<section class="placa"><div class="tit"><h2>Idade e gênero</h2></div><div class="bor"><span class="cp">Mulheres</span><span></span><span class="cp dd">Homens</span>${I.map(z=>bt(z,'f','e')+`<span>${z.faixa}</span>`+bt(z,'m','d')).join('')}</div><p class="p q" id="lP" style="margin-top:14px;min-height:2.8em">Toque em uma barra para ver o custo de cada grupo.</p>${D.publico.fora.gasto>0?`<small class="q">Fora do gráfico, sem idade ou gênero informado: ${pl(D.publico.fora.conversas,'conversa','conversas')} e ${rs(D.publico.fora.gasto)}.</small>`:''}</section>
  <section class="placa"><div class="tit"><h2>Onde o anúncio aparece</h2></div>${P.length?'':'<p class="p q">Indisponível nesta leitura.</p>'}<div class="pos">${[...P].sort((a,b)=>b[mPub]-a[mPub]).map(z=>`<div><header><b>${E(z.nome)}</b><span class="n">${f(z[mPub])}</span></header><i style="--w:${z[mPub]/mp*100}%"></i><small class="q">${nf(z[mPub]/tp*100)}% do total, ${z.conversas?rs(z.gasto/z.conversas)+' por conversa':'sem conversas'}</small></div>`).join('')}</div></section>`;
  $$('#pub .bor button').forEach(b=>{b.setAttribute('aria-label',b.dataset.t);b.onmouseenter=b.onfocus=b.onclick=()=>$('lP').textContent=b.dataset.t});
}
const DS=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
function calor(){
  const M=D.horarios[mHora],mx=Math.max(...M.flat(),1),ord=[1,2,3,4,5,6,0];let b=[1,0];ord.forEach(d=>M[d].forEach((v,h)=>{if(v>M[b[0]][b[1]])b=[d,h]}));
  const fx=h=>`${h*2}h às ${h*2+2}h`,un=mHora=='conversas'?['conversa','conversas']:['clique','cliques'],tx=(d,h)=>`${DS[d][0].toUpperCase()+DS[d].slice(1)}, das ${fx(h)}: ${pl(M[d][h],...un)}`;
  $('hT').textContent=`${DS[b[0]][0].toUpperCase()+DS[b[0]].slice(1)}, das ${fx(b[1])}, ${M[b[0]][b[1]]?'é o horário mais forte':'sem registro'}`;
  const W=semana();$('hD').hidden=!(W&&W.baixo.d==b[0]&&M[b[0]][b[1]]);if(W)$('hD').textContent=`Somando o dia inteiro, ${DS[b[0]]} é o dia com menos conversas, na média dos últimos ${W.n} dias. O destaque aqui é só deste horário.`;
  $('calor').innerHTML='<span></span>'+Array.from({length:12},(_,h)=>`<span class="hh">${h*2}h</span>`).join('')+ord.map(d=>`<span>${DS[d].slice(0,3)}</span>`+M[d].map((v,h)=>`<button class="${d==b[0]&&h==b[1]?'mel':''}" style="--c:${v/mx*100}%" aria-label="${tx(d,h)}" data-t="${tx(d,h)}"></button>`).join('')).join('');
  $('lei').textContent='Toque em um quadro para ver o número.';$$('#calor button').forEach(z=>z.onmouseenter=z.onfocus=z.onclick=()=>$('lei').textContent=z.dataset.t);
}
function conta(){ // números sobem ao entrar
  if(calmo||oculto)return;const t0=performance.now(),L=$$('[data-c]').map(e=>({e,x:kp(e.dataset.c)})).filter(z=>isFinite(z.x.v(D.resumo.atual)));
  const vai=t=>{const p=Math.min(1,(t-t0)/650),k=1-(1-p)**3;L.forEach(z=>z.e.textContent=z.x.f(z.x.v(D.resumo.atual)*(p<1?.55+.45*k:1)));if(p<1&&!oculto)requestAnimationFrame(vai)};requestAnimationFrame(vai);
}
const pos={visao(a){atu();grafico(a);dia();if(a)conta();
   const s=$('svg'),ix=e=>Math.round((e.clientX-s.getBoundingClientRect().left-G.X(0))/((G.X(G.n-1)-G.X(0))||1)*(G.n-1)),abreDia=()=>{diaSel=diaSel==G.i?-1:G.i;dia();if(diaSel<0)pousa()};
   s.onpointermove=e=>mira(ix(e));s.onpointerleave=pousa;s.onblur=pousa;s.onclick=e=>{mira(ix(e));abreDia()};s.onkeydown=e=>{const p={ArrowLeft:-1,ArrowRight:1}[e.key];if(p){e.preventDefault();mira(G.i+($('dica').hidden?0:p))}else if(e.key=='Enter')abreDia()};
   obs.disconnect();obs.observe($('graf'))},
  avisos(){if($('recarga')){tanque();$('recarga').oninput=e=>{recarga=+e.target.value;tanque()}}},
  campanhas:atu,hoje:horas,publico,horarios:calor,instagram:insta,criativos(){galeria();$('ordem').onchange=e=>{ordem=e.target.value;ate=0;galeria()}}};
let larg='';const obs=new ResizeObserver(()=>{if(!$('graf'))return;const w=$('graf').clientWidth+'x'+$('graf').clientHeight;if(w!=larg){larg=w;grafico()}});

const TELAS=[['visao','Visão geral','casa'],['avisos','Avisos','sino'],['hoje','Hoje','hoje'],['campanhas','Campanhas','camp'],0,['criativos','Criativos','cria'],['instagram','Seu Instagram','insta'],['publico','Público','pub'],['horarios','Horários','hora']];
function menu(){
  const n=nAgir(),li=(t,c)=>`<a href="#${t[0]}" ${t[0]==rota?'aria-current="page"':''}>${ic(t[2])}${t[1]}${c&&t[0]=='avisos'&&n?`<span class="cont">${n}</span>`:''}</a>`;
  $('nav').innerHTML=TELAS.map(t=>t?li(t,1):'<hr>').join('');
  $('pe').innerHTML=TELAS.slice(0,4).map(t=>`<a href="#${t[0]}" ${t[0]==rota?'aria-current="page"':''}>${ic(t[2])}${t[1].replace(' geral','')}${t[0]=='avisos'&&n?'<em></em>':''}</a>`).join('')+`<button id="bMais" ${['criativos','instagram','publico','horarios'].includes(rota)?'aria-current="page"':''}>${ic('mais')}Mais</button>`;
  const S=LT?.saldo;$('reserva').innerHTML=`<small class="q">${S?TX(S.titulo):'Saldo'}</small><b class="n">${S?rs0(S.valor):LE=='lendo'?'lendo':'indisponível'}</b>${S?`<i style="--w:${Math.min(100,S.dias/14*100)}%"></i><small class="q">${TX(S.curto)}</small>`:''}`;
}
function tela(anima=true){
  const h=location.hash.slice(1),r=T[h]?h:'visao',nova=r!=rota;rota=r;if(!D)return;if(nova){comp=null}
  const t=$('tela'),abertas=anima?[]:$$('.camp').map(c=>c.open);t.innerHTML=T[r]();$$('.camp').forEach((c,i)=>{if(i in abertas)c.open=abertas[i]});t.classList.remove('entra');if(anima){void t.offsetWidth;t.classList.add('entra')}
  pos[r]?.(anima);menu();
  $('dt').hidden=r=='hoje'||r=='instagram';
  $('nota').textContent=(r=='hoje'||r=='instagram'?'':`Período: ${faixaP(PER.a,PER.b)}${PER.b==HJ?', com o dia de hoje ainda incompleto':''}. `)+`Dados lidos em ${D.foto}.`+(BASE.exemplo?' Empresa, números e fotos fictícios, para demonstração.':'')+(D.fora[r]>.5?` Só aparecem ${r=='campanhas'?'campanhas ativas':'anúncios ativos'}. Outros ${rs(D.fora[r])} do período foram gastos no que já está pausado.`:'')+(r=='campanhas'&&D.fora.conv>0?` ${pl(D.fora.conv,'conversa do período veio','conversas do período vieram')} de campanha já pausada.`:'');
  if(nova&&anima&&tela.ja){scrollTo(0,0);t.querySelector('h1')?.focus({preventScroll:true})}tela.ja=1;
}
/* gaveta */
const topo=(t,x='')=>`<div class="jt"><b>${t}</b>${x}<button class="ic" data-fecha aria-label="Fechar">${ic('x')}</button></div>`;
function gaveta(h,larga){const g=$('gav');g.className=larga?'larga':'';g.innerHTML=h;if(!g.open){ultimo=document.activeElement;g.showModal()}g.scrollTop=0}
function abreAd(id){
  const L=rota=='criativos'&&LG.some(z=>z.id==id)?LG:D.anuncios.filter(z=>z.m.impressoes>0||z.id==id),i=L.findIndex(z=>z.id==id),a=L[i],c=camp(a),s=c.conjuntos.find(z=>z.id==a.conjunto),cv=ehConv(a),m=D.resumo.atual,ser=(a.diario||[]).map(d=>cv?d.conversas:d.cliques),mx=Math.max(...ser,1);
  const nx=k=>E(L[(i+k+L.length)%L.length].id);
  gaveta(topo(`${i+1} de ${L.length}`,`<button class="ic" data-ad="${nx(-1)}" id="aAnt" aria-label="Criativo anterior">${ic('esq')}</button><button class="ic" data-ad="${nx(1)}" id="aPro" aria-label="Próximo criativo">${ic('dir')}</button>`)+`<div class="jc">${arte(a,`<span class="et">${E(a.formato)}</span>${a.video?`<button class="toca" data-toca="${E(a.id)}" aria-label="Assistir ao vídeo" hidden></button>`:''}`)}<p class="p q" id="vMsg" role="status" hidden></p><div><h2 style="font-size:27px">${E(a.nome)}</h2><small class="q">${E(c.nome)}, conjunto ${E(s.nome)}</small><br>${a.nome_meta&&a.nome_meta!=a.nome?`<small class="q">Nome na Meta: ${E(a.nome_meta)}</small>`:''}</div>${vd(a)}${linkPv(a)}<blockquote>${E(a.texto)}</blockquote>
  ${ser.length?`<div><small class="q">${cv?'Conversas':'Cliques'} por dia, ${faixaP(PER.a,PER.b)}</small><div class="mini" role="img" aria-label="${ser.join(', ')}">${ser.map(v=>`<i style="--h:${v/mx*100}%"></i>`).join('')}</div></div>`:''}
  <div class="tb">${(cv?['conversas','cpr','ctr','cpm','cpc','gasto']:['alcance','freq','ctr','cpm','cpc','gasto']).map(k=>{const x=kp(k),u=x.v(a.m),t=x.v(m),som=['conversas','gasto','alcance'].includes(k),d=x.boa&&!som&&isFinite(u)?(u-t)*x.boa:0;return`<div><span>${x.n}</span><b class="n">${val(k,a.m)}</b><small><span>${x.d}</span>${som?'':`<span>média ${x.f(t)}${d?` <em class="dl ${d>0?'b':'r'}">${d>0?'melhor':'pior'}</em>`:''}</span>`}</small></div>`}).join('')}</div></div>`);
  preparaV(a);
}
function compara(){
  const[a,b]=comp.map(i=>D.anuncios.find(z=>z.id==i)),amb=ehConv(a)&&ehConv(b);
  gaveta(topo('Lado a lado')+`<div class="jc"><div class="duo">${[a,b].map(z=>`<div>${arte(z)}<h3 style="margin-top:10px">${E(z.nome)}</h3></div>`).join('')}</div><div class="vs">${(amb?['conversas','cpr','ctr','cpm','cpc','gasto']:['alcance','ctr','cpm','cpc','freq','gasto']).map(k=>{const x=kp(k),u=x.v(a.m),v=x.v(b.m),g=x.boa&&u!=v?(!isFinite(v)||(u-v)*x.boa>0?0:1):-1;return`<section><p>${x.n}, ${x.d}</p><div><b class="n${g==0?' g1':''}">${val(k,a.m)}</b><b class="n${g==1?' g1':''}">${val(k,b.m)}</b></div></section>`}).join('')}</div><small class="q">Em dourado, quem foi melhor em cada métrica.${amb?'':' Os objetivos são diferentes, então compare com cuidado.'}</small></div>`,1);
}
function abreCamp(id){if(rota!='campanhas'){history.pushState(null,'','#campanhas');tela()}$$('.camp').forEach(c=>c.open=c.id=='k-'+id);$('k-'+id)?.scrollIntoView({behavior:calmo?'auto':'smooth',block:'start'})}
/* busca */
let R=[],sel=0;const nu=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function busca(){
  const t=nu($('campo').value.trim()),all=[...TELAS.filter(Boolean).map(z=>({n:z[1],d:'Tela',i:ic(z[2]),f:()=>location.hash=z[0]})),...D.campanhas.flatMap(c=>[{n:c.nome,d:'Campanha',i:ic('camp'),f:()=>abreCamp(c.id)},...c.conjuntos.map(s=>({n:s.nome,d:'Conjunto de '+c.nome,i:ic('pub'),f:()=>abreCamp(c.id)}))]),...D.anuncios.map(a=>({n:a.nome,d:'Criativo, '+a.formato,i:arte(a),f:()=>abreAd(a.id)}))];
  R=all.filter(z=>nu(z.n+' '+z.d).includes(t));sel=0;pinta();
}
function pinta(){$('res').innerHTML=R.length?R.map((z,i)=>`<button data-r="${i}" class="${i==sel?'on':''}">${z.i}<span>${E(z.n)}<small>${E(z.d)}</small></span></button>`).join(''):'<p class="q" style="padding:18px 16px">Nada com esse nome. Tente parte do nome da campanha ou do criativo.</p>';$('res').querySelector('.on')?.scrollIntoView({block:'nearest'})}
const vaiR=i=>{const z=R[i];if(z){$('pal').close();z.f()}},abreBusca=()=>{if(!D||$('pal').open||$('gav').open)return;$('campo').value='';busca();$('pal').showModal();$('campo').focus()};
$('campo').oninput=busca;$('campo').onkeydown=e=>{const p={ArrowDown:1,ArrowUp:-1}[e.key];if(p&&R.length){e.preventDefault();sel=(sel+p+R.length)%R.length;pinta()}else if(e.key=='Enter'){e.preventDefault();vaiR(sel)}};
/* ações */
async function copia(){
  const a=D.resumo.atual,b=D.resumo.anterior,x=kp('cpr'),p=(x.v(a)/x.v(b)-1)*100,be=D.anuncios.filter(ehConv).sort((m,n)=>n.m.conversas-m.m.conversas)[0];
  const t=[`*${D.conta.nome}, ${faixaP(PER.a,PER.b)}*`,BASE.exemplo?'(dados de exemplo, empresa e números fictícios)':'',`Investido: ${rs(a.gasto)}`,`Conversas no WhatsApp: ${nf(a.conversas)}`,`Custo por conversa: ${val('cpr',a)}${isFinite(p)&&Math.abs(p)>=1?` (${p<0?'caiu':'subiu'} ${nf(Math.abs(p))}%)`:''}`,isFinite(a.alcance)?`Alcance: ${nf(a.alcance)} pessoas`:'',be?`Criativo destaque: ${be.nome}`:'',LT?.saldo?`${LT.saldo.titulo}: ${rs0(LT.saldo.valor)}, ${LT.saldo.curto}`:''].filter(Boolean).join('\n').replace(/\u00a0/g,' ');
  try{await navigator.clipboard.writeText(t);fala('Resumo copiado. É só colar no WhatsApp.')}catch(e){gaveta(topo('Copie o resumo')+`<div class="jc"><blockquote style="white-space:pre-line;user-select:all">${E(t)}</blockquote></div>`)}
}
function tema(){const r=document.documentElement,c=r.dataset.tema=='claro'?'escuro':'claro';r.dataset.tema=c;try{localStorage.setItem('tema',c)}catch(e){}}
function olho(){oculto=!oculto;$('bOlho').setAttribute('aria-pressed',oculto);tela(false);fala(oculto?'Valores em reais ocultos':'Valores visíveis de novo')}
const ATALHO={hoje:'hoje',ontem:'ontem',h_o:'hoje_e_ontem',7:'ultimos_7',14:'ultimos_14',28:'ultimos_28',30:'ultimos_30',sem:'esta_semana',semp:'semana_passada',mes:'este_mes',mesp:'mes_passado',max:'tudo'};
/* pede a leitura do período; resposta de um período que já saiu da tela é descartada */
function le(){
  const eu=pedido;LT=null;LE='lendo';
  PAINEL.leitura(isoD(PER.a),isoD(PER.b),D.temAnt,ATALHO[PER.k]).then(l=>{if(eu!=pedido)return;LT=l;LE='';junta(D,l.alcance);tela(false)},()=>{if(eu!=pedido)return;LE='erro';tela(false)});
}
addEventListener('leitura-nova',()=>{const b=$('bAtual');if(b.classList.contains('nova'))return;b.classList.add('nova');b.title='Há números mais novos. Toque para atualizar';b.setAttribute('aria-label',b.title);fala('Há números mais novos. Toque em atualizar quando quiser.')});
{const p=PAINEL.periodo(),z=p&&PRE.find(x=>x[0]==p.k),a=z?z[2]:p?ixD(String(p.a)):NaN,b=z?z[3]:p?ixD(String(p.b)):NaN;if(a>=0&&b>=a&&b<=HJ){PER={k:p.k,a,b};COMP=p.c!==false}}
PAINEL.atualizacoes().then(r=>{AT=r;atu()},e=>console.warn('Atualizações:',e.message));
async function carrega(manual){
  const eu=++pedido;botDt();
  if(manual){const b=$('bAtual');b.classList.remove('gira');void b.offsetWidth;b.classList.add('gira')}
  if(!D)$('tela').innerHTML='<div class="cabe"><div><h1>Buscando suas campanhas</h1><p>Leva só alguns segundos.</p></div></div>';
  try{const r=calc();dias=r.n;if(eu!=pedido)return;D=r}
  catch(e){if(eu!=pedido)return;if(D)fala('Não deu para atualizar. Mostrando os últimos números.');else $('tela').innerHTML='<div class="cabe"><div><h1>Não conseguimos falar com a Meta agora</h1><p>Seus anúncios continuam rodando normalmente. Só a leitura dos números falhou.</p><p><button class="bt" data-denovo>Tentar de novo</button></p></div></div>';return}
  le();diaSel=-1;if(!D.campanhas.some(c=>c.id==filtro))filtro='';
  const st=BASE.exemplo?'Dados de exemplo':'Lido em '+D.foto;
  $('ini').textContent=D.conta.nome[0];$('nome1').textContent=$('nome2').textContent=D.conta.nome;$('st1').textContent=$('st2').textContent=st;
  tela();if(manual)0;
}
$('bBusca').innerHTML=ic('lupa')+'<span>Buscar<i> campanha ou criativo</i></span><kbd>/</kbd>';$('bCopia').innerHTML=ic('copia')+'<span class="rot">Copiar resumo</span>';$('bOlho').innerHTML=ic('olho');$('bAtual').innerHTML=ic('atual');$('bTema').innerHTML=ic('tema');
$('bBusca').onclick=abreBusca;$('bCopia').onclick=()=>D&&copia();$('bOlho').onclick=()=>D&&olho();$('bAtual').onclick=()=>PAINEL.atualizar({k:PER.k,a:isoD(PER.a),b:isoD(PER.b),c:COMP});$('bTema').onclick=tema;
document.addEventListener('click',e=>{
  const b=e.target.closest('button,a');if(e.target.closest('#cal'))return;if(e.target.tagName=='DIALOG')return e.target.close();if(!b)return;const d=b.dataset;
  if('fecha'in d)$('gav').close();
  else if('denovo'in d)location.reload();
  else if(d.r)vaiR(+d.r);
  else if(d.ad){if(comp&&rota=='criativos'&&!$('gav').open){comp=comp.includes(d.ad)?comp.filter(z=>z!=d.ad):[...comp,d.ad].slice(-2);galeria();if(comp.length==2)compara()}else abreAd(d.ad)}
  else if(d.toca)toca(d.toca,b);
  else if('atu'in d)todasU();
  else if(d.det)gaveta(detalhe(LT.detalhes[d.det]));
  else if(d.ses)PAINEL[d.ses]();
  else if('reler'in d){le();tela(false)}
  else if(d.ca){if($('gav').open)$('gav').close();abreCamp(d.ca)}
  else if(d.ir){if(rota==d.ir)scrollTo({top:0,behavior:calmo?'auto':'smooth'});else location.hash=d.ir}
  else if(d.met){met=d.met;$$('[data-met]').forEach(z=>z.setAttribute('aria-pressed',z.dataset.met==met));grafico(1);const gb=$('graf').getBoundingClientRect();if(gb.top<60||gb.bottom>innerHeight)$('graf').scrollIntoView({block:'center',behavior:calmo?'auto':'smooth'})}
  else if('fi'in d){filtro=d.fi;ate=0;$$('[data-fi]').forEach(z=>z.setAttribute('aria-pressed',z.dataset.fi==filtro));galeria()}
  else if(d.gm){const n=ate;ate+=+d.gm;galeria();$$('#gal .ad')[n]?.focus({preventScroll:true})}
  else if('lm'in d){const L=$$('.lin[hidden]',b.parentNode);L.forEach(z=>z.hidden=false);b.hidden=true;L[0]?.focus({preventScroll:true})}
  else if(b.id=='bComp'){comp=comp?null:[];b.setAttribute('aria-pressed',!!comp);galeria()}
  else if(b.id=='fDia'){diaSel=-1;dia();pousa()}
  else if(b.id=='bMais')gaveta(topo('Mais')+`<div class="mais">${TELAS.slice(5).filter(Boolean).map(t=>`<a href="#${t[0]}" data-m>${ic(t[2])}${t[1]}</a>`).join('')}<button data-m id="mCopia">${ic('copia')}Copiar resumo</button><button data-m id="mTema">${ic('tema')}Trocar tema</button></div>`);
  else if('m'in d){$('gav').close();if(b.id=='mCopia')copia();if(b.id=='mTema')tema()}
  else if(d.v){const g=b.parentNode;$$('button',g).forEach(z=>z.setAttribute('aria-pressed',z==b));if(g.id=='sIG'){cIG=d.v;insta()}if(g.id=='sHoje'){mHoje=d.v;horas()}if(g.id=='sPub'){mPub=d.v;publico()}if(g.id=='sHora'){mHora=d.v;calor()}}
});
$('gav').onclose=()=>{$('gav').querySelector('video')?.pause();if(comp?.length==2){comp=[];galeria()}if(ultimo?.isConnected)ultimo.focus({preventScroll:true})};
document.addEventListener('keydown',e=>{if(e.key=='/'&&!/INPUT|SELECT/.test(e.target.tagName)){e.preventDefault();abreBusca()}if($('gav').open){if(e.key=='ArrowRight')$('aPro')?.click();if(e.key=='ArrowLeft')$('aAnt')?.click()}});
addEventListener('hashchange',()=>{const h=location.hash.slice(1)||'visao';if(h!=rota&&T[h])tela()});addEventListener('popstate',()=>{const h=location.hash.slice(1)||'visao';if(h!=rota&&T[h])tela()});
/* ===== versão 2: período, prioridades, dinheiro, Instagram e prévias ===== */
const dcu=k=>dc(dt(isoD(k))),faixaP=(a,b)=>a==b?dcu(a):`${dcu(a)} a ${dcu(b)}`,preN=()=>PRE.find(p=>p[0]==PER.k);
const noP=()=>({hoje:'hoje',ontem:'ontem',h_o:'entre ontem e hoje',sem:'nesta semana',semp:'na semana passada',mes:'neste mês',mesp:'no mês passado'}[PER.k]||(/^\d+$/.test(PER.k)?`em ${PER.k} dias`:PER.a==PER.b?`em ${dcu(PER.a)}`:`de ${faixaP(PER.a,PER.b)}`));
const antP=()=>D.n==1?'no dia anterior':`nos ${D.n} dias anteriores`;
const rs0=v=>oculto?rs(v):'R$\u00a0'+nf(v);
const SEM=v=>isFinite(v)?nf(v):'indisponível';
const TOM={bom:'b',ruim:'r',neutro:'m',pouco:'q'},vd=a=>{const v=LT?.vereditos?.[a.id];return v?`<span class="vd ${TOM[v.tom]||'q'}">${TX(v.texto)}</span>`:''};
const cab=a=>{const l=(a.texto||a.titulo||a.nome).split('\n').map(z=>z.replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{20E3}\u{200D}✅®️]/gu,'').trim()).filter(z=>/[\p{L}]{3}/u.test(z));return(l[0]||a.nome).length<34&&l[1]?l[0]+'. '+l[1]:l[0]||a.nome};
const pv=a=>`<span class="pv"><i>${BASE.perfil?E(BASE.perfil)+' · ':''}${E(a.formato).toLowerCase()}</i><b>${E(cab(a))}</b><u>Enviar mensagem</u></span>`;
const PRI={risco:['risco_','Risco','cart'],oportunidade:['oport','Oportunidade','ok'],gargalo:['garg','Gargalo','info']};
const blocoPri=()=>{const L=LT?.prioridades;if(L&&!L.length)return'';return`<section class="agora"><h2>O que fazer agora</h2>${L?`<div class="pri">${L.slice(0,3).map(z=>{const p=PRI[z.tipo]||PRI.gargalo;return`<button class="${p[0]}" ${ab(z.abre)}><small>${ic(p[2])}${p[1]}</small><span class="n">${TX(z.destaque)}</span><b class="t">${TX(z.titulo)}</b><p>${TX(z.texto)}</p><span class="f">${TX(z.acao)}</span></button>`}).join('')}</div>`:`<div class="placa">${espera()}</div>`}</section>`};
/* detalhe que a API manda pronto, em blocos: título, parágrafo ou tabela */
const detalhe=d=>topo(TX(d.titulo))+`<div class="jc">${d.blocos.map((b,i)=>b.tabela?`<table class="tab"><tr>${b.tabela[0].map(c=>`<th>${TX(c)}</th>`).join('')}</tr>${b.tabela.slice(1).map(l=>`<tr>${l.map(c=>`<td>${TX(c)}</td>`).join('')}</tr>`).join('')}</table>`:b.h?(i?`<h3>${TX(b.h)}</h3>`:`<h2>${TX(b.h)}</h2>`):`<p>${TX(b.p)}</p>`).join('')}</div>`;
/* Instagram */
let cIG='soma';const vIG=p=>cIG=='c'?p.c:cIG=='m'?p.m:p.c+p.m;
const FEED=BASE.ig.filter(p=>!p.story),ultF=FEED[0],diasF=ultF?HJ-ixD(ultF.data.slice(0,10)):0,topIG=()=>[...FEED].sort((a,b)=>vIG(b)-vIG(a));
const quando=p=>dc(dt(p.data.slice(0,10)))+(p.data[10]?', '+p.data.slice(11).replace(':','h'):'');
const reac=p=>`${pl(p.c,'curtida','curtidas')} e ${pl(p.m,'comentário','comentários')}`;
/* números que dependem de permissão no Instagram: só aparecem quando a API manda */
const XIG=[['alcance','Alcance'],['visualizacoes','Visualizações'],['salvamentos','Salvamentos'],['compartilhamentos','Compartilhamentos']],temIG=k=>BASE.ig.some(p=>p.x[k]!=null);
const faixaIG=()=>{const c=BASE.igConta,L=[['seguidores','Seguidores','hoje'],['alcance','Pessoas alcançadas','últimos 28 dias'],['visualizacoes','Visualizações','últimos 28 dias'],['contas_engajadas','Contas que interagiram','últimos 28 dias']].filter(z=>c[z[0]]!=null);return L.length?`<section class="placa fx">${L.map(z=>`<div><span class="p">${z[1]}</span><b class="n">${nf(c[z[0]])}</b><small class="q">${z[2]}</small></div>`).join('')}</section>`:''};
/* dias sem publicação no feed: aviso a partir de 3 dias; sem leitura do Instagram, nada aparece */
const semPost=()=>ultF&&diasF>=3?{tipo:'agir',icone:'instagram',titulo:`Seu time não posta há ${pl(diasF,'dia','dias')}`,texto:`A última publicação no feed foi em ${dc(dt(ultF.data.slice(0,10)))}.`,abre:{tela:'instagram'},resumo:true}:null;
const faixaPost=()=>{const z=semPost();return z?`<section class="placa npost" role="status">${ic('insta')}<div><h2>${z.titulo}</h2><p>${z.texto} Stories não entram nesta conta.</p></div></section>`:`<p class="p q upost">Última publicação no feed: ${diasF<1?'hoje':diasF==1?'ontem':`há ${diasF} dias`}.</p>`};
const cartIG=(tag,p,extra)=>`<section class="placa ig"><span class="et" style="position:static">${tag}</span><div class="igc">${p.img?`<span class="fig"><img data-foto="${E(p.img)}" alt=""></span>`:''}<div><h3>${E(p.t)}</h3><span class="q">${quando(p)} · ${E(p.f)}</span></div></div>${mm([['Curtidas',nf(p.c)],['Comentários',nf(p.m)],...XIG.filter(z=>p.x[z[0]]!=null).map(z=>[z[1],nf(p.x[z[0]])])])}${extra?`<p class="p">${TX(extra)}</p>`:''}${p.u?`<a class="bt" href="${E(p.u)}" target="_blank" rel="noopener">Abrir no Instagram</a>`:''}</section>`;
T.instagram=()=>{
  if(!FEED.length)return semDado('Seu Instagram','O Instagram deste cliente ainda não está conectado, ou não há publicações no período lido.');
  const st=BASE.ig.find(p=>p.story),I=LT?.instagram,g=I?.temas||[],mx=Math.max(...g.map(z=>z.media),1);
  return`<div class="cabe"><div><h1 tabindex="-1">${I?.titulo?TX(I.titulo):`${pl(FEED.length,'publicação','publicações')} no feed`}</h1><p>${BASE.perfil?`Perfil ${E(BASE.perfil)}, `:''}${pl(FEED.length,'publicação','publicações')} do feed de ${dc(dt(FEED.at(-1).data.slice(0,10)))} a ${dc(dt(ultF.data.slice(0,10)))}. Reação aqui é curtida mais comentário.</p></div>${seg('sIG',cIG,[['soma','Soma dos dois'],['c','Curtidas'],['m','Comentários']],'Critério de destaque')}</div>
  ${faixaPost()}${faixaIG()}<div class="g ig1" id="igt"></div>
  <div class="g v2"><section class="placa"><div class="tit"><h2>Publicações em ordem de destaque</h2></div><div class="posts" id="igl"></div></section>
  <div class="g" style="margin:0;align-content:start"><section class="placa"><div class="tit"><h2>O que o público mais responde</h2></div>${g.length?`<div class="tm">${g.map(z=>`<div><header><b>${TX(z.nome)}</b><span>${nf(z.media)} em média</span></header><i style="--w:${z.media/mx*100}%"></i><small class="q">${pl(z.publicacoes,'publicação','publicações')}</small></div>`).join('')}</div><p class="p q" style="margin-top:14px">Os temas são separados pela legenda. Reação mostra interesse, não venda.</p>`:espera()}</section>
  <section class="placa"><div class="tit"><h2>O que dá para ver hoje</h2></div><ul class="fal">${[['Publicações, reels e stories, com data, legenda e link',1],['Curtidas e comentários de cada um',1],['Seguidores',BASE.igConta.seguidores!=null],['Alcance de cada publicação',temIG('alcance')],['Salvamentos e compartilhamentos',temIG('salvamentos')||temIG('compartilhamentos')],['Resultado de stories e perfil do público',0]].map(z=>`<li class="${z[1]?'sim':'nao'}">${ic(z[1]?'ok':'x')}<span>${z[0]}</span></li>`).join('')}</ul><p class="p q" style="margin-top:14px">O que falta depende de permissão do Instagram ou ainda não é lido.${st?` Último story lido: ${quando(st)}.`:''}</p></section></div></div>`;
};
function insta(){
  if(!FEED.length)return;
  const L=topIG(),X=(LT?.instagram?.destaques||[]).map(z=>[z,BASE.ig.find(p=>p.id==z.publicacao)]).filter(z=>z[1]),cr={soma:'curtidas mais comentários',c:'curtidas',m:'comentários'}[cIG];
  $('igt').innerHTML=cartIG('Último post do feed',ultF,'')+cartIG('Maior destaque',L[0],`Critério: mais ${cr} entre as ${FEED.length} publicações lidas.`)+X.map(z=>cartIG(TX(z[0].etiqueta),z[1],z[0].texto)).join('');
  $('igl').innerHTML=L.map(p=>`<a ${p.u?`href="${E(p.u)}" target="_blank" rel="noopener"`:''}><span class="q">${dc(dt(p.data.slice(0,10)))}</span><b>${p.img?`<img data-foto="${E(p.img)}" alt="">`:''}${E(p.t)}</b><span>${nf(p.c)} <small class="q">curt.</small></span><span>${nf(p.m)} <small class="q">coment.</small></span>${ic('dir')}</a>`).join('');
}
const miniIG=()=>{if(!FEED.length)return'';const t=[...FEED].sort((a,b)=>b.c+b.m-a.c-a.m)[0];return`<section class="placa"><div class="tit"><h2>Seu Instagram</h2><a href="#instagram">Ver tudo</a></div><div class="din">${[['Último post do feed',ultF,`há ${pl(diasF,'dia','dias')}`],['Maior reação desde '+dc(dt(FEED.at(-1).data.slice(0,10))),t,quando(t)]].map(z=>`<div class="mig">${z[1].img?`<span><img data-foto="${E(z[1].img)}" alt=""></span>`:''}<div><small class="q">${z[0]}, ${z[2]}</small><b>${E(z[1].t)}</b><span>${reac(z[1])}</span></div></div>`).join('')}</div></section>`};
/* seletor de datas */
let RC=null;
function pinCal(){
  const c=RC,y=c.mes,nm=(d,o)=>new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+o,1)),m1=isoD(0).slice(0,7),m2=BASE.hoje.slice(0,7),iy=d=>d.toISOString().slice(0,7);
  const mes=d=>{const y0=d.getUTCFullYear(),m0=d.getUTCMonth(),N=new Date(Date.UTC(y0,m0+1,0)).getUTCDate();let h='<span></span>'.repeat(d.getUTCDay());for(let i=1;i<=N;i++){const s=new Date(Date.UTC(y0,m0,i)).toISOString().slice(0,10),k=ixD(s),b=c.b??c.a;h+=`<button data-di="${k}" ${k<0||k>HJ?'disabled':''} class="${k==c.a||k==b?'po':k>c.a&&k<b?'in':''}" aria-label="${i} de ${d.toLocaleDateString('pt-BR',{month:'long',timeZone:'UTC'})}" aria-pressed="${k>=c.a&&k<=b}">${i}</button>`}
    return`<div class="me"><h3>${d.toLocaleDateString('pt-BR',{month:'long',year:'numeric',timeZone:'UTC'})}</h3><div class="gm">${'DSTQQSS'.split('').map(z=>`<span>${z}</span>`).join('')}${h}</div></div>`};
  const b=c.b??c.a,n=b-c.a+1,semC=c.a-n<0;
  $('cal').innerHTML=`<div class="jt"><b>Período</b><button class="ic" data-fechac aria-label="Fechar">${ic('x')}</button></div><div class="cx"><div class="pz">${PRE.map(p=>`<button data-pz="${p[0]}" aria-pressed="${c.k==p[0]}">${p[1]}</button>`).join('')}<button data-pz="x" aria-pressed="${c.k=='x'}">Personalizado</button></div>
  <div class="cd"><div class="nv"><button class="ic" data-mz="-1" aria-label="Mês anterior" ${iy(y)<=m1?'disabled style="opacity:.3"':''}>${ic('esq')}</button><span class="q">${pl(n,'dia','dias')}</span><button class="ic" data-mz="1" aria-label="Próximo mês" ${iy(y)>=m2?'disabled style="opacity:.3"':''}>${ic('dir')}</button></div><div class="ms">${mes(nm(y,-1))}${mes(y)}</div>
  <div class="dd2"><input type="date" id="dA" aria-label="Início" min="${isoD(0)}" max="${BASE.hoje}" value="${isoD(c.a)}"><span class="q">até</span><input type="date" id="dB" aria-label="Fim" min="${isoD(0)}" max="${BASE.hoje}" value="${isoD(b)}"></div>
  <label class="cp2"><input type="checkbox" id="cC" ${c.comp?'checked':''}>Comparar com o período anterior${semC?' (sem dados para este intervalo)':`: ${faixaP(c.a-n,c.a-1)}`}</label>
  <div class="rp"><small class="q">Fuso da conta. Dados de ${dcu(0)} a ${dcu(HJ)}.</small><button class="bt" data-fechac>Cancelar</button><button class="bt ok" id="cOk">Aplicar</button></div></div></div>`;
  const inp=()=>{const a=ixD($('dA').value),b=ixD($('dB').value);if(a>=0&&b<=HJ&&a<=b){Object.assign(c,{k:'x',a,b});pinCal()}};$('dA').onchange=$('dB').onchange=inp;$('cC').onchange=e=>c.comp=e.target.checked;
}
function abreCal(){const d=new Date(iso2(isoD(PER.b)));RC={...PER,comp:COMP,mes:new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1))};pinCal();$('cal').showModal()}
$('dt').onclick=()=>D&&abreCal();
$('cal').onclick=e=>{const b=e.target.closest('button');if(e.target==$('cal'))return $('cal').close();if(!b)return;const d=b.dataset;
  if('fechac'in d)$('cal').close();else if(d.pz){const p=PRE.find(z=>z[0]==d.pz);if(p){Object.assign(RC,{k:p[0],a:p[2],b:p[3]});const x=new Date(iso2(isoD(p[3])));RC.mes=new Date(Date.UTC(x.getUTCFullYear(),x.getUTCMonth(),1))}else RC.k='x';pinCal()}
  else if(d.mz){RC.mes=new Date(Date.UTC(RC.mes.getUTCFullYear(),RC.mes.getUTCMonth()+ +d.mz,1));pinCal()}
  else if(d.di){const k=+d.di;if(RC.k!='x'||RC.b!=null){RC.k='x';RC.a=k;RC.b=null}else{RC.b=Math.max(RC.a,k);RC.a=Math.min(RC.a,k)}pinCal()}
  else if(b.id=='cOk'){PER={k:RC.k,a:RC.a,b:RC.b??RC.a};COMP=RC.comp;$('cal').close();carrega()}};
const botDt=()=>{const p=preN();$('dt').innerHTML=`${ic('hora')}<span>${p?p[1]:'Personalizado'}</span><small>${faixaP(PER.a,PER.b)}</small>${ic('baixo')}`};
const linkPv=a=>a.previa?`<a class="bt ok" style="text-decoration:none;justify-content:center" href="${E(a.previa)}" target="_blank" rel="noopener">Ver como aparece no Instagram</a>`:'';
/* vídeo do anúncio: o endereço vence, então só é pedido no toque. Se falhar ao tocar, pede de novo uma vez */
/* ao abrir o anúncio, pede o endereço antes: com arquivo, mostra o play; sem arquivo, oferece a página da Meta */
const naMeta=u=>`<a class="bt ok" style="text-decoration:none;justify-content:center" href="${E(u)}" target="_blank" rel="noopener noreferrer">Ver o vídeo na Meta</a><br>Abre em outra aba e pode pedir login.`;
let pronto=null;
async function preparaV(a){
  if(!a.video)return;const g=$('gav'),cx=g.querySelector('.jc>.arte'),M=$('vMsg'),b=cx.querySelector('.toca'),diz=h=>{M.hidden=!h;M.innerHTML=h},vivo=()=>cx.isConnected;
  cx.classList.add('semv');diz('Buscando o vídeo');
  await new Promise(ok=>setTimeout(ok,250));if(!vivo())return; // quem passa rápido pelos anúncios não gasta pedido
  try{const r=await PAINEL.video(a.id);if(!vivo())return;if(r.tipo=='video'&&b){pronto={id:a.id,r};cx.classList.remove('semv');b.hidden=false;diz('')}else if(r.tipo=='previa')diz(naMeta(r.endereco));else diz('')}
  catch(e){if(!vivo())return;if(e.status==404||!b)diz('Este vídeo não está disponível agora.');else{cx.classList.remove('semv');b.hidden=false;diz('')}}
}
async function toca(id,b){
  const cx=b.closest('.arte'),M=$('vMsg'),diz=h=>{M.hidden=!h;M.innerHTML=h},some=h=>{cx.querySelector('video')?.remove();cx.classList.remove('indo');b.hidden=false;diz(h)};
  const v=document.createElement('video');v.playsInline=true;v.controls=true;v.preload='metadata';b.hidden=true;cx.classList.add('indo');cx.append(v);diz('Carregando o vídeo');
  let vez=0;const busca=async()=>{vez++;try{const r=pronto?.id==id?pronto.r:await PAINEL.video(id);pronto=null;if(!v.isConnected)return;
    if(r.tipo=='video'){v.src=r.endereco;v.play().then(()=>v.isConnected&&diz(''),()=>v.isConnected&&!v.error&&diz('Toque no vídeo para começar.'))}
    else {some(naMeta(r.endereco));b.hidden=true;cx.classList.add('semv')}
  }catch(e){if(v.isConnected)some(e.status==404?'Este vídeo não está disponível agora.':'Não deu para carregar o vídeo. Toque para tentar de novo.')}};
  v.onloadeddata=()=>cx.classList.remove('indo');v.onerror=()=>{if(!v.isConnected||!v.src)return;vez<2?busca():some('Este vídeo não está disponível agora.')};busca();
}
const semDado=(t,p)=>`<div class="cabe"><div><h1 tabindex="-1">${t}</h1><p>${p}</p></div></div>`;
for(const[r,k]of[['hoje','horas'],['horarios','horas'],['publico','idades']])if(BASE.falta.includes(k)){T[r]=()=>semDado('Indisponível nesta leitura','A Meta não entregou estes números agora. O restante do painel continua valendo.');delete pos[r]}
/* fotos: pedidas só quando chegam perto da tela; sem foto, fica o cartão com o texto do anúncio */
const olhaF=new IntersectionObserver(L=>L.forEach(z=>{if(!z.isIntersecting)return;const i=z.target;olhaF.unobserve(i);PAINEL.foto(i.dataset.foto).then(u=>{i.onload=()=>i.classList.add('foi');i.onerror=()=>i.remove();i.src=u}).catch(()=>i.remove())}),{rootMargin:'300px'});
const achaF=()=>$$('img[data-foto]:not([data-v])').forEach(i=>{i.dataset.v=1;olhaF.observe(i)});new MutationObserver(achaF).observe(document.body,{childList:true,subtree:true});

try{const t=localStorage.getItem('tema');if(t)document.documentElement.dataset.tema=t}catch(e){}
carrega();
})();
