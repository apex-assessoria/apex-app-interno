# APEX — `app.marketingapex.com.br`

Instruções do projeto. Quem abrir esta pasta lê isto automaticamente, de
qualquer máquina e de qualquer conta.

Atualize junto com o código: decisão que não está escrita aqui some na primeira
troca de mão.

---

## O que é

Página do subdomínio `app` da Apex. **HTML estático**, sem build, sem framework,
sem dependência. A exceção é o `middleware.js`, que só repassa pedidos.

```
index.html          a raiz — entrada única: login e as soluções liberadas para a pessoa
entrada/            o código e o estilo da entrada única
crm/                o CRM, um sistema de fora aberto em um quadro
404.html            a página de erro, mesma cara
middleware.js       repassa a entrada com login e senha para o painel, que mora em outro servidor
relatoriozeus/      o relatório de um cliente, uma pasta por cliente
oferta/             ferramenta interna: mapa de oferta, margem e score
oferta/<nome>/      a mesma tela, já preenchida com uma oferta
meta-ads/ painel de anúncios da Meta, versão 2, com dados de exemplo
referencia/         o site institucional clonado, NÃO publicado
vercel.json         cleanUrls, trailingSlash e redirecionamentos
.vercelignore       o que não vai para o ar
```

## `referencia/` — material de design, não página

Ali dentro está a cópia do site que está no ar em `www.marketingapex.com.br`,
que foi o ponto de partida deste projeto. **O `.vercelignore` impede que ela
seja publicada**: o arquivo continua no Git e no disco, mas não é servido na
web.

É de lá que sai a construção das próximas páginas — copiar de `referencia/`
em vez de clonar o site de novo. Apagar só quando o layout próprio estiver
decidido, e essa é decisão de quem é dono.

## Uma página por cliente, sem saída

Cada cliente ganha uma pasta com `index.html` dentro — pasta, e não arquivo
solto, porque o `vercel.json` usa `trailingSlash`.

**A página do cliente não tem navegação.** Sem menu, sem link que saia dela,
e com `noindex, nofollow` para não entrar em busca. O cliente abre o link,
vê o que é dele, e não há por onde circular. Vale até o portal oficial
existir.

O `index.html` nasceu como cópia do site no ar em `www.marketingapex.com.br`.
A identidade visual mora nas variáveis CSS do `<style>` dele — `--ink`, `--fg`,
`--gold` e as demais. **Cor nova se declara como variável ali**, não solta no
meio do documento.

⚠ **O repositório `apex-assessoria/site` tem a paleta antiga** (`#E79E14`,
Inter) e não serve de referência visual para nada aqui.

## `oferta/` — ferramenta interna da equipe

Mapa de oferta, calculadora de margem (infoproduto) e score de 0 a 100.
Mesmas regras da página de cliente: `noindex`, sem menu, sem link de saída, e
fora do `index.html` da raiz — quem usa recebe o link.

**Nada é salvo**, nem no navegador: o que guarda o trabalho é o botão
"Copiar resumo". Isso é de propósito, pela regra abaixo.

Os critérios e pesos do score estão no array `CRITERIOS` do script, marcados
como **rascunho**: proposta inicial, ainda não validada com resultado de
campanha. As taxas da calculadora (9,9% + R$ 1,00 de plataforma, 6% de imposto)
são só valor de partida, editável na tela.

O **mercado** (Brasil, outro país ou global, com o país escrito) troca a moeda
da calculadora — Brasil fica em real, fora vira dólar até alguém escolher outra —
e, com cotação informada, mostra o lucro do mês em reais. Ele também ajusta o
texto do critério "Encaixe com o mercado" no score.

### Página de uma oferta

O visual e o código moram em `oferta/oferta.css` e `oferta/oferta.js`, e
**servem a ferramenta e todas as ofertas**: melhoria feita ali vale para todas.

Cada oferta é uma pasta `oferta/<nome>/`, copiada de `oferta/_modelo/` (que o
`.vercelignore` não publica). O que muda de uma para outra é só o bloco
`window.OFERTA` no fim do arquivo: nome, link da página de vendas, mercado,
os dez campos do mapa, as entradas da margem e as notas do score. A tela abre
preenchida, dá para simular por cima, e "Voltar ao original" desfaz.

