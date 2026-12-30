/* CONTAS: recebe os números por dia (window.BASE, montado em dados.js) e soma só o que pode ser somado.
   Alcance e frequência vêm prontos por janela; sem janela pronta, ficam indisponíveis. */
const BASE=window.BASE;
const DIA=864e5,iso2=s=>{const[a,m,d]=s.split('-').map(Number);return Date.UTC(a,m-1,d)},isoD=k=>new Date(iso2(BASE.inicio)+k*DIA).toISOString().slice(0,10),ixD=s=>Math.round((iso2(s)-iso2(BASE.inicio))/DIA);
const HJ=BASE.n-1,Z4=[0,0,0,0];
const PRE=(()=>{const sem=new Date(iso2(BASE.hoje)).getUTCDay(),dm=+BASE.hoje.slice(8),u=HJ-1;return[
 ['hoje','Hoje',HJ,HJ],['ontem','Ontem',u,u],['h_o','Hoje e ontem',u,HJ],['7','Últimos 7 dias',u-6,u],['14','Últimos 14 dias',u-13,u],['28','Últimos 28 dias',u-27,u],['30','Últimos 30 dias',u-29,u],
 ['sem','Esta semana',HJ-sem,HJ],['semp','Semana passada',HJ-sem-7,HJ-sem-1],['mes','Este mês',HJ-dm+1,HJ],['mesp','Mês passado',HJ-dm+1-new Date(iso2(BASE.hoje.slice(0,8)+'01')-DIA).getUTCDate(),HJ-dm],['max','Tudo o que foi lido',0,HJ]].filter(p=>p[2]>=0)})();
