/* EXEMPLO: empresa, números, textos e fotos fictícios, no mesmo formato que a API devolve (CONTRATO-API.md). */
window.EXEMPLO = (() => {
const rnd = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x) };
const N = 61, agora = new Date(); if (agora.getHours() < 12) { agora.setDate(agora.getDate() - 1); agora.setHours(18, 40) } // de manhã, mostra a véspera, para a tela Hoje ter o que mostrar
const p2 = v => String(v).padStart(2, '0'), iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const dia = i => new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() - (N - 1 - i)), ymd = i => iso(dia(i));
/* id, nome, formato, foto, gasto por dia, custo de mil exibições, cliques por cem exibições, conversas por clique, dia em que entrou, texto */
const CAMP = [
  { id: 'c1', nome: 'Pendentes para sala e mesa', objetivo: 'Trazer gente para conversar no WhatsApp', orcamento_dia: 60, conjuntos: [
    { id: 's1', nome: 'Reforma e decoração', publico: 'Mulheres e homens de 28 a 54 anos, raio de 25 km', ads: [
      ['a1', 'Luz boa muda a mesa', 'Imagem', 'pendente', 21, 17, 1.9, .125, 0, 'O pendente certo deixa o jantar de terça com cara de sábado. Chama no WhatsApp e receba o catálogo.'],
      ['a2', 'Antes e depois da sala', 'Reels', 'antes-e-depois', 19, 14.5, 1.6, .1, 6, 'Mesma sala, mesmo sofá. Só mudou a luz. Manda uma foto do seu ambiente que a gente sugere a peça.']] },
    { id: 's2', nome: 'Semelhantes a clientes', publico: 'Pessoas parecidas com quem já comprou, 1%', aprendizado: true, ads: [
      ['a3', 'Trio de globos', 'Carrossel', 'globos', 12, 19, 2.6, .03, 20, 'Três globos, três alturas, um canto novo na casa. Em 10x sem juros.'],
      ['a8', 'Pergunte pelo projeto', 'Imagem', null, 6, 18, 1.2, .07, 40, 'Vai reformar e não sabe por onde começar a luz? Conte o tamanho do ambiente e receba uma sugestão sem compromisso.']] }] },
  { id: 'c2', nome: 'Abajures e arandelas', objetivo: 'Trazer gente para conversar no WhatsApp', orcamento_dia: 40, conjuntos: [
    { id: 's3', nome: 'Visitou ou salvou nos últimos 30 dias', publico: 'Quem interagiu com o perfil ou o catálogo', ads: [
      ['a5', 'Esqueceu a luz no carrinho', 'Imagem', 'lampada', 16, 25, 2.4, .2, 0, 'A peça que você olhou ainda está aqui. Quer que a gente separe?'],
      ['a4', 'Abajur Nino', 'Imagem', 'abajur', 14, 20, 1.6, .14, 12, 'Base de cerâmica feita à mão. Cada peça sai um pouco diferente da outra.'],
      ['a6', 'Arandela Lua', 'Imagem', 'arandela', 9, 26, 1.7, .12, 0, 'Pronta entrega, com instalação simples. Fale com a gente e tire suas dúvidas.']] }] }];
