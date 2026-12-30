/* TELAS: desenha o painel a partir de calc() (contas.js). Não sabe de onde os dados vêm. */
(()=>{
const $=i=>document.getElementById(i),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const IC={insta:'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM17 7h.01',casa:'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z',hoje:'M13 3L5 14h6l-1 7 8-11h-6z',camp:'M4 10v4h3l8 5V5L7 10zM18.5 9a4 4 0 0 1 0 6',cria:'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 4M15.5 9h.01',pub:'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.500 3-6 6.500-6s6.500 2.500 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .8 3.500 2.800 3.500 5.500',hora:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.500 2',sino:'M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 21h4',lupa:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l4.500 4.500',copia:'M9 9h11v11H9zM5 15H4V4h11v1',olho:'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',atual:'M20 11a8 8 0 1 0-1 5M20 5v6h-6',tema:'M20 14.5A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z',mais:'M5 7h14M5 12h14M5 17h14',x:'M6 6l12 12M18 6L6 18',ok:'M5 13l4 4L19 7',baixo:'M6 9l6 6 6-6',dir:'M9 6l6 6-6 6',esq:'M15 6l-6 6 6 6',info:'M12 11v6M12 7.500h.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',cart:'M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l12-4v4M17 13.500h.01',cmp:'M4 5h6v14H4zM14 5h6v14h-6z'};
const ic=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
let D,dias=14,met='conversas',filtro='',ordem='conversas',oculto=false,recarga=0,diaSel=-1,pedido=0,rota='',comp=null,mHoje='cliques',mPub='conversas',mHora='conversas',G=null,ultimo=null;
const nf=(v,d=0)=>isFinite(v)?v.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d}):'0';
const rs=v=>oculto?'R$\u00a0••••':isFinite(v)?'R$\u00a0'+nf(v,2):'sem dados';
const pl=(n,a,b)=>nf(n)+' '+(Math.round(n)==1?a:b),q=(a,b)=>b?a/b:NaN;
const dt=s=>{const[a,m,d]=s.split('-');return new Date(a,m-1,d)},mais=n=>{const d=dt(BASE.hoje);d.setDate(d.getDate()+1+Math.floor(n));return d};
const dc=d=>d.toLocaleDateString('pt-BR',{day:'numeric',month:'short'}).replace('.','').replace(' de ',' '),dl=d=>d.toLocaleDateString('pt-BR',{day:'numeric',month:'long'});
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
const orc=()=>D.campanhas.reduce((s,c)=>s+c.orcamento,0),durar=(x=0)=>orc()?Math.max(0,D.conta.saldo+x*(1-BASE.imposto))/orc():0;
const arte=(a,x='')=>`<span class="arte">${pv(a)}${a.imagem?`<img data-foto="${E(a.imagem)}" alt="">`:''}${x}</span>`;
const camp=a=>D.campanhas.find(c=>c.id==a.campanha),ehConv=a=>camp(a).tipo=='conversas';
const seg=(id,at,l,r)=>`<div class="seg" id="${id}" role="group" aria-label="${r}">${l.map(z=>`<button data-v="${z[0]}" aria-pressed="${z[0]==at}">${z[1]}</button>`).join('')}</div>`;
const mm=l=>`<span class="mm">${l.map(z=>`<span>${z[0]}<b>${z[1]}</b></span>`).join('')}</span>`;
const fala=t=>{const a=$('aviso');a.textContent=t;a.hidden=false;clearTimeout(fala.t);fala.t=setTimeout(()=>a.hidden=true,2600)};

/* avisos calculados a partir dos dados */
function avisos(){
  const S=D.saldo,h=D.hoje.horas,tg=h.reduce((t,z)=>t+z.gasto,0),hm=h.reduce((b,z,i)=>z.gasto>h[b].gasto?i:b,0),en=D.anuncios.filter(a=>a.m.gasto>0).sort((a,b)=>b.m.gasto-a.m.gasto);
  const L=[],n=durar(),m=D.resumo.atual,md=kp('cpr').v(m),an=kp('cpr').v(D.resumo.anterior);
  if(D.conta.prepago&&n<9)L.push({t:n<4?'agir':'saber',i:'cart',a:n<4?'Hora de programar a recarga':'Programe a próxima recarga',b:`${S.informado?'No ritmo atual':'Pela estimativa do painel'}, o saldo dura até ${dl(mais(n))}. Sem saldo, os anúncios param.`,pr:'saldo'});
  const cv=D.anuncios.filter(ehConv);
  if(S.parados)L.push({t:'agir',i:'hora',a:`${pl(S.parados,'dia','dias')} sem anúncio no ar`,b:`${S.par.map(p=>faixaP(p.a,p.b)).join(' e ')}. Sem saldo, a conta para e perde o ritmo.`,pr:'saldo'});
  if(tg>0&&h[hm].gasto/tg>.5)L.push({t:'saber',i:'hoje',a:`${nf(h[hm].gasto/tg*100)}% do gasto de hoje saiu entre ${hm}h e ${hm+1}h`,b:`Nessa hora chegaram ${pl(h[hm].conversas,'conversa','conversas')}. Vale conferir se todas foram respondidas.`,ir:'hoje'});
  if(en.length>10){let ac=0,k=0;while(ac<D.resumo.atual.gasto*.5&&k<en.length)ac+=en[k++].m.gasto;L.push({t:'saber',i:'cria',a:`${pl(k,'anúncio leva','anúncios levam')} metade do dinheiro`,b:`São ${en.length} anúncios que gastaram no período. A maioria recebe pouco, e aí fica difícil saber se funciona.`,ir:'criativos'})}
  if(ultF&&diasF>=4)L.push({t:'saber',i:'insta',a:`${pl(diasF,'dia','dias')} sem post novo no feed`,b:`O último foi "${ultF.t}", em ${dc(dt(ultF.data.slice(0,10)))}.`,ir:'instagram'});
  cv.filter(a=>veredito(a)[0]=='r').sort((a,b)=>b.m.gasto-a.m.gasto).slice(0,3).forEach(a=>L.push({t:'agir',i:'cria',a:`${a.nome} está saindo caro`,b:a.m.conversas?`Cada conversa custa ${val('cpr',a.m)}, contra ${rs(md)} na média da conta. Vale conversar sobre trocar esse criativo.`:`Já gastou ${rs(a.m.gasto)} sem trazer conversa.`,ad:a.id}));
  const be=cv.filter(a=>a.m.conversas>=5).sort((a,b)=>kp('cpr').v(a.m)-kp('cpr').v(b.m))[0];
  if(be)L.push({t:'bom',i:'ok',a:`${be.nome} traz a conversa mais barata`,b:`${val('cpr',be.m)} por conversa ${noP()}. Boa base para os próximos criativos.`,ad:be.id});
  const p=(md/an-1)*100;if(isFinite(p)&&Math.abs(p)>=5)L.push({t:p<0?'bom':'agir',i:p<0?'ok':'info',a:`Custo por conversa ${p<0?'caiu':'subiu'} ${nf(Math.abs(p))}%`,b:`Era ${rs(an)} ${antP()} e agora está em ${rs(md)}.`,ir:'visao'});
  D.campanhas.forEach(c=>{if(kp('freq').v(c.m)>3)L.push({t:'saber',i:'pub',a:`Público de "${c.nome}" já viu bastante`,b:`Em média ${val('freq',c.m)} vezes por pessoa no período. Criativo novo ajuda a não cansar.`,ca:c.id});
    c.conjuntos.filter(s=>s.aprendizado).forEach(s=>L.push({t:'saber',i:'info',a:`"${s.nome}" está em aprendizado`,b:'A Meta ainda testa para quem entregar. É normal o custo oscilar nessa fase.',ca:c.id}))});
  const o={agir:0,saber:1,bom:2};return L.sort((a,b)=>o[a.t]-o[b.t]);
}
const av=a=>`<button class="av ${a.t}" ${a.ad?`data-ad="${E(a.ad)}"`:a.pr?`data-pr="${a.pr}"`:a.ca?`data-ca="${E(a.ca)}"`:`data-ir="${a.ir}"`}><span>${ic(a.i)}</span><b>${E(a.a)}</b><p>${E(a.b)}</p></button>`;
const cartao=(a,top,rot)=>{const c=ehConv(a),l=[...(c?[['Conversas',nf(a.m.conversas)],['Por conversa',val('cpr',a.m)]]:[['Alcance',nf(a.m.alcance)],['CPM',val('cpm',a.m)]]),['CTR',val('ctr',a.m)],['Gasto',rs(a.m.gasto)]];
  return`<button class="ad${top?' top':''}" data-ad="${E(a.id)}" ${comp?`aria-pressed="${comp.includes(a.id)}"`:''}><span class="et${top?' o':''}">${rot||E(a.formato)}</span><span class="ck">${ic('ok')}</span>${arte(a)}<h3>${E(a.nome)}</h3>${vd(a)}${top?mm(l):`<span>${l.map(z=>`<span class="r">${z[0]} <b>${z[1]}</b></span>`).join('')}</span>`}</button>`};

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
function tanque(){
  const n=durar(recarga),b=durar(),o=orc(),r=$('recarga');
  $('tanque').innerHTML=Array.from({length:28},(_,i)=>`<i style="--h:${Math.max(0,Math.min(1,b-i))*100}%;--t:${Math.max(0,Math.min(1,n-i))*100}%"></i>`).join('');
  $('rVal').textContent=recarga?'+ R$ '+nf(recarga):'arraste';r.style.setProperty('--v',recarga/r.max*100+'%');r.setAttribute('aria-valuetext',rs(recarga));
  const m=D.resumo.atual,c=recarga*(1-BASE.imposto)*(q(m.conversas,m.gasto)||0);
  $('sim').textContent=recarga?`Anúncios no ar até ${dl(mais(n))} e cerca de ${pl(Math.round(c),'conversa a mais','conversas a mais')}. Estimativa pelo resultado do período escolhido, já sem os impostos.`:'Arraste para ver até quando os anúncios ficam no ar e quantas conversas a recarga pode trazer.';
}
function pontos(){
  const s=$('pontos');if(!s)return;const m=D.resumo.atual,cl=Math.round(q(m.cliques,m.impressoes)*1000)||0,cv=Math.round(q(m.conversas,m.impressoes)*1000)||0,W=s.clientWidth;if(!W)return;
  const co=W>520?50:25,g=W/co,li=1000/co,pos=new Map();s.setAttribute('viewBox',`0 0 ${W} ${li*g}`);s.style.height=li*g+'px';
  for(let i=0;i<cl;i++){let p=(i*613+287)%1000;while(pos.has(p))p=(p+1)%1000;pos.set(p,i<cv)}
  let o='',f='';for(let i=0;i<1000;i++){const c=`cx="${((i%co+.5)*g).toFixed(1)}" cy="${((Math.floor(i/co)+.5)*g).toFixed(1)}"`;if(!pos.has(i))o+=`<circle class="k0" ${c} r="${g*.2}" fill="var(--linha)"/>`;else f+=pos.get(i)?`<circle class="k2" ${c} r="${g*.85}" fill="var(--traco)" stroke="var(--placa)" stroke-width="3"/>`:`<circle class="k1" ${c} r="${g*.4}" fill="var(--tinta)"/>`}
  s.innerHTML=o+f;
}

