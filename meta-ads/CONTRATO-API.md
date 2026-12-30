# Contrato da API do painel de anúncios

A tela em `/meta-ads/` não guarda token nem segredo. Ela chama uma API que mora em outro
servidor. O servidor guarda o token da Meta, lê a Meta e devolve só o resultado. Este arquivo diz o
que essa API precisa cumprir. `exemplo.js` e `exemplo-leituras.js` usam o mesmo formato.

O repositório é público: aqui não entram endereço de servidor interno, número de conta, nome de
cliente nem credencial.

## Como ligar

1. Subir a API em HTTPS, com um endereço público só dela.
2. Colocar esse endereço, sem barra no fim, em `<meta name="api-painel" content="">` no `index.html`.
3. Abrir um Pull Request e conferir na prévia antes do merge.

Com o endereço vazio, a tela mostra a empresa fictícia. Com o endereço preenchido, ela nunca mostra
dado de exemplo: mostra a entrada, os dados da API ou o erro. O endereço fica visível para quem abre
a página, e isso é normal. Quem protege os números é a sessão, não o segredo do endereço.

## Quem pode ver o quê

Uma tela pública não prova quem está pedindo. CORS também não: ele só limita outros sites no
navegador, e qualquer programa ignora essa regra. Por isso toda leitura exige sessão.

**Entrada atual: link individual.** A pessoa abre `ENDEREÇO/#k=CODIGO` e vê o painel, sem digitar nada.

- O código tem 43 caracteres aleatórios, vale para uma conta, tem validade e pode ser cancelado. O servidor guarda só o hash.
- Ele vai depois do `#`, que o navegador não envia ao servidor. A tela o tira da barra de endereço ao abrir.
- O mesmo link funciona até vencer. Link vencido, cancelado e errado dão a mesma resposta.
- Quem receber o link encaminhado também entra. Por isso, um link por pessoa, com validade curta.

**Entrada aberta, provisória.** Sem link, ou com link recusado, a tela pede `POST /v1/entrar/aberta`. Se a API aceitar,
qualquer pessoa com o endereço vê o painel. Ela fica desligada por padrão, vale para uma conta e tem prazo, tudo
definido no servidor. Desligada ou vencida, responde 401, e a tela volta a pedir o link.

**Próxima entrada: código por e-mail.** A tela já existe e fica escondida até ser liberada (`ENTRA_POR_EMAIL` em `dados.js`).

Regras do servidor nos dois casos:

- Sem cadastro aberto, e com limite de tentativas por IP.
- A sessão é um texto aleatório de 32 bytes ou mais, guardado com hash, válido por 8 horas.
- **A conta pedida é conferida em toda rota**, inclusive imagens e leitura. O `id` da conta é um código
  do servidor, não o número da conta na Meta. Pedir a conta de outro cliente responde 403.
- Cancelar um link ou o acesso de uma pessoa encerra as sessões abertas por ele.

A sessão viaja no cabeçalho `Authorization: Bearer <sessão>`, e não em cookie: a tela e a API moram em
domínios diferentes, e o Safari bloqueia cookie de terceiros. A tela a guarda em `sessionStorage`, que
some ao fechar a aba, junto com o código do link.

## Rotas

Respostas em JSON UTF-8 com `Cache-Control: no-store`, exceto imagens. Só leitura: nenhuma rota altera
anúncio, verba ou campanha.

