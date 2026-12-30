/* CONTAS: recebe os números por dia (window.BASE, montado em dados.js) e soma só o que pode ser somado.
   Alcance e textos do período vêm prontos da API (leitura) e entram em junta(). */
const BASE=window.BASE;
const DIA=864e5,iso2=s=>{const[a,m,d]=s.split('-').map(Number);return Date.UTC(a,m-1,d)},isoD=k=>new Date(iso2(BASE.inicio)+k*DIA).toISOString().slice(0,10),ixD=s=>Math.round((iso2(s)-iso2(BASE.inicio))/DIA);
const HJ=BASE.n-1,Z4=[0,0,0,0];
const PRE=(()=>{const sem=new Date(iso2(BASE.hoje)).getUTCDay(),dm=+BASE.hoje.slice(8),u=HJ-1;return[
 ['hoje','Hoje',HJ,HJ],['ontem','Ontem',u,u],['h_o','Hoje e ontem',u,HJ],['7','Últimos 7 dias',u-6,u],['14','Últimos 14 dias',u-13,u],['28','Últimos 28 dias',u-27,u],['30','Últimos 30 dias',u-29,u],
 ['sem','Esta semana',HJ-sem,HJ],['semp','Semana passada',HJ-sem-7,HJ-sem-1],['mes','Este mês',HJ-dm+1,HJ],['mesp','Mês passado',HJ-dm+1-new Date(iso2(BASE.hoje.slice(0,8)+'01')-DIA).getUTCDate(),HJ-dm],['max','Tudo o que foi lido',0,HJ]].filter(p=>p[2]>=0)})();
let PER=HJ>13?{k:'14',a:HJ-14,b:HJ-1}:{k:'max',a:0,b:HJ},COMP=true;
function calc(){
  const{a,b}=PER,n=b-a+1,ok=COMP&&a-n>=0,M=v=>({gasto:v[0],gasto_conv:v[0],impressoes:v[1],cliques:v[2],conversas:v[3],alcance:v[4]??NaN});
  const S=(f,x,y)=>{const t=[0,0,0,0];for(let i=x;i<=y;i++){const v=f(i)||Z4;for(let j=0;j<4;j++)t[j]+=v[j]}t[0]=Math.round(t[0]*100)/100;return t};
  const alc=(x,y)=>x==y?BASE.conta[x][4]:NaN,um=f=>S(f,a,b),seq=(x,y)=>Array.from({length:y-x+1},(_,i)=>x+i);
  const anuncios=BASE.anuncios.map(z=>({...z,m:M(um(i=>z.dias[i])),diario:seq(a,b).map(i=>{const v=z.dias[i]||Z4;return{cliques:v[2],conversas:v[3]}})})).sort((p,q)=>q.m.gasto-p.m.gasto);
  const campanhas=BASE.campanhas.map(c=>({...c,tipo:'conversas',m:M(um(i=>c.dias[i])),conjuntos:c.conjuntos.map(s=>{const L=BASE.anuncios.filter(z=>z.conjunto==s.id);return{...s,m:M(um(i=>L.reduce((t,z)=>{const v=z.dias[i];return v?t.map((q,j)=>q+v[j]):t},Z4)))}})}));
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
  D.conta={nome:BASE.nome};return D;
}
/* alcance pronto do período, em cada nível: nunca se soma */
function junta(D,al){
  if(!al)return;const por=(L,o)=>L.forEach(z=>{if(o?.[z.id]!=null)z.m.alcance=o[z.id]});
  if(al.conta!=null)D.resumo.atual.alcance=al.conta;if(al.anterior!=null&&D.temAnt)D.resumo.anterior.alcance=al.anterior;
  por(D.campanhas,al.campanhas);por(D.campanhas.flatMap(c=>c.conjuntos),al.conjuntos);por(D.anuncios,al.anuncios);
}
