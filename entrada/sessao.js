/* SESSÃO: o login único do app e a conversa com a API. Usado pelo início e pelo CRM.
   A sessão fica só nesta aba e some ao fechá-la. Quem decide o que cada pessoa abre é a API, em toda rota. */
window.APEX = (() => {
  const EXEMPLO = new URLSearchParams(location.search).has('exemplo'), API = document.querySelector('meta[name="api"]').content.trim().replace(/\/+$/, '');
  const ler = k => { try { return sessionStorage.getItem(k) } catch { return null } }, por = (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v) } catch { } };
  try { document.documentElement.dataset.tema = localStorage.getItem('tema') || 'escuro' } catch { }
  class Falha extends Error { constructor(status, codigo) { super(codigo); this.status = status; this.codigo = codigo } }
  async function pede(rota, { corpo, metodo = corpo ? 'POST' : 'GET' } = {}) {
    const token = ler('apex-sessao'); let r;
    try { r = await fetch(API + rota, { method: metodo, headers: { ...(token && { Authorization: 'Bearer ' + token }), ...(corpo && { 'Content-Type': 'application/json' }) }, body: corpo && JSON.stringify(corpo), credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(30000) }) } catch { throw new Falha(0, 'sem_conexao') }
    const j = await r.json().catch(() => null);
    if (!r.ok || !j) throw new Falha(r.status, j?.erro?.codigo || 'erro');
    return j;
  }
  const DESLIGADA = 'A entrada ainda não está ligada. Fale com a Apex.';
  const FRASES = { codigo_invalido: 'Código incorreto ou vencido. Confira ou peça outro.', muitas_tentativas: 'Muitas tentativas. Espere alguns minutos e tente de novo.', sem_conexao: 'Não conseguimos falar com o servidor. Confira sua internet e tente de novo.', servidor_indisponivel: DESLIGADA, nao_encontrado: DESLIGADA };
  const PAINEL = ['sessao', 'conta', 'acesso', 'aberta'].map(k => 'painel-' + k);
  return {
    EXEMPLO, pede, Falha,
    E: s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'),
    frase: e => FRASES[e.codigo] || 'Não deu certo agora. Tente de novo em instantes.',
    dentro: () => !!ler('apex-sessao'), entra: t => por('apex-sessao', t),
    /* apaga tudo desta aba, inclusive o que o painel de anúncios guardou */
    esquece: () => ['apex-sessao', 'apex-cliente', 'apex-volta', ...PAINEL].forEach(k => por(k)),
    cliente: () => ler('apex-cliente'), volta: () => ler('apex-volta') || '',
    /* deixa a solução pronta para abrir sem outro login; o painel lê as chaves dele em meta-ads/dados.js */
    /* volta: para onde vai o botão Início; vazio quando não há mais nada para escolher */
    prepara: (id, volta) => { por('apex-cliente', id); por('apex-volta', volta || null); PAINEL.forEach(k => por(k)); por('painel-sessao', ler('apex-sessao')); por('painel-conta', id) },
  };
})();
