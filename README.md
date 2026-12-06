# PrintForge Studio

Chaveiros personalizados com a marca da sua empresa e chip **NFC**: o cliente encosta o celular no chaveiro e abre o WhatsApp, o Instagram, o cardápio ou o site da empresa.

- **Instagram:** [@printforge01](https://instagram.com/printforge01)
- **WhatsApp:** +55 61 9819-3878
- **E-mail:** printforge01@gmail.com

Este repositório tem duas partes:

| Pasta | O que é | Onde roda |
|---|---|---|
| [`docs/`](docs/) | Página de captação de clientes (site estático) | GitHub Pages |
| [`backend/`](backend/) | Assistente comercial para WhatsApp (API oficial da Meta) e painel de leads | Cloudflare Workers + D1 + KV |

---

## Site (`docs/`)

Uma página só, sem build: HTML, CSS e JavaScript em `index.html`, mais o vídeo dublado e as imagens dos chaveiros.

- Calculadora de orçamento: de 50 a 149 unidades, R$ 14,50 cada; a partir de 150, R$ 12,00 cada (personalização e NFC inclusos).
- Botões de "Pedir orçamento" que abrem o WhatsApp com a mensagem pronta.
- Vídeo com botão "Ativar som".

### Publicar no GitHub Pages
1. **Settings → Pages**
2. **Source:** *Deploy from a branch*
3. **Branch:** `main` e pasta **`/docs`** → **Save**

Em alguns minutos o site fica no ar em `https://<seu-usuario>.github.io/<nome-do-repositorio>/`.

### Editar
- Textos e preços: edite `docs/index.html`.
- Número do WhatsApp: procure `556198193878` em `docs/index.html`.
- Vídeo: troque `docs/printforge-video.mp4`, com o mesmo nome. Mantenha abaixo de uns 10 MB para carregar rápido no celular.

---

## Assistente comercial (`backend/`)

Um Cloudflare Worker em arquivo único que:

- recebe mensagens pelo **webhook oficial** do WhatsApp Cloud API, com assinatura HMAC verificada;
- responde automaticamente com saudação, vídeo de exemplo, orçamento por quantidade, prazo e pagamento, e passa para atendimento humano ("falar com o Gabriel");
- respeita **opt-in**, pedidos de parar ("sair", "parar"), a **janela de 24 h** e o uso de **templates** aprovados;
- tem um **painel protegido por senha** para acompanhar leads e conversas, pausar ou assumir atendimentos e enviar mensagens manuais;
- tem envio idempotente: uma mensagem com resultado incerto nunca é reenviada sozinha.

Também aceita a **360dialog** como provedor (modo Coexistência) se o segredo `D360_API_KEY` estiver definido.

### Estrutura
```
backend/
  src/core.mjs      regras de atendimento, orçamento, banco e envio
  src/worker.mjs    rotas: /webhook, /privacidade, painel e /api/*
  src/panel.html    painel de leads
  src/login.html    tela de login
  src/seed.json     lista inicial de leads (vazia neste repositório)
  build.py          junta tudo em dist/worker.js
  wrangler.toml     configuração opcional para o wrangler
```

### Gerar e implantar
```bash
cd backend
python3 build.py              # gera dist/worker.js
npx wrangler deploy           # ou cole dist/worker.js no editor do Cloudflare
```

**Bindings:** `DB` (D1) e `FILES` (KV). `BUCKET` (R2) é opcional.
**Cron:** `* * * * *`

**Segredos** (Cloudflare → Worker → Settings → Variables and Secrets):

| Nome | Para quê |
|---|---|
| `PANEL_PASSWORD` | senha do painel |
| `META_ACCESS_TOKEN` | token permanente de usuário do sistema (Meta) |
| `META_APP_SECRET` | chave secreta do app (valida a assinatura do webhook) |
| `META_VERIFY_TOKEN` | texto combinado para verificar o webhook |
| `D360_API_KEY` | opcional: chave da 360dialog |

> Nunca coloque tokens ou senhas no código nem no repositório: use sempre os segredos do Cloudflare.

### Webhook da Meta
- **URL:** `https://<seu-worker>.workers.dev/webhook`
- **Verify token:** o mesmo valor de `META_VERIFY_TOKEN`
- **Campo:** `messages`
- Inscreva o app na conta do WhatsApp: `POST /{WABA_ID}/subscribed_apps`.

### Situação atual
- Site: pronto para publicar.
- Assistente: funcionando de ponta a ponta com o número de teste da Meta. O número comercial ainda aguarda a verificação por código da Meta. Enquanto isso, o atendimento usa as automações do próprio WhatsApp Business (saudação, ausência e respostas rápidas).

---

## Privacidade
A política de privacidade e a página de exclusão de dados (LGPD) ficam no Worker, em `/privacidade` e `/exclusao-de-dados`.

© 2026 PrintForge Studio – Gabriel de Almeida Rocha