const T={
visao(){
  const a=D.resumo.atual,b=D.resumo.anterior,x=kp('cpr'),df=x.v(a)-x.v(b),c=D.conta,L=avisos(),n=durar(),mx=Math.max(100,Math.ceil(orc()*20/100)*100);recarga=Math.min(recarga,mx);
  const tile=(z,g)=>`<button data-met="${z.k}" aria-pressed="${z.k==met}"><span>${z.n}</span><b class="n" data-c="${z.k}">${z.f(z.v(a))}</b>${delta(z,a,b)}${g?'':` <small class="q">${z.d}</small>`}</button>`;
  const cl=Math.round(q(a.cliques,a.impressoes)*1000)||0,cv=Math.round(q(a.conversas,a.impressoes)*1000)||0;
  const pod=D.anuncios.filter(ehConv).sort((p,r)=>r.m.conversas-p.m.conversas).slice(0,3);
  return`<div class="cabe"><div><h1 tabindex="-1">${pl(a.conversas,'conversa','conversas')} no WhatsApp ${noP()}</h1><p>${!isFinite(x.v(a))?'Ainda não houve conversas neste período.':`Cada uma custou ${rs(x.v(a))}`+(!isFinite(df)||oculto?'.':Math.abs(df)<.05?', o mesmo que no período anterior.':`, ${rs(Math.abs(df))} a ${df<0?'menos':'mais'} que ${antP()}.`)}</p></div></div>
  ${blocoPri()}<div class="g v1"><section class="placa gr"><div class="abas">${K.slice(0,4).map(z=>tile(z,1)).join('')}</div>
    <div class="corpo"><div class="leg"><b id="gNome"></b><span><i></i>Este período</span><span><i class="a"></i>Anterior</span></div>
    <div class="graf" id="graf"><svg id="svg" tabindex="0" role="img" aria-label="Gráfico por dia. Use as setas para percorrer e Enter para abrir o dia."></svg><div class="dica" id="dica" hidden></div></div>
    <small class="q">Toque em um dia para ver o que cada campanha fez.</small><div class="dia" id="dia" hidden></div></div>
    <div class="sec">${K.slice(4).map(z=>tile(z)).join('')}</div>${isFinite(a.alcance)?'':`<div class="corpo" style="flex:none;border-top:1px solid var(--linha)"><p class="p q">Alcance e frequência não podem ser somados dia a dia, porque a mesma pessoa se repete. Este intervalo ainda não foi lido pronto da Meta.</p>${PAINEL.alcance?'<p><button class="bt" data-alc>Ler o alcance deste período</button></p>':''}</div>`}</section>
  <section class="sal ouro"><h2>${D.saldo.informado?'Saldo para anunciar':'Saldo estimado'}</h2><div class="n">${isFinite(c.saldo)?rs0(c.saldo):'indisponível'}</div>${c.prepago&&!isFinite(c.saldo)?'<p class="ate">A Meta não informou o saldo desta conta.</p>':c.prepago?`<p class="ate">${n<1?'Acaba hoje. Recarregue para não parar.':`Dura até por volta de ${dl(mais(n))}, a ${rs(orc())} por dia`}</p><div class="tanque" id="tanque" role="img" aria-label="Saldo cobre cerca de ${nf(n,1)} dias dos próximos 28"></div><label for="recarga">E se eu recarregar? <b id="rVal"></b></label><input type="range" id="recarga" min="0" max="${mx}" step="50" value="${recarga}"><p class="sim" id="sim"></p><button class="p" data-pr="saldo" style="text-decoration:underline;text-align:left;min-height:32px">${D.saldo.informado?'Ver depósitos e gasto':'A Meta não informa o saldo aqui. Veja como o painel calcula.'}</button>`:'<p class="ate">A Meta cobra automaticamente no cartão cadastrado.</p>'}</section></div>
  <div class="g v2">${dinheiro()}<section class="placa"><div class="tit"><h2>Vale saber</h2><a href="#avisos">Ver ${pl(L.length,'aviso','avisos')}</a></div><div class="avs">${L.filter(z=>z.i!='cart'&&!prioridades().some(p=>z.ad&&p.a.includes(z.ad))).slice(0,5).map(av).join('')}</div></section></div>
  <section class="placa mil g"><div><h2>De cada mil exibições, ${pl(cl,'vira clique','viram clique')}${cv?` e ${pl(cv,'vira conversa','viram conversa')}`:''}</h2><ul id="etapas">${[['Viram',a.impressoes],['Clicaram',a.cliques],['Chamaram',a.conversas]].map((z,i)=>`<li><button data-et="${i}"><i></i>${z[0]}${i?`<span class="pc">${nf(q(z[1],[a.impressoes,a.cliques][i-1])*100||0,i==1?2:0)}% ${i==1?'de quem viu':'de quem clicou'}</span>`:''}<b class="n">${nf(z[1])}</b></button></li>`).join('')}</ul><p class="fim">Vendas não chegam por esta conexão. Para saber quanto cada real vendeu, falta ligar o controle do atendimento.</p></div><svg id="pontos" role="img" aria-label="Mil pontos: ${cl} cliques e ${cv} conversas"></svg></section>
  <div class="g v2"><section class="placa"><div class="tit"><h2>Criativos que mais trazem conversa</h2><a href="#criativos">Ver todos</a></div><div class="podio">${pod.map((p,i)=>`<button class="ad" data-ad="${E(p.id)}"><span class="et${i?'':' o'}">${i+1}º lugar</span>${arte(p)}<h3>${E(p.nome)}</h3><span class="p q">${pl(p.m.conversas,'conversa','conversas')}, ${val('cpr',p.m)} cada</span>${vd(p)}</button>`).join('')}</div></section>${miniIG()}</div>`},
hoje(){
  const h=D.hoje,s=k=>h.horas.reduce((t,z)=>t+z[k],0),md=k=>h.media.slice(0,h.horas.length).reduce((t,z)=>t+z[k],0),o=orc(),p=Math.min(1,s('gasto')/o),pr=s('gasto')/o;
  const cmp=k=>{const x=s(k),m=md(k),z=(x/m-1)*100;return!isFinite(z)?'':Math.abs(z)<3?'no ritmo de sempre':`${nf(Math.abs(z))}% ${z>0?'acima':'abaixo'} do normal a esta hora`};
  return`<div class="cabe"><div><h1 tabindex="-1">Hoje, até ${String(h.horas.length).padStart(2,'0')}h: ${pl(s('conversas'),'conversa','conversas')}</h1><p>O dia ainda está correndo. A Meta pode levar algumas horas para fechar os números.</p></div></div>
  <div class="g h1"><section class="placa anel"><svg viewBox="0 0 200 200" role="img" aria-label="${nf(pr*100)}% do orçamento de hoje usado"><circle cx="100" cy="100" r="86"/><circle class="v" cx="100" cy="100" r="86" pathLength="1" stroke-dasharray="${p} 1.1" transform="rotate(-90 100 100)"/><text x="100" y="106" text-anchor="middle" font-family="Red Hat Display,sans-serif" font-weight="900" font-size="46" letter-spacing="-2" fill="var(--tinta)">${nf(pr*100)}%</text><text x="100" y="130" text-anchor="middle" font-size="14" fill="var(--cinza)">do orçamento</text></svg><p><b class="n">${rs(s('gasto'))}</b> de ${rs(o)}</p></section>
  <section class="placa"><div class="tres">${[['Conversas','conversas',nf],['Cliques','cliques',nf],['Investido','gasto',rs]].map(z=>`<div><span class="p">${z[0]}</span><b class="n">${z[2](s(z[1]))}</b><small class="q">${cmp(z[1])}</small></div>`).join('')}</div>
  <div class="tit"><h2>Hora a hora</h2>${seg('sHoje',mHoje,[['cliques','Cliques'],['conversas','Conversas'],['gasto','Investido']],'Métrica')}</div><div id="hh"></div></section></div>`},
campanhas(){
  const t=D.resumo.atual.gasto,nc=D.campanhas.reduce((s,c)=>s+c.conjuntos.length,0);
  return`<div class="cabe"><div><h1 tabindex="-1">${pl(D.campanhas.length,'campanha ativa','campanhas ativas')}</h1><p>${pl(nc,'conjunto de público','conjuntos de público')} e ${pl(D.anuncios.length,'criativo','criativos')} no ar. Para onde foi cada real ${noP()}:</p></div></div>
  <div class="fatia">${D.campanhas.map(c=>`<button style="--f:${q(c.m.gasto,t)}" data-ca="${E(c.id)}"><b class="n">${nf(q(c.m.gasto,t)*100)}%</b><small>${E(c.nome)}</small></button>`).join('')}</div>
  <div>${D.campanhas.map((c,i)=>{const cv=c.tipo=='conversas';return`<details class="camp" id="k-${E(c.id)}" ${i?'':'open'}><summary><div><span class="st">Ativa</span><h2>${E(c.nome)}</h2><small class="q">${E(c.objetivo)}</small></div><dl>${[['Gasto',rs(c.m.gasto)],cv?['Conversas',nf(c.m.conversas)]:['Alcance',nf(c.m.alcance)],cv?['Por conversa',val('cpr',c.m)]:['CPM',val('cpm',c.m)],['Por dia',rs(c.orcamento)]].map(z=>`<div><dt>${z[0]}</dt><dd>${z[1]}</dd></div>`).join('')}</dl>${ic('baixo')}</summary>
  <div class="dentro">${c.conjuntos.map(s=>`<section class="conj"><span class="st${s.aprendizado?' ap':''}">${s.aprendizado?'Em aprendizado':'Ativo'}</span><h3>${E(s.nome)}</h3><small class="q">${E(s.publico)}</small>${mm([['Gasto',rs(s.m.gasto)],cv?['Por conversa',val('cpr',s.m)]:['Frequência',val('freq',s.m)],['CTR',val('ctr',s.m)],['CPM',val('cpm',s.m)]])}${D.anuncios.filter(a=>a.conjunto==s.id).map(a=>`<button class="lin" data-ad="${E(a.id)}">${arte(a)}<span><b>${E(a.nome)}</b><small class="q">${E(a.formato)}</small></span><span><b>${cv?nf(a.m.conversas):nf(a.m.alcance)}</b><small class="q">${cv?'conversas':'pessoas'}</small></span>${ic('dir')}</button>`).join('')}</section>`).join('')}</div></details>`}).join('')}</div>`},
criativos(){
  return`<div class="cabe"><div><h1 tabindex="-1">${pl(D.anuncios.filter(a=>a.m.impressoes>0).length,'criativo ativo apareceu','criativos ativos apareceram')} ${noP()}</h1><p id="cDica"></p></div></div>
  <div class="ctl"><div class="chips" id="chips" role="group" aria-label="Filtrar por campanha">${[{id:'',nome:'Todos'},...D.campanhas].map(c=>`<button class="bt" data-fi="${E(c.id)}" aria-pressed="${c.id==filtro}">${E(c.nome)}</button>`).join('')}</div>
  <button class="bt" id="bComp" aria-pressed="${!!comp}">${ic('cmp')}Comparar dois</button><select id="ordem" aria-label="Ordenar criativos">${[['conversas','Mais conversas'],['cpr','Conversa mais barata'],['ctr','Maior CTR'],['gasto','Maior gasto']].map(o=>`<option value="${o[0]}"${o[0]==ordem?' selected':''}>${o[1]}</option>`).join('')}</select></div><div class="gal" id="gal"></div>`},
publico(){
  const I=D.publico.idades;let b=null;I.forEach(z=>['f','m'].forEach(s=>{if(!b||z[s].conversas>b.v)b={v:z[s].conversas,t:(s=='f'?'Mulheres':'Homens')+' de '+z.faixa.replace('-',' a ').replace(/^65\+/,'65 ou mais')+' anos'}}));
  return`<div class="cabe"><div><h1 tabindex="-1">${b.v?b.t+' são quem mais chama':'Sem conversas neste período'}</h1><p>Quem está respondendo aos anúncios e em que lugar do Instagram e do Facebook isso acontece.</p></div>${seg('sPub',mPub,[['conversas','Conversas'],['gasto','Investido']],'Métrica')}</div><div class="g p1" id="pub"></div>`},
horarios(){
  return`<div class="cabe"><div><h1 tabindex="-1" id="hT"></h1><p>Bom momento para ter alguém pronto para responder no WhatsApp.</p></div>${seg('sHora',mHora,[['conversas','Conversas'],['cliques','Cliques']],'Métrica')}</div><section class="placa"><div class="calor" id="calor"></div><div class="leitura"><p id="lei"></p><span class="esc">menos <i></i> mais</span></div></section>`},
avisos(){
  const L=avisos(),g=[['agir','Pede atenção'],['saber','Bom saber'],['bom','Indo bem']];
  return`<div class="cabe"><div><h1 tabindex="-1">${L.some(a=>a.t=='agir')?pl(L.filter(a=>a.t=='agir').length,'ponto pede atenção','pontos pedem atenção'):'Nada pedindo atenção agora'}</h1><p>Avisos calculados a partir dos números do período escolhido. Toque para ver de onde vem cada um.</p></div></div><div class="g" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));align-items:start">${g.map(z=>{const l=L.filter(a=>a.t==z[0]);return l.length?`<section class="placa"><div class="tit"><h2>${z[1]}</h2></div><div class="avs">${l.map(av).join('')}</div></section>`:''}).join('')}</div>`}
};
function galeria(){
  const x=kp(ordem),L=D.anuncios.filter(a=>a.m.impressoes>0&&(!filtro||a.campanha==filtro)),nota=a=>{const v=x.v(a.m);return ordem=='cpr'?(a.m.conversas?v:1e9):-(isFinite(v)?v:0)};L.sort((a,b)=>nota(a)-nota(b));
  $('gal').className='gal'+(comp?' cmp':'');$('cDica').textContent=comp?`Escolha dois criativos para colocar lado a lado (${comp.length} de 2).`:`Toque para ver o anúncio completo. "Candidato a mais verba" tem 8 conversas ou mais e custa pelo menos 20% menos que a média. "Rever" custa 50% mais, ou gastou 4 vezes a média quase sem conversa.`;
  $('gal').innerHTML=L.map((a,i)=>cartao(a,!i&&L.length>1,!i&&L.length>1?$('ordem').selectedOptions[0].text:'')).join('');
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
  $('calor').innerHTML='<span></span>'+Array.from({length:12},(_,h)=>`<span class="hh">${h*2}h</span>`).join('')+ord.map(d=>`<span>${DS[d].slice(0,3)}</span>`+M[d].map((v,h)=>`<button class="${d==b[0]&&h==b[1]?'mel':''}" style="--c:${v/mx*100}%" aria-label="${tx(d,h)}" data-t="${tx(d,h)}"></button>`).join('')).join('');
  $('lei').textContent='Toque em um quadro para ver o número.';$$('#calor button').forEach(z=>z.onmouseenter=z.onfocus=z.onclick=()=>$('lei').textContent=z.dataset.t);
}
function conta(){ // números sobem ao entrar
  if(calmo||oculto)return;const t0=performance.now(),L=$$('[data-c]').map(e=>({e,x:kp(e.dataset.c)})).filter(z=>isFinite(z.x.v(D.resumo.atual)));
  const vai=t=>{const p=Math.min(1,(t-t0)/650),k=1-(1-p)**3;L.forEach(z=>z.e.textContent=z.x.f(z.x.v(D.resumo.atual)*(p<1?.55+.45*k:1)));if(p<1&&!oculto)requestAnimationFrame(vai)};requestAnimationFrame(vai);
}
const pos={visao(a){if($('tanque')){tanque();$('recarga').oninput=e=>{recarga=+e.target.value;tanque()}}grafico(a);pontos();dia();if(a)conta();
   const s=$('svg'),ix=e=>Math.round((e.clientX-s.getBoundingClientRect().left-G.X(0))/((G.X(G.n-1)-G.X(0))||1)*(G.n-1)),abreDia=()=>{diaSel=diaSel==G.i?-1:G.i;dia();if(diaSel<0)pousa()};
   s.onpointermove=e=>mira(ix(e));s.onpointerleave=pousa;s.onblur=pousa;s.onclick=e=>{mira(ix(e));abreDia()};s.onkeydown=e=>{const p={ArrowLeft:-1,ArrowRight:1}[e.key];if(p){e.preventDefault();mira(G.i+($('dica').hidden?0:p))}else if(e.key=='Enter')abreDia()};
   obs.disconnect();obs.observe($('graf'));obs.observe($('pontos'));$$('#etapas button').forEach(b=>{b.onmouseenter=b.onfocus=()=>$('pontos').setAttribute('class','f'+b.dataset.et);b.onmouseleave=b.onblur=()=>$('pontos').removeAttribute('class')})},
  hoje:horas,publico,horarios:calor,instagram:insta,criativos(){galeria();$('ordem').onchange=e=>{ordem=e.target.value;galeria()}}};
