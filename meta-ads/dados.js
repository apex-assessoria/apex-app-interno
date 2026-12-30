/* DADOS: busca na API, confere o contrato (CONTRATO-API.md) e entrega às telas.
   Endereço vazio no index.html = empresa fictícia de exemplo.js.
   Com endereço, nunca mistura: ou mostra o que a API devolveu, ou pede a entrada, ou mostra o erro. */
(() => {
/* ?exemplo mostra sempre a empresa fictícia, para avaliar o layout mesmo com a API ligada */
const API = (new URLSearchParams(location.search).has('exemplo') ? '' : document.querySelector('meta[name="api-painel"]')?.content || '').trim().replace(/\/+$/, '');
const $ = i => document.getElementById(i), E = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const DIA = 864e5, num = v => Number.isFinite(+v) ? +v : 0, https = u => /^https:\/\//i.test(u || '') ? u : '';
const guarda = { ler: k => { try { return sessionStorage.getItem('painel-' + k) } catch { return null } }, por: (k, v) => { try { v == null ? sessionStorage.removeItem('painel-' + k) : sessionStorage.setItem('painel-' + k, v) } catch { } } };
let token = guarda.ler('sessao'), conta = guarda.ler('conta'), acesso = guarda.ler('acesso'), aberta = guarda.ler('aberta');
/* entrada por link: o código vem depois do #, sai da barra de endereço na hora e vira sessão */
const ENTRA_POR_EMAIL = false; // a tela de código por e-mail está pronta, ainda sem uso
function lerLink() {
  const m = /^#k=(.*)$/.exec(location.hash); if (!m) return false;
  history.replaceState(null, '', location.pathname + location.search); if (!API) return false;
  esquece(); acesso = /^[\w-]{32,128}$/.test(m[1]) ? m[1] : 'invalido'; guarda.por('acesso', acesso); return true;
}
addEventListener('hashchange', () => { if (lerLink()) location.reload() });

class Falha extends Error { constructor(status, codigo, msg) { super(msg || codigo); this.status = status; this.codigo = codigo } }
let troca = null;
const recebe = (r, livre) => { if (!r?.token) throw new Falha(200, 'fora_do_contrato', 'token'); token = r.token; aberta = livre; guarda.por('sessao', token); guarda.por('aberta', livre || null) };
const trocaLink = async () => { if (acesso == 'invalido') throw new Falha(400, 'link_invalido'); recebe(await chama('/v1/entrar/link', { corpo: { codigo: acesso } }), '') };
/* entrada aberta: quem liga, desliga e põe prazo é a API. Desligada, ou em API que ainda não a tem, conta como "sem entrada" */
const entraAberta = async () => { try { recebe(await chama('/v1/entrar/aberta', { post: true }), '1') } catch (e) { throw [401, 403, 404, 405].includes(e.status) ? new Falha(401, 'sem_entrada') : e } };
/* pelo link, se houver; sem link, ou com link recusado, pela entrada aberta */
async function entra() {
  if (!acesso) return entraAberta();
  try { await trocaLink() } catch (e) {
    if (e.status != 401 && e.codigo != 'link_invalido') throw e;
    try { await entraAberta() } catch { throw e }
    acesso = null; guarda.por('acesso');
  }
}
const entraUma = () => troca ??= entra().finally(() => { troca = null });
/* sessão vencida: entra de novo, uma vez, e repete o pedido */
async function pede(rota, op) {
  const usado = token;
  try { return await chama(rota, op) } catch (e) {
    if (e.status != 401 || rota.startsWith('/v1/entrar') || rota == '/v1/sair') throw e;
    if (token == usado) await entraUma(); return chama(rota, op);
  }
}
async function chama(rota, { corpo, cru, post } = {}) {
  let r;
  try {
    r = await fetch(API + rota, { method: corpo || post ? 'POST' : 'GET', headers: { ...(token && !rota.startsWith('/v1/entrar') && { Authorization: 'Bearer ' + token }), ...(corpo && { 'Content-Type': 'application/json' }) }, body: corpo && JSON.stringify(corpo), credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(45000) });
  } catch { throw new Falha(0, 'sem_conexao') }
  if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Falha(r.status, j?.erro?.codigo || 'erro', j?.erro?.mensagem) }
  if (cru) return r.blob();
  if (r.status == 204) return null;
  return r.json().catch(() => { throw new Falha(r.status, 'fora_do_contrato', 'a resposta não é JSON') });
}

/* contrato -> tabelas por dia que contas.js usa */
function monta(d) {
  const erra = c => { throw new Falha(200, 'fora_do_contrato', c) }, L = (v, c) => Array.isArray(v) ? v : erra(c);
  if (d?.versao !== 2) erra('versao');
  if (!d.conta?.nome) erra('conta.nome');
  const re = /^\d{4}-\d\d-\d\d$/; if (!re.test(d.periodo?.desde) || !re.test(d.periodo?.ate)) erra('periodo');
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(d.lido_em)) erra('lido_em');
  const t = s => Date.parse(s + 'T00:00:00Z'), ini = t(d.periodo.desde), n = Math.round((t(d.periodo.ate) - ini) / DIA) + 1; if (!(n > 0 && n < 400)) erra('periodo');
  const ix = s => Math.round((t(s) - ini) / DIA), dentro = l => { const i = ix(l.data); return i >= 0 && i < n ? i : -1 }, vazio = f => Array.from({ length: n }, f);
  const m4 = l => [num(l.gasto), num(l.impressoes), num(l.cliques), num(l.conversas)];
  const contaDia = vazio(() => [0, 0, 0, 0, null]);
  L(d.diario, 'diario').forEach(l => { const i = dentro(l); if (i >= 0) contaDia[i] = [...m4(l), l.alcance ?? null] });
  const faixas = ['18-24', '25-34', '35-44', '45-54', '55-64', '65+'], idade = vazio(() => Array.from({ length: 13 }, () => [0, 0]));
  (d.idades || []).forEach(l => { const i = dentro(l); if (i < 0) return; const f = faixas.indexOf(l.faixa), g = { f: 0, m: 1 }[l.genero], z = idade[i][f < 0 || g == null ? 12 : f * 2 + g]; z[0] += num(l.conversas); z[1] += num(l.gasto) });
  const lugares = [...new Set((d.posicionamentos || []).map(l => l.nome))], lug = vazio(() => lugares.map(() => [0, 0]));
  (d.posicionamentos || []).forEach(l => { const i = dentro(l); if (i < 0) return; const z = lug[i][lugares.indexOf(l.nome)]; z[0] += num(l.conversas); z[1] += num(l.gasto) });
  const hora = vazio(() => Array.from({ length: 24 }, () => [0, 0, 0]));
  (d.horas || []).forEach(l => { const i = dentro(l); if (i >= 0 && l.hora >= 0 && l.hora < 24) hora[i][l.hora] = [num(l.gasto), num(l.cliques), num(l.conversas)] });
  const campanhas = L(d.campanhas, 'campanhas').map(c => { const dias = vazio(() => [0, 0, 0, 0]); L(c.diario, 'campanhas.diario').forEach(l => { const i = dentro(l); if (i >= 0) dias[i] = m4(l) }); return { id: String(c.id), nome: c.nome, objetivo: c.objetivo || '', orcamento: num(c.orcamento_dia), dias, conjuntos: L(c.conjuntos, 'campanhas.conjuntos').map(s => ({ id: String(s.id), nome: s.nome, publico: s.publico || '', aprendizado: !!s.aprendizado })) } });
  const anuncios = L(d.anuncios, 'anuncios').map(a => { const dias = {}; L(a.diario, 'anuncios.diario').forEach(l => { const i = dentro(l); if (i >= 0) dias[i] = m4(l) }); return { id: String(a.id), nome: a.nome, nome_meta: a.nome_meta || '', formato: a.formato || 'Anúncio', imagem: a.imagem || '', texto: a.texto || '', titulo: a.titulo || '', previa: https(a.previa), video: a.video === true, campanha: String(a.campanha), conjunto: String(a.conjunto), dias } }).filter(a => campanhas.some(c => c.id == a.campanha));
  const [a, me, di] = d.lido_em.slice(0, 10).split('-'), hh = +d.lido_em.slice(11, 13);
  const B = { exemplo: !!d.exemplo, lido: d.lido_em, foto: `${di}/${me}/${a} às ${hh}h${d.lido_em.slice(14, 16)}`, horaFoto: d.lido_em.slice(0, 10) == d.periodo.ate ? hh || 1 : 24, inicio: d.periodo.desde, hoje: d.periodo.ate, n, nome: d.conta.nome, perfil: d.instagram?.perfil || '', faixas, lugares, conta: contaDia, idade, lug, hora, campanhas, anuncios,
    falta: [['horas', d.horas], ['idades', d.idades]].filter(z => !z[1]).map(z => z[0]),
    igConta: { seguidores: d.instagram?.seguidores ?? null, ...['alcance', 'visualizacoes', 'contas_engajadas'].reduce((o, k) => ({ ...o, [k]: d.instagram?.ultimos_28_dias?.[k] ?? null }), {}) },
    ig: (d.instagram?.publicacoes || []).map(p => ({ id: String(p.id), data: String(p.data).replace('T', ' ').slice(0, 16), t: p.titulo || 'Publicação sem legenda', f: p.formato || 'Post', c: num(p.curtidas), m: num(p.comentarios), x: { alcance: p.alcance ?? null, visualizacoes: p.visualizacoes ?? null, salvamentos: p.salvamentos ?? null, compartilhamentos: p.compartilhamentos ?? null }, u: https(p.link), img: p.imagem || '', story: p.formato == 'Story' })).sort((x, y) => y.data.localeCompare(x.data)) };
  return B;
}
/* leitura do período: prioridades, avisos, selos, saldo e alcance chegam prontos. A tela só mostra. */
const leituras = new Map();
function leitura(desde, ate, comparar, atalho) {
  const k = [desde, ate, comparar, atalho].join(); if (leituras.has(k)) return leituras.get(k);
  const p = (API ? pede(`/v1/leitura?conta=${encodeURIComponent(conta)}&desde=${desde}&ate=${ate}&comparar=${comparar ? 1 : 0}${atalho ? '&atalho=' + atalho : ''}`) : window.EXEMPLO.leitura(desde, ate, comparar)).then(l => {
    if (l?.versao !== 1 || l.desde != desde || l.ate != ate) throw new Falha(200, 'fora_do_contrato', 'leitura');
    if (API && l.lido_em > BASE.lido && guarda.ler('relido') != l.lido_em) { guarda.por('relido', l.lido_em); location.reload() } // a API releu a Meta: busca os números de novo, uma vez
    return l;
  }).catch(e => { leituras.delete(k); if (e.status == 401 || e.codigo == 'link_invalido') { fechado(e); throw e } console.error('Leitura:', e.message); throw e });
  leituras.set(k, p); return p;
}

