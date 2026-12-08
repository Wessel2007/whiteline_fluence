# Whiteline Fluence

Site pessoal do canal **@whitelinefluence** (TikTok e Instagram), dedicado ao meu Renault Fluence GT Line 2016.

> Projeto de uso pessoal. Não é um template nem aceita contribuições.

## Objetivo

Ter uma página única que funcione como "cartão de visita" do canal:

- **Apresentar o canal e o carro**: quem grava, que tipo de conteúdo sai (curiosidades, ficha técnica, dia a dia, tira-dúvidas e comparativos).
- **Mostrar números reais**: curtidas e seguidores do TikTok atualizados automaticamente; seguidores do Instagram atualizados à mão.
- **Centralizar os links de afiliado**: a lista "Tudo que uso no Fluence", com os produtos que aparecem nos vídeos (Mercado Livre).
- **Atrair parcerias**: seção comercial com formatos de publicidade e contato direto por e-mail.

## Seções da página

| # | Seção | Âncora | O que tem |
|---|-------|--------|-----------|
| — | Hero | `#topo` | Título animado, botões para TikTok/Instagram, foto principal e contadores (TikTok ao vivo, Instagram à mão) |
| — | Faixa + galeria | — | Marquee vermelho com os temas do canal e carrossel infinito de fotos |
| — | Alcance | `#alcance` | Destaque com o total de views (+2 milhões: 1,6 milhão no TikTok e 400 mil no Instagram) — números fixos, atualizar à mão. Abaixo, os cards de **metas** (próximo marco de seguidores no Instagram e no TikTok, com barra de progresso; só a do TikTok é ao vivo) |
| 01 | Sobre o canal | `#sobre` | Apresentação do canal e do Luiz (história do carro e do canal, fatos rápidos, trabalho, estudo, carro dos sonhos e hobbies) |
| 02 | Ficha técnica | `#ficha` | Potência, torque, motor, câmbio CVT, porta-malas, rodas e dimensões |
| — | Guia de compra | `#guia` | Chamada para a página `guia-compra.html` |
| — | CVT Monitor | `#cvt` | Chamada para a landing do app, `cvt-monitor.html` |
| 03 | Em destaque | `#videos` | Cards dos vídeos mais vistos, do mais para o menos visto, com selo de views |
| 04 | Eventos | `#eventos` | Encontros, exposições e eventos automotivos (cards gerados do array `eventosData`) |
| 05 | Garagem dos seguidores | `#garagem` | Fotos dos carros de quem segue o canal (array `garagemData`). Fica "trancada" com barra de progresso até 1.000 seguidores no Instagram; o card "Como participar" (copiar mensagem pronta + abrir o direct) aparece sempre |
| 06 | Produtos | `#produtos` | 11 links de afiliado + link para o Linktree |
| 07 | Parcerias | `#parcerias` | Formatos (vídeo dedicado, inserção, stories, afiliação), agenda de parcerias (selo com o mês atual e o próximo, calculado sozinho) e contato |
| 08 | FAQ | `#faq` | Perguntas frequentes em acordeão |
| — | Apoie o canal | `#apoie` | Pix com QR Code e "copia e cola", com valores prontos (R$ 5 a R$ 50) ou valor livre. Só aparece com `PIX.chave` preenchida |
| — | Rodapé | — | Links das redes, "Apoie o canal" (quando o Pix está ativo) e aviso de links de afiliado |

## Estrutura do projeto

