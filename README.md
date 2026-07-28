# Olivim Films — Landing page

Página única, estática, sem dependências de build. Basta subir os arquivos em qualquer
hospedagem (Vercel, Netlify, Hostinger, GitHub Pages) mantendo a estrutura de pastas.

```
index.html
assets/css/style.css
assets/js/main.js
assets/media/          ← vídeos, fotos e imagem de compartilhamento
assets/fonts/          ← Archivo + DM Mono hospedadas localmente (subset latin)
robots.txt
sitemap.xml
```

---

## 1. Antes de publicar — 4 itens obrigatórios

| # | O quê | Onde |
|---|---|---|
| 1 | **Confirmar o número de WhatsApp** (ver 1.1) | `assets/js/main.js` + 4 links no `index.html` |
| 2 | Depoimentos reais autorizados | `index.html`, seção `#depoimentos` |
| 3 | Arquivos de vídeo e foto | `assets/media/` |
| 4 | Domínio real nas metatags | `index.html`, `<head>` |

### 1.1 WhatsApp — conferir o número

O número informado foi **(66) 9617-5440**, com 8 dígitos depois do DDD. Celular brasileiro
tem 9 dígitos e começa com 9, então foi lido como **(66) 9 9617-5440** e gravado na página
como `5566996175440`.

**Teste antes de divulgar:** abra <https://wa.me/5566996175440> no celular. Se a conversa
não abrir, o número está errado e precisa ser corrigido em cinco lugares:

| Arquivo | Onde |
|---|---|
| `assets/js/main.js` | constante `WA_PHONE` |
| `index.html` | botão flutuante `.wa` |
| `index.html` | link do rodapé + linha `tel:` |
| `index.html` | link "Abra aqui" na confirmação do formulário |
| `index.html` | `telephone` e `sameAs` no bloco JSON-LD |

O short link da bio (`wa.me/message/X73TZXJN2HMBF1`) foi substituído porque **não aceita
mensagem pré-escrita**. Com o número direto, o formulário abre a conversa já com nome,
empresa, segmento, objetivo, investimento e contexto digitados.

Se um dia o número precisar sair da página, basta esvaziar `WA_PHONE`: o formulário volta
a copiar o resumo para a área de transferência do visitante e usa `WA_SHORTLINK`.

### 1.2 Depoimentos

Os três depoimentos atuais são **exemplos de layout**, não falas reais. Estão marcados no
HTML e há um selo visível na página ("Exemplos de layout"). Ao receber os textos autorizados:

1. Substitua o conteúdo de cada `<li class="quote">`.
2. Apague a linha `<p class="demo-flag">…</p>`.

O mesmo vale para logos de clientes: só publique com autorização por escrito. Hoje a página
usa **segmentos** (imobiliário, saúde, gastronomia, eventos, automotivo) em vez de nomes,
justamente porque a autorização não estava confirmada no briefing.

### 1.3 Mídia

| Arquivo | Formato | Onde aparece |
|---|---|---|
| `hero-lens.mp4` ✅ | 1920×1080, 6,1 s, 6,3 MB | **hero** — já entregue |
| `bastidores-01.jpg` | 16:9, foto real de bastidor | seção Estrutura |
| `case-*.mp4` + `case-*.jpg` | **9:16 vertical**, 1080×1920, H.264 | portfólio |

Os slots vazios não quebram o layout: sem arquivo, a placa de enquadramento aparece no lugar.
Todo vídeo é carregado sob demanda — só baixa quando entra na tela.

**⚠ `hero-lens.mp4` carrega uma trilha de áudio que nunca toca** (o vídeo é sempre
`muted`) — peso morto. Se puder reexportar sem áudio (`-an` no ffmpeg, como já se faz
nos reels do portfólio, ver comando abaixo), o arquivo fica menor sem perder nada.

**⚠ LACUNA: falta uma versão vertical (9:16) do clipe do hero para celular.** Hoje o
celular usa o mesmo `hero-lens.mp4` (16:9) com `object-fit:contain` (mostra o quadro
inteiro, sem cortar) — ver `.hero__art video` em `style.css`. É uma solução honesta,
mas não é a ideal: o quadro fica "sobrando" espaço em vez de preencher a tela como no
desktop. Quando a cliente entregar um corte vertical dedicado (mantendo o foco na
lente/reflexo, do jeito que já se faz com os `case-*.mp4` do portfólio), troque assim:

```html
<video id="heroClip" muted playsinline preload="metadata" disablepictureinpicture>
  <source src="assets/media/hero-lens-vertical.mp4" media="(orientation: portrait)">
  <source src="assets/media/hero-lens.mp4">
</video>
```

Não adicionei essa segunda `<source>` desde já apontando para um arquivo inexistente
porque o navegador tentaria baixá-la, levaria um 404, e só depois cairia para a
segunda opção — um passo a mais bem na conexão mobile que este ajuste está tentando
poupar.

Comprima antes de subir. Um reel de 15s deve ficar abaixo de 3 MB:

```bash
ffmpeg -i entrada.mp4 -vf scale=1080:1920 -c:v libx264 -crf 26 -preset slow -an saida.mp4
```

### 1.4 Domínio

Troque `https://www.olivimfilms.com.br/` em `<link rel="canonical">`, nas metatags Open Graph
e no bloco JSON-LD. Gere também `assets/media/og-image.jpg` (1200×630) — é a imagem que
aparece quando o link for compartilhado no WhatsApp e no Instagram.

---

## 2. Decisões de design tomadas

O briefing fixou a base monocromática, o minimalismo editorial, o contraste de peso
tipográfico e os botões pill. As decisões abaixo preenchem o que ficou em aberto.

**A oferta tem duas portas, não três.** O briefing sugeria cards de "produção estratégica,
gestão de conteúdo e captação profissional", mas "gestão de conteúdo" e "Club Olivim+"
descreviam o mesmo produto com dois nomes, e "captação profissional" repetia a seção de
estrutura logo abaixo. A página passou a apresentar o que o negócio realmente vende:
**projeto avulso** ou **assinatura**. O Club aparece como o segundo card, já no primeiro
terço da rolagem, invertido em preto para se destacar — e leva à seção completa mais abaixo.

**O Club não subiu para o topo, de propósito.** Assinatura mensal é compromisso: pedir isso
antes de mostrar portfólio e estrutura inverte a ordem de persuasão. Ele aparece cedo como
oferta, e a seção com benefícios e CTA vem depois da prova.

**Posicionamento e serviços são um bloco só.** O argumento ("conteúdo é investimento") e a
oferta que decorre dele ficam na mesma seção bege, separados por um filete. O visitante lê a
tese e encontra a resposta prática sem trocar de contexto.

**Quatro pontos de conversão antes do formulário.** O formulário fica no fim, onde formulários
funcionam — depois da persuasão. Para quem decide antes, há o CTA do hero, o link "descubra no
diagnóstico gratuito" no fim dos serviços, o CTA do Club, e o botão do header, que agora
aparece **também no mobile** com o rótulo curto "Diagnóstico".

**O hero é um take controlado pela rolagem.** A seção `#topo` é alta (`.hero__track`) e o
conteúdo fica preso (`.hero__pin`, `position:sticky`) por uma tela inteira. A posição da
rolagem dentro do track vira a linha do tempo do clipe (`assets/media/hero-lens.mp4`): no
topo o clipe está no primeiro quadro; ao fim do track, no último. O `currentTime` do vídeo é
a cabeça de leitura, e o timecode `REC` no canto reflete o ponto do take. Ao terminar, o pin
solta e a página segue normal.

**Conceito atual: lente em macro com reflexo de luz.** A primeira versão do hero mostrava um
smartphone sendo montado peça por peça. Na revisão de posicionamento, decidimos trocar: esse
conceito arriscava associação com assistência técnica/conserto de celular, não com produção
audiovisual premium. O clipe atual é um close cinematográfico de lente, com luz entrando em
movimento — comunica qualidade de imagem, domínio de luz e estética de cinema, sem o risco de
leitura equivocada.

- **Tela cheia, sem máscara, sem blend.** Ao contrário da versão anterior (que dependia de
  `mix-blend-mode: lighten` + máscara elíptica para dissolver um objeto num fundo escuro), o
  clipe atual é um frame 16:9 completo e deve ler como tal — a própria imagem é o argumento de
  qualidade, então nada de processamento por cima que distorça a cor original. `.hero__art`
  cobre `.hero__pin` inteiro (`inset:0`) com o vídeo em `object-fit:cover`.