const IMP = .1215, DEP = { 18: 1000, 28: 1200, 42: 1000, 53: 1050 }, PH = [2, 1, .6, .4, .4, .8, 2, 3.4, 4.2, 4.8, 5, 5.6, 7, 6.2, 4.8, 4.6, 5, 5.8, 7.2, 8.6, 9.2, 8, 5.4, 3.4];
const LUG = [['Reels do Instagram', 38, 33], ['Feed do Instagram', 27, 24], ['Stories do Instagram', 16, 20], ['Feed do Facebook', 14, 15], ['Reels do Facebook', 5, 8]], FX = ['18-24', '25-34', '35-44', '45-54', '55-64', '65+'], PI = [3, 14, 24, 15, 6, 2, 2, 8, 12, 8, 4, 2], PG = [5, 15, 20, 13, 7, 4, 4, 9, 10, 7, 4, 2];
/* reparte um total inteiro por pesos sem perder nem sobrar */
const reparte = (tot, p, s0 = 0) => { const s = p.reduce((a, b) => a + b, 0), r = p.map(() => 0); if (!s) return r; let ac = 0, dado = 0; p.forEach((v, i) => { ac += tot * v / s; const q = Math.floor(ac + s0 + 1e-9) - dado; r[i] = q; dado += q }); r[r.length - 1] += tot - dado; return r };
const cent = v => Math.round(v * 100) / 100;
let D = null;
function painel() {
  const h = agora.getHours(), parte = PH.slice(0, h).reduce((a, b) => a + b, 0) / PH.reduce((a, b) => a + b, 0);
  const ads = CAMP.flatMap((c, x) => c.conjuntos.flatMap(s => s.ads.map(a => ({ c, s, a, x, diario: [], rc: .5, rv: .5 }))));
  let saldo = 1e9; const diario = [], idades = [], posicionamentos = [], horas = [], depositos = [];
  for (let i = 0; i < N; i++) {
    if (i == 18) saldo = 0; if (DEP[i]) { saldo += DEP[i] * (1 - IMP); depositos.push({ data: ymd(i), hora: '10h20', valor: DEP[i] }) }
    if (i == 16 || i == 17) saldo = 0; else if (i < 16) saldo = 1e9;
    const f = [.9, 1.02, 1.05, 1.04, 1.06, 1.02, .91][dia(i).getDay()] * (i == N - 1 ? parte : 1), q = ads.filter(z => i >= z.a[8]).map(z => ({ z, g: cent(z.a[4] * f * (1 + (rnd(i, z.a[4]) - .5) * .2)) })), quer = q.reduce((s, z) => s + z.g, 0), k = quer > saldo ? saldo / quer : 1;
    const t = { data: ymd(i), gasto: 0, impressoes: 0, cliques: 0, conversas: 0 };
    q.forEach(({ z, g }) => { g = cent(g * k); if (g < .02) return; const n = (a, v) => 1 + (rnd(i * 7 + a, z.a[4]) - .5) * v, impressoes = Math.round(g / (z.a[5] * n(1, .2)) * 1000); z.rc += impressoes * z.a[6] / 100 * n(2, .3); const cliques = Math.floor(z.rc); z.rc -= cliques; z.rv += cliques * z.a[7] * n(3, .6) * (.85 + i / N * .3); const conversas = Math.floor(z.rv); z.rv -= conversas; z.diario.push({ data: ymd(i), gasto: g, impressoes, cliques, conversas }); t.gasto += g; t.impressoes += impressoes; t.cliques += cliques; t.conversas += conversas });
    t.gasto = cent(t.gasto); saldo -= t.gasto; if (saldo < .5) saldo = 0; t.alcance = Math.round(t.impressoes / 1.14); diario.push(t);
    const ig = reparte(Math.round(t.gasto * 100), PG), ic = reparte(t.conversas, PI, rnd(i, 3)), lg = reparte(Math.round(t.gasto * 100), LUG.map(l => l[2])), lc = reparte(t.conversas, LUG.map(l => l[1]), rnd(i, 4));
    PI.forEach((_, j) => idades.push({ data: t.data, faixa: FX[j % 6], genero: j < 6 ? 'f' : 'm', conversas: ic[j], gasto: ig[j] / 100 }));
    LUG.forEach((l, j) => posicionamentos.push({ data: t.data, nome: l[0], conversas: lc[j], gasto: lg[j] / 100 }));
    const ph = PH.map((v, j) => i == N - 1 && j >= h ? 0 : v * (.7 + rnd(i * 31 + j, 9) * .6)), hg = reparte(Math.round(t.gasto * 100), ph), hq = reparte(t.cliques, ph, rnd(i, 5)), hv = reparte(t.conversas, ph.map((v, j) => v * v), rnd(i, 6));
    ph.forEach((_, j) => horas.push({ data: t.data, hora: j, gasto: hg[j] / 100, cliques: hq[j], conversas: hv[j] }));
  }
  const somaD = L => diario.map(t => { const r = { data: t.data, gasto: 0, impressoes: 0, cliques: 0, conversas: 0 }; L.forEach(z => { const v = z.diario.find(w => w.data == t.data); if (v) for (const k in r) if (k != 'data') r[k] += v[k] }); r.gasto = cent(r.gasto); return r });
  const P = [[5, 'Pendentes em 10x sem juros até sábado', 'Post', 61, 4, 'pendente', 'oferta'], [8, 'Dona Célia e a sala que ela esperou dez anos', 'Reels', 412, 57, 'antes-e-depois', 'pessoas'], [11, 'Como nascem os abajures da oficina', 'Reels', 298, 31, 'abajur', 'pessoas'], [15, 'Arandela Lua com pronta entrega', 'Post', 74, 6, 'arandela', 'oferta'], [19, 'Quem acende a loja todo dia', 'Post', 233, 22, 'loja', 'pessoas'], [23, 'Trio de globos em promoção', 'Carrossel', 88, 9, 'globos', 'oferta'], [28, 'Três erros de luz na cozinha', 'Reels', 187, 26, 'lampada', null], [34, 'A entrega na casa do Renato', 'Post', 201, 18, 'pendente', 'pessoas'], [41, 'Frete grátis na cidade', 'Post', 49, 3, 'loja', 'oferta'], [47, 'Antes e depois de um corredor escuro', 'Carrossel', 176, 14, 'antes-e-depois', null]];
  D = { versao: 1, exemplo: true, conta: { id: 'exemplo', nome: 'Casa Lume' }, lido_em: `${iso(agora)}T${p2(h)}:${p2(agora.getMinutes())}:00-03:00`, periodo: { desde: ymd(0), ate: ymd(N - 1) }, diario, horas, idades, posicionamentos,
    campanhas: CAMP.map((c, x) => ({ id: c.id, nome: c.nome, objetivo: c.objetivo, orcamento_dia: c.orcamento_dia, diario: somaD(ads.filter(z => z.x == x)), conjuntos: c.conjuntos.map(({ ads: _, ...s }) => s) })),
    anuncios: ads.map(({ c, s, a, diario }) => ({ id: a[0], nome: a[1], nome_meta: '', formato: a[2], imagem: a[3] && `fotos/${a[3]}.jpg`, texto: a[9], titulo: a[1], previa: null, campanha: c.id, conjunto: s.id, diario })),
    saldo: { valor: null, depositos, imposto: IMP },
    instagram: { perfil: '@casalume.exemplo', publicacoes: P.map(p => ({ data: ymd(N - 1 - p[0]) + 'T18:30', titulo: p[1], formato: p[2], curtidas: p[3], comentarios: p[4], link: null, imagem: `fotos/${p[5]}.jpg`, tema: p[6] })) } };
  const J = []; const dm = agora.getDate(), sem = agora.getDay(), u = N - 2; [[N - 1, N - 1], [u, u], [u, N - 1], [u - 6, u], [u - 13, u], [u - 27, u], [u - 29, u], [N - 1 - sem, N - 1], [N - 8 - sem, N - 2 - sem], [N - dm, N - 1], [N - dm - new Date(agora.getFullYear(), agora.getMonth(), 0).getDate(), N - dm - 1], [0, N - 1]].forEach(([a, b]) => { J.push([a, b]); J.push([a - (b - a + 1), a - 1]) });
  D.alcances = J.filter(z => z[0] >= 0).map(z => alc(ymd(z[0]), ymd(z[1]))); return D;
}
/* alcance fictício: a frequência cresce com o tamanho do período */
function alc(desde, ate) {
  const n = Math.round((Date.parse(ate) - Date.parse(desde)) / 864e5) + 1, f = n == 1 ? 1.14 : 1.42 * Math.pow(n / 7, .33), v = L => Math.round(L.filter(z => z.data >= desde && z.data <= ate).reduce((s, z) => s + z.impressoes, 0) / f), por = L => Object.fromEntries(L.map(z => [z.id, v(z.diario)]));
  return { desde, ate, conta: v(D.diario), campanhas: por(D.campanhas), anuncios: por(D.anuncios), conjuntos: Object.fromEntries(D.campanhas.flatMap(c => c.conjuntos).map(s => [s.id, v(D.anuncios.filter(a => a.conjunto == s.id).flatMap(a => a.diario))])) };
}
return { painel, alcance: async (d, a) => alc(d, a) };
})();