```
whiteline_fluence/
└── site/                  ← raiz do deploy na Vercel
    ├── index.html         ← a página inteira (HTML + CSS + lógica do componente)
    ├── guia-compra.html   ← Guia de compra do Fluence usado (HTML + CSS, sem x-dc)
    ├── guia-compra.js     ← checklist, cópia da mensagem e índice do guia
    ├── cvt-monitor.html   ← landing do app CVT Monitor (HTML + CSS, sem x-dc)
    ├── cvt-monitor.js     ← CONFIG (Cakto, APK, preço), simulação do app e botões
    ├── support.js         ← runtime "dc" gerado (carrega React/Babel da unpkg e renderiza o <x-dc>)
    ├── image-slot.js      ← ferramenta do editor de design (não vai para produção)
    ├── api/
    │   ├── stats.js       ← função serverless GET /api/stats
    │   ├── vagas.js       ← GET /api/vagas (contador do lote)
    │   ├── download.js    ← GET /api/download (conta o download e entrega o APK)
    │   └── downloads.js   ← GET /api/downloads (números para a página de downloads)
    ├── assets/            ← fotos (hero, perfil, galeria g*, vídeos v*, eventos/, garagem/)
    ├── vendor/
    │   └── qrcode.js      ← qrcode-generator 1.4.4 (MIT), gera o QR do Pix sem depender de CDN
    ├── vercel.json        ← headers de segurança e cache
    └── .vercelignore      ← exclui image-slot.js do deploy
```

## Como funciona

### Página (`index.html`)

A página é escrita no formato **x-dc**: o HTML fica dentro de `<x-dc>` com marcações de template (`{{ ... }}`, `<sc-if>`, `<sc-for>`), e a lógica fica num `<script type="text/x-dc">` com uma classe `Component extends DCLogic`. O `support.js` lê isso e monta como um componente React no navegador.

> ⚠️ `support.js` é **gerado** — não editar à mão.

A lógica do componente cuida de:

- **Animações**: letras do título entrando uma a uma, elementos com `data-reveal` aparecendo no scroll, contadores (`data-count`) e parallax (`data-parallax`, desligado em telas ≤ 900px).
- **Odômetro**: contadores com `data-odo` (números do topo e do Alcance) giram dígito por dígito como um hodômetro, em vez de só contar. Quando o número ao vivo do TikTok muda, só os dígitos que mudaram giram para a frente. O leitor de tela lê o número normal.
- **Conta-giros**: os cards de Potência e Torque da Ficha técnica têm um mostrador (`data-gauge`). Quando o card aparece, o ponteiro acelera até a faixa vermelha e volta para o valor. A posição vem de `--v` no `style` do SVG (valor ÷ fim da escala: 143 de 200 cv = `.715`, 20,3 de 30 kgfm = `.677`).
- **Cards inclinando**: as fotos dos vídeos em destaque (`.wl-tilt`) inclinam seguindo o mouse, com reflexo de luz e brilho vermelho embaixo. No toque ficam paradas.
- **Acessibilidade de movimento**: se o sistema pedir `prefers-reduced-motion` (ou a prop `animations` for `false`), as animações são desligadas.
- **FAQ**: acordeão controlado pelo estado `open`.
- **Metas**: cards montados a partir do array `metasData` (marcos de seguidores por rede). A próxima meta é o primeiro marco acima do número atual; passou de todos, ela vira o dobro do último. O progresso usa os seguidores do `/api/stats` e a barra enche quando o card aparece na tela.
- **Eventos**: cards montados a partir do array `eventosData`, ordenados do mais recente para o mais antigo; a data `AAAA-MM-DD` vira "14 set 2026".
- **Garagem dos seguidores**: abre sozinha quando `IG_SEGUIDORES` chega em `garagemConfig.meta` (1.000), ou na marra com `garagemConfig.aberta: true`. Os cards saem do array `garagemData`; um carro **só aparece se tiver a data de `autorizado`** preenchida. Fluence (detectado pelo nome do carro) ganha tag vermelha e vai primeiro, os outros entram como "Convidado". O botão "Copiar mensagem" copia o texto de `garagemMsg`, já com a frase de autorização.
- **Apoie o canal (Pix)**: no estilo "me paga um café", configurado na constante `PIX` (chave, nome, cidade e os botões em `valores`: valor, emoji e item, como "☕ Um café · R$ 5"). O código "copia e cola" segue o BR Code do Banco Central (campos EMV + CRC16) e é montado no navegador por `pixPayload()`; o QR sai do `vendor/qrcode.js` como imagem GIF em data URL. "Outro valor" gera o código sem valor, e a pessoa digita no app do banco. Use a **chave aleatória**: qualquer chave colocada aqui fica pública no código do site.
- **E-mail**: montado em tempo de execução (`['usuario', 'dominio'].join('@')`) para não ficar em texto puro no HTML e fugir de robôs coletores. Botão "Copiar e-mail" usa a Clipboard API.

