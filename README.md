<div align="center">

# YouTube Music Desktop (Fork of Pear Desktop)

[![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)](license)
[![Node version](https://img.shields.io/badge/node-%3E%3D22-brightgreen.svg)](package.json)
[![pnpm version](https://img.shields.io/badge/pnpm-%3E%3D12-orange.svg)](package.json)

A lightweight, customized desktop client for YouTube Music — forked from [**pear-desktop**](https://github.com/pear-devs/pear-desktop) with performance optimizations, bloatware cleanup, multi-layered adblocking powered by **uBlock Origin** modules/filter lists, hardware-accelerated dynamic album color themes, and quality-of-life enhancements.

</div>

---

> [!IMPORTANT]
> **Credits & Upstream Attribution**
>
> This repository is a **personal fork** of [**pear-devs/pear-desktop**](https://github.com/pear-devs/pear-desktop) (originally created by **th-ch** and the Pear Desktop contributors). **I am not the original author of Pear Desktop** — all core architecture, plugin system, and base functionality belong to the original authors and contributors under the [MIT License](license). This fork applies small customizations, performance optimizations, and Windows packaging tweaks on top of the upstream project.

> [!NOTE]
> **Disclaimer & Trademarks**
>
> This project is not affiliated with, authorized by, endorsed by, or officially connected with Google LLC, YouTube, or any of their subsidiaries or affiliates. "Google" and "YouTube Music" are registered trademarks of their respective owners. This software is provided "AS IS" under the MIT license.

---

## 🛡️ Ad Blocking (uBlock Origin Integration)

The built-in ad-blocking and anti-tracking layer (`src/plugins/do-not-track`) uses modules and filter lists from [**uBlock Origin**](https://github.com/gorhill/uBlock):

- **uBlock Origin Scriptlet Module**: The in-player JSON/property pruner (`src/plugins/do-not-track/injectors/inject.ts`) uses code derived from uBlock Origin's `set-constant.js` scriptlet (`gorhill/uBlock`) to strip ad payloads (`playerAds`, `adPlacements`, `adSlots`) directly from player responses.
- **uBlock Origin Filter Lists (`uAssets`)**: The network/cosmetic blocker (`src/plugins/do-not-track/blocker.ts`, powered by `@ghostery/adblocker-electron`) integrates official filter lists from [`uBlockOrigin/uAssets`](https://github.com/uBlockOrigin/uAssets) (`filters.txt` and `privacy.txt`) alongside EasyList and EasyPrivacy.
- **Native Electron Network & CSS Filtering**: Supplemented by native `session.webRequest` rules in `src/index.ts` and CSS cosmetic rules (`src/plugins/do-not-track/style.css`) for uninterrupted playback.

---

## ⚡ Fork Highlights & Optimizations

- **Ad-Free Experience**: Multi-layer ad blocking combining uBlock Origin scriptlet/filter lists, native Electron `webRequest` filtering, and cosmetic CSS rules.
- **Dynamic Album Theme**: GPU-accelerated album cover color extraction (`album-color-theme`) with `step: 4` dominant sampling and 0ms in-memory cache.
- **Fast Startup & Low Background Usage**: Parallelized i18n/plugin initialization, aggressive background throttling (1 FPS when minimized or hidden in tray), and autoplay lock on launch (`resumeOnStart: false` by default).
- **Close to Tray & Sleep Timer**: Optional minimize-to-tray on close (`X`) and a built-in `sleep-timer` plugin with gradual 90-second volume fade-out.
- **Streamlined Plugin Set**: Removed heavy/unused plugins and orphan dependencies to keep startup fast and memory usage low.
- **Discord Rich Presence & Synced Lyrics**: Enabled out of the box with silent error handling when Discord is not running.
- **Dual Windows Distribution**: Automated scripts and GitHub Actions workflow for both Setup Installer (NSIS) and single-file Portable `.exe`.

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) >= 22
- [pnpm](https://pnpm.io/) >= 12

### Installation & Development

```bash
# Clone the repository
git clone https://github.com/christopherrissardi/youtube-music.git
cd youtube-music

# Install dependencies
pnpm install

# Start in development mode
pnpm dev

# Build production assets
pnpm build
```

### Packaging (Windows Setup & Portable Builds)

To generate the NSIS installer, single-file portable executable, and unpacked testing binaries:

```powershell
# Using the PowerShell automated builder
powershell -ExecutionPolicy Bypass -File compile-portable.ps1

# Or with batch script
compile-portable.bat
```

The output executables will be located in the `pack/` directory:
- `pack/YouTube Music Setup 3.12.2.exe` (Windows NSIS installer)
- `pack/YouTube Music 3.12.2.exe` (Portable self-contained bundle)
- `pack/win-unpacked/YouTube Music.exe` (Direct executable for local testing)

---

## 🛠️ Tech Stack

- **Upstream Base**: [pear-devs/pear-desktop](https://github.com/pear-devs/pear-desktop)
- **Ad Blocking**: [uBlock Origin](https://github.com/gorhill/uBlock) (`set-constant` scriptlet & `uAssets` filter lists) + `@ghostery/adblocker-electron`
- **Runtime**: Electron 45+ (Chromium & Node.js)
- **Bundler**: electron-vite + Vite
- **Language**: TypeScript + SolidJS for UI widgets
- **Linter & Formatter**: oxlint + oxfmt

---

## 📄 License

MIT License — Original work Copyright (c) `th-ch` and [`pear-desktop`](https://github.com/pear-devs/pear-desktop) contributors. Fork modifications Copyright (c) Christopher Rissardi. See [license](license) for full details.