let larg='';const obs=new ResizeObserver(()=>{if(!$('graf')||!$('pontos'))return;const w=$('graf').clientWidth+'x'+$('graf').clientHeight+'x'+$('pontos').clientWidth;if(w!=larg){larg=w;grafico();pontos()}});

const TELAS=[['visao','Visão geral','casa'],['hoje','Hoje','hoje'],['campanhas','Campanhas','camp'],['criativos','Criativos','cria'],0,['instagram','Seu Instagram','insta'],['publico','Público','pub'],['horarios','Horários','hora'],0,['avisos','Avisos','sino']];
function menu(){
  const n=avisos().filter(a=>a.t=='agir').length,li=(t,c)=>`<a href="#${t[0]}" ${t[0]==rota?'aria-current="page"':''}>${ic(t[2])}${t[1]}${c&&t[0]=='avisos'&&n?`<span class="cont">${n}</span>`:''}</a>`;
  $('nav').innerHTML=TELAS.map(t=>t?li(t,1):'<hr>').join('');
  $('pe').innerHTML=TELAS.slice(0,4).map(t=>li([t[0],t[1].replace(' geral',''),t[2]])).join('')+`<button id="bMais" ${['instagram','publico','horarios','avisos'].includes(rota)?'aria-current="page"':''}>${ic('mais')}Mais${n?'<em></em>':''}</button>`;
  $('reserva').innerHTML=`<small class="q">${D.saldo.informado?'Saldo':'Saldo estimado'}</small><b class="n">${isFinite(D.conta.saldo)?rs0(D.conta.saldo):'indisponível'}</b>${D.conta.prepago&&isFinite(D.conta.saldo)?`<i style="--w:${Math.min(100,durar()/14*100)}%"></i><small class="q">dura ${durar()<1?'menos de 1 dia':'cerca de '+pl(Math.floor(durar()),'dia','dias')}</small>`:''}`;
}
function tela(anima=true){
  const h=location.hash.slice(1),r=T[h]?h:'visao',nova=r!=rota;rota=r;if(!D)return;if(nova){comp=null}
  const t=$('tela');t.innerHTML=T[r]();t.classList.remove('entra');if(anima){void t.offsetWidth;t.classList.add('entra')}
  pos[r]?.(anima);menu();
  $('dt').hidden=r=='hoje'||r=='instagram';
  $('nota').textContent=(r=='hoje'||r=='instagram'?'':`Período: ${faixaP(PER.a,PER.b)}${PER.b==HJ?', com o dia de hoje ainda incompleto':''}. `)+`Dados lidos em ${D.foto}.`+(BASE.exemplo?' Empresa, números e fotos fictícios, para demonstração.':'')+(D.fora[r]>.5?` Só aparecem ${r=='campanhas'?'campanhas ativas':'anúncios ativos'}. Outros ${rs(D.fora[r])} do período foram gastos no que já está pausado.`:'');
  if(nova&&anima&&tela.ja){scrollTo(0,0);t.querySelector('h1')?.focus({preventScroll:true})}tela.ja=1;
}
/* gaveta */
const topo=(t,x='')=>`<div class="jt"><b>${t}</b>${x}<button class="ic" data-fecha aria-label="Fechar">${ic('x')}</button></div>`;
function gaveta(h,larga){const g=$('gav');g.className=larga?'larga':'';g.innerHTML=h;if(!g.open){ultimo=document.activeElement;g.showModal()}g.scrollTop=0}
function abreAd(id){
  const L=D.anuncios.filter(z=>z.m.impressoes>0||z.id==id),i=L.findIndex(z=>z.id==id),a=L[i],c=camp(a),s=c.conjuntos.find(z=>z.id==a.conjunto),cv=ehConv(a),m=D.resumo.atual,ser=(a.diario||[]).map(d=>cv?d.conversas:d.cliques),mx=Math.max(...ser,1);
  const nx=k=>E(L[(i+k+L.length)%L.length].id);
  gaveta(topo(`${i+1} de ${L.length}`,`<button class="ic" data-ad="${nx(-1)}" id="aAnt" aria-label="Criativo anterior">${ic('esq')}</button><button class="ic" data-ad="${nx(1)}" id="aPro" aria-label="Próximo criativo">${ic('dir')}</button>`)+`<div class="jc">${arte(a,`<span class="et">${E(a.formato)}</span>`)}<div><h2 style="font-size:27px">${E(a.nome)}</h2><small class="q">${E(c.nome)}, conjunto ${E(s.nome)}</small><br>${a.nome_meta&&a.nome_meta!=a.nome?`<small class="q">Nome na Meta: ${E(a.nome_meta)}</small>`:''}</div>${vd(a)}${linkPv(a)}<blockquote>${E(a.texto)}</blockquote>
  ${ser.length?`<div><small class="q">${cv?'Conversas':'Cliques'} por dia, ${faixaP(PER.a,PER.b)}</small><div class="mini" role="img" aria-label="${ser.join(', ')}">${ser.map(v=>`<i style="--h:${v/mx*100}%"></i>`).join('')}</div></div>`:''}
  <div class="tb">${(cv?['conversas','cpr','ctr','cpm','cpc','gasto']:['alcance','freq','ctr','cpm','cpc','gasto']).map(k=>{const x=kp(k),u=x.v(a.m),t=x.v(m),som=['conversas','gasto','alcance'].includes(k),d=x.boa&&!som&&isFinite(u)?(u-t)*x.boa:0;return`<div><span>${x.n}</span><b class="n">${val(k,a.m)}</b><small><span>${x.d}</span>${som?'':`<span>média ${x.f(t)}${d?` <em class="dl ${d>0?'b':'r'}">${d>0?'melhor':'pior'}</em>`:''}</span>`}</small></div>`}).join('')}</div></div>`);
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
  const t=[`*${D.conta.nome}, ${faixaP(PER.a,PER.b)}*`,BASE.exemplo?'(dados de exemplo, empresa e números fictícios)':'',`Investido: ${rs(a.gasto)}`,`Conversas no WhatsApp: ${nf(a.conversas)}`,`Custo por conversa: ${val('cpr',a)}${isFinite(p)&&Math.abs(p)>=1?` (${p<0?'caiu':'subiu'} ${nf(Math.abs(p))}%)`:''}`,isFinite(a.alcance)?`Alcance: ${nf(a.alcance)} pessoas`:'',be?`Criativo destaque: ${be.nome}`:'',isFinite(D.conta.saldo)?`${D.saldo.informado?'Saldo':'Saldo estimado'}: ${rs(D.conta.saldo)}, dura até ${dl(mais(durar()))}`:''].filter(Boolean).join('\n').replace(/\u00a0/g,' ');
  try{await navigator.clipboard.writeText(t);fala('Resumo copiado. É só colar no WhatsApp.')}catch(e){gaveta(topo('Copie o resumo')+`<div class="jc"><blockquote style="white-space:pre-line;user-select:all">${E(t)}</blockquote></div>`)}
}
function tema(){const r=document.documentElement,c=r.dataset.tema=='claro'?'escuro':'claro';r.dataset.tema=c;try{localStorage.setItem('tema',c)}catch(e){}}
function olho(){oculto=!oculto;$('bOlho').setAttribute('aria-pressed',oculto);tela(false);fala(oculto?'Valores em reais ocultos':'Valores visíveis de novo')}
async function carrega(manual){
  const eu=++pedido;botDt();
  if(manual){const b=$('bAtual');b.classList.remove('gira');void b.offsetWidth;b.classList.add('gira')}
  if(!D)$('tela').innerHTML='<div class="cabe"><div><h1>Buscando suas campanhas</h1><p>Leva só alguns segundos.</p></div></div>';
  try{const r=calc();dias=r.n;if(eu!=pedido)return;D=r}
  catch(e){if(eu!=pedido)return;if(D)fala('Não deu para atualizar. Mostrando os últimos números.');else $('tela').innerHTML='<div class="cabe"><div><h1>Não conseguimos falar com a Meta agora</h1><p>Seus anúncios continuam rodando normalmente. Só a leitura dos números falhou.</p><p><button class="bt" data-denovo>Tentar de novo</button></p></div></div>';return}
  diaSel=-1;if(!D.campanhas.some(c=>c.id==filtro))filtro='';
  const st=BASE.exemplo?'Dados de exemplo':'Lido em '+D.foto;
  $('ini').textContent=D.conta.nome[0];$('nome1').textContent=$('nome2').textContent=D.conta.nome;$('st1').textContent=$('st2').textContent=st;
  tela();if(manual)0;
}
$('bBusca').innerHTML=ic('lupa')+'<span>Buscar campanha ou criativo</span><kbd>/</kbd>';$('bCopia').innerHTML=ic('copia')+'<span class="rot">Copiar resumo</span>';$('bOlho').innerHTML=ic('olho');$('bAtual').innerHTML=ic('atual');$('bTema').innerHTML=ic('tema');
$('bBusca').onclick=abreBusca;$('bCopia').onclick=()=>D&&copia();$('bOlho').onclick=()=>D&&olho();$('bAtual').onclick=()=>location.reload();$('bTema').onclick=tema;
document.addEventListener('click',e=>{
  const b=e.target.closest('button,a');if(e.target.closest('#cal'))return;if(e.target.tagName=='DIALOG')return e.target.close();if(!b)return;const d=b.dataset;
  if('fecha'in d)$('gav').close();
  else if('denovo'in d)location.reload();
  else if(d.r)vaiR(+d.r);
  else if(d.ad){if(comp&&rota=='criativos'&&!$('gav').open){comp=comp.includes(d.ad)?comp.filter(z=>z!=d.ad):[...comp,d.ad].slice(-2);galeria();if(comp.length==2)compara()}else abreAd(d.ad)}
  else if(d.pr)gaveta(GV[d.pr]());
  else if(d.ses)PAINEL[d.ses]();
  else if('alc'in d)buscaAlc(b);
  else if(d.ca)abreCamp(d.ca);
  else if(d.ir){if(rota==d.ir)scrollTo({top:0,behavior:calmo?'auto':'smooth'});else location.hash=d.ir}
  else if(d.met){met=d.met;$$('[data-met]').forEach(z=>z.setAttribute('aria-pressed',z.dataset.met==met));grafico(1);if($('graf').getBoundingClientRect().top<60)$('graf').scrollIntoView({block:'center',behavior:calmo?'auto':'smooth'})}
  else if('fi'in d){filtro=d.fi;$$('[data-fi]').forEach(z=>z.setAttribute('aria-pressed',z.dataset.fi==filtro));galeria()}
  else if(b.id=='bComp'){comp=comp?null:[];b.setAttribute('aria-pressed',!!comp);galeria()}
  else if(b.id=='fDia'){diaSel=-1;dia();pousa()}
  else if(b.id=='bMais')gaveta(topo('Mais')+`<div class="mais">${TELAS.slice(5).filter(Boolean).map(t=>`<a href="#${t[0]}" data-m>${ic(t[2])}${t[1]}</a>`).join('')}<button data-m id="mCopia">${ic('copia')}Copiar resumo</button><button data-m id="mTema">${ic('tema')}Trocar tema</button></div>`);
  else if('m'in d){$('gav').close();if(b.id=='mCopia')copia();if(b.id=='mTema')tema()}
  else if(d.v){const g=b.parentNode;$$('button',g).forEach(z=>z.setAttribute('aria-pressed',z==b));if(g.id=='sIG'){cIG=d.v;insta()}if(g.id=='sHoje'){mHoje=d.v;horas()}if(g.id=='sPub'){mPub=d.v;publico()}if(g.id=='sHora'){mHora=d.v;calor()}}
});
$('gav').onclose=()=>{if(comp?.length==2){comp=[];galeria()}if(ultimo?.isConnected)ultimo.focus({preventScroll:true})};
document.addEventListener('keydown',e=>{if(e.key=='/'&&!/INPUT|SELECT/.test(e.target.tagName)){e.preventDefault();abreBusca()}if($('gav').open){if(e.key=='ArrowRight')$('aPro')?.click();if(e.key=='ArrowLeft')$('aAnt')?.click()}});
addEventListener('hashchange',()=>{const h=location.hash.slice(1)||'visao';if(h!=rota&&T[h])tela()});addEventListener('popstate',()=>{const h=location.hash.slice(1)||'visao';if(h!=rota&&T[h])tela()});
/* ===== versão 2: período, prioridades, dinheiro, Instagram e prévias ===== */
const dcu=k=>dc(dt(isoD(k))),faixaP=(a,b)=>a==b?dcu(a):`${dcu(a)} a ${dcu(b)}`,preN=()=>PRE.find(p=>p[0]==PER.k);
const noP=()=>({hoje:'hoje',ontem:'ontem',h_o:'entre ontem e hoje',sem:'nesta semana',semp:'na semana passada',mes:'neste mês',mesp:'no mês passado'}[PER.k]||(/^\d+$/.test(PER.k)?`em ${PER.k} dias`:PER.a==PER.b?`em ${dcu(PER.a)}`:`de ${faixaP(PER.a,PER.b)}`));
const antP=()=>D.n==1?'no dia anterior':`nos ${D.n} dias anteriores`;
const rs0=v=>oculto?rs(v):'R$\u00a0'+nf(v);
const SEM=v=>isFinite(v)?nf(v):'indisponível';
const chC=m=>q(m.conversas,m.cliques);
function veredito(a){
  const md=kp('cpr').v(D.resumo.atual),m=a.m,c=kp('cpr').v(m);
  if(!m.impressoes)return['q','Sem entrega no período'];
  if(m.conversas>=8&&c<=md*.8)return['b','Candidato a mais verba'];
  if(m.conversas>=3?c>=md*1.5:m.gasto>=md*4)return['r','Rever'];
  return m.conversas>=5?['m','Dentro da média']:['q','Poucos dados ainda'];
}
const vd=a=>{const v=veredito(a);return`<span class="vd ${v[0]}">${v[1]}</span>`};
const cab=a=>{const l=(a.texto||a.titulo||a.nome).split('\n').map(z=>z.replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{20E3}\u{200D}✅®️]/gu,'').trim()).filter(z=>/[\p{L}]{3}/u.test(z));return(l[0]||a.nome).length<34&&l[1]?l[0]+'. '+l[1]:l[0]||a.nome};
const pv=a=>`<span class="pv"><i>${BASE.perfil?E(BASE.perfil)+' · ':''}${E(a.formato).toLowerCase()}</i><b>${E(cab(a))}</b><u>Enviar mensagem</u></span>`;
function prioridades(){
  const L=[],S=D.saldo,n=durar(),m=D.resumo.atual,md=chC(m);
  if(n<5)L.push({c:'risco_',s:'Risco',i:'cart',n:n<1?'menos de 1 dia':`cerca de ${pl(Math.round(n),'dia','dias')}`,t:`Os anúncios podem parar por volta de ${dl(mais(n))}`,p:`${S.L.length?`O último depósito foi de ${rs0(S.L.at(-1).v)}, em ${dc(dt(S.L.at(-1).data))}. `:''}${S.informado?'Restam':'Pela conta do painel, restam'} cerca de ${rs0(S.resta)}, e as campanhas usam ${rs0(S.orc)} por dia. ${S.parados?`Desde ${dcu(Math.max(0,S.L[0].i-3))} já foram ${pl(S.parados,'dia','dias')} sem anúncio no ar.`:''}`,f:'Ver a conta e as paradas',a:'data-pr="saldo"'});
  const C=D.campanhas.filter(c=>c.m.conversas>=10).sort((x,y)=>kp('cpr').v(x.m)-kp('cpr').v(y.m)),b=C[0],w=C.at(-1),r=C.length>1?kp('cpr').v(w.m)/kp('cpr').v(b.m):0;
  if(r>=1.3)L.push({c:'oport',s:'Oportunidade',i:'ok',n:`${nf(r,1)}x`,t:`é quanto a conversa de "${w.nome}" custa em relação a "${b.nome}"`,p:`São ${val('cpr',w.m)} contra ${val('cpr',b.m)}, no mesmo período. Antes de mover verba, veja com o atendimento qual das duas fecha mais vendas.`,f:'Comparar as campanhas',a:'data-pr="verba"'});
  const g=D.anuncios.filter(a=>a.m.cliques>=20&&a.m.gasto>=m.gasto*.04&&chC(a.m)<md*.7).sort((x,y)=>y.m.gasto-x.m.gasto)[0];
  if(g)L.push({c:'garg',s:'Gargalo',i:'info',n:`${nf(chC(g.m)*100)}%`,t:`dos cliques em "${g.nome}" viram conversa`,p:`Na conta toda são ${nf(md*100)}%. O anúncio levou ${rs(g.m.gasto)}, teve ${pl(g.m.cliques,'clique','cliques')} e trouxe ${pl(g.m.conversas,'conversa','conversas')}. Muita gente clica e não chama.`,f:'Abrir o anúncio',a:`data-ad="${E(g.id)}"`});
  return L.slice(0,3);
}
const blocoPri=()=>{const L=prioridades();return L.length?`<section class="agora"><h2>O que fazer agora</h2><div class="pri">${L.map(z=>`<button class="${z.c}" ${z.a}><small>${ic(z.i)}${z.s}</small><span class="n">${z.n}</span><b class="t">${E(z.t)}</b><p>${E(z.p)}</p><span class="f">${z.f}</span></button>`).join('')}</div></section>`:''};
function dinheiro(){
  const m=D.resumo.atual,L=[...D.campanhas].filter(c=>c.m.gasto>0).sort((a,b)=>b.m.gasto-a.m.gasto).map(c=>({n:c.nome,g:c.m.gasto,c:c.m.conversas,id:c.id}));
  if(D.fora.campanhas>.5)L.push({n:'Campanhas já pausadas',g:D.fora.campanhas,c:D.fora.conv});
  const p=(v,t)=>nf(q(v,t)*100||0);
  return`<section class="placa"><div class="tit"><h2>Para onde foi seu dinheiro</h2><a href="#campanhas">Ver campanhas</a></div>${L.length?`<div class="din">${L.map(z=>`<div><header><b>${E(z.n)}</b><span class="q">${z.c?rs(z.g/z.c)+' por conversa':'sem conversas'}</span></header><div class="bb"><span>Dinheiro</span><i style="--w:${p(z.g,m.gasto)}%"></i><em>${p(z.g,m.gasto)}%</em><span>Conversas</span><i class="c" style="--w:${p(z.c,m.conversas)}%"></i><em>${p(z.c,m.conversas)}%</em></div></div>`).join('')}</div><p class="p q" style="margin-top:16px">Quando a barra de conversas é maior que a de dinheiro, a campanha rende acima da média. Conversa ainda não é venda.</p>`:'<p class="q">Não houve gasto neste período.</p>'}</section>`;
}
/* gavetas das prioridades */
const GV={saldo(){const S=D.saldo,F=S.ciclos.slice(0,-1).filter(c=>c.liq),dif=Math.max(0,...F.map(c=>Math.abs(c.liq-c.gasto)));if(!isFinite(S.resta))return topo('Saldo')+`<div class="jc"><h2>Saldo indisponível</h2><p>A Meta não informou o saldo desta conta, e o histórico de depósitos também não chegou.</p></div>`;
 return topo('Fôlego do saldo')+`<div class="jc"><h2>Restam cerca de ${rs0(S.resta)} para anunciar</h2><p>${S.informado?`Valor informado pela Meta em ${BASE.foto}.`:`É uma estimativa do painel, não o saldo informado pela Meta. A conta soma os depósitos do histórico da conta, tira ${nf(BASE.imposto*100,2)}% de impostos que a Meta repassa no Brasil e desconta o que foi gasto até ${BASE.foto}.`}</p>
  ${S.ciclos.length?`<h3>Depósitos e gasto</h3>${!S.informado&&F.length?`<p>${F.length==1?'No ciclo já encerrado':`Nos ${F.length} ciclos já encerrados`}, a diferença entre a conta e o gasto foi de até ${rs(dif)}.</p>`:''}<table class="tab"><tr><th>Ciclo</th><th>Depósito</th><th>Vira anúncio</th><th>Gasto</th></tr>${S.ciclos.map((c,i)=>`<tr><td>${faixaP(c.ini,c.fim??c.ini)}${i==S.ciclos.length-1?', em curso':''}</td><td>${rs(c.dep)}</td><td>${rs(c.liq)}</td><td>${rs(c.gasto)}</td></tr>`).join('')}</table>`:''}
  ${S.par.length?`<h3>Dias sem anúncio no ar</h3><p>${S.par.map(p=>{const l=S.L.find(l=>l.i>p.b);return`${faixaP(p.a,p.b)}: ${pl(p.b-p.a+1,'dia','dias')}.${l&&l.i==p.b+1?` Os anúncios voltaram no dia do depósito de ${dc(dt(l.data))}.`:''}`}).join('<br>')}</p><p>Nos 30 dias anteriores a hoje, os dias com anúncio tiveram em média ${pl(S.media,'conversa','conversas')}. Não dá para afirmar quantas viriam nos dias parados.</p>`:''}
  <h3>Próximo passo</h3><p>Combine um dia fixo de recarga. A ${rs(S.orc)} por dia, cada depósito de ${rs(500)} cobre cerca de ${nf(500*(1-BASE.imposto)/S.orc,1)} dias.</p></div>`},
 verba(){const m=D.resumo.atual,L=[...D.campanhas].sort((a,b)=>(kp('cpr').v(a.m)||1e9)-(kp('cpr').v(b.m)||1e9));return topo('Comparar campanhas')+`<div class="jc"><h2>Quanto custa cada conversa</h2><table class="tab"><tr><th>Campanha</th><th>Por conversa</th><th>Dinheiro</th><th>Conversas</th></tr>${L.map(c=>`<tr><td>${E(c.nome)}</td><td><b>${val('cpr',c.m)}</b></td><td>${nf(q(c.m.gasto,m.gasto)*100||0)}%</td><td>${nf(q(c.m.conversas,m.conversas)*100||0)}%</td></tr>`).join('')}</table>
  <h3>Antes de mover verba</h3><p>Cada campanha fala com um público e vende algo diferente. A conversa mais barata só é melhor se também virar venda. A Meta não informa vendas por esta conexão.</p><h3>Como testar</h3><p>Pergunte ao atendimento quantas conversas de cada campanha fecharam no período. Se a proporção for parecida, passe uma parte pequena do orçamento para a campanha mais barata e compare depois de 7 dias.</p></div>`}};