let PER=HJ>13?{k:'14',a:HJ-14,b:HJ-1}:{k:'max',a:0,b:HJ},COMP=true;
function calc(){
  const{a,b}=PER,n=b-a+1,ok=COMP&&a-n>=0,M=v=>({gasto:v[0],gasto_conv:v[0],impressoes:v[1],cliques:v[2],conversas:v[3],alcance:v[4]??NaN});
  const jan=(x,y)=>isoD(x)+'|'+isoD(y),S=(f,x,y)=>{const t=[0,0,0,0];for(let i=x;i<=y;i++){const v=f(i)||Z4;for(let j=0;j<4;j++)t[j]+=v[j]}t[0]=Math.round(t[0]*100)/100;return t};
  const alc=(x,y)=>x==y?BASE.conta[x][4]:BASE.alc[jan(x,y)]??NaN,um=(f,o)=>[...S(f,a,b),o?.[jan(a,b)]??NaN],seq=(x,y)=>Array.from({length:y-x+1},(_,i)=>x+i);
  const anuncios=BASE.anuncios.map(z=>({...z,m:M(um(i=>z.dias[i],z.alc)),diario:seq(a,b).map(i=>{const v=z.dias[i]||Z4;return{cliques:v[2],conversas:v[3]}})}));
  const campanhas=BASE.campanhas.map(c=>({...c,tipo:'conversas',m:M(um(i=>c.dias[i],c.alc)),conjuntos:c.conjuntos.map(s=>{const L=BASE.anuncios.filter(z=>z.conjunto==s.id);return{...s,m:M(um(i=>L.reduce((t,z)=>{const v=z.dias[i];return v?t.map((q,j)=>q+v[j]):t},Z4),s.alc))}})}));
  const at=M([...S(i=>BASE.conta[i],a,b),alc(a,b)]),an=ok?M([...S(i=>BASE.conta[i],a-n,a-1),alc(a-n,a-1)]):M([NaN,NaN,NaN,NaN,NaN]);
  const gr={conversas:[...Array(7)].map(()=>Array(12).fill(0)),cliques:[...Array(7)].map(()=>Array(12).fill(0))},idd=BASE.faixas.map(f=>({faixa:f,f:{conversas:0,gasto:0},m:{conversas:0,gasto:0}})),fora={conversas:0,gasto:0},lug=BASE.lugares.map(nome=>({nome,conversas:0,gasto:0}));
  for(let i=a;i<=b;i++){const w=new Date(iso2(isoD(i))).getUTCDay();
    BASE.hora[i].forEach((h,k)=>{gr.cliques[w][k>>1]+=h[1];gr.conversas[w][k>>1]+=h[2]});
    BASE.idade[i].forEach((v,k)=>{const t=k==12?fora:idd[k>>1][k%2?'m':'f'];t.conversas+=v[0];t.gasto+=v[1]});
    BASE.lug[i].forEach((v,k)=>{lug[k].conversas+=v[0];lug[k].gasto+=v[1]})}
  const H=BASE.hora[HJ].slice(0,BASE.horaFoto).map(h=>({gasto:h[0],cliques:h[1],conversas:h[2]})),md=Array.from({length:24},(_,k)=>{const t=[0,0,0];for(let i=Math.max(0,HJ-14);i<HJ;i++)BASE.hora[i][k].forEach((v,j)=>t[j]+=v/Math.min(14,HJ||1));return{gasto:t[0],cliques:t[1],conversas:t[2]}});
  const D={foto:BASE.foto,resumo:{atual:at,anterior:an},temAnt:ok,n,campanhas,anuncios,publico:{idades:idd,fora,lugares:lug.filter(z=>z.gasto>0)},horarios:gr,hoje:{horas:H,media:md},
    diario:seq(a,b).map(i=>({data:isoD(i),...M(BASE.conta[i]),campanhas:Object.fromEntries(BASE.campanhas.map(c=>[c.id,M(c.dias[i])]))})),anterior:ok?seq(a-n,a-1).map(i=>M(BASE.conta[i])):[]};
  const soma=L=>L.reduce((s,z)=>s+z.m.gasto,0);D.fora={campanhas:Math.max(0,at.gasto-soma(campanhas)),conv:at.conversas-campanhas.reduce((s,c)=>s+c.m.conversas,0),criativos:Math.max(0,at.gasto-soma(anuncios))};
  D.saldo=saldo();D.conta={nome:BASE.nome,prepago:true,saldo:D.saldo.resta};return D;
}
/* Saldo: usa o valor informado pela API. Sem ele, estima por depósitos, menos imposto, menos gasto. Sem nenhum dos dois, fica indisponível (NaN). */
function saldo(){
  const L=BASE.depositos.map(d=>({i:ixD(d.data),data:d.data,h:d.hora,v:d.valor,liq:d.valor*(1-BASE.imposto)})).filter(d=>d.i>=0&&d.i<=HJ).sort((a,b)=>a.i-b.i),g=i=>BASE.conta[i][0],par=[],ciclos=[];
  const orc=BASE.campanhas.reduce((s,z)=>s+z.orcamento,0);let ce=0,dd=0;for(let i=Math.max(0,HJ-29);i<HJ;i++)if(g(i)>=2){dd++;ce+=BASE.conta[i][3]}
  let resta=NaN;
  if(L.length){
    for(let i=Math.max(0,L[0].i-3);i<HJ;i++)if(g(i)<2){const u=par.at(-1);u&&u.b==i-1?u.b=i:par.push({a:i,b:i})}
    resta=0;let c=null;
    for(let i=L[0].i;i<=HJ;i++){const dep=L.filter(z=>z.i==i);dep.forEach(z=>{if(!c||resta<3){c={ini:i,dep:0,liq:0,gasto:0};ciclos.push(c)}c.dep+=z.v;c.liq+=z.liq;resta+=z.liq});c.gasto+=g(i);c.fim=g(i)>=2?i:c.fim;resta-=g(i)}
  }
  const inf=isFinite(BASE.saldo);return{L,par,ciclos,informado:inf,resta:inf?BASE.saldo:Math.max(0,resta),orc,parados:par.reduce((s,p)=>s+p.b-p.a+1,0),media:q0(ce,dd)};
}
function q0(a,b){return b?a/b:0}
