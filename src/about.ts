import { app, BrowserWindow, shell } from 'electron';

import { checkForUpdatesManually } from './updater';

let aboutWindow: BrowserWindow | null = null;

export const showAboutDialog = (parentWin?: BrowserWindow | null): void => {
  if (aboutWindow && !aboutWindow.isDestroyed()) {
    aboutWindow.focus();
    return;
  }

  const appVersion = app.getVersion();
  const electronVersion = process.versions.electron;
  const chromeVersion = process.versions.chrome;
  const nodeVersion = process.versions.node;
  const v8Version = process.versions.v8;
  const arch = process.arch;

  aboutWindow = new BrowserWindow({
    width: 490,
    height: 610,
    resizable: false,
    maximizable: false,
    minimizable: false,
    fullscreenable: false,
    show: false,
    parent: parentWin && !parentWin.isDestroyed() ? parentWin : undefined,
    modal: Boolean(parentWin && !parentWin.isDestroyed()),
    title: 'Sobre o YouTube Music',
    backgroundColor: '#0c0c0e',
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Sobre o YouTube Music</title>
  <style>
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      user-select: none;
    }
    body {
      background: radial-gradient(circle at 50% -10%, #291015 0%, #0c0c0e 65%);
      color: #e5e5e5;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      padding: 24px;
      display: flex;
      flex-direction: column;
      align-items: center;
      min-height: 100vh;
      overflow-y: auto;
    }
    .header {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      margin-bottom: 20px;
    }
    .logo-container {
      position: relative;
      width: 76px;
      height: 76px;
      margin-bottom: 12px;
    }
    .logo-glow {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      border-radius: 50%;
      background: #ff0033;
      filter: blur(18px);
      opacity: 0.45;
      animation: pulse 3s infinite alternate ease-in-out;
    }
    .logo-svg {
      position: relative;
      width: 100%;
      height: 100%;
      filter: drop-shadow(0 4px 8px rgba(0,0,0,0.4));
    }
    @keyframes pulse {
      0% { opacity: 0.3; transform: scale(0.95); }
      100% { opacity: 0.55; transform: scale(1.05); }
    }
    h1 {
      font-size: 22px;
      font-weight: 700;
      color: #ffffff;
      letter-spacing: -0.3px;
      margin-bottom: 4px;
    }
    .version-tag {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: rgba(255, 0, 51, 0.12);
      border: 1px solid rgba(255, 0, 51, 0.28);
      color: #ff4b6b;
      font-size: 11px;
      font-weight: 600;
      padding: 3px 10px;
      border-radius: 20px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }
    .author-card {
      width: 100%;
      background: linear-gradient(135deg, rgba(255, 0, 51, 0.12) 0%, rgba(255, 80, 40, 0.05) 100%);
      border: 1px solid rgba(255, 0, 51, 0.22);
      border-radius: 12px;
      padding: 14px 16px;
      text-align: center;
      margin-bottom: 16px;
      backdrop-filter: blur(10px);
    }
    .author-highlight {
      font-size: 14px;
      font-weight: 600;
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      margin-bottom: 4px;
    }
    .author-name {
      color: #ff3355;
      font-weight: 700;
    }
    .author-desc {
      font-size: 12px;
      color: #9a9a9f;
      line-height: 1.4;
    }
    .specs-card {
      width: 100%;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.07);
      border-radius: 12px;
      padding: 12px 16px;
      margin-bottom: 16px;
    }
    .specs-title {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.6px;
      color: #66666e;
      font-weight: 700;
      margin-bottom: 8px;
    }
    .specs-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px 16px;
      font-size: 12px;
    }
    .spec-item {
      display: flex;
      justify-content: space-between;
      color: #7d7d85;
    }
    .spec-value {
      color: #d1d1d6;
      font-weight: 500;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 11px;
    }
    .features-list {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      width: 100%;
      margin-bottom: 20px;
      justify-content: center;
    }
    .feature-chip {
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 6px;
      padding: 4px 8px;
      font-size: 11px;
      color: #b0b0b8;
    }
    .actions {
      display: flex;
      gap: 10px;
      width: 100%;
      margin-top: auto;
    }
    .btn {
      flex: 1;
      padding: 10px 14px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      text-decoration: none;
      text-align: center;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      cursor: pointer;
      transition: all 0.18s ease-in-out;
    }
    .btn-primary {
      background: #ff0033;
      color: #ffffff;
      border: none;
      box-shadow: 0 2px 8px rgba(255, 0, 51, 0.35);
    }
    .btn-primary:hover {
      background: #e6002e;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(255, 0, 51, 0.45);
    }
    .btn-secondary {
      background: rgba(255, 255, 255, 0.06);
      color: #e0e0e5;
      border: 1px solid rgba(255, 255, 255, 0.12);
    }
    .btn-secondary:hover {
      background: rgba(255, 255, 255, 0.1);
      transform: translateY(-1px);
    }
    .footer {
      margin-top: 14px;
      font-size: 11px;
      color: #55555c;
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo-container">
      <div class="logo-glow"></div>
      <svg class="logo-svg" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
        <circle cx="512" cy="512" r="512" fill="#FF0000"/>
        <circle cx="512" cy="512" r="332" fill="none" stroke="#FFFFFF" stroke-width="48"/>
        <polygon points="436,368 668,512 436,656" fill="#FFFFFF"/>
      </svg>
    </div>
    <h1>YouTube Music</h1>
    <div class="version-tag">v${appVersion} • x64</div>
  </div>

  <div class="author-card">
    <div class="author-highlight">
      <span>Baseado em <span class="author-name">pear-desktop</span> (th-ch &amp; contributors)</span>
    </div>
    <div class="author-desc">
      Fork customizado por Christopher Rissardi com otimizações de desempenho, bloqueio de anúncios (uBlock Origin) e plugins nativos.
    </div>
  </div>

  <div class="specs-card">
    <div class="specs-title">Especificações do Ambiente</div>
    <div class="specs-grid">
      <div class="spec-item"><span>Electron:</span><span class="spec-value">${electronVersion}</span></div>
      <div class="spec-item"><span>Chromium:</span><span class="spec-value">${chromeVersion}</span></div>
      <div class="spec-item"><span>Node.js:</span><span class="spec-value">${nodeVersion}</span></div>
      <div class="spec-item"><span>V8:</span><span class="spec-value">${v8Version}</span></div>
      <div class="spec-item"><span>Arquitetura:</span><span class="spec-value">${arch}</span></div>
      <div class="spec-item"><span>Plataforma:</span><span class="spec-value">Windows</span></div>
    </div>
  </div>

  <div class="features-list">
    <span class="feature-chip">🛡️ Adblock Nativo</span>
    <span class="feature-chip">⚡ 0ms Album Colors</span>
    <span class="feature-chip">🎤 Letras Sincronizadas</span>
    <span class="feature-chip">🎮 Discord Presence</span>
    <span class="feature-chip">🔋 Power Throttling</span>
    <span class="feature-chip">⏱️ Sleep Timer</span>
  </div>

  <div class="actions">
    <a href="https://github.com/christopherrissardi/youtube-music" class="btn btn-secondary">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
      </svg>
      GitHub
    </a>
    <a href="action:check-update" class="btn btn-primary">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
      </svg>
      Atualizações
    </a>
    <a href="action:close" class="btn btn-secondary" style="flex: 0 0 80px;">Fechar</a>
  </div>

  <div class="footer">
    Distribuído sob licença MIT • Upstream: <a href="https://github.com/pear-devs/pear-desktop" style="color: #8a8a95; text-decoration: underline;">pear-desktop</a> • YouTube é marca registrada da Google LLC
  </div>

  <script>
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        window.location.href = 'action:close';
      }
    });
  </script>
</body>
</html>`;

  aboutWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);

  aboutWindow.webContents.on('will-navigate', (event, url) => {
    event.preventDefault();
    if (url === 'action:close') {
      aboutWindow?.close();
    } else if (url === 'action:check-update') {
      checkForUpdatesManually(aboutWindow);
    } else if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url);
    }
  });

  aboutWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  aboutWindow.once('ready-to-show', () => {
    aboutWindow?.show();
  });

  aboutWindow.on('closed', () => {
    aboutWindow = null;
  });
};
