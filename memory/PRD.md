# PRD — Lux Novo (Lux.Sex Lifestyle)

## 1. Problema original
Réplica pixel-perfect de `https://lux-novo.lux.sex/` como ecossistema "Lifestyle" da marca principal:
- Editorial multi-página (Turismo, Bem Estar, Vida Noturna, Gastronomia)
- Estética escura roxa/dourada (`#050208` / `#9b30ff` / `#d4af37`)
- Homepage estilo timeline (Facebook/LinkedIn)
- Music player persistente (SoundCloud) tocando playlist privada
- Shop com Sex Shop (redirect parceiros) + Marketplace (Stripe futuro) + Bets vitrine
- Sidebar de parceiros à direita nos artigos
- Headless CMS (Sanity) controlando matérias

## 2. Arquitetura
- **Frontend**: React 19 (CRA) + TailwindCSS + shadcn/ui + React Router 7 + Context API
- **Backend**: FastAPI + Motor (MongoDB async)
- **Deploy produção**: Vercel full-stack — CRA em `frontend/build` + FastAPI serverless em `api/index.py`
- **Banco produção**: MongoDB Atlas via `MONGO_URL`/`DB_NAME` configurados no Dashboard Vercel
- **CMS**: Sanity (project `8um1375u`, dataset `production`)
- **Audio**: SoundCloud Widget API (autoplay muted + loop)
- **Layout persistente** mantém o player e header montados entre rotas

### 21/Set/2026 (parte 5) — MongoDB apontado para o novo Atlas ✅
- `backend/.env` `MONGO_URL` agora aponta para o novo cluster Atlas `agnes.zmkehho.mongodb.net` (DB_NAME mantido = `luxsex`). Testado: conexão OK, horóscopo grava/lê o cache em `luxsex.agnes_horoscopes`, leitura em cache ~0.9s. O cluster antigo `horoscopo.hmts3pj` (DNS morto) foi abandonado.
- ⚠️ Em produção (Vercel), defina a MESMA `MONGO_URL` no painel de variáveis do Vercel para o horóscopo/curtidas persistirem lá também.

### 21/Set/2026 (parte 6) — Compatibilidade oficial da Agnes (com fallback) ✅
- Novo endpoint `POST /api/horoscope/compat/full` recebe `{pessoas:[{nome,data_nascimento,hora_nascimento,cidade,uf,pais}], foco_analise, lang}`, chama a **API real da Agnes** (`POST /api/agnes/compatibilidade` com `x-api-key`) e, se ela não retornar 200, faz **fallback de IA** (sinastria na voz do Mestre Agnes, inferindo os signos pelas datas). Retorna `official:true` (Agnes) ou `official:false` (IA).
- `CompatibilityCard` ganhou duas abas: **"Por signo"** (rápida) e **"Sinastria completa"** (dados de nascimento de 2 pessoas). Bug de perda de foco corrigido (PersonFields movido para fora do componente). i18n em 6 idiomas.
- ⚠️ A rota real da Agnes está retornando **500** porque os serviços dela (ollama/LLM) estão **offline** (`/services/status`). Enquanto isso, o app usa o fallback de IA automaticamente; quando a Agnes voltar, passa a `official:true` sem mudança de código.
- `AGNES_API_KEY` já em `backend/.env`; para produção, defina-a também no painel do Vercel.
- Testing agent iteration_14: ambas as abas + correção de foco — 100% aprovado. Biome/Knip/Vitest verdes.

### 21/Set/2026 (parte 7) — Contador de acessos real no rodapé ✅
- Backend `routers/stats.py`: `GET /api/stats/visits` (lê) e `POST /api/stats/visits` (incrementa) sobre a coleção `luxsex.site_stats` no Atlas — funciona no Vercel. Registrado em `server.py`.
- Frontend `VisitorCounter.jsx` no rodapé (`Footer.jsx`): conta 1x por sessão (sessionStorage `luxsex_visited`), exibindo o total real formatado + rótulo `footer.visits` (6 idiomas).
- Corrigido double-count do React StrictMode (flag de sessão setado sincronamente antes do fetch). Testing agent iteration_16: exatamente 1 POST/nova sessão, 0 no reload — 100% aprovado. Persistência confirmada no Atlas.

### 21/Set/2026 (parte 8) — Enxugar horóscopo + token Sanity (bloqueado)
- Removido o card "Combinação dos signos" (CompatibilityCard) da página de horóscopo (componente deletado; endpoints backend `/compat` e `/compat/full` mantidos, inertes).
- "Sua leitura do destino" (PersonalReading) agora mostra APENAS os botões **Entrar / Criar conta** e **Área de membros** (o formulário/leitura por IA foi removido — passa a ser acessado no site da Agnes).
- CI verde (Biome/Knip/Vitest 11/11), página 200.
- ⚠️ **Banner Sanity — bloqueado**: o token de escrita fornecido é válido, mas o usuário dele (`g-G7UR50uQObDN`) **não é membro do projeto `8um1375u`** (projeto de onde o site Lux lê): erro `projectUserNotFoundError`. Preciso de um token gerado DENTRO do projeto `8um1375u` (Manage → API → Tokens → permissão Editor/Write) ou do projectId correto se o conteúdo Lux mudou de projeto. Lembrete: o carrossel já mostra "Anuncie aqui" automaticamente quando não há banner.

### 18/Dez/2026 — Feed cronológico + troca de parceiros oficiais ✅
- **Ordenação cronológica**: todas as matérias entram na home e nas páginas de seção em ordem de postagem (mais recente → mais antiga), com a mais recente sempre no topo em destaque.
  - `sanity/articles.js`: novo helper `sortByDateDesc` aplicado em `fetchAllArticles`, `fetchArticlesByPath`, `fetchArticlesBySection` (datas ISO `publishedAt` desc; datas mock sem parse mantêm ordem original).
  - `EditorialHome.jsx`: removido `getLatestPerSection`; o `feed` agora é a lista cronológica filtrada pelo chip ativo, com o índice 0 marcado `isNew` (selo NOVO / destaque no topo).
  - `BlogPage.jsx`: `featured = posts[0]` (mais recente no topo) + `rest = posts.slice(1)` — não usa mais a flag `featured` do Sanity para o destaque.
