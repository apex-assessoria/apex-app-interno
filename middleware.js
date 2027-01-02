/*
 * Entrada com login e senha, no mesmo endereço do app.
 *
 * O painel com senha mora em outro servidor. Este arquivo repassa para ele só o que é dele; o resto
 * (a entrada por link, o painel de anúncios, as ofertas e os relatórios) continua saindo daqui.
 *
 * O endereço do servidor e a chave ficam nas variáveis do projeto na Vercel, nunca aqui, porque este
 * repositório é público:
 *   ORIGEM_DO_PAINEL    o endereço do servidor, com https:// e sem barra no fim. Sem ela, nada muda.
 *   CHAVE_DA_ENTRADA    opcional, a mesma dos dois lados: o limite de tentativas conta por pessoa.
 */
export const config = { runtime: 'nodejs', matcher: ['/((?!assets/|entrada/|meta-ads|oferta|relatoriozeus|referencia|painel-meta-ads-v2).*)'] };

// Do painel, com ou sem login: a tela de entrar, o que ela usa e os links públicos.
const SEMPRE = /^\/(entrar|sair|estilo\.css|casca\.css|casca\/logo|painel\.js|fontes\/[\w.-]+|links|reservar(\.css|\.js|\/.*)?|(q|v|f|r)\/.+|[vfr]\.(css|js)|novo-cadastro.*)$/;
// Quem entrou com senha tem a sessão do painel; quem entrou por link não tem, e segue no app como antes.
const temSessao = pedido => /(^|;\s*)\w+_sessao=[^;]/.test(pedido.headers.get('cookie') ?? '');
const FORA = /^(host|connection|content-length|transfer-encoding|accept-encoding|x-forwarded-.*|x-vercel-.*|x-real-ip|forwarded|x-entrada-.*|x-endereco-de-entrada)$/i;
const NAO_VOLTA = /^(content-encoding|content-length|transfer-encoding|connection|keep-alive|server|via|cf-.*|x-powered-by|alt-svc|nel|report-to|server-timing|expect-ct)$/i;

export default async function entrada(pedido) {
  const origem = process.env.ORIGEM_DO_PAINEL?.trim();
  if (!origem) return;
  const url = new URL(pedido.url), caminho = url.pathname.replace(/(.)\/$/, '$1');
  if (!SEMPRE.test(caminho) && !temSessao(pedido)) return;

  const cabecalhos = new Headers();
  pedido.headers.forEach((v, k) => { if (!FORA.test(k)) cabecalhos.set(k, v) });
  cabecalhos.set('x-endereco-de-entrada', url.hostname);
  const chave = process.env.CHAVE_DA_ENTRADA?.trim(), ip = pedido.headers.get('x-real-ip');
  if (chave && ip) { cabecalhos.set('x-entrada-chave', chave); cabecalhos.set('x-entrada-ip', ip) }

  let r;
  try {
    r = await fetch(origem + caminho + url.search, {
      method: pedido.method, headers: cabecalhos, redirect: 'manual',
      body: ['GET', 'HEAD'].includes(pedido.method) ? undefined : await pedido.arrayBuffer(),
      signal: AbortSignal.timeout(25000),
    });
  } catch {
    return new Response('O painel não abriu agora. Tente de novo em alguns instantes.', { status: 502, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
  }
  const volta = new Headers();
  r.headers.forEach((v, k) => { if (!NAO_VOLTA.test(k) && k != 'set-cookie') volta.set(k, v) });
  r.headers.getSetCookie().forEach(c => volta.append('set-cookie', c));
  return new Response(r.body, { status: r.status, headers: volta });
}