O link da página de vendas aparece como texto, não como link clicável: a
regra de não ter saída vale aqui também.

### O depurador (bloco 04)

Onde a oferta melhora. Tem o link da página de vendas, o que já foi achado
(cada achado com prioridade, "o que vimos" e "o que fazer") e as referências
para estudar. Os achados e as referências moram em `window.OFERTA.depurador`,
e cada rodada de análise ganha uma `versao`.

O botão **"Copiar pedido de análise"** monta o texto que vai para o Claude:
o link, o resumo da oferta, o que já foi achado e os critérios do score. A
resposta volta para o bloco `depurador` da página. É a porta por onde os
subagentes vão entrar depois — a página continua sem servidor.

Ofertas publicadas:

```
oferta/midia-indoor/     mídia indoor com IA: o cliente manda a foto e recebe os vídeos
                         (o endereço antigo /oferta/tv-restaurante/ redireciona)
```

## `meta-ads/` — painel de anúncios, versão 2

Evolução do painel do PR 6 (`painel-meta-ads/`), que continua separado para comparação. Traz o que
fazer agora, calendário livre, fotos dos anúncios e a tela do Instagram. **Nathan aprova o layout
antes do merge, porque o merge publica.** Mesmas regras da página de cliente: `noindex` e fora do
`index.html` da raiz. Os únicos links de saída abrem a publicação no Instagram e a prévia do anúncio.

```
index.html          a estrutura e o endereço da API (vazio = empresa fictícia)
dados.js            entrada da cliente, leitura da API, conferência do formato e erros
exemplo.js          empresa fictícia, no mesmo formato da API
exemplo-leituras.js textos fictícios já prontos, um por período do menu
contas.js           soma os números por período; alcance chega pronto
painel.js           as telas
fotos/              fotos fictícias, no lugar das que a API entrega
CONTRATO-API.md     o que a API precisa cumprir; não é publicado
```

**Decisão de 29/12/2026: o token e a leitura da Meta ficam em servidor próprio, fora da Vercel.** Aqui e na
Vercel não entra token, segredo nem número de conta. A tela só chama a API e mostra o resultado.
Como a página é pública, a API exige a sessão de cada pessoa e confere quais contas ela pode ver.

**A tela só mostra.** Prioridades, avisos, selos dos anúncios, saldo e destaques do Instagram chegam
escritos pela API. Regra que decide o que dizer ao cliente não entra neste repositório, que é público.

O navegador guarda o tema e, com a API ligada, o acesso do link e a sessão, que somem ao fechar a aba.

Para avaliar o layout com dados fictícios, mesmo com a API ligada, abra `/meta-ads/?exemplo`.
A cliente entra por um link individual (`#k=`) ou, enquanto a API permitir, direto pelo endereço (entrada aberta, ligada e desligada só no servidor). **Link de cliente nunca entra em commit, PR ou comentário.**

## Entrada única e `crm/`

**Decisão de 31/12/2026: o app é a entrada única, e cada cliente vê só as soluções liberadas para ele.** A pessoa entra
na raiz e escolhe o que abrir. Por enquanto entra por um link só dela (`/#k=`), de prazo curto; o código por e-mail está
pronto e desligado (`ENTRA_POR_EMAIL`, em `entrada/inicio.js`). **Link nunca entra em commit, PR ou comentário.**

```
entrada/sessao.js   o login e a conversa com a API; também usado pelo CRM
entrada/inicio.js   as telas da raiz e a lista SOLUCOES, com um cartão por solução
crm/exemplo.html    desenho do CRM com pessoas fictícias, só para o ?exemplo
crm/crm.js          a lateral, igual à do painel, e o CRM no quadro; também a tela Conectar WhatsApp, só para gestor
```

**Cada cliente tem o próprio endereço, `/<apelido>`**, com o apelido do cadastro na API. O `vercel.json` entrega a raiz para
qualquer apelido, e pasta que existe sempre ganha. Por isso não use como apelido o nome de uma pasta daqui (`crm`, `meta-ads`,
`oferta`, `entrada`, `assets`, `referencia`, `relatoriozeus`). O endereço não dá acesso nem diz se o cliente existe: sem o link da
pessoa, aparece só a entrada. Se houver uma solução só, ela abre direto.
`/<apelido>/conectar` abre a Configuração do CRM, com os passos para ler o código QR do WhatsApp.