| Rota | Para quê | Resposta |
|---|---|---|
| `POST /v1/entrar` `{"email"}` | Envia o código | `202 {}` sempre, exista ou não o e-mail |
| `POST /v1/entrar/confirmar` `{"email","codigo"}` | Troca o código pela sessão | `200 {"token","expira_em"}` |
| `POST /v1/entrar/link` `{"codigo"}` | Troca o código do link pela sessão | `200 {"token","expira_em"}` |
| `POST /v1/entrar/aberta` sem corpo | Entra sem código, se a API permitir | `200 {"token","expira_em"}` |
| `POST /v1/sair` `{}` | Encerra a sessão | `200 {}` |
| `GET /v1/contas` | Contas liberadas para a pessoa | `200 {"contas":[{"id","nome"}]}` |
| `GET /v1/painel?conta=ID` | Números por dia | ver abaixo |
| `GET /v1/leitura?conta=ID&desde=AAAA-MM-DD&ate=AAAA-MM-DD` | Textos prontos do período | ver abaixo |
| `GET /v1/video?conta=ID&anuncio=ID` | Endereço do vídeo, pedido no toque | `200 {"tipo","endereco","vence_em"}` |
| `GET /v1/atualizacoes?conta=ID` | Quem mexeu na conta e o que mudou | ver abaixo |
| `GET /v1/imagens/ID` | Foto de anúncio ou publicação | os bytes da imagem |

### Números: `GET /v1/painel`

Devolve os números **dia a dia**, dos últimos 61 dias contando hoje, no fuso da conta. A tela só soma e
divide, então os números mudam na hora quando o período muda.

```jsonc
{
  "versao": 2,
  "conta": { "id": "k1", "nome": "Empresa Exemplo", "capi": "tem|nao_tem|nao_lido" },
  "lido_em": "2026-01-31T15:40:00-03:00",      // hora local da conta
  "periodo": { "desde": "2025-12-02", "ate": "2026-01-31" },
  "diario": [ { "data": "2026-01-30", "gasto": 98.4, "impressoes": 5210, "cliques": 88, "conversas": 11, "alcance": 4570 } ],
  "horas":  [ { "data": "2026-01-30", "hora": 19, "gasto": 8.1, "cliques": 7, "conversas": 2 } ],
  "idades": [ { "data": "2026-01-30", "faixa": "35-44", "genero": "f", "conversas": 3, "gasto": 21.7 } ],
  "posicionamentos": [ { "data": "2026-01-30", "nome": "Reels do Instagram", "conversas": 4, "gasto": 32.5 } ],
  "campanhas": [ {                              // só as ativas
    "id": "c1", "nome": "Pendentes", "objetivo": "Conversas no WhatsApp", "orcamento_dia": 60,
    "diario": [ { "data": "2026-01-30", "gasto": 60, "impressoes": 3100, "cliques": 50, "conversas": 7 } ],
    "conjuntos": [ { "id": "s1", "nome": "Reforma", "publico": "28 a 54 anos", "aprendizado": false } ] } ],
  "anuncios": [ {                               // só os ativos
    "id": "a1", "nome": "Luz boa muda a mesa", "nome_meta": "AD01", "formato": "Imagem",
    "imagem": "img_7f3a", "texto": "...", "titulo": "...", "previa": "https://...", "campanha": "c1", "conjunto": "s1",
    "diario": [ { "data": "2026-01-30", "gasto": 21, "impressoes": 1200, "cliques": 23, "conversas": 3 } ] } ],
  "instagram": { "perfil": "@empresa", "seguidores": 4280,
    "ultimos_28_dias": { "alcance": 18640, "visualizacoes": 41200, "contas_engajadas": 1385 },
    "publicacoes": [ {
    "id": "p1", "data": "2026-01-25T18:30", "titulo": "...", "formato": "Reels", "curtidas": 412,
    "comentarios": 57, "link": "https://www.instagram.com/p/...", "imagem": "img_91bc",
    "alcance": 4100, "visualizacoes": 6300, "salvamentos": 45, "compartilhamentos": 29 } ] }
}
```

- No Instagram, seguidores, os 28 dias, alcance, visualizações, salvamentos e compartilhamentos são opcionais. Com `null`, a tela os esconde.
- Dinheiro é número em reais, com ponto decimal. Dia sem entrega pode faltar em `diario`.
- `dias_sem_anuncio` é opcional: lista de datas fechadas sem anúncio no ar. Com ela, todas as telas contam igual. Sem ela, vale dia sem gasto.
- `conta.capi` é opcional e diz se chegou algum evento pela API de Conversões nos últimos 7 dias. `nao_tem` só quando a leitura funcionou e não achou.
  Falha, falta de permissão ou leitura parcial é `nao_lido`, e a tela escreve "Não foi possível verificar".