Props editáveis (em `data-props`): `animations` e `showMarquee`.

### Guia de compra (`guia-compra.html`)

Página estática à parte (não usa o runtime x-dc). Tem link no menu da página inicial (computador e faixa do celular) e uma chamada logo depois da Ficha técnica.

- **Índice**: fica na lateral no computador e acompanha a leitura; no celular aparece no topo e um botão flutuante "Índice" volta até ele.
- **Checklist**: os itens saem da lista `[data-checklist]` do HTML. Cada um pode ser marcado como conferido ou "não se aplica". As marcações ficam no `localStorage` (`wl-guia-checklist-v1`), só no navegador do visitante. O botão "Limpar marcações" pede um segundo toque.
- **Script**: fica em `guia-compra.js`, porque a CSP não permite script inline.
- **Animações**: título entrando palavra por palavra, faixa vermelha com os temas, conteúdo surgindo ao rolar, barra de leitura embaixo do menu, brilho no cartão da regra e confete quando o checklist fica completo. Desligam com `prefers-reduced-motion`, e sem o script a página aparece inteira, sem animação.
- **Links do menu para a página inicial** (`./#sobre` etc.): como a página inicial é montada pelo React, o `scrollToHash()` do componente rola até a seção depois de montar.
- Para editar o texto, é só mexer no HTML. As referências `[1]`–`[5]` apontam para `#fonte-1`…`#fonte-5`.

### Landing do CVT Monitor (`cvt-monitor.html`)

Página estática à parte, no mesmo esquema do Guia de compra, para o app Android CVT Monitor. Tem link no menu (pílula "CVT Monitor" com bolinha piscando), na faixa do celular, no rodapé e um card logo depois do Guia de compra.