A lista de clientes, as chaves e o que está liberado ficam só na API, que confere tudo em cada rota. **Nome de cliente real
não entra aqui**, nem no exemplo. O link de conta e a entrada aberta do painel continuam iguais, e não abrem o CRM, porque
ele guarda nome e telefone de pessoas. O endereço da sessão do CRM vale uma vez, por um minuto: cada abertura pede outro.

### Entrada com login e senha

A tela inicial tem também **Entrar com senha**, que leva a `/entrar/`. O `middleware.js` repassa ao painel, em outro servidor, só
essa entrada, os links públicos dele e as telas de quem entrou com senha. Quem entra por link continua igual, inclusive no `/crm/`.
Com a sessão de senha aberta, a raiz e o `/crm/` são os do painel; `meta-ads/`, `oferta/` e `relatoriozeus/` saem sempre daqui.

O endereço do servidor fica na variável `ORIGEM_DO_PAINEL` do projeto na Vercel, **nunca neste repositório, que é público**. Sem ela, o
arquivo não faz nada. `CHAVE_DA_ENTRADA` é opcional e também mora só lá. Não use como apelido de cliente: `entrar`, `sair`, `links`,
`reservar`, `q`, `v`, `f`, `r`, `novo-cadastro`.

Páginas que não são solução (`oferta/`, `relatoriozeus/`) continuam fora da raiz, abertas só por quem tem o endereço.

Para ver o layout sem entrar: `/?exemplo`, com botões para alternar entre clientes fictícios.

## O que este projeto não tem, de propósito

Além do repasse do `middleware.js`, não há servidor, banco de dados nem etapa de build. **Nenhuma página grava dado
nenhum.** Se algo pedir formulário que persiste, é projeto novo, não é esta
página — e a decisão de onde ele mora vem antes do código.

## A regra que explica a estrutura

**Transferência não é migração.** Um repositório por projeto, nunca um
repositório só para tudo — é o que permite um projeto sair sem levar o histórico
do vizinho. Projeto novo nasce como pasta irmã desta, com `git init` próprio.

## Como contribuir sem atropelar o deploy

O deploy sai do Git. Push direto no branch de produção **publica sem ninguém
ver**.

```
git switch -c <autor>/<o-que-mudou>
git push -u origin <autor>/<o-que-mudou>
gh pr create
```

O Pull Request é o ponto de entrega: quem é dono revisa e faz o merge, e **o
merge é que publica**.

## O DNS deste subdomínio

A zona fica no registro.br e o apontamento é por **CNAME no nome `app`**, com o
valor que o painel da Vercel mostrar para este projeto.

⚠ **O nameserver nunca é apontado para a Vercel.** O DNSSEC está ligado no
`marketingapex.com.br` e a Vercel não assina zona: trocar nameserver faz o
domínio inteiro parar de resolver — site e e-mail, para todo mundo.

## O que nunca entra em commit

`.env` e variantes, `node_modules/`, `.vercel/` — já cobertos pelo
`.gitignore`. Chave de API, token e senha não entram neste repositório.

`.claude/settings.local.json` é pessoal de cada máquina e fica de fora.

## ⚠ Este repositório é público, e por quê

Ele nasceu privado e foi aberto em 29/10/2026. O motivo é concreto: **o plano
Hobby da Vercel não faz deploy de repositório privado que pertence a uma
organização.** A escolha era abrir o repositório ou subir o plano, e abrir saiu
de graça porque o conteúdo daqui já é público — é cópia do que está servido em
`www.marketingapex.com.br`. É a mesma escolha que o repositório `site` fez.

O que decorre disso:

```
pode entrar     a página, o texto, o que já está no ar
não pode        chave, token, senha, dado de cliente
```

O método da casa — nomenclatura, abertura de cliente, padrões de trabalho —
mora no repositório `contexto`, que é privado. Regra escrita aqui fica legível
por qualquer pessoa, e **fechar o repositório depois não apaga o que já foi
lido ou clonado**.
