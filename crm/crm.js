/* CRM: a lateral com o que o cliente tem e o sistema do CRM em um quadro. Nenhum contato passa por aqui e nada dele é guardado.
   A chave fica só na API. O endereço de sessão vale uma vez, por um minuto: cada abertura pede outro. */
(async () => {
const { EXEMPLO, E, pede, frase } = APEX, $ = i => document.getElementById(i), C = $('corpo'); const acoes = v => document.querySelectorAll('[data-aba],[data-rec]').forEach(b => b.hidden = !v);
const busca = new URLSearchParams(location.search), id = EXEMPLO ? '' : APEX.cliente();
if (!EXEMPLO && !(APEX.dentro() && id)) return location.replace('/');

/* telas do CRM: tela é o nome que a API aceita */
const VER = {
  crm: { nome: 'CRM', tela: 'kanban', icone: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-3.500 3-6 6.500-6s6.500 2.500 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .8 3.500 2.800 3.500 5.500' },
  conectar: { nome: 'Conectar WhatsApp', curto: 'Conectar', tela: 'configuracao', icone: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z' },
};
const PASSOS = ['No celular da empresa, abra o <b>WhatsApp</b>.', 'Toque em <b>Dispositivos conectados</b> e em <b>Conectar dispositivo</b>. No Android, fica nos três pontinhos. No iPhone, em Configurações.', 'Aponte a câmera para o <b>código QR</b> do quadro abaixo. Se ele venceu, toque em <b>Recarregar</b>.'];
/* cada tela aberta fica guardada na página: trocar entre elas não pede outro endereço nem perde o que a pessoa fazia */
const quadros = {};
const mostra = no => { C.querySelector('.porta')?.remove(); Object.values(quadros).forEach(q => q.hidden = q != no); if (no && !no.isConnected) C.append(no) };
const recado = h => { acoes(false); const p = document.createElement('div'); p.className = 'porta'; p.innerHTML = `<div>${h}</div>`; mostra(p) };
/* o que dizer quando o CRM não abre; o detalhe técnico fica nos Logs da API */
const MOTIVOS = { crm_indisponivel: 'O sistema do CRM não respondeu. Tente de novo em instantes.', crm_recusou: 'O sistema do CRM recusou o acesso deste cliente. Fale com a Apex.', crm_dominio: 'O CRM respondeu com um endereço que ainda não foi liberado. Fale com a Apex.', muitas_tentativas: 'Foram muitas aberturas seguidas. Espere 1 minuto e tente de novo.' };
const foraDaSessao = () => { APEX.esquece(); location.replace(id ? `/${id}/` : '/') };

let D, cli, ver = busca.has('conectar') ? 'conectar' : 'crm', vez = 0, mesmoAssim = false;
/* devolve null quando a tela já mostrou o motivo */
async function endereco() {
  try {
    const { url } = await pede('/crm/v1/sessao', { corpo: { cliente: id, tela: VER[ver].tela } });
    if (!/^https:\/\//i.test(url || '')) throw new APEX.Falha(200, 'erro');
    return url;
  } catch (e) {
    if (e.status == 401) { foraDaSessao(); return null }
    if (e.codigo == 'crm_nao_liberado' || e.codigo == 'so_gestor') { recado(`<h1>Acesso não liberado</h1><p role="alert">${e.codigo == 'so_gestor' ? 'Só quem é gestor conecta o WhatsApp.' : 'Seu acesso não inclui o CRM deste cliente.'} Fale com a Apex.</p>`); return null }
    recado(`<h1>O CRM não abriu</h1><p role="alert">${E(MOTIVOS[e.codigo] || frase(e))}</p><button class="bt ok" id="deNovo">Tentar de novo</button>`);
    $('deNovo').onclick = () => abre(true); return null;
  }
}
function menu() {
  const so = D.clientes.reduce((s, c) => s + c.solucoes.length, 0) == 1, ic = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const itens = Object.keys(VER).filter(k => k != 'conectar' || D.gestor).map(k => [`href="#" data-ver="${k}" ${k == ver ? 'aria-current="page"' : ''}`, VER[k].icone, VER[k].nome, VER[k].curto]);
  if (cli.solucoes.includes('anuncios')) itens.push([`href="/meta-ads/${EXEMPLO ? '?exemplo' : ''}"`, 'M4 10v4h3l8 5V5L7 10zM18.500 9a4 4 0 0 1 0 6', 'Anúncios']);
  if (!so) itens.push([`href="${EXEMPLO ? '/?exemplo' : '/'}"`, 'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z', 'Início']);
  $('nav').innerHTML = itens.map(([a, d, n]) => `<a ${a}>${ic(d)}${n}</a>`).join('');
  $('pe').style.gridTemplateColumns = `repeat(${itens.length},1fr)`; $('pe').innerHTML = itens.map(([a, d, n, c]) => `<a ${a}>${ic(d)}${c || n}</a>`).join('');
  $('titulo').textContent = VER[ver].nome; document.title = `${VER[ver].nome} · APEX Assessoria`;
  $('passos').hidden = ver != 'conectar'; $('passos').innerHTML = `<ol>${PASSOS.map(p => `<li><span>${p}</span></li>`).join('')}</ol><button class="bt ok" data-ver="crm" data-nova>Já conectei, abrir o CRM</button>`;
  /* o endereço do cliente fica na barra e pode ser salvo e recarregado; com mais de uma solução, ele abre a escolha */
  if (!EXEMPLO && (ver == 'conectar' || cli.solucoes.length == 1)) history.replaceState(null, '', `/${id}/${ver == 'conectar' ? 'conectar/' : ''}`);
  else if (!EXEMPLO) history.replaceState(null, '', '/crm/');
}
async function abre(nova) {
  const minha = ++vez; menu();
  if (nova) { quadros[ver]?.remove(); delete quadros[ver] }
  if (quadros[ver]) { acoes(!EXEMPLO); return mostra(quadros[ver]) }
  /* a câmera do celular não lê a própria tela, e cada pedido gasta um endereço: no celular, avisa antes */
  if (ver == 'conectar' && !mesmoAssim && matchMedia('(max-width:900px)').matches) {
    $('passos').hidden = true; recado('<h1>Abra no computador</h1><p>O celular precisa ler o código em outra tela. Abra no computador o mesmo link que você recebeu e deixe este celular na mão.</p><button class="bt" id="assim">Abrir aqui mesmo assim</button>');
    $('assim').onclick = () => { mesmoAssim = true; abre() }; return;
  }
  recado('<h1>Abrindo</h1><p>Leva alguns segundos.</p>');
  const q = document.createElement('iframe'); q.title = VER[ver].nome; q.allow = 'microphone; camera; display-capture; clipboard-write; autoplay';
  if (EXEMPLO) q.src = '/crm/exemplo/#' + ver;
  else { const url = await endereco(); if (!url || minha != vez) return; q.src = url; acoes(true) }
  quadros[ver] = q; mostra(q);
}
document.addEventListener('click', async e => {
  const v = e.target.closest('[data-ver]');
  if (v) { e.preventDefault(); ver = v.dataset.ver; return abre('nova' in v.dataset) }
  if (e.target.closest('[data-rec]')) return abre(true);
  if (e.target.closest('[data-aba]')) return outraAba();
  if (!e.target.closest('[data-sai]')) return;
  if (EXEMPLO) return location.replace('/?exemplo');
  vez++; C.replaceChildren(); try { await pede('/app/v1/sair', { corpo: {} }) } catch { } foraDaSessao();
});
/* saída para navegador que não aceite o CRM dentro da página. A aba abre no clique, senão é bloqueada */
const outraAba = async () => { const w = open('about:blank'); if (w) w.opener = null; const url = await endereco(); if (!url) return w?.close(); w?.location.replace(url) };

async function inicia() {
  recado('<h1>Abrindo</h1><p>Leva alguns segundos.</p>');
  try {
    D = EXEMPLO ? { gestor: true, clientes: [busca.get('exemplo') == 'y' ? { nome: 'Cliente Y', solucoes: ['anuncios', 'crm'] } : { nome: 'Cliente X', solucoes: ['crm'] }] } : await pede('/app/v1/solucoes');
  } catch (e) {
    if (e.status == 401) return foraDaSessao();
    recado(`<h1>Não abriu agora</h1><p role="alert">${E(frase(e))}</p><button class="bt ok" id="deNovo">Tentar de novo</button>`); $('deNovo').onclick = inicia; return;
  }
  cli = EXEMPLO ? D.clientes[0] : D.clientes.find(c => c.id == id && c.solucoes.includes('crm'));
  if (!cli) return location.replace('/');
  $('ini').textContent = cli.nome[0]; $('nome').textContent = cli.nome; abre();
}
inicia();
})();
