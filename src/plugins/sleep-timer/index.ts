import { t } from '@/i18n';
import { createPlugin } from '@/utils';

import type { MusicPlayer } from '@/types/music-player';

export type SleepTimerConfig = {
  enabled: boolean;
  minutes: number;
  enableFadeOut: boolean;
  targetTimestamp?: number;
};

export default createPlugin({
  name: () => t('plugins.sleep-timer.name'),
  description: () => t('plugins.sleep-timer.description'),
  restartNeeded: false,
  config: {
    enabled: false,
    minutes: 30,
    enableFadeOut: true,
    targetTimestamp: 0,
  } satisfies SleepTimerConfig as SleepTimerConfig,
  menu: async ({ getConfig, setConfig }) => {
    const config = await getConfig();
    const times = [15, 30, 45, 60, 90];
    const isRunning = Boolean(
      config.targetTimestamp && config.targetTimestamp > Date.now(),
    );

    return [
      {
        label: isRunning
          ? `⏱️ Temporizador ativo (~${Math.ceil((config.targetTimestamp! - Date.now()) / 60000)}m)`
          : '⏱️ Definir Temporizador de Sono...',
        submenu: [
          ...times.map((mins) => ({
            label: `${mins} minutos`,
            type: 'normal' as const,
            async click() {
              await setConfig({
                minutes: mins,
                targetTimestamp: Date.now() + mins * 60 * 1000,
              });
            },
          })),
          { type: 'separator' as const },
          {
            label: 'Cancelar temporizador',
            enabled: isRunning,
            async click() {
              await setConfig({ targetTimestamp: 0 });
            },
          },
        ],
      },
      {
        label: 'Desvanecimento suave nos últimos 90s (Fade-out)',
        type: 'checkbox' as const,
        checked: config.enableFadeOut,
        async click(item) {
          await setConfig({ enableFadeOut: item.checked });
        },
      },
    ];
  },
  renderer: {
    playerApi: null as MusicPlayer | null,
    timerInterval: null as NodeJS.Timeout | null,
    initialVolume: 100,
    isFading: false,

    start() {},
    stop() {
      if (this.timerInterval) {
        clearInterval(this.timerInterval);
        this.timerInterval = null;
      }
      if (this.isFading && this.playerApi) {
        this.playerApi.setVolume?.(this.initialVolume);
        this.isFading = false;
      }
    },

    onPlayerApiReady(api, { getConfig, setConfig }) {
      this.playerApi = api;
      this.initialVolume = api.getVolume?.() ?? 100;

      if (this.timerInterval) {
        clearInterval(this.timerInterval);
        this.timerInterval = null;
      }

      this.timerInterval = setInterval(async () => {
        const cfg = await getConfig();
        if (!cfg.targetTimestamp || cfg.targetTimestamp <= 0) {
          if (this.isFading && this.playerApi) {
            this.playerApi.setVolume?.(this.initialVolume);
            this.isFading = false;
          }
          return;
        }

        const remainingMs = cfg.targetTimestamp - Date.now();
        if (remainingMs <= 0) {
          this.playerApi?.pauseVideo?.();
          if (this.isFading) {
            this.playerApi?.setVolume?.(this.initialVolume);
            this.isFading = false;
          }
          await setConfig({ targetTimestamp: 0 });
          this.showToast('Temporizador de Sono: música pausada');
          return;
        }

        // Smooth volume fade-out during the final 90 seconds
        if (cfg.enableFadeOut && remainingMs <= 90_000) {
          if (!this.isFading) {
            this.initialVolume = this.playerApi?.getVolume?.() ?? 100;
            this.isFading = true;
          }
          const ratio = Math.max(0, remainingMs / 90_000);
          const targetVol = Math.round(this.initialVolume * ratio);
          this.playerApi?.setVolume?.(targetVol);
        }
      }, 1000);
    },

    onConfigChange(newConfig: SleepTimerConfig) {
      if (this.playerApi) {
        if (newConfig.targetTimestamp && newConfig.targetTimestamp > Date.now()) {
          const mins = Math.max(
            1,
            Math.round((newConfig.targetTimestamp - Date.now()) / 60000),
          );
          this.showToast(
            `Temporizador ativo: ${mins} min${newConfig.enableFadeOut ? ' (com fade-out suave)' : ''}`,
          );
        } else if (!newConfig.targetTimestamp || newConfig.targetTimestamp <= 0) {
          if (this.isFading) {
            this.playerApi.setVolume?.(this.initialVolume);
            this.isFading = false;
          }
        }
      }
    },

    showToast(message: string) {
      try {
        const existing = document.getElementById('sleep-timer-toast');
        if (existing) existing.remove();

        const toast = document.createElement('div');
        toast.id = 'sleep-timer-toast';
        toast.textContent = message;
        toast.style.cssText = `
          position: fixed;
          bottom: 88px;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(24, 24, 24, 0.94);
          color: #ffffff;
          padding: 10px 22px;
          border-radius: 9999px;
          font-family: inherit;
          font-size: 13px;
          font-weight: 500;
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.5);
          border: 1px solid rgba(255, 255, 255, 0.16);
          z-index: 999999;
          pointer-events: none;
          transition: opacity 300ms ease, transform 300ms ease;
          letter-spacing: 0.2px;
        `;
        document.body.appendChild(toast);
        setTimeout(() => {
          toast.style.opacity = '0';
          toast.style.transform = 'translateX(-50%) translateY(8px)';
          setTimeout(() => toast.remove(), 350);
        }, 2800);
      } catch {
        // Fallback
      }
    },
  },
});