- **Parceiros oficiais** (`mock/mockData.js → articleSidebarPartners`): **Strogo's House removido**; adicionados **Spicy Club** (`https://www.spicyclub.com.br/`) e **Hub3 Pixel Lab** (`https://www.instagram.com/hub3pixellab`). Logos wordmark gerados (gold/violet) em fundo escuro `#0a0612`, salvos em `/public/spicy-club-logo.jpeg` e `/public/hub3-pixel-lab-logo.jpeg`. ⚠️ Esses parceiros vêm do fallback mock (o dataset Sanity não tem docs `partner`); para torná-los oficiais no CMS é necessário o token de escrita (item bloqueado).
- Agnes: chave `agnes-secreta-2026` validada (header `x-api-key` → passa auth, 500 = Ollama offline no Render do usuário). Card de compatibilidade segue removido/inerte.
- Gates verdes: Biome ✅, Knip ✅, Vitest 11/11 ✅. Verificado por screenshot (6 cards de parceiros, feed cronológico com destaque no topo).

### 18/Dez/2026 — Temas sazonais + fix da rádio ✅
- **Sistema de temas sazonais** (estilo doodle do Google), trocável pelo Sanity:
  - `config/themes.js`: 7 temas — Natal, Ano Novo, Carnaval, Independência, Dia das Crianças, Dia das Mães, Dia dos Pais (+ `none`). Cada tema define partículas (ícones lucide / confete), cores e guirlanda de luzes.
  - `hooks/useSiteTheme.js`: lê `siteSettings.activeTheme` do Sanity (prioridade) com fallback `REACT_APP_ACTIVE_THEME`.
  - `components/SeasonalDecorations.jsx`: overlay fixo `pointer-events-none` (neve/partículas caindo ou subindo + guirlanda de luzes piscando no topo). Montado no `Layout.jsx` (todas as páginas).
  - CSS: keyframes `lux-fall`, `lux-rise`, `lux-twinkle` em `index.css`.
  - Schema `siteSettings.js`: novo campo `activeTheme` (dropdown com os 7 temas + Nenhum). **Requer deploy do Studio** para o editor ver a opção.
  - **Natal ATIVO agora** via `REACT_APP_ACTIVE_THEME=natal` (fallback). O usuário troca pelo Sanity quando o Studio tiver o campo.
- **Fix da rádio (não tocava)**: o widget do SoundCloud não enumerava faixas (`soundsCount: 0`) com o link de compartilhamento novo (`/sets/nome/s-TOKEN?si=...`). Adicionado `normalizeSoundCloudUrl` em `hooks/useSoundCloudUrl.js` que converte qualquer link de compartilhamento para `?secret_token=TOKEN` (remove `si`/`utm_*`). Verificado: 20 faixas, tocando ("Fire (Original Mix)"). Agora qualquer link colado no Sanity funciona.
- Gates verdes: Biome ✅, Knip ✅, Vitest 16/16 ✅.

### 18/Dez/2026 — Reorganização de menus (site + Sanity) ✅
- **Menu do site** (`mock/mockData.js → menuConfig`): Turismo agora = Locais, Motéis, Hotéis, Pousadas (removidos Bares e Restaurantes). Vida Noturna += Bares e Shows. Gastronomia += Restaurantes (movido do Turismo). "Lugares" do Turismo renomeado para "Locais".
- **i18n** (`menuMap.js` + locales): paths atualizados; nova chave `menu.shows` (pt/es = "Shows").
- **Schema Sanity** (`sanity-schemas/article.js`): lista "Editoria" reconstruída e sincronizada com o menu — inclui TODAS as subcategorias (turismo/locais, bem-estar/esportes, vida-noturna/festas|bares|shows, gastronomia/restaurantes|vinhos|drinks, etc.). Corrige o problema de "não dava para inserir matérias em várias categorias".
- ⚠️ **Requer `npx sanity deploy`** para o editor ver a nova lista de Editoria; e republicar o app para o menu novo ir ao site no ar. Conteúdo antigo em `turismo/lugares` e `gastronomia/sabor` continua acessível por link direto, mas precisa ser reatribuído no Sanity para aparecer nos novos submenus.
- Gates verdes: Biome ✅, Vitest 16/16 ✅. Verificado por screenshot dos 3 dropdowns.

### 18/Dez/2026 — Instagram no topo + LUX.SEX APP + temas Páscoa/Orgulho ✅
- **Instagram no header** (`Header.jsx`): ícone lucide `Instagram` nos controles do topo → `https://www.instagram.com/luxsexiaiii/` (abre em nova aba). `data-testid="header-instagram-link"`.
- **Primeiro item do menu** renomeado de "Lux.Sex" para **"LUX.SEX APP"** (`menuConfig`).
- **2 novos temas sazonais** (`config/themes.js`): **Páscoa** (pastéis, ovos/flores/corações, guirlanda pastel) e **Orgulho LGBTQIAPN+** (cores da bandeira, guirlanda arco-íris). Ícones Egg/Rabbit adicionados ao `ICON_MAP`. Adicionados ao dropdown `activeTheme` do schema `siteSettings.js`.
- Teste de render `SeasonalDecorations.test.jsx` cobrindo natal/pascoa/orgulhoLGBT + 'none'. Vitest 20/20, Biome ✅, Knip ✅.
- Nota: troca de tema é feita no Sanity (`activeTheme`); o env `REACT_APP_ACTIVE_THEME` é só o default atual (natal). Observado que mudar o env no preview não reflete na hora (cache de build do preview) — irrelevante em produção, onde o controle é via Sanity.

## 3. Implementado

