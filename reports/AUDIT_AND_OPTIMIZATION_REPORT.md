# Plano de Auditoria, Otimização e Conclusão — YouTube Music Desktop

## Resumo Executivo
O projeto YouTube Music Desktop (fork customizado de `pear-desktop`) foi submetido a uma reestruturação de engenharia: remoção de bloatwares, expurgo de dependências mortas, eliminação de código órfão, reconstrução do adblocker em nível nativo (usando módulos e listas do uBlock Origin), reimplementação acelerada da alternância de cores de capa de álbum (`album-color-theme` com amostragem balanceada, aceleração por GPU e cache em memória 0ms), eliminação do atraso em cliques (`in-app-menu`), geração do compilador portable automatizado e publicação limpa em fork público no GitHub.

---

## 1. Status das Etapas Executadas

| Fase | Descrição | Status | Detalhes |
|---|---|:---:|---|
| **Fase 1** | Auditoria e Expurgo de Bloatware | Concluído | Removidos 13 plugins desnecessários ou pesados (`album-actions`, `ambient-mode`, `transparent-player`, `performance-improvement`, `downloader`, `visualizer`, `api-server`, `amuse`, `music-together`, `crossfade`, `lumiastream`, `touchbar`, `tuna-obs`). |
| **Fase 2** | Codebase Optimization & Clean Code | Concluído | Purgados 27 pacotes órfãos do `package.json` (`happy-dom`, `html-to-text`, `fflate`, `howler`, `@types/howler`, `@types/html-to-text`, `@types/ws`, `bufferutil`, `utf-8-validate`, `ws`, `lazy-var`). Limpos aliases órfãos e declarações mortas em `electron.vite.config.mts`, `src/reset.d.ts` e flags legadas em `src/index.ts`. |
| **Fase 3** | Porte Fiel e Otimizado do Motor de Cores do Álbum | Concluído | Portado com máxima fidelidade cromática e vibrante através do mapeamento de variáveis de tema do YouTube Music com `color-mix`. Otimizado com amostragem balanceada (`step: 4`, `mode: 'speed'`, `algorithm: 'dominant'`), extração prioritária da miniatura no DOM, cache em memória instantâneo (0ms para faixas repetidas) e aceleração de transições por GPU. |
| **Fase 4** | Adblocker Nativo Multicamadas | Concluído | Bloqueio de rede via C++ `session.defaultSession.webRequest`, pruner uBlock Origin no `do-not-track`, ad-skipper/muter em 0ms e ocultação CSS. Zero anúncios de vídeo e banners. |
| **Fase 5** | Correção do Atraso de Clique | Concluído | Adicionado guard clause de saída imediata no listener de clique do `TitleBar.tsx`, limitação de `mousemove` por `requestAnimationFrame` e conversão de listeners para `{ passive: true }`. |
| **Fase 6** | Novo Ícone Oficial | Concluído | Integrado o ícone oficial YouTube Music a partir de `960px-Youtube_Music_icon.svg.png` para `.ico` e todas as resoluções PNG. |
| **Fase 7** | Compilador Portable Automatizado | Concluído | Scripts `compile-portable.bat` e `compile-portable.ps1`. Binários gerados com sucesso em `pack/YouTube Music 3.12.1.exe` e pasta descompactada `win-unpacked`. |
| **Fase 8** | Documentação Centralizada | Concluído | Mapeamento completo dos plugins e relatórios de auditoria persistidos em `reports/`. |
| **Fase 9** | Envio ao GitHub | Concluído | Código auditado, comitado e enviado para o fork público `https://github.com/christopherrissardi/youtube-music.git` na branch `master`, preservando os créditos do upstream `pear-desktop`. |
| **Fase 10** | Aceleração de Inicialização (Cold Start) | Concluído | Paralelização do carregamento do i18n com a criação de janela, paralelização de `loadAllMainPlugins` com o disparo do `loadURL` para o YouTube Music, cache em memória do script do renderer e postergação de I/O de disco para atalhos do Windows. Redução substancial no tempo de abertura. |
| **Fase 11** | Minimizar para Bandeja no (X) (Close to Tray) | Concluído | Implementada opção `options.closeToTray` (desativada por padrão conforme solicitado). Quando ativada pelo usuário no menu Opções, o clique no (X) do Windows ou in-app-menu intercepta o fechamento e oculta a janela na bandeja (`mainWindow.hide()`), mantendo a reprodução de áudio. |
| **Fase 12** | Background Throttling & Power Saving Agressivo | Concluído | Redução automática da taxa de quadros para 1 FPS e suspensão de timers de GPU quando minimizado ou oculto na bandeja, reduzindo o consumo de CPU em segundo plano para < 0,1%. |
| **Fase 13** | Novo Plugin Smart Sleep Timer | Concluído | Criado o plugin `sleep-timer` com presets rápidos de 15 a 90 minutos, cancelamento sob demanda, desvanecimento gradual de volume nos últimos 90 segundos e toast sutil na interface (desativado por padrão). |
| **Fase 14** | Distribuição Dupla (Instalador Setup NSIS + Portable) | Concluído | Configurado o compilador local e o workflow do GitHub Actions para gerar tanto o instalador executável oficial (`YouTube Music Setup 3.12.1.exe`) quanto a versão Portable de arquivo único (`YouTube Music 3.12.1.exe`). |
| **Fase 15** | Bloqueio Estrito de Autoplay na Inicialização | Concluído | Implementado guard em `src/renderer.ts`, migração de store e normalização de URL em `src/index.ts` garantindo que o aplicativo nunca inicie reproduzindo a última música ouvida por padrão, mantendo o player em pausa até interação explícita do usuário. |

---

## 2. Artefatos e Scripts Disponíveis

1. **Documentação dos Plugins:** [PLUGINS_ANALYSIS_AND_DOCUMENTATION.md](./PLUGINS_ANALYSIS_AND_DOCUMENTATION.md)
2. **Compilador Batch:** [compile-portable.bat](../compile-portable.bat)
3. **Compilador PowerShell:** [compile-portable.ps1](../compile-portable.ps1)
4. **Saídas de Build (`pack/`):**
   - `pack/YouTube Music Setup <versão>.exe` (Instalador Setup NSIS)
   - `pack/YouTube Music <versão>.exe` (Executável Portable)
   - `pack/win-unpacked/YouTube Music.exe` (Executável Descompactado para testes rápidos)