- `campanhas[].medicao` é opcional: `{"atribuicao":"...","janelas":"...","origem":"..."}`. São frases prontas sobre como a Meta
  conta o resultado, e `janelas` é sempre dos últimos 7 dias fechados. O que não foi lido vai como `null`, e a tela esconde a linha.
  Pixel ou API de Conversões ligados na conta não provam a origem do resultado.
- `genero` é `f`, `m` ou `u`. `formato` é `Imagem`, `Vídeo`, `Reels`, `Carrossel`, `Post` ou `Story`.
- A tela recusa a resposta se faltar `versao`, `conta.nome`, `lido_em`, `periodo`, `diario`, `campanhas` ou `anuncios`.

### Textos prontos: `GET /v1/leitura`

Parâmetros: `conta`, `desde`, `ate`, `comparar` (1 ou 0) e `atalho` (opcional, o nome do período no menu).

A tela mostra o que chega e não calcula nem interpreta. Ela pede a leitura ao abrir e a cada troca de período. Até a
resposta chegar, essas partes mostram "Lendo este período". Se falhar, só elas ficam indisponíveis.
Se `lido_em` for mais novo que o de `/v1/painel`, a tela avisa que há números novos e marca o botão de atualizar. Ela não recarrega sozinha.

```jsonc
{
  "versao": 1, "conta": "k1", "lido_em": "...", "desde": "2026-01-17", "ate": "2026-01-30",
  "alcance": { "conta": 36025, "anterior": 32100, "campanhas": { "c1": 21000 }, "conjuntos": {}, "anuncios": {} },
  "prioridades": [ { "tipo": "risco|oportunidade|gargalo", "destaque": "...", "titulo": "...", "texto": "...", "acao": "...", "abre": {} } ],
  "avisos": [ { "tipo": "agir|saber|bom", "icone": "saldo|hora|hoje|criativo|instagram|publico|ok|info",
                "titulo": "...", "texto": "...", "abre": {}, "resumo": true } ],   // resumo: aparece em "Vale saber"
  "vereditos": { "a1": { "tom": "bom|ruim|neutro|pouco", "texto": "..." } },
  "legenda_vereditos": "...",
  "saldo": { "titulo": "...", "valor": 171, "dias": 1.7, "texto": "...", "curto": "...", "nota": "...", "abre": {},
             "recargas": [ { "valor": 0, "dias": 1.7, "texto": "..." } ] },
  "instagram": { "titulo": "...", "destaques": [ { "etiqueta": "...", "publicacao": "p1", "texto": "..." } ],
                 "temas": [ { "nome": "...", "media": 318, "publicacoes": 4 } ] },
  "detalhes": { "saldo": { "titulo": "...", "blocos": [ { "h": "..." }, { "p": "..." }, { "tabela": [ ["...", "..."] ] } ] } }
}
```

- `abre` tem uma destas chaves: `detalhe`, `anuncio`, `campanha` ou `tela`.
- Texto puro, sem HTML. Dinheiro no texto sempre como `R$ 1.234,56` ou `R$ 171`, para o botão de ocultar valores funcionar.
- **O que não foi possível ler vai como `null`, nunca como zero ou lista vazia.** Vale para as duas rotas. Lista vazia
  quer dizer que não há nada a mostrar.
- Mudança que quebra o formato aumenta `versao`.

### Imagens

Os links de imagem da Meta vencem. O servidor baixa cada foto, guarda uma cópia e entrega por um `id` fixo.

- A rota exige a sessão e confere se a imagem pertence a uma conta liberada.
- Só JPEG, PNG, WebP ou GIF, com `Content-Type` correto e até 1080 px de lado.
- Pode usar `Cache-Control: private, max-age=86400`.
- O servidor só baixa imagem de endereço que a própria Meta devolveu. Ele não aceita endereço vindo da tela.

### Vídeos

