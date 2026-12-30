/* DADOS DE EXEMPLO: empresa, campanhas e números fictícios.
   O retorno de demo() é o formato que o servidor real precisa devolver.
   Com ENDPOINT preenchido no index.html, este arquivo pode sair. */
const TX=(x,y,t,s,f='#fff',a='start')=>`<text x="${x}" y="${y}" font-family="Red Hat Display,sans-serif" font-weight="900" font-size="${s}" fill="${f}" text-anchor="${a}" letter-spacing="-1">${t}</text>`;
const S=(id,c,b)=>`<svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity=".95"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".75"/><stop offset="1" stop-color="${c}" stop-opacity=".05"/></linearGradient></defs>${b}</svg>`;
const ARTE={
pendente:S('gp','#ffe2a0',`<path fill="#b5431f" d="M0 0h400v500H0z"/><path fill="#a23817" d="M260 0h140v500H260z"/><path fill="url(#gpc)" d="M112 216h176l92 206H20z"/><path d="M200 0v112" stroke="#2a120a" stroke-width="5"/><path fill="#f4d9b8" d="M100 218c0-66 42-108 100-108s100 42 100 108z"/><path fill="#d9b186" d="M222 112c46 10 78 48 78 106h-48c0-46-8-82-30-106z"/><ellipse cx="200" cy="218" rx="100" ry="15" fill="#fff3cf"/><path fill="#4a1c0e" d="M0 422h400v78H0z"/><path fill="#6b2b16" d="M0 422h400v12H0z"/><path fill="#f1e6d2" d="M128 420c0 0 4 14 72 14s72-14 72-14z"/><circle cx="184" cy="404" r="18" fill="#e58f2a"/><circle cx="214" cy="402" r="20" fill="#cf6f1c"/>${TX(26,472,'Luz boa muda a mesa',31)}`),
reel:S('gr','#ffd27a',`<path fill="#1b2b50" d="M0 0h400v500H0z"/><path fill="#0f1930" d="M34 60h130v170H34z"/><circle cx="122" cy="106" r="20" fill="#e9edf7"/><path d="M99 60v170M34 145h130" stroke="#33477a" stroke-width="6"/><circle cx="250" cy="215" r="170" fill="url(#gr)"/><path fill="#101a33" d="M0 418h400v82H0z"/><path d="M350 418C366 190 330 90 252 128" fill="none" stroke="#d9b25c" stroke-width="7"/><path fill="#d9b25c" d="M322 412h60v10h-60z"/><path fill="#f3ead8" d="M200 176c4-40 34-54 58-50 26 4 46 30 42 60z"/><ellipse cx="250" cy="181" rx="51" ry="9" fill="#fff6d8"/><path fill="#c4532d" d="M96 270c0-24 24-34 74-34s76 10 76 34v78H96z"/><path fill="#a63f1d" d="M76 306c0-20 34-20 34 0v40h122v-40c0-20 34-20 34 0v88H76z"/><path fill="#e06a3f" d="M110 340h122v22H110z"/><path stroke="#0b1224" stroke-width="8" d="M92 394v26M250 394v26"/>${TX(52,466,'Antes e depois',34)}`),
carrossel:S('gc','#fff1c4',`<path fill="#2747c9" d="M0 0h400v500H0z"/><path fill="#1e39ab" d="M0 380h400v120H0z"/><path d="M90 0v150M205 0v232M318 0v120" stroke="#0e1d5e" stroke-width="4"/><circle cx="90" cy="196" r="100" fill="url(#gc)"/><circle cx="205" cy="290" r="125" fill="url(#gc)"/><circle cx="318" cy="156" r="84" fill="url(#gc)"/><circle cx="90" cy="196" r="47" fill="#fff8e2"/><circle cx="205" cy="290" r="60" fill="#fff8e2"/><circle cx="318" cy="156" r="37" fill="#fff8e2"/><path fill="#f0b429" d="M76 142h28v14H76zM188 222h34v16h-34zM306 112h24v12h-24z"/>${TX(26,432,'Trio de globos',37)}${TX(26,468,'em 10x sem juros',24,'#ffd35c')}`),
abajur:S('ga','#ffe6ad',`<path fill="#1f4f41" d="M0 0h400v500H0z"/><circle cx="215" cy="190" r="190" fill="url(#ga)" opacity=".7"/><path fill="#efe0c0" d="M160 110h112l34 116H126z"/><path fill="#d9c195" d="M236 110h36l34 116h-54z"/><path fill="#d2703f" d="M202 226h28v22c34 14 44 40 44 62 0 26-20 46-58 46s-58-20-58-46c0-22 10-48 44-62z"/><path fill="#b1552a" d="M230 226v22c34 14 44 40 44 62 0 26-20 46-58 46 30-24 36-70 14-130z"/><path fill="#8b5a33" d="M70 354h290v20H70z"/><path fill="#6d4424" d="M92 374h18v126H92zM320 374h18v126h-18z"/><path fill="#f3efe2" d="M88 338h54v16H88z"/><path fill="#e0a92e" d="M94 324h44v14H94z"/>${TX(126,430,'Abajur Nino',34)}${TX(126,464,'feito à mão',24,'#efe0c0')}`),
lampada:S('gl','#fff0b0',`<path fill="#f3b8b0" d="M0 0h400v500H0z"/><circle cx="200" cy="196" r="196" fill="url(#gl)"/><path fill="#fff7da" d="M200 78c66 0 112 48 112 108 0 52-34 70-46 118H134c-12-48-46-66-46-118 0-60 46-108 112-108z"/><path fill="#ffe28a" d="M252 92c36 18 60 52 60 94 0 52-34 70-46 118h-36c30-60 60-130 22-212z"/><path d="M168 304l-14-94 24 20 22-22 22 22 24-20-14 94" fill="none" stroke="#c4532d" stroke-width="6" stroke-linejoin="round"/><path fill="#7b2c22" d="M138 310h124v16H138zM144 332h112v16H144zM152 354h96v16c-14 16-82 16-96 0z"/>${TX(200,430,'Esqueceu a luz',38,'#7b2c22','middle')}${TX(200,468,'no carrinho?',38,'#7b2c22','middle')}`),
arandela:S('gw','#fff3cf',`<path fill="#d8cdb6" d="M0 0h400v500H0z"/><path fill="#c9bca2" d="M0 330h400v170H0z"/><path fill="#fff" opacity=".25" d="M0 326h400v6H0z"/><circle cx="214" cy="190" r="180" fill="url(#gw)"/><path fill="#a07a2c" d="M108 160c0-24 32-24 32 0v110c0 24-32 24-32 0z"/><path d="M138 216h62" stroke="#c79c3f" stroke-width="10"/><path fill="#c79c3f" d="M186 236h56v18h-56z"/><circle cx="214" cy="186" r="60" fill="#fffaf0"/><path fill="#f1dfb4" d="M244 134a60 60 0 0 1 0 104c16-30 16-74 0-104z"/>${TX(26,424,'Arandela Lua',38,'#33291a')}${TX(26,460,'pronta entrega',24,'#6b5320')}`),
loja:S('gj','#ffe19a',`<path fill="#7fb6c9" d="M0 0h400v500H0z"/><path fill="#efe5d0" d="M36 92h328v318H36z"/><path fill="#2b2a27" d="M56 112h288v44H56z"/>${TX(200,144,'casa lume',30,'#ffe19a','middle')}<path fill="#d1492e" d="M50 170h300l18 42H32z"/><path fill="#f7efe0" d="M92 170h42l-6 42H78zM178 170h44l4 42h-52zM266 170h42l14 42h-50z"/><path fill="#4a3421" d="M62 224h176v150H62zM258 224h80v186h-80z"/><path fill="#ffd98a" d="M70 232h160v134H70zM266 232h64v112h-64z"/><path d="M106 232v32M150 232v54M194 232v26" stroke="#4a3421" stroke-width="3"/><path fill="#b5431f" d="M88 282c0-24 36-24 36 0zM132 304c0-24 36-24 36 0z"/><circle cx="194" cy="268" r="13" fill="#fffbe9"/><path fill="#5b6a6e" d="M0 410h400v90H0z"/>${TX(26,468,'Venha ver aceso',36)}`)};