/* fotos: a API exige a sessão, então a imagem é baixada com ela e vira um endereço local */
const fotos = new Map();
window.PAINEL = {
  foto: id => { if (!API) return Promise.resolve(id); if (!fotos.has(id)) fotos.set(id, pede('/v1/imagens/' + encodeURIComponent(id), { cru: true }).then(b => { if (!/^image\/(jpeg|png|webp|gif)$/.test(b.type)) throw 0; return URL.createObjectURL(b) }).catch(e => { fotos.delete(id); throw e })); return fotos.get(id) },
  leitura,
  video: async id => { const r = API ? await pede(`/v1/video?conta=${encodeURIComponent(conta)}&anuncio=${encodeURIComponent(id)}`) : { tipo: 'video', endereco: new URL('fotos/exemplo.mp4', location.href).href }; if (!/^(video|previa)$/.test(r?.tipo) || (API && !https(r.endereco))) throw new Falha(200, 'fora_do_contrato', 'video'); return r },
  /* últimas atualizações: quem mexeu na conta e o que mudou. Falha aqui não afeta o resto; item incompleto fica de fora */
  atualizacoes: async () => {
    const r = API ? await pede(`/v1/atualizacoes?conta=${encodeURIComponent(conta)}`) : window.EXEMPLO.atualizacoes(); if (r?.versao !== 1 || !Array.isArray(r.itens)) throw new Falha(200, 'fora_do_contrato', 'atualizacoes');
    return { desde: /^\d{4}-\d\d-\d\d$/.test(r.desde) ? r.desde : '', itens: r.itens.filter(z => z?.titulo && /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(z.em)).sort((x, y) => y.em.localeCompare(x.em)) };
  },
  /* prazo em que a Meta conta o resultado e de onde ele vem. null = não lido; falha aqui não afeta o resto */
  medicao: async () => {
    const r = API ? await pede(`/v1/medicao?conta=${encodeURIComponent(conta)}`) : window.EXEMPLO.medicao(); if (r?.versao !== 1) throw new Falha(200, 'fora_do_contrato', 'medicao');
    const L = v => Array.isArray(v) ? v.filter(Boolean) : [], T = v => L(v).filter(z => typeof z == 'string'), re = /^\d{4}-\d\d-\d\d$/, p = r.periodo;
    return { periodo: re.test(p?.desde) && re.test(p?.ate) ? p : null, conjuntos: L(r.atribuicao?.conjuntos).filter(z => z.nome), resultados: L(r.atribuicao?.resultados).filter(z => z.janela && Number.isFinite(z.conversas)), origem: typeof r.origem?.resultado == 'string' ? r.origem.resultado : '', textos: T(r.origem?.textos), faltou: T(r.origem?.faltou) };
  },
  sair: async () => { try { await pede('/v1/sair', { corpo: {} }) } catch { } esquece(); location.reload() },
  trocar: () => { conta = null; guarda.por('conta'); location.reload() },
};
function esquece() { token = conta = acesso = aberta = null; guarda.por('sessao'); guarda.por('aberta'); guarda.por('conta'); guarda.por('acesso') }

