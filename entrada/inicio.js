/* INÍCIO: login por código de e-mail e as soluções liberadas para a pessoa, um grupo por cliente. */
(() => {
const { EXEMPLO, E, pede, frase } = APEX, C = document.getElementById('corpo'), $ = i => document.getElementById(i);
/* solução nova: um cartão aqui, com o mesmo nome que a API usa. Nome que a tela não conhece é ignorado */
const SOLUCOES = {
  anuncios: { nome: 'Anúncios', diz: 'Resultado das campanhas', vai: '/meta-ads/', icone: 'M4 10v4h3l8 5V5L7 10zM18.500 9a4 4 0 0 1 0 6' },
  crm: { nome: 'CRM', diz: 'Contatos e atendimento', vai: '/crm/', icone: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-3.500 3-6 6.500-6s6.500 2.500 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .8 3.500 2.800 3.500 5.500' },
};
/* clientes fictícios, só para avaliar o layout em /?exemplo */
const X = { id: 'x', nome: 'Cliente X', solucoes: ['crm'] }, Y = { id: 'y', nome: 'Cliente Y', solucoes: ['anuncios', 'crm'] };
const CASOS = [['Só CRM', { pessoa: 'Marina', clientes: [X] }], ['CRM e anúncios', { pessoa: 'Otávio', clientes: [Y] }], ['Equipe da Apex', { pessoa: 'Equipe', clientes: [X, Y] }]];
const LOGO = '<img class="logo" src="/assets/apex-word.webp" alt="APEX Assessoria">';

function porta(h) { C.innerHTML = `<div class="porta">${h}</div>`; C.querySelector('input,button')?.focus() }
function envia(acao) {
  const f = C.querySelector('form'), b = f.querySelector('.ok'), er = f.querySelector('.er');
  f.onsubmit = async ev => { ev.preventDefault(); b.disabled = true; er.textContent = ''; try { await acao(f) } catch (e) { b.disabled = false; er.textContent = frase(e) } };
}
function login(aviso = '') {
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
  if ($('sai')) $('sai').onclick = async () => { login(); try { await pede('/app/v1/sair', { corpo: {} }) } catch { } APEX.esquece() };
}
async function inicio() {
  if (EXEMPLO) return casa(CASOS[1][1], 1);
  try { casa(await pede('/app/v1/solucoes')) } catch (e) {
    if (e.status == 401) { APEX.esquece(); return login('Sua sessão terminou. Entre de novo.') }
    porta(`<div role="alert">${LOGO}<h1>Não abriu agora</h1><p>${E(frase(e))}</p><button class="bt ok" id="deNovo">Tentar de novo</button></div>`); $('deNovo').onclick = inicio;
  }
}
C.addEventListener('click', e => {
  const k = e.target.closest('[data-caso]'), s = e.target.closest('[data-sol]');
  if (k) { casa(CASOS[k.dataset.caso][1], +k.dataset.caso); C.querySelector(`[data-caso="${k.dataset.caso}"]`).focus() }
  if (s) { if (!EXEMPLO) APEX.prepara(s.dataset.cliente); location.href = SOLUCOES[s.dataset.sol].vai + (EXEMPLO ? '?exemplo' : '') }
});
EXEMPLO || APEX.dentro() ? inicio() : login();
})();