/* Instagram */
let cIG='soma';const vIG=p=>cIG=='c'?p.c:cIG=='m'?p.m:p.c+p.m,TI={gente:'Pessoas e bastidores',oferta:'Ofertas'};
const FEED=BASE.ig.filter(p=>p.k!='story'),ultF=FEED[0],diasF=ultF?HJ-ixD(ultF.data.slice(0,10)):0,topIG=()=>[...FEED].sort((a,b)=>vIG(b)-vIG(a));
const quando=p=>dc(dt(p.data.slice(0,10)))+(p.data[10]?', '+p.data.slice(11).replace(':','h'):'');
const reac=p=>`${pl(p.c,'curtida','curtidas')} e ${pl(p.m,'comentário','comentários')}`;
function candidato(){for(const p of [...FEED].sort((a,b)=>b.c+b.m-a.c-a.m).slice(0,5)){const c=D.campanhas.find(c=>nu(c.nome).split(/\W+/).some(w=>w.length>6&&!/^(whatsapp|conversas?|mensagens|campanha|remarketing|instagram)$/.test(w)&&nu(p.t).includes(w)));if(c)return{p,c}}}
const cartIG=(tag,p,extra)=>`<section class="placa ig">${p.img?`<span class="fig"><img data-foto="${E(p.img)}" alt=""></span>`:''}<span class="et" style="position:static">${tag}</span><h3>${E(p.t)}</h3><span class="q">${quando(p)} · ${E(p.f)}</span>${mm([['Curtidas',nf(p.c)],['Comentários',nf(p.m)]])}<p class="p">${extra}</p>${p.u?`<a class="bt" href="${E(p.u)}" target="_blank" rel="noopener">Abrir no Instagram</a>`:''}</section>`;
T.instagram=()=>{
  if(!FEED.length)return semDado('Seu Instagram','O Instagram deste cliente ainda não está conectado, ou não há publicações no período lido.');
  const k=candidato(),st=BASE.ig.find(p=>p.k=='story'),g=['gente','oferta'].map(t=>{const L=FEED.filter(p=>p.k==t);return{t,n:L.length,m:L.reduce((s,p)=>s+p.c+p.m,0)/L.length}}),mx=Math.max(...g.map(z=>z.m||0),1),rz=g.every(z=>z.n>2)?g[0].m/g[1].m:NaN;
  const caro=k&&[...D.campanhas].filter(c=>c.m.conversas).sort((a,b)=>kp('cpr').v(b.m)-kp('cpr').v(a.m))[0]?.id==k.c.id;
  return`<div class="cabe"><div><h1 tabindex="-1">${rz>=1.2?`Post de pessoas e bastidores rende ${nf(rz,1)} vezes a reação de uma oferta`:rz<=.83?`Post de oferta rende ${nf(1/rz,1)} vezes a reação dos bastidores`:`${pl(FEED.length,'publicação','publicações')} no feed`}</h1><p>${BASE.perfil?`Perfil ${E(BASE.perfil)}, `:''}${pl(FEED.length,'publicação','publicações')} do feed de ${dc(dt(FEED.at(-1).data.slice(0,10)))} a ${dc(dt(ultF.data.slice(0,10)))}. Reação aqui é curtida mais comentário.</p></div>${seg('sIG',cIG,[['soma','Soma dos dois'],['c','Curtidas'],['m','Comentários']],'Critério de destaque')}</div>
  <div class="g ig1" id="igt"></div>
  <div class="g v2"><section class="placa"><div class="tit"><h2>Publicações em ordem de destaque</h2></div><div class="posts" id="igl"></div></section>
  <div class="g" style="margin:0;align-content:start"><section class="placa"><div class="tit"><h2>O que o público mais responde</h2></div><div class="tm">${g.filter(z=>z.n).map(z=>`<div><header><b>${TI[z.t]}</b><span>${nf(z.m)} em média</span></header><i style="--w:${z.m/mx*100}%"></i><small class="q">${z.n} publicações</small></div>`).join('')}</div><p class="p q" style="margin-top:14px">Os temas são separados pela legenda. Reação mostra interesse, não venda.</p></section>
  <section class="placa"><div class="tit"><h2>O que dá para ver hoje</h2></div><ul class="fal">${['Publicações, reels e stories, com data, legenda e link','Curtidas e comentários de cada um'].map(t=>`<li class="sim">${ic('ok')}<span>${t}</span></li>`).join('')}${['Seguidores e visitas ao perfil','Alcance, salvamentos e compartilhamentos de cada post','Resultado de stories e perfil do público'].map(t=>`<li class="nao">${ic('x')}<span>${t}</span></li>`).join('')}</ul><p class="p q" style="margin-top:14px">O que falta depende da API do Instagram, com permissão de estatísticas do perfil.${st?` Último story lido: ${quando(st)}.`:''}</p></section></div></div>`;
};
function insta(){
  if(!FEED.length)return;
  const L=topIG(),k=candidato(),cr={soma:'curtidas mais comentários',c:'curtidas',m:'comentários'}[cIG];
  const caro=k&&[...D.campanhas].filter(c=>c.m.conversas).sort((a,b)=>kp('cpr').v(b.m)-kp('cpr').v(a.m))[0]?.id==k.c.id;
  $('igt').innerHTML=cartIG('Último post do feed',ultF,`${diasF?`Há ${pl(diasF,'dia','dias')} sem publicação nova no feed.`:'Publicado hoje.'}`)+cartIG('Maior destaque',L[0],`Critério: mais ${cr} entre as ${FEED.length} publicações lidas.`)+(k?cartIG('Candidato a anúncio',k.p,`${k.p==L[0]?'É o post que mais mexeu com o público e':'Está entre os de maior reação e'} fala do mesmo assunto da campanha "${E(k.c.nome)}"${caro?', que hoje tem a conversa mais cara':''}. Vale um teste, porque reação não garante venda.`):'');
  $('igl').innerHTML=L.map(p=>`<a ${p.u?`href="${E(p.u)}" target="_blank" rel="noopener"`:''}><span class="q">${dc(dt(p.data.slice(0,10)))}</span><b>${p.img?`<img data-foto="${E(p.img)}" alt="">`:''}${E(p.t)}</b><span>${nf(p.c)} <small class="q">curt.</small></span><span>${nf(p.m)} <small class="q">coment.</small></span>${ic('dir')}</a>`).join('');
}
const miniIG=()=>{if(!FEED.length)return'';const t=[...FEED].sort((a,b)=>b.c+b.m-a.c-a.m)[0];return`<section class="placa"><div class="tit"><h2>Seu Instagram</h2><a href="#instagram">Ver tudo</a></div><div class="din">${[['Último post do feed',ultF,`há ${pl(diasF,'dia','dias')}`],['Maior reação desde '+dc(dt(FEED.at(-1).data.slice(0,10))),t,quando(t)]].map(z=>`<div><small class="q">${z[0]}, ${z[2]}</small><b style="font-size:18px">${E(z[1].t)}</b><span>${reac(z[1])}</span></div>`).join('')}</div></section>`};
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
/* alcance de um período livre: vem pronto da API, nunca somado */
async function buscaAlc(b){b.disabled=true;b.textContent='Lendo o alcance';const j=[isoD(PER.a),isoD(PER.b)];try{juntaAlc(BASE,await PAINEL.alcance(...j));carrega()}catch(e){b.textContent='Não deu para ler agora. Tentar de novo';b.disabled=false}}
const linkPv=a=>a.previa?`<a class="bt ok" style="text-decoration:none;justify-content:center" href="${E(a.previa)}" target="_blank" rel="noopener">Ver como aparece no Instagram</a>`:'';
const semDado=(t,p)=>`<div class="cabe"><div><h1 tabindex="-1">${t}</h1><p>${p}</p></div></div>`;
for(const[r,k]of[['hoje','horas'],['horarios','horas'],['publico','idades']])if(BASE.falta.includes(k)){T[r]=()=>semDado('Indisponível nesta leitura','A Meta não entregou estes números agora. O restante do painel continua valendo.');delete pos[r]}
/* fotos: pedidas só quando chegam perto da tela; sem foto, fica o cartão com o texto do anúncio */
const olhaF=new IntersectionObserver(L=>L.forEach(z=>{if(!z.isIntersecting)return;const i=z.target;olhaF.unobserve(i);PAINEL.foto(i.dataset.foto).then(u=>{i.onload=()=>i.classList.add('foi');i.onerror=()=>i.remove();i.src=u}).catch(()=>i.remove())}),{rootMargin:'300px'});
const achaF=()=>$$('img[data-foto]:not([data-v])').forEach(i=>{i.dataset.v=1;olhaF.observe(i)});new MutationObserver(achaF).observe(document.body,{childList:true,subtree:true});

try{const t=localStorage.getItem('tema');if(t)document.documentElement.dataset.tema=t}catch(e){}
carrega();
})();
