/* CRM: abre o sistema do CRM em um quadro. Nenhum contato passa por aqui e nada dele é guardado.
   A chave fica só na API. O endereço de sessão vale uma vez, por um minuto: cada abertura pede outro. */
(() => {
const { EXEMPLO, E, pede, frase } = APEX, C = document.getElementById('corpo'), aba = document.getElementById('aba'), rec = document.getElementById('recarrega');
const MODELO = '<!doctype html><html lang="pt-BR"><body style="margin:0;height:100vh;display:grid;place-items:center;text-align:center;background:#1b1b18;color:#f8f5eb;font:18px/1.5 system-ui,sans-serif"><p style="padding:24px;max-width:30em">Exemplo: o CRM do cliente aparece aqui, ocupando toda esta área.</p></body></html>';
const recado = h => { aba.hidden = rec.hidden = true; C.innerHTML = `<div class="porta"><div>${h}</div></div>` };
/* devolve null quando a tela já mostrou o motivo */
async function endereco() {
  try {
    const { url } = await pede('/crm/v1/sessao', { corpo: { cliente: APEX.cliente() } });
    if (!/^https:\/\//i.test(url || '')) throw new APEX.Falha(200, 'erro');
    return url;
  } catch (e) {
    if (e.status == 401) { location.replace('/'); return null } // o início avisa que a sessão terminou e pede o login
    if (e.codigo == 'crm_nao_liberado') { recado('<h1>CRM não liberado</h1><p role="alert">Seu acesso não inclui o CRM deste cliente. Fale com a Apex.</p>'); return null }
    recado(`<h1>O CRM não abriu</h1><p role="alert">${E(e.codigo == 'crm_indisponivel' ? 'O sistema do CRM não respondeu. Tente de novo em instantes.' : frase(e))}</p><button class="bt ok" id="deNovo">Tentar de novo</button>`);
    document.getElementById('deNovo').onclick = abre; return null;
  }
}
async function abre() {
  recado('<h1>Abrindo o CRM</h1><p>Leva alguns segundos.</p>');
  const q = document.createElement('iframe'); q.title = 'CRM'; q.allow = 'microphone; camera; display-capture; clipboard-write; autoplay';
  if (EXEMPLO) q.srcdoc = MODELO; else { const url = await endereco(); if (!url) return; q.src = url; aba.hidden = rec.hidden = false }
  C.replaceChildren(q);
}
rec.onclick = abre;
/* saída para navegador que não aceite o CRM dentro da página. A aba abre no clique, senão é bloqueada */
aba.onclick = async () => { const w = open('about:blank'); if (w) w.opener = null; const url = await endereco(); if (!url) return w?.close(); w?.location.replace(url) };
const ini = document.getElementById('inicio'), sai = document.getElementById('sai'), cliente = APEX.cliente(), volta = APEX.volta();
if (EXEMPLO) ini.href = '/?exemplo';
else if (volta) ini.href = volta;
else if (cliente) { ini.hidden = true; sai.hidden = false } // só tem o CRM: não há início para voltar
/* cliente só com CRM: a barra mostra o endereço dele, que pode ser salvo e recarregado */
if (!EXEMPLO && cliente && APEX.dentro() && volta != `/${cliente}/`) history.replaceState(null, '', `/${cliente}/`);
sai.onclick = async () => { C.replaceChildren(); try { await pede('/app/v1/sair', { corpo: {} }) } catch { } APEX.esquece(); location.replace(`/${cliente}/`) };
EXEMPLO || (APEX.dentro() && cliente) ? abre() : location.replace('/');
})();