- **Legibilidade por um único recurso: o degradê.** `.hero__art::after` aplica o mesmo degradê
  escuro (`rgba(14,14,14, ...)`) já usado em `.hero__plate::after`, por cima do vídeo. É o único
  ajuste feito na imagem entregue — garante que o título continue legível em qualquer trecho do
  clipe, claro ou escuro, sem alterar a cor do material.
- **Sem layout de duas colunas.** A versão anterior reservava uma coluna à direita para o
  objeto flutuante acima de 1120px. Com um fundo cinematográfico em tela cheia, esse recorte
  deixou de fazer sentido — o vídeo cobre o hero inteiro em qualquer largura, e o título usa a
  mesma escala (`clamp(3.1rem, 13.5vw, 10.5rem)`) do mobile ao desktop.
- **Rolagem lisa.** Mecanismo inalterado — só uma busca de vídeo em voo por vez, então o scrub
  não engasga independentemente do clipe usado.
- **Dica de uso.** "Role para montar" segue aparecendo acima do ticker e some assim que a
  rolagem passa de ~3% — o texto do rótulo (`hero__cue`) pode valer a pena revisar depois, já
  que "montar" falava do conceito antigo; hoje é só um convite genérico para rolar.

**Comprimento do scrub:** `.hero__track { height: 220svh }` — não há variante diferente por
breakpoint, apesar de comentário antigo sugerir isso. Dá ~1,2 tela de rolagem para o take.

**⚠ Peso do arquivo.** `hero-lens.mp4` tem 6,3 MB para 6,1s (~1 MB/s) — mais de 10× o clipe
anterior (562 KB). Como o hero usa `preload="auto"` (precisa dos quadros prontos para o
scrub), esse peso é buscado inteiro e cedo no carregamento. Funciona, mas é o tipo de arquivo
que vale reexportar com bitrate mais baixo se a diferença de qualidade percebida for pequena
— especialmente pensando em visitante mobile/4G, que é a hipótese de tráfego principal do
projeto. Não mexi na compressão do arquivo entregue.

**`montagem.mp4` (clipe antigo) permanece em `assets/media/`, sem uso.** As ressalvas de
licença do gerador e exposição à marca da Apple que constavam aqui eram específicas daquele
clipe (ele mostrava o logotipo da Apple no verso e no papel de parede da tela) e não se
aplicam ao clipe atual. Não apaguei o arquivo — é decisão de quem mantém o projeto.

### O Processo voltou a ser só as quatro etapas

O aparelho vetorial que eu havia desenhado nessa seção **foi removido** — com o clipe
protagonizando o hero, ele era redundante. A seção Processo agora é limpa: o título "Como a
gente trabalha" e os quatro passos (Diagnóstico → Estratégia → Produção → Entrega). Sem palco,
sem SVG, sem segunda animação disputando atenção com o hero.

### Desempenho e acessibilidade

O clipe pesa 6,3 MB e entra com `preload="auto"` (precisa dos quadros prontos para o scrub) —
ver a ressalva de peso acima. Quem navega com `prefers-reduced-motion` ativo não recebe o pin
nem o scrub: o hero vira uma tela só, com o clipe parado no quadro final.

**O texto foi escrito para quem não vai ler.** A página tem 730 palavras visíveis, das quais
apenas **342 são prosa** — o resto é rótulo, título, item de lista e opção de formulário, que
se escaneia em vez de ler. Nenhum parágrafo passa de 20 palavras, com uma exceção deliberada:
o manifesto de posicionamento, com 45. Ele é o argumento central da marca e aparece uma vez só.

As respostas do FAQ não entram nessa conta porque nascem fechadas — só existem para quem
clica. Ao adicionar perguntas, mantenha esse padrão em vez de expandir texto na página.

**A página é rigorosamente monocromática.** O briefing pedia "cor só via mídia" — levei isso
ao limite: nem o botão flutuante de WhatsApp usa verde. Ele é branco com o glifo em preto,
reconhecível pela forma. Consequência: quando os vídeos entrarem, eles serão a **única** cor
da tela e vão dominar a atenção. É o efeito pretendido.

**Assinatura visual: sistema de visor de câmera.** Cantos de enquadramento emoldurando o hero
e cada peça de mídia, rótulos de seção em timecode (`00:03 / Estrutura`) e um HUD `REC` com
contador rodando a 24 quadros por segundo no hero. Veio do vocabulário do próprio ofício —
não é ornamento genérico. É o único ponto onde a página se permite ser ousada; todo o resto
é contido de propósito.

