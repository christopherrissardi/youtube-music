# AGENTS.md — Guia Constitucional de Desenvolvimento para Agentes de IA

> **Projeto:** YouTube Music Desktop (Fork customizado de [pear-desktop](https://github.com/pear-devs/pear-desktop) por `th-ch` e contribuidores)  
> **Repositório:** [https://github.com/christopherrissardi/youtube-music.git](https://github.com/christopherrissardi/youtube-music.git)  
> **Branch Principal:** `master`  
> **Finalidade deste Documento:** Instruções normativas e regras estritas de engenharia para qualquer Agente de IA (Antigravity, Claude, Codex, Cursor, etc.) que atue na manutenção, correção de bugs, otimização de performance e criação de releases deste software.

---

## 1. 🏛️ Princípios Fundamentais e Arquitetura

O **YouTube Music Desktop** é um cliente desktop não-oficial de alta performance baseado em Electron, projetado para ser leve, ultra-rápido, esteticamente polido, livre de telemetria e com bloqueador nativo de anúncios embutido.

### 1.1. Estrutura de Diretórios
```text
youtube-music/
├── assets/                  # Ícones oficiais do YT Music (tray, app icon, win .ico, mac svg)
│   ├── generated/icons/     # Multi-resoluções (png 16-1024, win icon.ico, mac icon)
│   ├── tray.png             # Ícone principal da bandeja do sistema (144x144)
│   ├── tray-paused.png      # Ícone da bandeja pausado
│   ├── tray-white.png       # Ícone da bandeja monocromático claro
│   └── icon.ico             # Ícone do executável Windows
├── src/
│   ├── config/              # Gerenciamento de configurações e migrações (defaults.ts, store.ts)
│   ├── i18n/                # Internacionalização (en.json, pt-BR.json)
│   ├── loader/              # Carregadores de plugins (main, menu, preload, renderer)
│   ├── plugins/             # Diretório modular de plugins funcionais
│   ├── providers/           # Provedores de sistema (song-info, song-controls, app-controls)
│   ├── main/                # Ponto de entrada do processo Electron (src/index.ts)
│   ├── menu.ts              # Menus nativos e in-app (Opções, Visualizar, etc.)
│   ├── tray.ts              # Configuração e eventos da bandeja do sistema
│   └── renderer.ts          # Injeção e interceptores na interface web do YouTube Music
├── pack/                    # Diretório de saída dos binários compilados (ignorado no git)
├── reports/                 # Documentações técnicas e auditorias locais (fonte da verdade)
├── uBlock/                  # Módulos auxiliares de listas e regras de bloqueio
├── .github/workflows/       # CI/CD: build.yml para automação de releases no GitHub
├── electron-builder.yml     # Configuração de empacotamento NSIS e Portable
├── package.json             # Dependências e scripts de automação
└── compile-portable.ps1     # Script oficial de compilação dual (Setup + Portable)
```

---

## 2. ⚡ Regras Constitucionais de Performance (Invioláveis)

Qualquer alteração no código deve **obrigatoriamente preservar ou melhorar** as seguintes garantias de desempenho:

1. **Anti-Bloatware Rigoroso**:
   - É terminantemente **proibido** instalar pacotes pesados de decodificação na thread do renderer (como `@ffmpeg.wasm`), servidores locais desnecessários ou bibliotecas de visualização em Canvas que rodem em 60 FPS contínuos consumindo GPU.
   - Plugins devem ser puramente orientados a eventos (event-driven), nunca utilizando `setInterval` ou `requestAnimationFrame` sem throttling estrito.

2. **Aceleração na Inicialização (Cold Start)**:
   - O carregamento de traduções (`loadI18n`) e plugins de main (`loadAllMainPlugins`) deve ocorrer em **paralelo** com a criação da janela e o disparo de `win.webContents.loadURL()`.
   - I/O síncrono de disco para atalhos do Windows deve ser postergado para segundo plano.

3. **Background Throttling & Power Saving Agressivo**:
   - Quando a janela for minimizada ou enviada para a bandeja (`mainWindow.on('minimize')` ou `mainWindow.on('hide')`), o frame rate do Electron DEVE ser reduzido para **1 FPS** e timers de background ativados.
   - Ao restaurar a janela (`restore` ou `show`), o frame rate retorna a **60 FPS**.

4. **Motor de Cores da Capa (`album-color-theme`)**:
   - **Cache em Memória de 0ms**: URLs de thumbnails já processadas devem retornar cores instantaneamente do cache Map em memória.
   - **Amostragem Rápida (`step: 4`)**: Nunca escanear 100% dos pixels da imagem. Usar amostragem pontual acelerada.
   - **GPU Transitions**: Transições de cor devem usar propriedades aceleradas por hardware com `will-change: background-color`.

5. **Bloqueio de Autoplay na Inicialização (`Autoplay Lock`)**:
   - O aplicativo **JAMAIS** deve iniciar tocando a última música ouvida por padrão.
   - `options.resumeOnStart` deve vir **`false`** por padrão.
   - Se `resumeOnStart` estiver desativado, o Electron deve carregar estritamente a página inicial (`https://music.youtube.com`), e o renderer (`src/renderer.ts`) deve interceptar o elemento `<video>` mantendo-o pausado até que o usuário execute uma ação explícita (clique ou tecla).

---

## 3. 🎯 Padrões de Ícones e Identidade Visual (Icon Hygiene)

1. **Logotipo Oficial**:
   - Todos os ícones do aplicativo devem respeitar estritamente o logotipo oficial do YouTube Music (círculo vermelho `#FF0000`, anel branco concêntrico e triângulo de play centralizado).
   - O ícone base de alta resolução reside em `960px-Youtube_Music_icon.svg.png`.
2. **Arquivos Obrigatórios**:
   - `assets/tray.png` (144x144, colorido nítido).
   - `assets/tray-paused.png` (144x144, com indicador visual de pausa).
   - `assets/tray-white.png` e `assets/tray-paused-white.png` (monocromáticos claros para temas escuros).
   - `assets/generated/icons/win/icon.ico` (container multi-resolução de 16px a 256px).
   - `assets/icon.png` e `assets/icon.svg`.

---

## 4. 🧩 Diretrizes de Plugins

### 4.1. Plugins Ativados por Padrão (Essenciais)
- **`do-not-track`**: Bloqueador nativo de anúncios (C++ `webRequest` + regras uBlock) e remoção de telemetria do Google.
- **`discord`**: Discord Rich Presence integrado via IPC local. **Regra de ouro:** Deve rodar silenciosamente e capturar erros caso o Discord não esteja aberto na máquina, sem congelar ou lançar diálogos de erro.
- **`unobtrusive-player`**: Fecha a tela cheia do player ao clicar no fundo da página, mantendo a navegação limpa.
- **`navigation`**: Botões de histórico (voltar e avançar) no cabeçalho.
- **`in-app-menu`**: Barra de título e menus customizados integrados à janela no Windows.
- **`synced-lyrics`**: Letras sincronizadas em tempo real estilo karaokê.
- **`album-color-theme`**: Alternância de cores vibrante da capa do álbum com cache de 0ms.

### 4.2. Plugins Opcionais (Desativados por Padrão)
- **`sleep-timer`**: Temporizador de sono inteligente com desvanecimento gradual de volume nos últimos 90 segundos. Fica disponível no menu para ativação sob demanda.
- Plugins de DSP (`equalizer`, `skip-silences`) e automações de fila (`disable-autoplay`, `skip-disliked-songs`).

---

## 5. 🔄 Fluxo de Correção de Bugs e Auto-Sync para o GitHub

Sempre que um agente de IA for acionado para resolver um bug ou aplicar melhorias:

### Passo 1: Diagnóstico de Causa-Raiz
- Identificar a causa real do problema inspecionando arquivos e logs. Não aplicar remendos cegos (*make-it-work*).

### Passo 2: Edição Cirúrgica
- Fazer alterações pontuais mantendo convenções de TypeScript e internacionalização (se houver texto na interface, atualizar `en.json` e `pt-BR.json`).

### Passo 3: Validação Obrigatória Pré-Commit
O agente DEVE validar o código antes de qualquer commit rodando:
```powershell
pnpm tsc -p tsconfig.json --noEmit
pnpm electron-vite build
```
*Se houver erro de tipagem ou de build, corrija-o imediatamente antes de prosseguir.*

### Passo 4: Auto-Commit Semântico
Realizar o commit seguindo a convenção do projeto:
```powershell
git add -A
git commit -m "fix(escopo): descrição concisa da correção"
```
Prefixos aceitos: `fix:`, `feat:`, `perf:`, `refactor:`, `docs:`, `chore:`.

### Passo 5: Envio Automático ao GitHub
Enviar as alterações imediatamente para a branch principal:
```powershell
git push origin master
```

---

## 6. 📦 Regras para Criação de Releases e Distribuição

O projeto suporta **dupla distribuição** para o usuário final:
1. **Instalador Oficial Setup (`nsis`)**: Cria atalhos na Área de Trabalho e Menu Iniciar, suporta atualização automática e desinstalação no Painel de Controle do Windows.
2. **Executável Portable (`portable`)**: Arquivo único sem instalação, que roda diretamente de qualquer pasta ou pendrive.

### 6.1. Compilação Local dos Executáveis
Para compilar localmente ambas as versões prontas para distribuição:
```powershell
powershell -ExecutionPolicy Bypass -File compile-portable.ps1
```
*Saídas geradas em `pack/`:*
- `pack/YouTube Music Setup <versão>.exe`
- `pack/YouTube Music <versão>.exe`
- `pack/win-unpacked/YouTube Music.exe`

### 6.2. Automação via CI/CD no GitHub (GitHub Actions)
- O workflow `.github/workflows/build.yml` está configurado para o repositório `christopherrissardi/youtube-music`.
- Sempre que houver um `git push origin master` ou uma tag `v*`, o GitHub Actions:
  1. Instala as dependências e roda `pnpm build`.
  2. Executa `pnpm electron-builder --win portable nsis -p always`.
  3. Publica automaticamente uma nova **Release** no GitHub contendo o Setup `.exe` e o Portable `.exe`.
- A aplicação utiliza `electron-updater` em `src/index.ts`, checando `https://github.com/christopherrissardi/youtube-music/releases/latest` ao iniciar e avisando os amigos e usuários quando uma nova versão for publicada.

---

## 7. 🛡️ Gestão e Localização de Relatórios (Isolamento Inviolável)

1. **Proibição de `.gemini/`**: É estritamente proibido salvar relatórios de auditoria, benchmarks ou documentações do projeto na pasta `.gemini/antigravity-cli/brain/*`.
2. **Destino Obrigatório**: Toda documentação, relatório de otimização ou guia do projeto DEVE ser persistido na pasta:
   `reports/` (dentro da raiz de `youtube-music`).
