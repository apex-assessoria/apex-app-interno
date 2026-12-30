# Contrato da API do painel de anúncios

A tela em `/painel-meta-ads-v2/` não guarda token nem segredo. Ela chama uma API que mora em outro
servidor. O servidor guarda o token da Meta, lê a Meta e devolve só o resultado. Este arquivo diz o
que essa API precisa cumprir. `exemplo.js` devolve o mesmo formato de `GET /v1/painel` e serve de modelo.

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

| Opção | Vantagem | Problema |
|---|---|---|
| **Código por e-mail (recomendada)** | Sem senha para criar ou esquecer. Cada pessoa tem o próprio acesso, que pode ser cortado sozinho. | Precisa de um serviço de envio de e-mail. |
| E-mail e senha | Não depende de e-mail a cada entrada. | Pede recuperação de senha e guarda de senha com hash. |
| Link secreto por cliente | O mais rápido de fazer. | Quem recebe o link encaminhado vê tudo, e não se sabe quem viu. |

A tela já está pronta para a opção recomendada. Regras do servidor:

- Uma tabela `pessoa (e-mail) -> contas liberadas`, preenchida pela equipe. Não existe cadastro aberto.
- Código de 6 números, de uso único, guardado com hash, válido por 10 minutos e por 5 tentativas.
- Limite de pedidos de código por e-mail e por IP.
- A sessão é um texto aleatório de 32 bytes ou mais, guardado com hash, válido por 8 horas.
- **A conta pedida é conferida em toda rota**, inclusive imagens e alcance. O `id` da conta é um código
  do servidor, não o número da conta na Meta. Pedir a conta de outro cliente responde 403.
- Tirar o acesso de uma pessoa encerra as sessões dela.

A sessão viaja no cabeçalho `Authorization: Bearer <sessão>`, e não em cookie: a tela e a API moram em
domínios diferentes, e o Safari bloqueia cookie de terceiros. A tela a guarda em `sessionStorage`, que
some ao fechar a aba.

## Rotas

Respostas em JSON UTF-8 com `Cache-Control: no-store`, exceto imagens. Só leitura: nenhuma rota altera
anúncio, verba ou campanha.

| Rota | Para quê | Resposta |
|---|---|---|
| `POST /v1/entrar` `{"email"}` | Envia o código | `202 {}` sempre, exista ou não o e-mail |
| `POST /v1/entrar/confirmar` `{"email","codigo"}` | Troca o código pela sessão | `200 {"token","expira_em"}` |
| `POST /v1/sair` `{}` | Encerra a sessão | `200 {}` |
| `GET /v1/contas` | Contas liberadas para a pessoa | `200 {"contas":[{"id","nome"}]}` |
| `GET /v1/painel?conta=ID` | Tudo o que as telas usam | ver abaixo |
| `GET /v1/alcance?conta=ID&desde=AAAA-MM-DD&ate=AAAA-MM-DD` | Alcance de um período livre | um item de `alcances` |
| `GET /v1/imagens/ID` | Foto de anúncio ou publicação | os bytes da imagem |

### Período

`GET /v1/painel` devolve os números **dia a dia**, e a tela soma. Assim, trocar o período não gera
outra leitura. Sem `desde` e `ate`, a API devolve os últimos 61 dias, contando hoje. Ela também pode aceitar
os dois parâmetros, até 400 dias. As datas seguem o fuso da conta na Meta, com início e fim inclusos.

Alcance é a exceção: a mesma pessoa se repete entre dias, então **alcance nunca é somado**. A API pede
o valor pronto à Meta para cada período de `alcances`. Mande os períodos do menu e o período anterior de
cada um: hoje, ontem, hoje e ontem, 7, 14, 28 e 30 dias sem contar hoje, esta semana e a passada (a semana começa
no domingo), este mês, mês passado e tudo. O período que faltar aparece como indisponível, com um botão
que chama `/v1/alcance`.

### Resposta de `GET /v1/painel`

```jsonc
{
  "versao": 1,
  "conta": { "id": "k1", "nome": "Empresa Exemplo" },
  "lido_em": "2026-01-31T15:40:00-03:00",      // hora local da conta
  "periodo": { "desde": "2025-12-02", "ate": "2026-01-31" },

  "diario": [ { "data": "2026-01-30", "gasto": 98.4, "impressoes": 5210, "cliques": 88, "conversas": 11, "alcance": 4570 } ],
  "horas":  [ { "data": "2026-01-30", "hora": 19, "gasto": 8.1, "cliques": 7, "conversas": 2 } ],
  "idades": [ { "data": "2026-01-30", "faixa": "35-44", "genero": "f", "conversas": 3, "gasto": 21.7 } ],
  "posicionamentos": [ { "data": "2026-01-30", "nome": "Reels do Instagram", "conversas": 4, "gasto": 32.5 } ],

  "campanhas": [ {                              // só as ativas
    "id": "c1", "nome": "Pendentes", "objetivo": "Conversas no WhatsApp", "orcamento_dia": 60,
    "diario": [ { "data": "2026-01-30", "gasto": 60, "impressoes": 3100, "cliques": 50, "conversas": 7 } ],
    "conjuntos": [ { "id": "s1", "nome": "Reforma", "publico": "28 a 54 anos, raio de 25 km", "aprendizado": false } ] } ],

  "anuncios": [ {                               // só os ativos
    "id": "a1", "nome": "Luz boa muda a mesa", "nome_meta": "AD01", "formato": "Imagem",
    "imagem": "img_7f3a", "texto": "...", "titulo": "...", "previa": "https://...",
    "campanha": "c1", "conjunto": "s1",
    "diario": [ { "data": "2026-01-30", "gasto": 21, "impressoes": 1200, "cliques": 23, "conversas": 3 } ] } ],

  "alcances": [ { "desde": "2026-01-17", "ate": "2026-01-30", "conta": 36025,
                  "campanhas": { "c1": 21000 }, "conjuntos": { "s1": 15000 }, "anuncios": { "a1": 9800 } } ],

  "saldo": { "valor": null, "depositos": [ { "data": "2026-01-22", "hora": "10h20", "valor": 1050 } ], "imposto": 0.1215 },

  "instagram": { "perfil": "@empresa", "publicacoes": [ {
    "data": "2026-01-25T18:30", "titulo": "...", "formato": "Reels", "curtidas": 412, "comentarios": 57,
    "link": "https://www.instagram.com/p/...", "imagem": "img_91bc", "tema": "pessoas" } ] }
}
```