/* telas de entrada e de erro */
const app = document.querySelector('.app'), pe = $('pe');
function porta(h) { app.hidden = pe.hidden = true; let p = $('porta'); if (!p) { p = document.createElement('main'); p.id = 'porta'; p.className = 'porta'; document.body.prepend(p) } p.innerHTML = h; p.querySelector('input,button')?.focus(); return p }
const abre = () => { $('porta')?.remove(); app.hidden = pe.hidden = false };
const frase = e => ({ codigo_invalido: 'Código incorreto ou vencido. Confira ou peça outro.', muitas_tentativas: 'Muitas tentativas. Espere alguns minutos e tente de novo.', sem_conexao: 'Não conseguimos falar com o servidor. Confira sua internet e tente de novo.' })[e.codigo] || 'Não deu certo agora. Tente de novo em instantes.';
const recado = (t, p) => porta(`<div role="alert"><h1>${t}</h1><p>${p}</p></div>`);
const semLink = (t = 'Abra pelo seu link', p = 'O painel abre pelo link que você recebeu. Toque nele de novo para entrar.') => ENTRA_POR_EMAIL ? entrada() : recado(t, p);
/* acesso encerrado: apaga tudo desta aba e explica */
function fechado(e) {
  const l = e.codigo == 'link_invalido'; esquece(); document.querySelectorAll('dialog[open]').forEach(d => d.close());
  l ? recado('Este link não vale mais', 'Ele venceu, foi cancelado ou chegou incompleto. Peça um novo a quem enviou.') : semLink('Sua sessão terminou', 'Abra de novo o link que você recebeu para continuar.');
}
function entrada(aviso = '') {
  const p = porta(`<form><h1>Veja seus anúncios</h1><p>Informe o e-mail cadastrado na Apex. Enviamos um código para você entrar.</p><label>E-mail<input type="email" name="email" autocomplete="email" required></label><button class="bt ok">Receber código</button><p class="er" role="alert">${E(aviso)}</p></form>`), f = p.querySelector('form');
  f.onsubmit = async ev => { ev.preventDefault(); const email = f.email.value.trim(), b = f.querySelector('button'); b.disabled = true; try { await pede('/v1/entrar', { corpo: { email } }); codigo(email) } catch (e) { b.disabled = false; f.querySelector('.er').textContent = frase(e) } };
}
function codigo(email) {
  const p = porta(`<form><h1>Digite o código</h1><p>Se ${E(email)} estiver cadastrado, um código de 6 números chega em instantes.</p><label>Código<input name="codigo" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required></label><button class="bt ok">Entrar</button><button class="bt" type="button">Usar outro e-mail</button><p class="er" role="alert"></p></form>`), f = p.querySelector('form'), [b, volta] = f.querySelectorAll('button');
  volta.onclick = () => entrada();
  f.onsubmit = async ev => { ev.preventDefault(); b.disabled = true; try { const r = await pede('/v1/entrar/confirmar', { corpo: { email, codigo: f.codigo.value } }); if (!r?.token) throw new Falha(200, 'fora_do_contrato'); token = r.token; guarda.por('sessao', token); inicia() } catch (e) { b.disabled = false; f.querySelector('.er').textContent = frase(e) } };
}
const erro = (t, p) => { porta(`<div role="alert"><h1>${t}</h1><p>${p}</p><button class="bt ok" id="deNovo">Tentar de novo</button>${token && !aberta ? '<button class="bt" id="sai">Sair</button>' : ''}</div>`); $('deNovo').onclick = () => location.reload(); if ($('sai')) $('sai').onclick = PAINEL.sair };
function escolhe(l) { const p = porta(`<div><h1>Qual conta você quer ver?</h1><div class="contas">${l.map((c, i) => `<button class="bt" data-i="${i}">${E(c.nome)}</button>`).join('')}</div></div>`); p.onclick = e => { const b = e.target.closest('[data-i]'); if (b) { conta = String(l[b.dataset.i].id); guarda.por('conta', conta); inicia() } } }

