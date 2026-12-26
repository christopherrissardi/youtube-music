# Changelog

All notable changes to the YouTube Music Desktop project will be documented in this file.

## [v3.12.1] - 2026-11-21

### Optimized & Cleaned
- **Bloatware Purge**: Completely removed 13 heavy, unstable, or redundant plugins (`ambient-mode`, `transparent-player`, `album-actions`, `performance-improvement`, `downloader`, `visualizer`, `api-server`, `amuse`, `music-together`, `crossfade`, `touchbar`, `lumiastream`, `tuna-obs`).
- **Dependency Clean Code**: Purged over 27 orphan and unused packages from `package.json` (`happy-dom`, `html-to-text`, `fflate`, `howler`, `ws`, `bufferutil`, `utf-8-validate`, `lazy-var`, etc.).
- **Click Latency Elimination**: Implemented RAF-throttled event handling and passive event listeners in `TitleBar.tsx` and UI controllers, eliminating click lag.
- **Dynamic Album Theme Port & Optimization**: Re-architected dynamic album color theme with 100% fidelity to native YouTube Music theme variables, accelerated sampling (`step: 4`, `mode: 'speed'`, `algorithm: 'dominant'`), DOM pre-fetch, and 0ms in-memory LRU caching.
- **Native Multi-Layer Adblocker**: Built-in network-level blocking via C++ `session.webRequest` combined with DOM cosmetic filters and instant 0ms ad skipping.
- **Official Branding**: Integrated high-resolution YouTube Music icon assets.
- **Automated Portable Compiler**: Added `compile-portable.ps1` and `compile-portable.bat` for single-click portable builds.