function demo(dias){
  const base=[
    {id:'c1',nome:'Conversas no WhatsApp, pendentes',objetivo:'Trazer gente para conversar no WhatsApp',tipo:'conversas',orcamento:75,conjuntos:[
      {id:'s1',nome:'Reforma e decoração',publico:'Mulheres e homens de 28 a 54 anos, raio de 25 km',aprendizado:false,ads:[
        ['a1','Luz boa muda a mesa','Imagem','pendente',22,17,1.9,.09,'O pendente certo deixa o jantar de terça com cara de sábado. Chama no WhatsApp e receba o catálogo.'],
        ['a2','Antes e depois da sala','Reels','reel',26,14.5,1.6,.08,'Mesma sala, mesmo sofá. Só mudou a luz. Manda uma foto do seu ambiente que a gente sugere a peça.']]},
      {id:'s2',nome:'Semelhantes a clientes',publico:'Pessoas parecidas com quem já comprou, 1%',aprendizado:true,ads:[
        ['a3','Trio de globos','Carrossel','carrossel',15,19,1.5,.065,'Três globos, três alturas, um canto novo na casa. Em 10x sem juros.'],
        ['a4','Abajur Nino','Imagem','abajur',12,20,1.1,.05,'Base de cerâmica feita à mão. Cada peça sai um pouco diferente da outra.']]}]},
    {id:'c2',nome:'Remarketing de catálogo',objetivo:'Chamar de volta quem já demonstrou interesse',tipo:'conversas',orcamento:20,conjuntos:[
      {id:'s3',nome:'Visitou ou salvou nos últimos 30 dias',publico:'Quem interagiu com o perfil ou o catálogo',aprendizado:false,ads:[
        ['a5','Esqueceu a luz no carrinho','Imagem','lampada',13,27,2.4,.13,'A peça que você olhou ainda está aqui. Quer que a gente separe?'],
        ['a6','Arandela Lua','Imagem','arandela',7,26,1.7,.075,'Pronta entrega, com instalação simples. Fale com a gente e tire suas dúvidas.']]}]},
    {id:'c3',nome:'Reconhecimento da loja física',objetivo:'Fazer a vizinhança lembrar da loja',tipo:'alcance',orcamento:15,conjuntos:[
      {id:'s4',nome:'Moradores da região',publico:'25 a 60 anos, raio de 8 km da loja',aprendizado:false,ads:[
        ['a7','Venha ver aceso','Imagem','loja',15,8,.5,0,'Luz se escolhe acesa. Passe na loja e veja cada peça funcionando.']]}]}];
  const hoje=new Date();hoje.setHours(0,0,0,0);
  const dia=k=>{const d=new Date(hoje);d.setDate(d.getDate()-k);return d};
  const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const rnd=(a,b)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)};
  const N=60,z=()=>({gasto:0,gasto_conv:0,impressoes:0,alcance:0,cliques:0,conversas:0});
  const soma=(l,f=1)=>{const o=z();l.forEach(m=>{for(const k in o)o[k]+=m[k]});o.alcance=Math.round(o.alcance*(l.length>1?f:1));return o};
  const serie={};let i=0;
  base.forEach(c=>c.conjuntos.forEach(s=>s.ads.forEach(a=>{
    i++;let rc=.5,rv=.5;serie[a[0]]=[];
    for(let k=N;k>=1;k--){
      const n=(q,v)=>1+(rnd(k*7+q,i)-.5)*v, g=1-k/N, sem=[.88,1.02,1.05,1.04,1.06,1.03,.92][dia(k).getDay()];
      const gasto=Math.round(a[4]*sem*n(1,.16)*100)/100, impressoes=Math.round(gasto/(a[5]*n(2,.2)*(1.07-g*.1))*1000);
      rc+=impressoes*a[6]/100*n(3,.3)*(.9+g*.16);const cliques=Math.floor(rc);rc-=cliques;
      rv+=cliques*a[7]*n(4,.7)*(.76+g*.36);const conversas=Math.floor(rv);rv-=conversas;
      serie[a[0]].push({k,gasto,gasto_conv:c.tipo=='conversas'?gasto:0,impressoes,alcance:0,cliques,conversas});
    }})));
  const freq=1.42*Math.pow(dias/7,.33);
  const jan=(id,de,ate)=>{const o=soma(serie[id].filter(r=>r.k>=de&&r.k<=ate));o.alcance=Math.round(o.impressoes/freq/(id=='a5'||id=='a6'?1.5:1));return o};
  const arvore=(de,ate)=>base.map(c=>{const conjuntos=c.conjuntos.map(s=>{const ads=s.ads.map(a=>({id:a[0],m:jan(a[0],de,ate)}));return{id:s.id,ads,m:soma(ads.map(x=>x.m),.86)}});return{id:c.id,conjuntos,m:soma(conjuntos.map(x=>x.m),.9)}});
  const at=arvore(1,dias),an=arvore(dias+1,dias*2);
  const porDia=(de,ate)=>{const r=[];for(let k=ate;k>=de;k--){const m=soma(Object.values(serie).map(s=>s[N-k]));m.alcance=Math.round(m.impressoes/1.14);const campanhas={};base.forEach(c=>campanhas[c.id]=soma(c.conjuntos.flatMap(s=>s.ads.map(a=>serie[a[0]][N-k]))));r.push({data:iso(dia(k)),...m,campanhas})}return r};
  // divide um total inteiro por pesos sem perder nem sobrar
  const divide=(tot,p)=>{const s=p.reduce((a,b)=>a+b,0),x=p.map(v=>tot*v/s),r=x.map(Math.floor);let f=tot-r.reduce((a,b)=>a+b,0);x.map((v,i)=>[v-r[i],i]).sort((a,b)=>b[0]-a[0]).slice(0,f).forEach(z=>r[z[1]]++);return r};
  const PH=[2,1,.6,.4,.4,.8,2,3.4,4.2,4.8,5,5.6,7,6.2,4.8,4.6,5,5.8,7.2,8.6,9.2,8,5.4,3.4],SH=PH.reduce((a,b)=>a+b,0);
  const media=PH.map(p=>({gasto:110*p/SH,cliques:102*p/SH,conversas:8.8*p/SH}));
  let ac=.4,av=.3;const horas=PH.slice(0,Math.max(1,new Date().getHours())).map((p,h)=>{const n=.8+rnd(h,77)*.42;ac+=102*p/SH*n*1.05;const cliques=Math.floor(ac);ac-=cliques;av+=8.8*p/SH*n*1.1;const conversas=Math.floor(av);av-=conversas;return{gasto:Math.round(110*p/SH*n*98)/100,cliques,conversas}});
  const gasto_hoje=horas.reduce((s,h)=>s+h.gasto,0),mes=porDia(1,N).filter(d=>d.data.slice(0,7)==iso(hoje).slice(0,7)).reduce((s,d)=>s+d.gasto,0)+gasto_hoje;
  const anuncios=[];
  base.forEach((c,x)=>c.conjuntos.forEach((s,y)=>s.ads.forEach((a,w)=>anuncios.push({id:a[0],nome:a[1],formato:a[2],svg:ARTE[a[3]],texto:a[8],campanha:c.id,conjunto:s.id,m:at[x].conjuntos[y].ads[w].m,diario:serie[a[0]].filter(z=>z.k<=dias).map(z=>({cliques:z.cliques,conversas:z.conversas}))}))));
  const R=soma(at.map(c=>c.m),.88),FX=['18-24','25-34','35-44','45-54','55-64','65+'],pc=[3,14,24,15,6,2,2,8,12,8,4,2],pg=[5,15,20,13,7,4,4,9,10,7,4,2];
  const ic=divide(R.conversas,pc),ig=divide(Math.round(R.gasto*100),pg).map(v=>v/100),grupo=i=>({conversas:ic[i],gasto:ig[i]});
  const LU=['Reels do Instagram','Feed do Instagram','Stories do Instagram','Feed do Facebook','Reels do Facebook'],lc=divide(R.conversas,[38,27,16,14,5]),lg=divide(Math.round(R.gasto*100),[33,24,20,15,8]).map(v=>v/100);
  const pesos=[...Array(7)].flatMap((_,d)=>[...Array(12)].map((_,h)=>(PH[h*2]+PH[h*2+1])*[.7,1,1.12,1.25,1.15,.95,.8][d]*(.75+rnd(d*13+h,5)*.5))),grade=(t,e)=>{const l=divide(t,pesos.map(p=>p**e));return[...Array(7)].map((_,d)=>l.slice(d*12,d*12+12))};
  return{exemplo:true,
    conta:{nome:'Casa Lume',prepago:true,saldo:742.8,gasto_hoje,gasto_mes:mes,atualizado:new Date().toISOString()},
    hoje:{horas,media},horarios:{conversas:grade(R.conversas,1.5),cliques:grade(R.cliques,1)},
    publico:{idades:FX.map((faixa,i)=>({faixa,f:grupo(i),m:grupo(i+6)})),lugares:LU.map((nome,i)=>({nome,conversas:lc[i],gasto:lg[i]}))},
    resumo:{atual:R,anterior:soma(an.map(c=>c.m),.88)},
    diario:porDia(1,dias),anterior:porDia(dias+1,dias*2),
    campanhas:base.map((c,x)=>({id:c.id,nome:c.nome,objetivo:c.objetivo,tipo:c.tipo,orcamento:c.orcamento,m:at[x].m,conjuntos:c.conjuntos.map((s,y)=>({id:s.id,nome:s.nome,publico:s.publico,aprendizado:s.aprendizado,m:at[x].conjuntos[y].m}))})),
    anuncios};
}