- Dinheiro é número em reais, com ponto decimal. Dia sem entrega pode faltar em `diario`.
- `genero` é `f`, `m` ou `u` (não informado). `formato` é `Imagem`, `Vídeo`, `Reels`, `Carrossel`, `Post` ou `Story`.
- `tema` é `pessoas`, `oferta` ou `null`. O servidor decide pela legenda.
- `saldo.valor` é o informado pela Meta. Se vier `null` e houver `depositos`, a tela estima e avisa que é
  estimativa. Sem os dois, mostra indisponível.
- **O que não foi lido vai como `null`, nunca como zero ou lista vazia.** Vale para `horas`, `idades`,
  `posicionamentos`, `saldo`, `instagram` e `imagem`. A tela mostra "indisponível".
- A tela recusa a resposta inteira se faltar `versao`, `conta.nome`, `lido_em`, `periodo`, `diario`,
  `campanhas` ou `anuncios`. Mudança que quebra o formato aumenta `versao`.

### Imagens

Os links de imagem da Meta vencem. O servidor baixa cada foto, guarda uma cópia e entrega por um `id` fixo.

- A rota exige a sessão e confere se a imagem pertence a uma conta liberada.
- Só JPEG, PNG, WebP ou GIF, com `Content-Type` correto e até 1080 px de lado.
- Pode usar `Cache-Control: private, max-age=86400`.
- O servidor só baixa imagem de endereço que a própria Meta devolveu. Ele não aceita endereço vindo da tela.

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
| 401 | `sessao_invalida` | Volta para a entrada |
| 403 | `conta_nao_liberada` | Avisa e não mostra dado |
| 429 | `muitas_tentativas` | Pede para esperar |
| 502 | `meta_indisponivel` | Avisa que só a leitura falhou |
| 503 | `servidor_indisponivel` | Oferece tentar de novo |

Se a Meta falhar e houver uma leitura guardada, a API pode responder 200 com ela, desde que `lido_em` traga a hora verdadeira.

## Do lado da Meta

| Campo | Marketing API |
|---|---|
| gasto, impressoes, cliques | `spend`, `impressions`, `inline_link_clicks` |
| conversas | `actions`: `onsite_conversion.messaging_conversation_started_7d` |
| alcance | `reach`, pedido pronto por período e nível |
| diario | insights com `time_increment=1`, por conta, campanha e anúncio |
| idades, posicionamentos | `breakdowns=age,gender` e `publisher_platform,platform_position` |
| horas | `breakdowns=hourly_stats_aggregated_by_advertiser_time_zone` |
| imagem | `creative`: `image_url` ou `thumbnail_url`, pedindo largura e altura maiores que o padrão de 64 px |
| saldo.valor | `funding_source_details`, que exige a tarefa MANAGE na conta |

**Permissões.** Anúncios: `ads_read` basta, e `ads_management` deve ficar de fora porque permite alterar.
Instagram orgânico: `instagram_basic`, `pages_show_list` e `pages_read_engagement`. Alcance, salvamentos e
visitas ao perfil pedem também `instagram_manage_insights`.

**Conta de cliente.** A documentação da Meta diz que o acesso padrão atende contas próprias. Para contas de
outras empresas, ela pede acesso avançado a cada permissão, com análise do app e verificação da empresa. O nível
"Limited" da Marketing API também tem limite baixo de chamadas por conta. Confirme o caso real com uma
leitura simples da conta antes de construir o resto.

**Token.** O de usuário de sistema é o indicado, porque não depende do login de uma pessoa. Ele pode ser
gerado sem vencimento ou com validade de 60 dias. O de usuário comum, na versão longa, dura cerca de 60 dias. A chave
secreta do app é outra coisa: não lê anúncios sozinha e também nunca sai do servidor. Avise a equipe antes do vencimento.

**Ritmo.** Guarde cada leitura por 15 minutos ou mais, por conta, e não leia a Meta a cada abertura da tela.

Fontes: [autorização da Marketing API](https://developers.facebook.com/documentation/ads-commerce/marketing-api/get-started/authorization),
[níveis de acesso](https://developers.facebook.com/docs/graph-api/overview/access-levels),
[tokens de usuário de sistema](https://developers.facebook.com/docs/marketing-api/system-users/install-apps-and-generate-tokens),
[tipos de token](https://developers.facebook.com/documentation/facebook-login/guides/access-tokens) e
[Instagram](https://developers.facebook.com/documentation/instagram-platform/overview).

## Antes de ligar com cliente real

- [ ] Sem sessão, toda rota de leitura responde 401.
- [ ] Com a sessão de um cliente, pedir a conta, a imagem e o alcance de outro responde 403.
- [ ] Um período de 7 e outro de 30 dias batem com o Gerenciador de Anúncios.
- [ ] O token não aparece em resposta, erro nem registro do servidor.
- [ ] Uma foto aberta hoje ainda abre depois de uma semana.
