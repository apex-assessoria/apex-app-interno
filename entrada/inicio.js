/* INÍCIO: a entrada, por link da pessoa ou código de e-mail, e as soluções liberadas para a pessoa, um grupo por cliente. */
(() => {
const { EXEMPLO, E, pede, frase } = APEX, C = document.getElementById('corpo'), $ = i => document.getElementById(i);
const ENTRA_POR_EMAIL = false; // o código por e-mail está pronto; liga quando a API tiver o serviço de envio
/* solução nova: um cartão aqui, com o mesmo nome que a API usa. Nome que a tela não conhece é ignorado */
const SOLUCOES = {
  anuncios: { nome: 'Anúncios', diz: 'Resultado das campanhas', vai: '/meta-ads/', icone: 'M4 10v4h3l8 5V5L7 10zM18.500 9a4 4 0 0 1 0 6' },
  crm: { nome: 'CRM', diz: 'Contatos e atendimento', vai: '/crm/', icone: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-3.500 3-6 6.500-6s6.500 2.500 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .8 3.500 2.800 3.500 5.500' },
};
/* endereço próprio: /<apelido>/ mostra só esse cliente, e /<apelido>/conectar/ abre a conexão do WhatsApp dele. O vercel.json entrega esta mesma página para qualquer apelido, então
   o endereço não dá acesso nem diz se o cliente existe */
const [, APELIDO = '', CONECTAR] = /^\/([a-z0-9-]+)(\/conectar)?\/?$/.exec(location.pathname) || [];
/* clientes fictícios, só para avaliar o layout em /?exemplo */
const X = { id: 'x', nome: 'Cliente X', solucoes: ['crm'] }, Y = { id: 'y', nome: 'Cliente Y', solucoes: ['anuncios', 'crm'] };
const CASOS = [['Só CRM', { pessoa: 'Marina', clientes: [X] }], ['CRM e anúncios', { pessoa: 'Otávio', clientes: [Y] }], ['Equipe da Apex', { pessoa: 'Equipe', clientes: [X, Y] }]];
const LOGO = '<img class="logo" src="/assets/apex-word.webp" alt="APEX Assessoria">';

function porta(h) { C.innerHTML = `<div class="porta">${h}</div>`; C.querySelector('input,button')?.focus() }
function envia(acao) {
  const f = C.querySelector('form'), b = f.querySelector('.ok'), er = f.querySelector('.er');
  f.onsubmit = async ev => { ev.preventDefault(); b.disabled = true; er.textContent = ''; try { await acao(f) } catch (e) { b.disabled = false; er.textContent = frase(e) } };
}
const recado = (t, p) => { C.innerHTML = `<div class="porta"><div role="alert">${LOGO}<h1>${t}</h1><p>${p}</p></div></div>` };
/* quem tem login e senha entra por /entrar/, que o middleware.js entrega; quem entra por link não muda */
const comSenha = () => C.querySelector('.porta>div,.porta>form').insertAdjacentHTML('beforeend', '<a class="bt" href="/entrar/">Entrar com senha</a>');
function login(aviso = '') {
  if (!ENTRA_POR_EMAIL) { recado(aviso ? 'Sua sessão terminou' : 'Abra pelo seu link', 'Toque de novo no link que você recebeu para entrar.'); return comSenha() }
  porta(`<form>${LOGO}<h1>Entre na sua conta</h1><p>Informe o e-mail cadastrado na Apex. Enviamos um código para você entrar.</p><label>E-mail<input type="email" name="email" autocomplete="email" maxlength="200" required></label><button class="bt ok">Receber código</button><p class="er" role="alert">${E(aviso)}</p></form>`);
  envia(async f => { const email = f.email.value.trim(); await pede('/app/v1/entrar', { corpo: { email } }); codigo(email) });
}
function codigo(email) {
  porta(`<form>${LOGO}<h1>Digite o código</h1><p>Se ${E(email)} estiver cadastrado, um código de 6 números chega em instantes.</p><label>Código<input name="codigo" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required></label><button class="bt ok">Entrar</button><button class="bt" type="button" id="volta">Usar outro e-mail</button><p class="er" role="alert"></p></form>`);
  $('volta').onclick = () => login();
  envia(async f => { const r = await pede('/app/v1/entrar/confirmar', { corpo: { email, codigo: f.codigo.value } }); if (!r.token) throw new APEX.Falha(200, 'erro'); APEX.entra(r.token); await inicio() });
}
function casa({ pessoa, clientes }, caso) {
  const l = clientes.map(c => ({ ...c, s: c.solucoes.filter(k => Object.hasOwn(SOLUCOES, k)) })), tem = l.some(c => c.s.length);
  C.innerHTML = (EXEMPLO ? `<div class="ver" role="group" aria-label="Exemplo"><span class="q">Exemplo, ver como:</span>${CASOS.map((z, i) => `<button class="bt" data-caso="${i}" aria-pressed="${i == caso}">${z[0]}</button>`).join('')}</div>` : '') +
  `<div class="casa"><header>${LOGO}${EXEMPLO ? '' : '<button class="bt" id="sai">Sair</button>'}</header><h1>${pessoa ? `Olá, ${E(pessoa)}` : 'Olá'}</h1><p class="oi">${tem ? 'Escolha o que você quer abrir.' : 'Ainda não há nada liberado para este e-mail. Fale com a Apex.'}</p>
  ${l.filter(c => c.s.length).map(c => `<section><h2>${E(c.nome)}</h2><div class="sols">${c.s.map(k => { const s = SOLUCOES[k]; return `<button class="sol" data-cliente="${E(c.id)}" data-sol="${k}"><span><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${s.icone}"/></svg></span><b>${s.nome}</b><small>${s.diz}</small></button>` }).join('')}</div></section>`).join('')}</div>`;
  if ($('sai')) $('sai').onclick = async () => { recado('Você saiu', 'Para entrar de novo, abra o link que você recebeu.'); if (ENTRA_POR_EMAIL) login(); try { await pede('/app/v1/sair', { corpo: {} }) } catch { } APEX.esquece() };
}
/* o código do link vem depois do #, sai da barra de endereço na hora e vira sessão. Só ela fica guardada, nesta aba */
async function peloLink(cod) {
  APEX.esquece();
  porta(`<div>${LOGO}<h1>Entrando</h1><p>Leva alguns segundos.</p></div>`);
  try { const r = await pede('/app/v1/entrar/link', { corpo: { codigo: cod } }); if (!r.token) throw new APEX.Falha(200, 'erro'); APEX.entra(r.token) } catch (e) {
    if (e.codigo == 'link_invalido') return recado('Este link não vale mais', 'Ele venceu, foi cancelado ou chegou incompleto. Peça um novo a quem enviou.');
    porta(`<div role="alert">${LOGO}<h1>Não abriu agora</h1><p>${E(frase(e))}</p><button class="bt ok" id="deNovo">Tentar de novo</button></div>`); $('deNovo').onclick = () => peloLink(cod); return;
  }
  return inicio();
}
const link = () => { const m = /^#k=(.*)$/.exec(location.hash); if (m) history.replaceState(null, '', location.pathname + location.search); return m && !EXEMPLO ? m[1] : null };
addEventListener('hashchange', () => { const k = link(); if (k) peloLink(k) });
const abre = (c, k, troca) => { APEX.prepara(c.id); const v = SOLUCOES[k].vai + (CONECTAR && k == 'crm' ? '?conectar' : ''); troca ? location.replace(v) : location.href = v };
let D = null; // o que a pessoa pode abrir, como a API devolveu
async function inicio() {
  if (EXEMPLO) return casa(CASOS[1][1], 1);
  try {
    D = await pede('/app/v1/solucoes'); D.clientes.forEach(c => { c.solucoes = c.solucoes.filter(k => Object.hasOwn(SOLUCOES, k)) });
    D.total = D.clientes.reduce((s, c) => s + c.solucoes.length, 0);
    const l = APELIDO ? D.clientes.filter(c => c.id == APELIDO) : D.clientes, um = l.filter(c => c.solucoes.length);
    if (APELIDO && !um.length && D.total) { recado('Este endereço não está no seu acesso', 'Confira se ele está certo ou veja o que está liberado para você.'); C.querySelector('.porta>div').insertAdjacentHTML('beforeend', '<a class="bt ok" href="/">Ver minhas soluções</a>'); return }
    if (CONECTAR && um[0]?.solucoes.includes('crm')) return abre(um[0], 'crm', true);
    if (um.length == 1 && um[0].solucoes.length == 1) return abre(um[0], um[0].solucoes[0], true); // só uma opção: abre direto
    casa({ ...D, clientes: l });
  } catch (e) {
    if (e.status == 401) { APEX.esquece(); return login('Sua sessão terminou. Entre de novo.') }
    porta(`<div role="alert">${LOGO}<h1>Não abriu agora</h1><p>${E(frase(e))}</p><button class="bt ok" id="deNovo">Tentar de novo</button></div>`); $('deNovo').onclick = inicio;
  }
}
C.addEventListener('click', e => {
  const k = e.target.closest('[data-caso]'), s = e.target.closest('[data-sol]');
  if (k) { casa(CASOS[k.dataset.caso][1], +k.dataset.caso); C.querySelector(`[data-caso="${k.dataset.caso}"]`).focus() }
  if (s && EXEMPLO) location.href = SOLUCOES[s.dataset.sol].vai + '?exemplo=' + s.dataset.cliente;
  else if (s) abre(D.clientes.find(c => c.id == s.dataset.cliente), s.dataset.sol);
});
const k = link();
k ? peloLink(k) : EXEMPLO || APEX.dentro() ? inicio() : login();
})();