const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.body.append(s) });
async function mostra(d, varias) {
  window.BASE = monta(d); abre(); await script('contas.js'); await script('painel.js');
  if (API) { const s = document.createElement('div'); s.className = 'ses'; s.innerHTML = (varias ? '<button data-ses="trocar">Trocar de conta</button>' : '') + (aberta ? '' : '<button data-ses="sair">Sair</button>'); document.querySelector('.lado footer').before(s); const m = s.cloneNode(true); m.className = 'ses so-cel'; $('nota').after(m) }
}
async function inicia() {
  if (!API) { await script('exemplo-leituras.js'); await script('exemplo.js'); return mostra(window.EXEMPLO.painel()) }
  porta('<div><h1>Buscando suas campanhas</h1><p>Leva alguns segundos.</p></div>');
  try {
    if (!token) await entraUma();
    const l = (await pede('/v1/contas'))?.contas || [];
    if (!l.length) return erro('Nenhuma conta liberada', 'Seu acesso ainda não tem uma conta de anúncios. Fale com a Apex.');
    if (!l.some(c => String(c.id) == conta)) { if (l.length > 1) return escolhe(l); conta = String(l[0].id); guarda.por('conta', conta) }
    await mostra(await pede('/v1/painel?conta=' + encodeURIComponent(conta)), l.length > 1);
  } catch (e) {
    if (e.codigo == 'sem_entrada' && !token) return semLink();
    if (e.status == 401 || e.codigo == 'link_invalido') return fechado(e);
    if (e.status == 403) { conta = null; guarda.por('conta'); return erro('Conta não liberada', 'Seu acesso não inclui esta conta. Fale com a Apex.') }
    if (e.codigo == 'fora_do_contrato') { console.error('Contrato da API:', e.message); return erro('Os dados vieram incompletos', 'A leitura chegou em um formato que o painel não reconhece. Nada foi mostrado para não passar número errado.') }
    erro('Não conseguimos ler seus anúncios agora', e.status == 502 ? 'A Meta não respondeu. Seus anúncios continuam rodando normalmente.' : frase(e));
  }
}
lerLink(); inicia();
})();