### 21/Set/2026 (parte 4) — Horóscopo no padrão da página + compartilhar + correção de produção ✅
- **Layout**: removido o fundo de constelação/estilo navy+dourado; a seção do zodíaco (`ZodiacWidget`) e os pop-ups agora seguem o padrão dark/roxo da página (fundo #0b0812, roxo #9b30ff, dourado #d4af37, font-serif). Cards ilustrados mantidos; header sem imagem de fundo; ZodiacWidget dentro do container com `PartnersSidebar`.
- **Pop-ups mantêm as seções** (Panorama/Amor/Carreira/Conselho) + essência + números/cor da sorte + selo Agnes + CTA.
- **Correção de produção ("não abre o resultado")**: no endpoint `/api/horoscope/agnes`, a essência do signo ocidental vem **direto da Agnes** (httpx timeout 18s) e o enriquecimento por IA das seções agora é **time-boxed (asyncio.wait_for 18s) e envolto em try/except** — nunca derruba nem trava a resposta. Resposta medida em ~6-8s (HTTP 200), com cache diário resiliente a Mongo indisponível. Isso resolve o timeout/500 no Vercel.
- **Compartilhar signo** (novo): `ShareRow` em cada pop-up com botões WhatsApp e "Copiar link", gerando URL `?signo=<id>` (ocidental) ou `?animal=<id>` (chinês). Ao abrir a página com `?signo=aries`, o pop-up do signo abre automaticamente (via `useSearchParams`).
- Componentes: `ShareRow.jsx` (novo); `ZodiacWidget.jsx`, `AgnesSignDialog.jsx`, `AgnesChineseDialog.jsx`, `HoroscopePage.jsx` reescritos; removido `ZODIAC_BACKGROUND` de `horoscopeData.js`.
- Testing agent iteration_13: layout sem fundo, pop-ups com seções, compartilhar (WhatsApp+copiar) e deep-link `?signo=` — 100% aprovado. Biome/Knip/Vitest verdes.
- **Compatibilidade oficial da Agnes**: ainda pendente — o corpo `pessoas` de `POST /api/agnes/compatibilidade` não está no código do frontend Agnes e retorna 500 nas tentativas; aguardando o usuário enviar um exemplo do JSON esperado. Compatibilidade segue por IA.


### 21/Set/2026 (parte 3) — Cards + pop-up do horóscopo no estilo Mestre Agnes ✅
- Replicado o design do widget de zodíaco do projeto do próprio usuário (repo hub3pixellab/hub3jarvis) dentro da Lux:
  - **Grade de 12 signos ocidentais** com arte ilustrada (imagens cdn.enter.pro), nome (Cinzel) e intervalo de datas; fundo de mapa astral.
  - **Grade de 12 animais do zodíaco chinês** com glifo chinês, nome e anos.
  - **Pop-up ocidental** (`AgnesSignDialog`) em duas colunas: arte à esquerda; à direita "Leitura do dia", nome, datas, essência + seções Panorama/Amor/Carreira/Conselho, números da sorte, selo "Atualizado por Mestre Agnes" e CTA de consulta.
  - **Pop-up chinês** (`AgnesChineseDialog`): glifo + nome + anos (chips) + leitura do dia + selo Agnes.
  - Fontes **Cinzel + Jost** adicionadas; usa o `Dialog` (radix) do Lux; a11y com DialogDescription.
- **Backend `/api/horoscope/agnes` enriquecido**: agora retorna `reading` rico `{essence, overview, love, career, advice, lucky_numbers[], lucky_color}`. Ocidental usa a **essência real da Agnes** + enriquecimento por IA; chinês 100% IA na voz da Agnes. Cache em `db.agnes_horoscopes` (formato novo; cache antigo foi limpo).
- Componentes: `ZodiacWidget.jsx`, `AgnesSignDialog.jsx`, `AgnesChineseDialog.jsx`, `horoscopeData.js`. Removido `AgnesReadingModal.jsx`. HoroscopePage reescrita para compor ZodiacWidget + CompatibilityCard + PersonalReading + PartnersSidebar.
- **AGNES_API_KEY** (`agnes-secreta-2026`) salva em `backend/.env`. Obs.: a compatibilidade oficial da Agnes (`POST /api/agnes/compatibilidade`) ainda retorna 500 com a chave (schema do corpo não documentado) → compatibilidade permanece por IA; trocar quando o schema estiver claro.
- Testing agent iteration_12: novo design (cards + pop-ups ocidental e chinês) + compatibilidade + leitura pessoal — 100% aprovado. Biome/Knip/Vitest verdes.


### 21/Set/2026 (parte 2) — Correção de produção do horóscopo + Compatibilidade amorosa ✅
- **FIX P0 (produção Vercel)**: o horóscopo não retornava em produção. Causas tratadas no código:
  - Base de API tornada relativa: `process.env.REACT_APP_BACKEND_URL || ""` em AgnesReadingModal, PersonalReading, HoroscopeFeedCard, CompatibilityCard, PostInteractions e api/banners.js → em produção same-domain o fetch usa `/api/...` (rewrite do vercel.json → `/api/index`), independente de a env estar setada no build do Vercel.
  - Endpoints `/api/horoscope/agnes` e `/api/horoscope/compat` agora são **resilientes ao Mongo indisponível** (leitura/escrita de cache em try/except) — retornam a leitura mesmo se o Atlas de produção estiver fora.
- **Compatibilidade amorosa** (novo): endpoint `GET /api/horoscope/compat?sign1=&sign2=&lang=` (IA na voz do Mestre Agnes, cache em `db.compat_readings`) + componente `CompatibilityCard.jsx` na HoroscopePage (dois selects + score % com barra, resumo, pontos fortes, desafios, conselho, selo Agnes). i18n em 6 idiomas.
- Testing agent iteration_11: horóscopo (Áries/Dragão) + card de compatibilidade — 100% aprovado. Biome/Knip/Vitest verdes.

### ⚠️ Pendências que dependem de você
- **Chave de API da Mestra Agnes**: a compatibilidade oficial (`POST /api/agnes/compatibilidade`) exige `x-api-key`. Enquanto não houver, o card usa IA. Envie a chave para trocar pela API real.
- **Horóscopo chinês "real"**: a API pública da Agnes NÃO tem endpoint chinês (só os 12 signos ocidentais). O chinês continua gerado por IA na voz da Agnes até a Agnes publicar um endpoint.
- **Banners no Sanity**: só tenho token de LEITURA; para subir documentos preciso de um token de ESCRITA do Sanity (ou você sobe no Studio; schema `editorialBanner` pronto).
- **Plataforma de Festas**: aguardando escolha do provedor de pagamento (recomendado Stripe).
- **MongoDB de produção**: o cluster Atlas `horoscopo.hmts3pj` do `.env` antigo está com DNS morto. Confirme que a env `MONGO_URL` no painel do Vercel aponta para um cluster Atlas válido, senão likes/comentários e cache de horóscopo não persistem em produção.


### 21/Set/2026 — Horóscopo Mestre Agnes (grego + chinês) + Menu + Parceiros + Matérias de topo ✅
- **Horóscopo Agnes**: novo endpoint backend `GET /api/horoscope/agnes?system=western|chinese&sign=&lang=`
  - `western` (12 signos "gregos"): busca o horóscopo diário REAL da API pública Mestra Agnes (`https://agnes-backend.onrender.com/api/agnes/horoscopo?signo=`), traduz para o idioma quando ≠ pt (Gemini), cache diário em `db.agnes_horoscopes`
  - `chinese` (12 animais): a Agnes não tem endpoint chinês → gerado em "voz da Agnes" via Gemini (send_with_fallback), cache diário
  - Fallback: se a Agnes cair, o western também usa Gemini
- **HoroscopePage** reescrita: duas grades ("Signos do zodíaco" 12 ocidentais + "Zodíaco chinês" 12 animais), fundo de constelação (`/agnes-horoscopo-bg.png`), selo "Atualizado por Mestre Agnes" com logo
- **AgnesReadingModal** novo (substitui DailyReadingModal, que foi removido): mostra mensagem do dia + cor/número da sorte + rodapé "Atualizado por Mestre Agnes" + CTA consulta completa
- **PersonalReading** ("Sua leitura de destino"): imagem do mago (`/agnes-wizard.jpeg`) + botões "Entrar / Criar conta" (abre `https://frontend-nu-opal-d1fi47s48v.vercel.app/auth` em nova aba) e "Área de membros" (`/dashboard`)
- **Menu reestruturado** (mockData.menuConfig + menuMap + 6 locales):
  - Turismo: Lugares, Motéis, Hotéis, Pousadas, Restaurantes, Bares
  - Bem Estar: Esportes, Beleza, Cultura, Saúde, Horóscopo, Sexualidade, Contos Eróticos
  - Vida Noturna: Locais, Festas, Charutos, Música, Artistas (Zetta)
  - Gastronomia: Culinária, Arte, Vinhos, Drinks
  - Rotas novas caem no BlogPage genérico automaticamente
- **Parceiros**: Spicy Club substituído por **Mestre Agnes** (logo circular dourado `/agnes-logo.jpeg`, link para o site Agnes)
- **Matérias de topo (artigo em destaque da BlogPage)**: agora imagem + título são `<Link>` para `/section/sub/slug` e o compartilhamento (PostInteractions) recebe `postUrl` correto — abrem e compartilham como os demais cards
- Imagens salvas em `/app/frontend/public/`: `agnes-logo.jpeg`, `agnes-wizard.jpeg`, `agnes-horoscopo-bg.png`
- **Correção de ambiente (preview)**: `backend/.env` MONGO_URL apontava para um cluster Atlas com DNS morto (`horoscopo.hmts3pj.mongodb.net`) → apontado para o Mongo local do preview. Produção (Vercel) usa a própria env, não afetada. ⚠️ O cluster Atlas do .env antigo NÃO existe mais.
- Gates verdes: Biome ✅, Knip ✅ (DailyReadingModal órfão removido), Vitest 11/11 ✅. Testing agent iteration_10: 7/7 cenários de frontend aprovados (100%)


### 11/Ago/2026 — Correção Vercel independente de arquivos `.env` ✅
- Usuário informou ter sobrescrito arquivos no Sanity Studio externo, mas o erro do site foi isolado e não depende desses arquivos: o bundle Vercel continuava sem as três variáveis públicas Sanity
- GitHub raw confirmou que `frontend/.env.production` seguia ausente (404), mesmo com regra de re-inclusão; o fluxo Save to GitHub não publicou o arquivo untracked
- Correção definitiva movida para arquivos JSON rastreados: `vercel.json` raiz e `frontend/vercel.json` injetam project ID, dataset e API version públicas diretamente no ambiente do `yarn build`
- Nenhum token Sanity ou segredo foi adicionado; `.env` locais permanecem ignorados
- Build reproduzido em cópia sem `frontend/.env` e sem `frontend/.env.production`: compilou e, servido isoladamente, montou `#root` e age-gate sem erro Sanity
- Testing agent iteration_9 validou ambos os formatos Vercel (raiz e Root Directory frontend), Biome, Vitest, build e navegador; produção atual permanece no bundle antigo até novo commit/redeploy
- Gitleaks v8.28 pós-teste: 704 KB analisados, zero leaks
- Backup dos schemas permanece versionado em `/sanity-schemas`; sobrescrever o Studio externo não apagou os arquivos de recuperação do projeto

### 11/Ago/2026 — Incidente de tela preta em produção corrigido no código ✅
- Incidente reproduzido em `luxsexiaiii.com`: HTML respondia 200, mas `#root` permanecia vazio e o console mostrava `Configuração Sanity incompleta.`
- Causa raiz: `frontend/src/sanity/client.js` passou a exigir env no import, porém `frontend/.env.production` continuava ignorado e não foi incluído no GitHub/Vercel
- `.gitignore` corrigido: arquivos `.env` com segredos continuam ignorados, mas `frontend/.env.production`, `frontend/.env.example` e `backend/.env.example` são explicitamente versionáveis
- `frontend/.env.production` recriado somente com flags de build e identificadores públicos Sanity; nenhum token, senha ou URI autenticada foi adicionado
- `frontend/src/index.js` agora carrega `App` com `React.lazy` + `Suspense` dentro do `Sentry.ErrorBoundary`, evitando root vazio em futura falha de módulo
- Build production simulado em cópia sem `frontend/.env` local: compilação e montagem do React/age-gate aprovadas
- Testing agent iteration_8 confirmou RCA, build limpo, root montado, age-gate, Biome e Vitest; domínio de produção permanece no bundle antigo até redeploy
- Gitleaks v8.28 executado após o agent: 699 KB analisados, zero leaks

### 11/Ago/2026 — Rádio SoundCloud restaurada e configurável pelo Sanity ✅
- Causa da regressão: a URL havia sido externalizada para `REACT_APP_SOUNDCLOUD_URL`; ambientes sem essa variável faziam `MusicPlayer` retornar `null` e a rádio sumia do header
- Criado singleton publicado no Sanity: `_id=siteSettings`, `_type=siteSettings`, campo `soundcloudUrl`; conteúdo atual criado e validado por leitura pública sem expor a URL
- `useSoundCloudUrl` prioriza Sanity publicado, valida HTTPS/domínios oficiais SoundCloud, usa env como fallback e oferece retry em falha/vazio
- `MusicPlayer` mantém loading, indisponível e sucesso no layout; URL dinâmica remonta o iframe com `key`, aplica `encodeURIComponent` e preserva mute/unmute, gesto do age-gate e loop
- Schemas versionados: `sanity-schemas/siteSettings.js`, `structure.js` singleton e registro em `index.js`; `SANITY_SETUP.md` atualizado para troca editorial do link
- Cliente Sanity agora falha rápido sem `REACT_APP_SANITY_PROJECT_ID`, `REACT_APP_SANITY_DATASET` e `REACT_APP_SANITY_API_VERSION`; defaults hardcoded removidos
- URL privada histórica removida de `test_result.md`; tokens Editor temporários nunca foram salvos; Gitleaks v8.28 reexecutado sem leaks
- Testing agent iteration_7 confirmou no preview: rádio e mute visíveis/funcionais, singleton público válido, query/hook/fallback/player corretos, Vitest 9/9, build, Playwright 3/3 e backend 6/6
- Após os achados do agent: exposição histórica sanitizada, cliente Sanity endurecido, Gitleaks real aprovado e todos os gates reexecutados
- Cobertura frontend subiu de 1,58% para 5,78% com testes do hook e MusicPlayer

### 09/Ago/2026 — Padrões obrigatórios de engenharia, Motion e qualidade ✅
- `CONTRIBUTING.md` criado como fonte normativa para pessoas/agentes: Issue obrigatória com critérios de aceite, branch por Issue, deploy somente via PR com `Closes #N`, proibição de commit direto na `main`, segredo nunca versionado e Definition of Done
- Governança GitHub adicionada: templates de Correção/Nova função/Melhoria, template de PR, `CODEOWNERS`, instrução de Branch Protection e CI que exige Issue vinculada
- Gitleaks configurado em toda PR; credenciais históricas removidas dos arquivos versionáveis; SoundCloud e Sentry externalizados para `.env`; scan local real com Gitleaks v8.28 aprovado sem leaks
- CI em `.github/workflows/ci.yml`: jobs bloqueantes `policy`, `gitleaks`, `frontend-quality`, `backend-quality`, `e2e` e release Sentry após merge
- Qualidade frontend: Biome, Knip, Vitest/Testing Library, Playwright e Codecov; meta 80% com adoção gradual e baseline protegido
- Baseline atual: frontend 1,58% linhas / 9,61% funções / 10,16% branches; backend 53,15%; Codecov exige 80% no patch e impede queda do projeto
- Qualidade backend: Pytest + pytest-cov; gate mínimo atual de 50%; consulta de traduções limitada a 500 artigos e projeção Mongo exclui `_id`
- Motion Principles documentados com referência atualizada; tokens globais 150/220/300ms, `prefers-reduced-motion`, lazy routes, Suspense skeleton, transições de página e remoção de motion contínuo/decorativo desnecessário
- Estados de horóscopo reforçados: skeleton estável, erro acionável, retry, sucesso animado e streaming exibindo progresso real sem percentuais falsos
- Header/menu e estados críticos receberam `data-testid` estáveis; Playwright cobre age-gate, reduced motion e drawer principal
- Sentry único para React/FastAPI: `@sentry/react`, ErrorBoundary, Browser Tracing, `sentry-sdk` + `OTLPIntegration`, FastAPI/PyMongo instrumentation e `/api/health`
- PII masking ativo em frontend/backend para user, headers, cookies, bodies, query strings, e-mail, Bearer token e URI Mongo; Session Replay desativado
- `docs/OBSERVABILITY.md` documenta variáveis, retenção 90 dias, RBAC mínimo, alertas e verificação pós-deploy
- Testes finais: Biome check ✅, Knip ✅, Vitest 5/5 ✅, Playwright 3/3 ✅, Pytest 8/8 com 53,15% ✅, React build ✅, uv Python 3.12/96 pacotes ✅, Gitleaks sem leaks ✅, deployment agent PASS
- Testing agent iteration_6 validou backend/preview/horóscopo e apontou Biome, warning i18n e test IDs; todos foram corrigidos e revalidados por autotestes

### 09/Ago/2026 — Rotação MongoDB Atlas validada ✅
- Nova credencial Atlas validada com `ping`, leitura da coleção `banners` e conexão ao banco `luxsex`
- Backend local atualizado via `MONGO_URL`/`DB_NAME` sem versionar a URI em código ou testes
- Fluxos confirmados após a rotação: banners (7 registros), horóscopo diário com cache Atlas e leitura pessoal SSE
- **Ação externa pendente**: atualizar `MONGO_URL` no Dashboard Vercel e fazer novo deploy; a senha anterior deixou de ser válida

### 09/Ago/2026 — Correção definitiva do build Vercel + Horóscopo ✅
- Causa raiz reproduzida com o mesmo resolvedor do Vercel: `uv` recusava o LiteLLM fornecido como dependência URL indireta por `emergentintegrations`, impedindo a criação da função Python; sem função, o fallback React entregava `index.html` em `/api/*`
- `api/requirements.txt` corrigido para declarar a wheel LiteLLM como requisito URL direto; resolução Python 3.12 validada com 79 pacotes
- `vercel.json` reforçado: `/api/:path*` é processado antes do fallback SPA, `backend/**` entra explicitamente no bundle e testes/memória são excluídos
- Python fixado em 3.12; `yarn.lock` incluído para builds frontend determinísticos
- FastAPI migrou de `on_event` depreciado para `lifespan`; credenciais Atlas removidas dos testes e substituídas por `ATLAS_TEST_MONGO_URL`/`ATLAS_TEST_DB_NAME`
- Age-gate ganhou seletores estáveis; warnings de Sanity, i18n, SoundCloud e build foram reduzidos; frontend lint/build sem erros
- Testing agent iteration_5: API diária JSON, leitura pessoal SSE e interface do horóscopo aprovadas no preview; pytest final 5/5 e `uv` OK
- **Produção atual ainda depende de novo deploy**: `luxsexiaiii.com/api/horoscope/daily` continua servindo HTML do deployment anterior até o commit corrigido ser publicado

### 08/Jun/2026 — Chave Gemini própria + Fallback ✅
- Usuário forneceu chave Gemini própria (GEMINI_API_KEY no backend/.env)
- Novo helper `/app/backend/llm.py`: `send_with_fallback` / `stream_with_fallback` — chave Gemini do usuário como PRIMÁRIA; se falhar/estourar cota, troca automática para EMERGENT_LLM_KEY
- Aplicado nos 3 serviços de IA: tradução (i18n), horóscopo diário e leitura pessoal (streaming)
- Testado via curl: daily + personal + translation OK pela chave primária; fallback validado com chave inválida (trocou para Emergent)

### 08/Jun/2026 — Texto + Gênero na leitura pessoal + Vercel ✅
- Subtítulo da leitura pessoal trocado: "Informe seu nome e data de nascimento e nosso astral revela em tempo real o que o céu desenha para você." (6 idiomas)
- Opção Masculino/Feminino no formulário — backend adapta a linguagem (formas gramaticais) da leitura ao gênero (testado: "Querida Carla")
- Vercel: vercel.json já presente em /app/frontend; orientação do suporte repassada (frontend no Vercel + backend na Emergent, REACT_APP_BACKEND_URL no painel do Vercel)

### 08/Jun/2026 — Bug produção: horóscopo "astros em silêncio" ✅ (diagnóstico)
- Causa raiz: o deploy em luxsexiaiii.com é ANTERIOR às rotas /api/horoscope — a API devolve o HTML do SPA e o modal cai no estado de erro. Preview 100% funcional (iteration_3.json)
- Corrigido bloqueio de deploy: .gitignore excluía .env / test_credentials.md (removido). Deployment agent: PASS
- AÇÃO DO USUÁRIO: republicar (Deploy) para o horóscopo funcionar em produção

### 08/Jun/2026 — Horóscopo no Feed da Home ✅
- Card "Horóscopo do dia" no topo do feed (HoroscopeFeedCard): visitante escolhe o signo (salvo em localStorage), vê o panorama do dia + cor/número da sorte e link para o horóscopo completo; botão "Trocar signo"; 6 idiomas
- Auto-testado via screenshot (picker, leitura, persistência após reload)

### 08/Jun/2026 — Auditoria de Segurança + Correções ✅
- Audit executado (FAIL inicial) → 3 achados corrigidos e reverificados pelo testing agent (100%, iteration_2.json):
  - SEC-001: POST/PUT/DELETE `/api/banners` agora exigem header `X-Admin-Key` (ADMIN_API_KEY no backend/.env, comparação timing-safe); GET continua público
  - SEC-002: rate limiting por IP (`rate_limit.py`): /horoscope/personal 5/min, /horoscope/daily 30/min, /i18n/article 30/min, /i18n/cards 15/min → 429
  - SEC-003: prompt hardening no horóscopo pessoal (name/birthdate/focus tratados como dados, injeção ignorada)
  - Hardening: CORS allow_credentials=False com origem '*'; logs do Sanity sem corpo da resposta; sanitização do campo focus
- Credencial admin registrada em /app/memory/test_credentials.md

### 08/Jun/2026 — Horóscopo IA (Gemini) + Compartilhamento ✅
- **`/api/horoscope/daily?sign=&lang=`** — leitura diária por signo via Gemini 3 Flash, cache MongoDB (sign/date/lang), 6 idiomas
- **`/api/horoscope/personal`** — leitura de destino personalizada (nome + nascimento + foco) com streaming SSE em tempo real
- HoroscopePage: cards dos 12 signos abrem modal com leitura IA (panorama, amor, carreira, conselho, cor e número da sorte) + seção "Sua leitura de destino" com formulário e texto streamado
- Compartilhamento renovado (PostInteractions): WhatsApp, Instagram (copia link + abre app), X, Facebook, Telegram, Copiar link e compartilhamento nativo — na matéria E nos cards do feed (cards compartilham a URL da matéria, não da home)
- emergentintegrations atualizado 0.1.0 → 0.2.0; react-icons adicionado
- Testado pelo testing agent: 100% backend e frontend (/app/test_reports/iteration_1.json)

### 08/Jun/2026 — Subtítulo da home atualizado ✅
- Subtítulo do feed (home.subtitle) trocado nos 6 idiomas para: "Moda, arte, luxo, vida premium e diversão, tudo para você, vem viver a experiência Lux.Sex"

### 26/Mai/2026 (tarde) — Tradução automática Gemini + Vídeo nas matérias ✅
- **Backend `/api/i18n/article` + `/api/i18n/cards`** — endpoints FastAPI que traduzem título/excerpt/corpo via **Gemini 3 Flash** com cache MongoDB por (slug, lang)
- Cache invalidado automaticamente quando `_updatedAt` do Sanity muda
- `emergentintegrations.llm.chat` com Emergent LLM Key universal
- Frontend: `fetchArticleBySlug(slug, lang)`, `fetchAllArticles(lang)`, `fetchArticlesBy*(*, lang)` consomem traduções automaticamente
- TimelinePostCard, EditorialHome hero, BlogPage breadcrumb/título da editoria/sub-tabs/empty/explore — todos traduzidos
- **Schema Sanity atualizado** com 2 campos novos: `videoUrl` (link YouTube/Vimeo/MP4) e `videoFile` (upload .mp4/.webm). Upload tem prioridade.
- Componente `ArticleVideo.jsx` renderiza YouTube embed, Vimeo embed, ou `<video>` HTML nativo
- ArticlePage usa vídeo como hero quando presente, senão imagem
- Guia `/app/SANITY_SETUP.md` atualizado com instruções de vídeo + tradução

### 26/Mai/2026 (manhã) — i18n 6 idiomas + player polido + Spicy Club ✅
- **i18next + react-i18next + LanguageDetector** instalados
- **6 idiomas suportados**: PT (default), EN, ES, IT, FR, DE — auto-detect via `navigator.language`, salvo em `localStorage`
- **LanguageSwitcher** no header com bandeiras + dropdown
- Componentes traduzidos: Header (menu completo), NDA AgeOverlay, Newsletter, Footer, CookieBanner, TimelinePostCard, PartnersSidebar, ArticlePage, TimelineAdCard
- `Intl.RelativeTimeFormat` para datas relativas localizadas em todas as línguas
- Player neon: nome do artista + track menores + glow rosa neon, autoplay via user gesture (mute toggle), iframe mantido off-screen (não 1x1)
- **Spicy Club** adicionado como 3º parceiro oficial → `https://www.spicyclub.com.br/`
- Logo Farma Ponte atualizado
- Suporte completo: support_agent guiou domínio nativo Emergent (instruções repassadas ao usuário)

### 25/Mai/2026 — Ads + Partners no Sanity + Player loop + ArticlePage ✅
- **Schema `ad`** em `/app/sanity-schemas/ad.js` — 18 formatos IAB (Outdoor 970×250, Retângulo Médio 300×250, Arranha-céu 120×600, etc) + 7 placements (sidebar, timeline_inline, section_inline, section_footer, shop_top, shop_grid, lifestyle_premium)
- **Schema `partner`** em `/app/sanity-schemas/partner.js` — controla a sidebar de parceiros
- **Schema registry** em `/app/sanity-schemas/index.js`
- Service unificado em `/app/frontend/src/sanity/ads.js` — `fetchAdsByPlacement(placement)` + `fetchPartners()` + pool de imagens placeholder aleatórias
- `EditorialHome`, `BlogPage`, `PartnersSidebar` agora consomem Sanity (fallback automático: Sanity → FastAPI → mock)
- **MusicPlayer**: corrigido loop da playlist inteira — ao terminar uma track avança via `getCurrentSoundIndex` + `(index+1) % total`, garantindo todas as tracks tocarem em sequência e voltarem ao início
- **Manual do Editor** completo em PT-BR em `/app/SANITY_SETUP.md` (setup, publicar matéria, criar banner, adicionar parceiro, FAQ)
- Backend `server.py` limpo: removidos endpoints admin/articles órfãos que estavam quebrando o serviço (Sanity substitui)

### 25/Mai/2026 (manhã) — Sanity CMS integration ✅
- `/app/frontend/src/sanity/client.js` — Sanity client configurado (anonymous reads para published content)
- `/app/frontend/src/sanity/queries.js` — GROQ queries: all, by path, by section, by slug
- `/app/frontend/src/sanity/articles.js` — Service com normalização + fallback automático para `mockData` quando Sanity vazio
- `EditorialHome.jsx` e `BlogPage.jsx` refatorados para consumir o service
- `.env` (frontend) com `REACT_APP_SANITY_PROJECT_ID`, `REACT_APP_SANITY_DATASET`, `REACT_APP_SANITY_API_VERSION`
- `.env` (backend) com SANITY_PROJECT_ID/DATASET/READ_TOKEN para uso futuro em proxy
- Schema pronto: `/app/sanity-schemas/article.js` (para colar no Studio do usuário)
- Guia em PT-BR: `/app/SANITY_SETUP.md`
- Fix: duplo `import MusicPlayer` em `Header.jsx`

### Sessões anteriores ✅
- Réplica do site com NDA pixel-perfect
- Timeline estilo Facebook na home (sem categoria/data nos cards — só autor + tempo relativo)
- Music player no header com mute + barra de volume vertical, autoplay em loop
- Rotas dinâmicas por categoria/subcategoria
- Sidebar de Parceiros (Make Life + Farma Ponte)
- Shop Hub + Sex Shop + Marketplace + Apostas (UI completa)
- Backend: banners CRUD + likes/comments

## 4. Backlog priorizado

### P1 — Próximas tarefas
- 🔴 **Salvar os `vercel.json` corrigidos no GitHub e redeploy sem cache**; só então a produção deixa o ErrorBoundary e volta ao age-gate
- 🟡 **Restaurar o Studio externo a partir de `/sanity-schemas`** quando necessário; essa restauração é separada do incidente Vercel
- 🔴 **PUBLICAR IMEDIATAMENTE o commit da tela preta e redeploy Vercel**; depois confirmar `#root > *` e ausência de `Configuração Sanity incompleta.` no console de `luxsexiaiii.com`
- 🔴 **Revogar imediatamente os tokens Sanity Editor temporários** usados no bootstrap; nenhum deles é necessário para a leitura pública do site
- 🔴 **Publicar o schema no Sanity Studio existente**: copiar `siteSettings.js`, `structure.js`, atualizar `index.js` e rodar `npx sanity deploy`; o documento já existe no dataset
- 🔴 **Publicar esta correção via Issue + PR** e redeploy Vercel; o singleton Sanity já está publicado, mas o frontend de produção precisa do novo hook/player
- 🔴 **Abrir a Issue de bootstrap e publicar esta mudança por PR** com `Closes #N`; não enviar diretamente à `main`
- 🔴 **Ativar o Ruleset da `main` no GitHub** conforme `.github/BRANCH_PROTECTION.md`, exigindo os cinco checks bloqueantes e revisão CODEOWNERS
- 🔴 **Configurar GitHub Secrets**: `CODECOV_TOKEN`, `SENTRY_AUTH_TOKEN`, `SENTRY_ORG` e `SENTRY_PROJECT`; sem eles, upload Codecov/release Sentry não é executável no GitHub
- 🔴 **Configurar Sentry Dashboard**: retenção 90 dias, RBAC por menor privilégio, IP/PII desabilitados e alertas; essas políticas não são impostas por código
- 🔴 **Adicionar variáveis no Vercel**: `SENTRY_*`, `REACT_APP_SENTRY_*` e `REACT_APP_SOUNDCLOUD_URL` em Production/Preview/Development antes do novo deploy
- 🟡 **Elevar cobertura gradualmente até 80%**: priorizar App/Layout, Header/MusicPlayer, horóscopo e serviços Sanity a cada Issue
- 🔴 **Publicar o commit corrigido no Vercel e validar produção**: confirmar `application/json` em `/api/horoscope/daily?sign=aries&lang=pt`
- 🔴 **Atualizar `MONGO_URL` no Vercel** com a credencial Atlas rotacionada e gerar um novo deployment
- 🟣 **Sanity Studio Setup pelo usuário**: rodar `npm create sanity@latest -- --project 8um1375u`, colar `/app/sanity-schemas/article.js`, liberar CORS no dashboard, publicar primeira matéria
- 🟣 **Stripe checkout** no Marketplace (chaves de teste já no pod)
- 🟣 **Studio deploy** opcional (`npx sanity deploy`) para acesso na nuvem

### P2 — Futuro
- Integração real de Apostas/Bets
- Painel admin de banners (ou via Sanity)
- PortableText renderer para corpo das matérias quando vindas do Sanity (página de leitura individual)
- Migrar `partnerStores` e `marketplaceProducts` para Sanity também

## 5. Endpoints
- `GET /api/horoscope/daily?sign=<id>&lang=<lang>` (leitura diária IA, cache)
- `POST /api/horoscope/personal` (SSE stream, body: name/birthdate/lang/focus)
- `POST /api/posts/{id}/like`
- `POST /api/posts/{id}/unlike`
- `GET /api/posts/{id}/comments`
- `POST /api/posts/{id}/comments`
- `GET /api/banners?slot=<slot>`

## 6. Credenciais
- Sanity Project ID: `8um1375u`
- Dataset: `production`
- Read Token: salvo em `/app/backend/.env` (NÃO exposto no frontend)

## 2026-12-18 — Fundo do destaque + Política
- siteSettings (Sanity): heroBackgroundType (default/image/video), heroBackgroundImage (PNG/JPG), heroBackgroundVideo (MP4/WebM), heroOverlayMode (darken/lighten), heroOverlayIntensity (0-80), heroTextTone (light/dark), heroTextColor (HEX, prioridade).
- Frontend: config/heroStyle.js, hooks/useHeroSettings.js, components/HeroBackground.jsx aplicados só no destaque da home (abaixo do menu).
- Nova editoria Bem Estar → Política (/bem-estar/politica), chip "Política" na barra de filtros; matérias de Política NÃO aparecem no feed "Todos" da home.
- Gates: Biome/Knip verdes, Vitest 12 arquivos / 28 testes.
- Pendente: reimplantar Sanity Studio (novos campos) e republicar o app.

## 2026-12-18 — Fundo por Tema, Fundo Celular, Festas & Ingressos
- siteSettings: grupos Geral / Fundo do destaque / Fundos por tema. `themeBackgrounds[]` (tema, imagem/vídeo desktop, imagem/vídeo celular, camada, tom/cor da fonte). Tema ativo com arte substitui o fundo geral; enfeites continuam por cima. Fundo geral ganhou `heroBackgroundImageMobile`/`heroBackgroundVideoMobile`.
- Festas: schema Sanity `party` (título, slug, data, local, endereço, cidade, flyer, descrição, dress code, limite, ingressos abertos).
- Backend `routers/parties.py`: GET /api/parties, /api/parties/{slug}, /availability; POST /api/parties/{slug}/tickets (nome+email+telefone, 1 por e-mail, limite atômico, rate limit); GET /api/tickets/{code} e /qr.png; Portaria com header X-Door-Code (DOOR_ACCESS_CODE): login, lista, cortesia/VIP (upgrade de ingresso gratuito devolve vaga), reenviar, check-in (anti-duplicado). E-mail Emergent managed (emailer.py/email_guard.py), link/QR usam PUBLIC_SITE_URL.
- Frontend: /vida-noturna/festas, /vida-noturna/festas/:slug, /ingresso/:code (i18n 6 idiomas), /portaria (PT, leitor QR html5-qrcode).
- Preview-only: DEMO_PARTY_ENABLED=true (festa-demo-lux). NUNCA definir no Vercel.
- Produção Vercel precisa: DOOR_ACCESS_CODE, PUBLIC_SITE_URL (domínio), EMERGENT_EMAIL_KEY (gerenciado, existe só no ambiente Emergent → sem ele o e-mail falha mas o ingresso é emitido na tela). api/requirements.txt recebeu qrcode + pillow.
- Testes: iteration_17 backend 25/25, frontend 100%; correções pós-teste: IP real p/ rate limit (anti-spoof XFF), upgrade cortesia, loading da home, input portaria, i18n páginas públicas.
## Backlog
- P0 token Sanity p/ banners; P1 publicar app + `npx sanity deploy`; P1 Agnes compatibilidade; P1 Marketplace Stripe; P2 Bets.

## 2026-12-18 — Planilha de convidados + Política fora dos filtros
- GET /api/door/parties/{slug}/export.csv (X-Door-Code): CSV ; com BOM (abre no Excel), colunas Nome/E-mail/Telefone/Tipo/Status/Emitido/Entrada/Código/E-mail enviado. Botão "Baixar planilha" (door-export-csv) na /portaria.
- Chip "Política" removido da barra de filtros da home; Política segue fora do feed principal, acessível pelo menu Bem Estar → Política.
- Banners "Anuncie aqui": aguardando SANITY_WRITE_TOKEN (solicitado via cartão seguro). Confirmar com o usuário quais arquivos de banner subir (2100×350).

## 2026-12-18 — Banners "Anuncie aqui" publicados no Sanity ✅
- SANITY_WRITE_TOKEN (backend, cartão seguro) válido no projeto 8um1375u.
- 3 artes 2100×350 (violeta, dourado, noite) geradas (fundo IA + tipografia Cormorant/Inter via PIL) e enviadas como assets; docs `editorialBanner-anuncie-aqui-1..3`, priority 10, ativos, em TODAS as 29 editorias/submenus; link vazio (usuário insere no Sanity).
- `sanity-schemas/editorialBanner.js` SECTION_OPTIONS atualizado para os menus atuais (inclui Política, Festas, Shows, Restaurantes, Drinks…).
- Chip "Política" RESTAURADO na barra de filtros da home (a pedido); Política continua fora do feed "Todos".

## 2026-12-18 — Controle de volume da rádio ✅
- MusicPlayer: slider horizontal (`music-volume-slider`, 0–100, passo 5) ao lado do botão mudo; visível sempre que tocando, e no hover/foco quando mudo. Volume salvo em localStorage (`lux-radio-volume`); arrastar para 0 = mudo; subir do 0 tira o mudo e toca. CSS `.lux-volume` (App.css) refeito na horizontal. Verificado: widget recebe setVolume(30), continua tocando; ok em desktop e mobile.
