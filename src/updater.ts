import { app, type BrowserWindow, dialog, shell } from 'electron';
import is from 'electron-is';
import electronUpdater from 'electron-updater';

import { t } from '@/i18n';

import * as config from './config';

const { autoUpdater } = electronUpdater;
autoUpdater.autoDownload = false;

let manualCheck = false;

function configureFeedURL() {
  autoUpdater.setFeedURL({
    provider: 'github',
    owner: 'christopherrissardi',
    repo: 'youtube-music',
  });
}

function showBox(
  parent: BrowserWindow | null | undefined,
  options: Electron.MessageBoxOptions,
) {
  return parent && !parent.isDestroyed()
    ? dialog.showMessageBox(parent, options)
    : dialog.showMessageBox(options);
}

export const setUpAutoUpdater = (mainWindow: BrowserWindow | null) => {
  configureFeedURL();

  autoUpdater.on('update-available', (info) => {
    manualCheck = false;
    const downloadLink =
      'https://github.com/christopherrissardi/youtube-music/releases/latest';
    const dialogOptions: Electron.MessageBoxOptions = {
      type: 'info',
      buttons: [
        t('main.dialog.update-available.buttons.ok'),
        t('main.dialog.update-available.buttons.download'),
        t('main.dialog.update-available.buttons.disable'),
      ],
      title: t('main.dialog.update-available.title'),
      message: `${t('main.dialog.update-available.message')} (v${info.version})`,
      detail: t('main.dialog.update-available.detail', { downloadLink }),
      defaultId: 1,
      cancelId: 0,
    };

    showBox(mainWindow, dialogOptions).then((dialogOutput) => {
      switch (dialogOutput.response) {
        case 1:
          shell.openExternal(downloadLink);
          break;
        case 2:
          config.set('options.autoUpdates', false);
          break;
        default:
          break;
      }
    });
  });

  autoUpdater.on('update-not-available', () => {
    if (manualCheck) {
      manualCheck = false;
      showBox(mainWindow, {
        type: 'info',
        title: 'YouTube Music - Atualizações',
        message: 'Você já está usando a versão mais recente.',
        detail: `Versão instalada: v${app.getVersion()}`,
        buttons: ['OK'],
      });
    }
  });

  autoUpdater.on('error', (err) => {
    if (manualCheck) {
      manualCheck = false;
      const errMsg = err instanceof Error ? err.message : String(err);
      const detailMsg = `${errMsg}\n\nVocê também pode checar lançamentos em:\nhttps://github.com/christopherrissardi/youtube-music/releases`;

      showBox(mainWindow, {
        type: 'warning',
        title: 'Verificação de Atualização',
        message: 'Não foi possível verificar atualizações no momento.',
        detail: detailMsg,
        buttons: ['OK'],
      });
    }
  });

  // Background check on startup
  if (!is.dev() && config.get('options.autoUpdates')) {
    setTimeout(() => {
      manualCheck = false;
      configureFeedURL();
      autoUpdater.checkForUpdatesAndNotify().catch(() => {});
    }, 3000);
  }
};

export const checkForUpdatesManually = (parentWin?: BrowserWindow | null) => {
  manualCheck = true;
  configureFeedURL();
  autoUpdater.checkForUpdatesAndNotify().catch((err: unknown) => {
    manualCheck = false;
    const errMsg = err instanceof Error ? err.message : String(err);
    showBox(parentWin, {
      type: 'warning',
      title: 'Verificação de Atualização',
      message: 'Não foi possível conectar ao serviço de atualizações.',
      detail: `${errMsg}\n\nConsulte:\nhttps://github.com/christopherrissardi/youtube-music/releases`,
      buttons: ['OK'],
    });
  });
};