- `anuncios[].video` é `true` quando há vídeo para mostrar. Sem o campo, a tela não mostra o play.
- A tela pede o endereço ao abrir o anúncio, antes de oferecer o play. Nunca pede pela galeria.
- `tipo` `video`: arquivo MP4 em HTTPS, com endereço temporário. A tela toca dentro do painel e pede outro, uma vez, se falhar.
- `tipo` `previa`: página da Meta. A tela só oferece o link para abrir em outra aba.
- Sem vídeo disponível, 404. A tela avisa que ele não está disponível agora.

### Últimas atualizações: `GET /v1/atualizacoes`

A tela pede uma vez, depois de abrir. Com erro, 404, lista vazia ou formato errado, o bloco não aparece e o resto não muda.
O bloco fica no fim de Campanhas. Na Visão geral, só aparece se houver mudança nos últimos 7 dias.

```jsonc
{ "versao": 1, "lido_em": "...", "desde": "2025-12-31",       // desde: primeiro dia que a leitura cobre
  "itens": [ { "em": "2026-01-30T15:20", "origem": "pessoa|meta|integracao", "quem": "Ana",
    "tipo": "verba|pausou|ativou|criou|editou|publico", "titulo": "Aumentou a verba por dia",
    "campanha": "Pendentes para sala e mesa", "onde": null, "antes": "R$ 50", "depois": "R$ 60", "abre": { "campanha": "c1" } } ] }
```

- `em` no horário de São Paulo. Do mais novo ao mais antigo, até 100 itens.
- `quem` é só o primeiro nome, ou `null`. Sem nome, a tela escreve "Meta", "Integração" ou "Equipe", conforme `origem`.
- Nunca mandar e-mail, número de usuário nem valores de cobrança.
- `campanha` é o nome da campanha. `onde` é o conjunto ou o anúncio, ou `null` se a mudança foi na própria campanha.
- `titulo` já vem pronto e agrupado. `campanha`, `onde`, `antes`, `depois` e `abre` são opcionais.

### Origens permitidas (CORS)

- Lista fechada: `https://app.marketingapex.com.br` e, durante a aprovação, o endereço exato da prévia da Vercel.
- Devolver em `Access-Control-Allow-Origin` a origem da lista, com `Vary: Origin`. Nunca `*` nem `*.vercel.app`.
- `Access-Control-Allow-Headers: Authorization, Content-Type` e métodos `GET, POST`. Responder `OPTIONS` com 204.
- Não usar `Access-Control-Allow-Credentials`. Mandar os cabeçalhos de CORS também nas respostas de erro.

### Erros

Formato único: `{"erro":{"codigo":"...","mensagem":"..."}}`. A mensagem não leva token, número de conta
nem o texto cru da Meta.

| HTTP | `codigo` | O que a tela faz |
|---|---|---|
| 400 | `codigo_invalido` | Pede o código de novo |
| 400 | `periodo_invalido` | Deixa indisponíveis os textos do período |
| 400 | `link_invalido` | Diz que o link não vale mais e pede um novo |
| 401 | `sessao_invalida` | Troca o link de novo, uma vez; se não der, encerra |
| 403 | `conta_nao_liberada` | Avisa e não mostra dado |
| 429 | `muitas_tentativas` | Pede para esperar |
| 502 | `meta_indisponivel` | Avisa que só a leitura falhou |
| 503 | `servidor_indisponivel` | Oferece tentar de novo |

Se a Meta falhar e houver uma leitura guardada, a API pode responder 200 com ela, desde que `lido_em` traga a hora verdadeira.

## Antes de ligar com cliente real

- [ ] Sem sessão, toda rota de leitura responde 401.
- [ ] Com a sessão de um cliente, pedir a conta, a imagem e a leitura de outro responde 403.
- [ ] Um período de 7 e outro de 30 dias batem com o Gerenciador de Anúncios.
- [ ] O token não aparece em resposta, erro nem registro do servidor.
- [ ] Uma foto aberta hoje ainda abre depois de uma semana.