**Vendas abertas desde 21/11/2026** (PR #12): `caktoUrl` = lote de R$ 39,90 (`https://pay.cakto.com.br/cdm58z2`), `caktoUrlDepois` = R$ 49,90 (`https://pay.cakto.com.br/7jkkqrz`), APK 1.0.0 em `site/downloads/cvt-monitor.apk`.

- **Ordem das seções**: topo → 01 Por que monitorar → 02 Como começar (`#gratis`: 4 passos, baixar → plugar → testar → comprar, com o botão de download no 1º) → 03 O app (`#telas`: 3 prints paradas de `site/assets/cvt-app/`, que viram carrossel de arrastar no celular) → 04 Compatibilidade → 05 Comparação → 06 Preço → 07 Quem fez → 08 Dúvidas. O id `gratis` **não pode mudar**: o passo a passo e a página de novidades apontam para lá (até 08/12/2026 era também o `url` do aviso de versão nova).
- **Versão nova do app** (passo a passo completo no `docs/RELEASE.md` do repositório do app):
  1. troque `site/downloads/cvt-monitor.apk`;
  2. no `CONFIG`, atualize `apkSha256` e `apkVersao`;
  3. em `site/cvt-monitor-versao.json`, atualize `versionCode`, `versionName` e `notas`. O app confere esse arquivo ao abrir (no máximo a cada 12 h) e, se o `versionCode` for maior que o instalado, mostra no Painel "Versão X disponível", com a frase das `notas`. O botão "Baixar" do aviso abre o `url`, que desde 08/12/2026 é `cvt-monitor-novidades.html?utm_source=app-atualizacao` (precisa começar com `https://whitelinefluence.com/`, senão o app ignora);
  4. em `site/cvt-monitor-novidades.html`, atualize o cartão "Versão mais nova" (número, data, frase e texto do botão) e adicione a versão no topo da lista, com `id="vA-B-C"`. Escreva para o cliente: o que mudou e para quem, sem termos técnicos e sem nomes de clientes ou testadores.
- **Cabeçalhos** (`site/vercel.json`): `/downloads/*` sai como `application/vnd.android.package-archive` e, junto com `/cvt-monitor-versao.json`, sem cache, para a versão nova aparecer na hora.

- **Tudo que muda fica no `CONFIG`**, no topo do `cvt-monitor.js`:
  - `caktoUrl`: vazio = **pré-lançamento** (botões "Me avise", que copiam uma mensagem pronta e abrem o direct do Instagram). Colou o link do checkout da Cakto = **vendas abertas**: os botões viram "Comprar · R$ …", o selo vira "Já disponível" e aparecem os textos de pagamento e garantia (os elementos `data-only="pre"`/`"live"` trocam sozinhos).
  - `apkUrl`: vazio = botão de download do teste grátis escondido. Para hospedar o APK no próprio site, ponha o arquivo em `site/downloads/` e use `'downloads/cvt-monitor.apk'`.
  - `apkSha256` e `apkVersao`: impressão digital SHA-256 e versão do APK publicado. Aparecem embaixo do botão de download, com o aviso "baixe só por esta página" (vazio = não aparece). Gere com `Get-FileHash cvt-monitor.apk -Algorithm SHA256` e atualize junto com o APK a cada versão.
  - `preco` e `precoDepois` (preço cheio depois do lançamento; `''` esconde o preço riscado e todos os textos de lote).
  - `loteTotal` (100): as primeiras N licenças saem por `preco`; depois, `precoDepois`. Os textos de lote usam `data-lote="aberto"`/`"esgotado"`, `data-lote-total`, `data-preco-lote` (sempre o preço do lote) e `data-preco` (o preço que vale agora).
  - `caktoUrlDepois`: checkout da oferta com o preço cheio. Crie **duas ofertas no mesmo produto** da Cakto (lote e cheia). Quando o contador chega a zero, todos os botões passam a apontar para esta. A Cakto não trava a oferta do lote sozinha: ao esgotar, **desative a oferta de R$ 39,90 no painel**, para quem tiver o link antigo não comprar mais barato.
- **Contador do lote** (`api/vagas.js`, `GET /api/vagas` → `{ "vendidos": 37 }`): conta os pedidos com status `paid` do produto na API da Cakto (reembolsado libera a vaga). Só é chamado com as vendas abertas. Variáveis de ambiente na Vercel: `CAKTO_CLIENT_ID` e `CAKTO_CLIENT_SECRET` (chave criada em Integrações > Cakto API, com os escopos `read` e `orders`), `CAKTO_PRODUCT_ID` e, opcional, `CAKTO_DESDE` (`AAAA-MM-DD` do lançamento, para não contar compras de teste). Sem as variáveis, ou se a Cakto falhar, a página só não mostra o "restam X". Nunca inventa um número. Cache de 60 s.
- **Ancoragem de preço** (seção Preço): troca do fluido CVT (R$ 1.200–1.800) e câmbio danificado (+R$ 15 mil), com fonte no levantamento do VRUM de mai/2026. Não são valores específicos do Fluence, e o texto da fonte diz isso.
- **Pop-up do lote** (`<dialog data-pop>`): abre uma vez a cada 3 dias (`localStorage` `cvtm-pop`) na intenção de sair (mouse indo para a barra do navegador), 1,5 s depois de a pessoa terminar a seção das telas do app (`#telas`) ou após 50 s. Nunca abre com a seção de preço na tela nem depois de um clique em comprar/me avise ou em baixar o app (quem baixou vai testar primeiro). Fecha com Esc, ×, "Agora não" ou clique no fundo.
- **Celular do topo**: recriado em HTML/CSS a partir do protótipo do app (cores do tema escuro, fontes Barlow Condensed e Material Symbols só com os ícones usados; a lista `icon_names` no `<link>` precisa ficar em ordem alfabética). O do topo mostra só o Painel. Os números vêm de uma simulação igual à do modo demonstração, que só roda com a aba visível e o celular (ou a escala de "Por que monitorar") na tela.
- Sem JS a página aparece inteira no estado de pré-lançamento, com os números parados.

- **Contador de downloads** (`api/download.js`): o botão "Baixar o app grátis" aponta para `api/download?o=<origem>`, que avisa o servidor de licenças do CVT Monitor (`POST /v1/download`, no repositório `cvt_app`) e responde 302 para `downloads/cvt-monitor.apk`. A origem é o `utm_source` de quem chegou na landing (sem UTM, `site`); o aviso de versão nova do app chega com `utm_source=app-atualizacao` e o passo a passo com `como-usar`. Prévias de link (WhatsApp, Instagram...) e robôs não contam. Se o servidor não responder em 1,5 s, o download sai igual. Variáveis na Vercel: `CVT_SERVER` (endereço do Worker) e `CVT_DOWNLOAD_TOKEN` (o `DOWNLOAD_TOKEN` do servidor). Desligar: `contarDownloads: false` no `CONFIG`.
- **Página de downloads** (`cvt-monitor-downloads.html`, sem link no site e com `noindex`): pede o `DOWNLOAD_TOKEN` como senha e mostra os downloads por dia e por origem, pelo `api/downloads.js`. Como configurar o servidor: `server/README.md` do `cvt_app`, "Contador de downloads do APK".

### Contadores ao vivo (`api/stats.js`)

Função serverless da Vercel em `GET /api/stats`:

1. Busca seguidores e curtidas do TikTok **em duas fontes ao mesmo tempo** e fica com o maior número de cada uma: a API do [tokcounter.com](https://tiktok-api.tokcounter.com/user/data/whitelinefluence) (`stats.followers` e `stats.likes`) e a leitura direta do perfil (`followerCount`/`heartCount` do JSON `__UNIVERSAL_DATA_FOR_REHYDRATION__`). As duas atrasam de jeitos diferentes (o tokcounter responde de cache; a página lida pela Vercel às vezes vem velha), e o valor atrasado quase sempre é o menor.
2. **Não busca o Instagram.** Ele bloqueia os IPs da Vercel (redireciona para o login com `is_from_rle`) e o instastatistics.com, que era a fonte, fechou o acesso em out/2026 (403/401). O número fica na constante `IG_SEGUIDORES` no `index.html` e é atualizado à mão.
3. Nas leituras diretas (reserva), usa User-Agent de iPhone, porque com UA de desktop o TikTok devolve desafio anti-bot.
4. Confere se cada número é plausível antes de usar: descarta valores que não sejam inteiros positivos e ignora mudanças bruscas (queda de mais de 20% ou salto de mais de 50% em relação ao último valor bom). Uma mudança brusca só é aceita se o mesmo valor (±5%) se repetir 3 vezes seguidas. Os descartes aparecem nos logs.
5. Guarda o resultado em memória por **2 minutos**; requisições simultâneas compartilham a mesma busca. Se uma rede falhar, mantém o último valor bom dela.
6. Responde com `Cache-Control: s-maxage=120, stale-while-revalidate=600`.

Resposta:

```json
{
  "tiktok":    { "followers": 4500, "likes": 92000 },
  "updatedAt": "2026-09-30T12:00:00.000Z"
}
```

No front, a página chama `/api/stats` ao carregar, a cada 60 s (só com a aba visível) e ao voltar para a aba. Os números já escritos no HTML servem de fallback se a API falhar.

### Segurança (`vercel.json`)

- **CSP** restrita: scripts só do próprio site e da `unpkg.com`, fontes do Google Fonts, `connect-src 'self'`, `frame-ancestors 'none'`.
- `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` (câmera, microfone, localização etc. bloqueados) e `COOP same-origin`.
- `/assets/*` com cache de 7 dias.

## Rodando localmente

Precisa do [Vercel CLI](https://vercel.com/docs/cli) para a função `/api/stats` funcionar:

```bash
npm i -g vercel
cd site
vercel dev
```

Abrir `http://localhost:3000`.

Sem a Vercel dá para abrir só o visual com qualquer servidor estático (ex.: `npx serve site`), mas os contadores ficam nos valores fixos do HTML.

> Abrir o `index.html` direto pelo `file://` não funciona bem, porque o runtime carrega scripts externos.

## Deploy

Hospedado na **Vercel** com a pasta `site/` como *Root Directory*. Não há etapa de build: é só fazer push (se o repositório estiver ligado à Vercel) ou rodar `vercel --prod` dentro de `site/`.

## Tarefas comuns

| Quero… | Onde mexer |
|--------|------------|
| Adicionar/remover produto | Seção `<!-- PRODUTOS -->` no `index.html` (copiar uma linha `<a class="wl-prod">` e renumerar) |
| Trocar fotos | Substituir o arquivo em `site/assets/` mantendo o nome, ou mudar o `src` |
| Atualizar views dos vídeos em destaque | Seção `<!-- VÍDEOS -->`: texto do selo `▶ ... views` de cada card (manter a ordem do mais visto para o menos visto) |
| Atualizar total de views | Seção `<!-- ALCANCE -->`: `data-count` + texto de cada número e a `width` (%) das barras |
| Atualizar ficha técnica | Seção `<!-- FICHA TÉCNICA -->` (o número animado fica em `data-count`) |
| Adicionar/mudar metas de seguidores | Array `metasData` no script do final do `index.html` (lista `marcos` de cada rede). O fallback sem API do TikTok fica em `state.seg` |
| Adicionar evento | Array `eventosData` no script do final do `index.html` (fotos em `site/assets/eventos/`; com mais de uma o card alterna estilo story) |
| Adicionar carro na Garagem | Array `garagemData` no script do final do `index.html` (foto em `site/assets/garagem/`, de preferência 4:5). Preencher `autorizado` com a data em que a pessoa autorizou no direct; guardar o print da conversa |
| Tirar carro da Garagem | Apagar a linha do `garagemData` e o arquivo da foto (fazer assim que a pessoa pedir) |
| Atualizar seguidores do Instagram | Constante `IG_SEGUIDORES` no script do final do `index.html` **e** o número do topo (`data-count` e texto do card "Seguidores Instagram"). Metas e garagem usam a constante |
| Abrir a Garagem de vez | Abre sozinha quando `IG_SEGUIDORES` passar de 1.000; `aberta: true` em `garagemConfig` força a abertura |
| Editar o guia de compra | Texto direto no `guia-compra.html`; itens do checklist na lista `[data-checklist]` (ao mudar a ordem, as marcações salvas dos visitantes mudam de item) |
| Editar o FAQ | Array `faqData` no script do final do `index.html` |
| Trocar o e-mail comercial | Constante `EMAIL` no script do final do `index.html` |
| Mudar o @ das redes | `USER` em `api/stats.js` e os links no `index.html` |
| Ajustar layout mobile | Bloco `<style>` no topo (`@media` 900px, 640px e 380px) |

## Identidade visual

- **Cores**: fundo `#0b0b0c`, texto `#f4f3f1`, vermelho `#e3262c` (hover `#ff3b3f`, escuro `#c81e24`).
- **Fontes**: *Archivo* (com largura variável, usada em `font-stretch` 112–125%) e *JetBrains Mono* para rótulos.

## Observações

- O contador do TikTok depende do tokcounter.com (endpoint não oficial) e da leitura direta do perfil. Se as duas falharem, o site mostra os números fixos do HTML.
- O Instagram é manual. Para automatizar, a alternativa estável é a API oficial (conta Criador/Comercial + token da Meta, que vence a cada 60 dias).
- A leitura direta (reserva) é feita por *scraping* das páginas públicas; se as redes mudarem o HTML, a API para de achar os números (o site continua de pé com os valores fixos). Os erros aparecem nos logs da função na Vercel.
- O site contém links de afiliado, e isso está avisado no rodapé e no FAQ.