**Tipografia: Archivo variável explorando o eixo de largura.** Os títulos alternam
`peso 850 / largura 112` e `peso 200 / largura 100` na mesma frase, reproduzindo o padrão
"MUITO / além de uma / PRODUTORA" das peças do Instagram. DM Mono entra só em rótulos,
timecode e dados — nunca em texto corrido.

**O botão flutuante de WhatsApp só aparece depois do hero.** No hero o CTA principal já está
na tela, e o botão flutuante cobriria a faixa de segmentos. Ele entra quando o visitante passa
de 72% da primeira tela.

**Nenhum preço foi inventado.** O briefing marcou faixa de preço como lacuna e pediu para não
inferir. A página trata isso como argumento: o FAQ explica *por que* o valor vem depois do
diagnóstico, e o campo "investimento mensal previsto" no formulário qualifica o lead sem
prometer nada. Quando os pacotes existirem, a seção Club Olivim+ comporta uma tabela de planos.

**Nenhuma estatística inventada.** Em vez de números de vaidade ("+200 clientes"), a seção de
autoridade lista capacidade técnica real já visível no perfil: drone, gimbal, iluminação de
estúdio, entrega nativa em 9:16 e 16:9.

**Numeração só onde existe sequência.** Timecodes marcam a ordem da jornada de leitura;
"Etapa 01–04" aparece apenas no processo, que é de fato sequencial. Cards de serviço e
benefícios não são numerados, porque não têm ordem.

---

## 3. Lacunas do briefing ainda em aberto

Marcadas com o comentário `LACUNA` no código.

| Lacuna | Impacto | Onde está marcada |
|---|---|---|
| Faixa de preço e escopos exatos | FAQ e Club Olivim+ falam em "definido no diagnóstico" | `#faq`, `#club` |
| Entregáveis detalhados por serviço | listas dos cards foram inferidas do que o perfil mostra | `#servicos` |
| Regras e valores do Club Olivim+ | não há tabela de planos | `#club` |
| Depoimentos e autorização de logos | exemplos de layout no lugar | `#depoimentos` |
| Região exata de atuação | resposta genérica no FAQ e no rodapé | `#faq`, rodapé, JSON-LD |
| E-mail | rodapé traz WhatsApp, telefone e Instagram | rodapé |

---

## 4. Técnico

- **Mobile-first.** Quebras em 600px, 900px e 1200px. Origem esperada é Instagram no celular.
- **Performance.** Sem framework, sem jQuery. CSS e JS somam poucos KB. Vídeos e imagens
  carregam sob demanda via `IntersectionObserver`, com 300px de antecedência.
- **Acessibilidade.** Link de pular para o conteúdo, foco visível em todos os controles,
  `aria-pressed` nos filtros, `aria-expanded` no menu, erros de formulário ligados aos campos
  por `aria-describedby`, contraste alto em toda a paleta, `<details>` nativo no FAQ.
- **Preferências do sistema.** `prefers-reduced-motion` desliga o timecode, a faixa rolante,
  o pulse do WhatsApp e todas as revelações de scroll. `prefers-contrast: more` reforça
  cinzas e linhas. Há folha de impressão.
- **iOS.** Campos com `font-size: 16px` para não disparar zoom automático; `env(safe-area-inset-bottom)`
  respeitado no botão flutuante e no rodapé; `100svh` no hero para não cortar com a barra do Safari.
- **Sem JavaScript.** A página continua legível e navegável: todo o conteúdo aparece, o menu
  vira lista de links e o botão de WhatsApp fica visível desde o início.

### Rodar localmente

Abrir `index.html` direto do disco funciona, mas um servidor local evita restrições de
carregamento de mídia:

```bash
npx serve .
```

---

## 5. Sugestões de próximo passo

1. **Medir.** Adicionar Google Analytics ou Plausible. Todos os CTAs já têm `data-cta`
   (`hero-primario`, `club`, `flutuante`, `footer-whatsapp`…) prontos para virar eventos.
2. **Pixel do Meta**, se houver tráfego pago vindo do Instagram.
3. **Guardar o lead antes do WhatsApp.** Hoje o formulário só monta a mensagem. Ligando-o a
   um Formspree, Google Sheets ou CRM, nenhum contato se perde se a pessoa não concluir a
   conversa. É o maior ganho de conversão disponível depois da publicação.
