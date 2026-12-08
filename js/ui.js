// ============================================================
// Popp! · Interfaz: pantallas, modales, ajustes, HUD y RGPD
// ============================================================

import { WEAPONS, resolveBackground } from './config.js';
import { drawBackground } from './backgrounds.js';
import {
  saveSettings, DEFAULT_SETTINGS, clearHighScore,
  loadConsent, saveConsent, clearConsent,
} from './storage.js';
import { setupInstallPrompt, promptInstall, watchForUpdates, checkForUpdate, applyUpdate } from './pwa.js';
import { setHapticsEnabled } from './haptics.js';

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));

const fmt = (n) => Math.max(0, Math.floor(Number(n) || 0)).toLocaleString('es-ES');
const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export class UI {
  constructor({ settings, audio, game, renderer }) {
    this.settings = settings;
    this.audio = audio;
    this.game = game;
    this.renderer = renderer;

    this.activeModal = null;
    this._settingsFromPause = false;
    this._lastFocus = null;
    this._hudCache = {};
    this._toastTimer = null;
    this._clearArmed = false;
    this._clearTimer = null;
    this.consent = null;

    this._cacheEls();
    this.modals = {
      pause: this.el.modalPause,
      settings: this.el.modalSettings,
      level: this.el.modalLevel,
      gameover: this.el.modalGameover,
      howto: this.el.modalHowto,
      privacy: this.el.modalPrivacy,
    };
  }

  _cacheEls() {
    this.el = {
      home: $('#screen-home'),
      game: $('#screen-game'),
      menuBg: $('#menu-bg'),
      homeHighscore: $('#home-highscore'),
      install: $('#btn-install'),
      updateBanner: $('#update-banner'),

      muteHome: $('#btn-mute-home'),
      muteGame: $('#btn-mute-game'),
      mutePause: $('#btn-mute-pause'),

      backdrop: $('#modal-backdrop'),
      modalPause: $('#modal-pause'),
      modalSettings: $('#modal-settings'),
      modalLevel: $('#modal-level'),
      modalGameover: $('#modal-gameover'),
      modalHowto: $('#modal-howto'),
      modalPrivacy: $('#modal-privacy'),

      hudScore: $('#hud-score'),
      hudHighscore: $('#hud-highscore'),
      hudLevel: $('#hud-level'),
      hudLevelName: $('#hud-level-name'),
      hudLives: $('#hud-lives'),
      hudStatus: $('#hud-status'),
      statusWeapon: $('#status-weapon'),
      statusFreeze: $('#status-freeze'),
      statusShield: $('#status-shield'),
      statusCombo: $('#status-combo'),

      touchControls: $('#touch-controls'),

      background: $('#set-background'),
      crt: $('#set-crt'),
      difficulty: $('#set-difficulty'),
      music: $('#set-music'),
      outMusic: $('#out-music'),
      sfx: $('#set-sfx'),
      outSfx: $('#out-sfx'),
      touch: $('#set-touch'),
      a11y: $('#set-a11y'),
      resetSettings: $('#btn-reset-settings'),
      clearRecords: $('#btn-clear-records'),

      statLevel: $('#stat-level'),
      statTime: $('#stat-time'),
      statBonus: $('#stat-bonus'),
      statScore: $('#stat-score'),
      goScore: $('#go-score'),
      goHighscore: $('#go-highscore'),
      goLevel: $('#go-level'),
      goPops: $('#go-pops'),
      goRecord: $('#gameover-record'),

      consentBanner: $('#consent-banner'),
      consentAds: $('#consent-ads'),

      toast: $('#toast'),
    };
  }

  // ----------------------------------------------------------
  // Inicialización
  // ----------------------------------------------------------
  init() {
    this.applySettings();
    this.syncSettingsControls();
    this._bind();
    this._initConsent();

    setupInstallPrompt({
      onAvailable: () => this.el.install?.classList.remove('hidden'),
      onInstalled: () => {
        this.el.install?.classList.add('hidden');
        this.toast('¡Popp! instalado en tu dispositivo!');
      },
    });

    this._initUpdates();

    this.refreshHighScores();
  }

  applySettings() {
    document.body.dataset.theme = this.settings.theme;
    document.body.dataset.crt = this.settings.crt ? 'on' : 'off';

    this.audio.setMusicVolume(this.settings.musicVol / 100);
    this.audio.setSfxVolume(this.settings.sfxVol / 100);
    this.audio.setMuted(this.settings.muted);
    setHapticsEnabled(this.settings.haptics);

    this.applyTouchVisibility();
    this.updateMuteButtons();
    this.syncThemeChoosers();
  }

  syncThemeChoosers() {
    $$('[data-quick-theme]').forEach((b) => b.classList.toggle('is-active', b.dataset.quickTheme === this.settings.theme));
    $$('[data-theme-opt]').forEach((b) => b.classList.toggle('is-active', b.dataset.themeOpt === this.settings.theme));
  }

  syncSettingsControls() {
    const e = this.el;
    if (e.background) e.background.value = this.settings.background;
    if (e.crt) e.crt.checked = this.settings.crt;
    if (e.difficulty) e.difficulty.value = this.settings.difficulty;
    if (e.music) { e.music.value = this.settings.musicVol; e.outMusic.textContent = `${this.settings.musicVol}%`; }
    if (e.sfx) { e.sfx.value = this.settings.sfxVol; e.outSfx.textContent = `${this.settings.sfxVol}%`; }
    if (e.touch) e.touch.value = this.settings.touchControls;
    if (e.a11y) e.a11y.checked = this.settings.accessibility;
  }

  applyTouchVisibility() {
    const coarse = window.matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints || 0) > 0;
    const show = this.settings.touchControls === 'always'
      || (this.settings.touchControls === 'auto' && coarse);
    this.el.touchControls?.classList.toggle('hidden', !show);
  }

  updateSetting(key, value) {
    this.settings[key] = value;
    saveSettings(this.settings);
    this.applySettings();
  }

  // ----------------------------------------------------------
  // Vinculación de eventos
  // ----------------------------------------------------------
  _bind() {
    const e = this.el;

    $('#btn-play')?.addEventListener('click', () => this.startGame());
    $('#btn-settings')?.addEventListener('click', () => this.openModal('settings'));
    $('#btn-howto')?.addEventListener('click', () => this.openModal('howto'));
    $('#btn-share')?.addEventListener('click', () => this.shareGame());
    e.install?.addEventListener('click', async () => {
      const ok = await promptInstall();
      if (!ok) e.install.classList.add('hidden');
    });

    e.muteHome?.addEventListener('click', () => this.toggleMute());
    e.muteGame?.addEventListener('click', () => this.toggleMute());
    e.mutePause?.addEventListener('click', () => this.toggleMute());

    $('#btn-pause')?.addEventListener('click', () => this.game.togglePause());
    $('#btn-resume')?.addEventListener('click', () => { this.closeModal('pause'); this.game.resume(); this._blurActive(); });
    $('#btn-settings-pause')?.addEventListener('click', () => {
      this._settingsFromPause = true;
      this.closeModal('pause');
      this.openModal('settings');
    });
    $('#btn-restart-level')?.addEventListener('click', () => {
      this.closeModal('pause');
      this.game.restartLevel();
    });
    $('#btn-quit')?.addEventListener('click', () => this.game.quitToMenu());

    $('#btn-next-level')?.addEventListener('click', () => { this.closeModal('level'); this.game.nextLevel(); this._blurActive(); });
    $('#btn-level-home')?.addEventListener('click', () => this.game.quitToMenu());
    $('#btn-retry')?.addEventListener('click', () => { this.closeModal('gameover'); this.game.retryLevel(); this._blurActive(); });
    $('#btn-new-game')?.addEventListener('click', () => { this.closeModal('gameover'); this.game.newGame(); this._blurActive(); });
    $('#btn-gameover-home')?.addEventListener('click', () => this.game.quitToMenu());

    $$('[data-close]').forEach((b) => b.addEventListener('click', () => this.closeModal(b.dataset.close)));
    $$('[data-open-privacy]').forEach((b) => b.addEventListener('click', (ev) => {
      ev.preventDefault();
      this.openModal('privacy');
    }));
    e.backdrop?.addEventListener('click', () => {
      if (['settings', 'howto', 'privacy'].includes(this.activeModal)) this.closeModal(this.activeModal);
    });

    // Estética
    $$('[data-quick-theme]').forEach((b) => b.addEventListener('click', () => this.updateSetting('theme', b.dataset.quickTheme)));
    $$('[data-theme-opt]').forEach((b) => b.addEventListener('click', () => this.updateSetting('theme', b.dataset.themeOpt)));

    // Ajustes
    e.background?.addEventListener('change', () => this.updateSetting('background', e.background.value));
    e.crt?.addEventListener('change', () => this.updateSetting('crt', e.crt.checked));
    e.difficulty?.addEventListener('change', () => {
      this.updateSetting('difficulty', e.difficulty.value);
      if (this.game.state === 'playing' || this.game.state === 'paused') {
        this.toast('La dificultad se aplicará en la próxima partida');
      }
    });
    e.touch?.addEventListener('change', () => this.updateSetting('touchControls', e.touch.value));
    e.a11y?.addEventListener('change', () => this.updateSetting('accessibility', e.a11y.checked));

    e.music?.addEventListener('input', () => {
      e.outMusic.textContent = `${e.music.value}%`;
      this.audio.setMusicVolume(e.music.value / 100);
    });
    e.music?.addEventListener('change', () => this.updateSetting('musicVol', Number(e.music.value)));
    e.sfx?.addEventListener('input', () => {
      e.outSfx.textContent = `${e.sfx.value}%`;
      this.audio.setSfxVolume(e.sfx.value / 100);
      this.audio.playSfx('coin');
    });
    e.sfx?.addEventListener('change', () => this.updateSetting('sfxVol', Number(e.sfx.value)));

    e.resetSettings?.addEventListener('click', () => {
      Object.assign(this.settings, DEFAULT_SETTINGS);
      saveSettings(this.settings);
      this.applySettings();
      this.syncSettingsControls();
      this.toast('Ajustes restaurados');
    });

    e.clearRecords?.addEventListener('click', () => this._clearRecords());

    // Consentimiento
    $('#btn-consent-all')?.addEventListener('click', () => this.acceptConsent(true));
    $('#btn-consent-essentials')?.addEventListener('click', () => this.acceptConsent(false));
    $('#btn-consent-config')?.addEventListener('click', () => this.openModal('privacy'));
    $('#btn-save-consent')?.addEventListener('click', () => {
      this.acceptConsent(Boolean(e.consentAds?.checked));
      this.closeModal('privacy');
    });
    $('#btn-withdraw-consent')?.addEventListener('click', () => {
      clearConsent();
      this.consent = null;
      this.syncConsentControls();
      this._syncAds();
      this.showConsentBanner();
      this.toast('Consentimiento retirado');
    });

    // Al cambiar el tamaño/entrada, reevaluar controles táctiles
    const mq = window.matchMedia('(pointer: coarse)');
    if (mq.addEventListener) mq.addEventListener('change', () => this.applyTouchVisibility());
  }

  _clearRecords() {
    if (!this._clearArmed) {
      this._clearArmed = true;
      if (this.el.clearRecords) this.el.clearRecords.textContent = '¿Seguro? Pulsa otra vez';
      clearTimeout(this._clearTimer);
      this._clearTimer = setTimeout(() => {
        this._clearArmed = false;
        if (this.el.clearRecords) this.el.clearRecords.textContent = 'Borrar récords';
      }, 3200);
      return;
    }
    clearTimeout(this._clearTimer);
    this._clearArmed = false;
    if (this.el.clearRecords) this.el.clearRecords.textContent = 'Borrar récords';
    clearHighScore();
    this.game.highScore = 0;
    this.refreshHighScores();
    this.toast('Récords borrados');
  }

  // ----------------------------------------------------------
  // Pantallas
  // ----------------------------------------------------------
  isHomeVisible() { return !this.el.home.classList.contains('hidden'); }
  isGameVisible() { return !this.el.game.classList.contains('hidden'); }

  showHome() {
    this.el.home.classList.remove('hidden');
    this.el.game.classList.add('hidden');
    this._hideUpdateBanner();
    if (this._updateReady) this._showUpdateBanner();
    // Buscar actualizaciones solo desde el menú principal.
    checkForUpdate();
    this.refreshHighScores();
  }

  showGame() {
    this.el.home.classList.add('hidden');
    this.el.game.classList.remove('hidden');
    this.el.hudStatus?.classList.remove('hidden');
    this._hideUpdateBanner();
    this._hudCache = {};
  }

  // ----------------------------------------------------------
  // Actualizaciones (solo pantalla principal)
  // ----------------------------------------------------------
  _initUpdates() {
    watchForUpdates(() => {
      this._updateReady = true;
      // Si se descubre mientras juegas, no se muestra ni interrumpe.
      if (this.isHomeVisible()) this._showUpdateBanner();
    });
    this.el.updateBanner?.addEventListener('click', () => {
      if (!this.isHomeVisible()) return; // nunca interrumpir una partida
      applyUpdate();
    });
    setInterval(() => {
      if (this.isHomeVisible()) checkForUpdate();
    }, 5 * 60 * 1000);
    checkForUpdate();
  }

  _showUpdateBanner() { this.el.updateBanner?.classList.remove('hidden'); }
  _hideUpdateBanner() { this.el.updateBanner?.classList.add('hidden'); }

  startGame() {
    this.audio.ensure();
    this.showGame();
    this.renderer.resize();
    this._blurActive();
    this.game.startRun();
  }

  _blurActive() {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }

  // ----------------------------------------------------------
  // Modales
  // ----------------------------------------------------------
  openModal(name) {
    const el = this.modals[name];
    if (!el) return;
    this._lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (this.activeModal && this.activeModal !== name) {
      this.modals[this.activeModal]?.classList.add('hidden');
    }
    this.activeModal = name;
    el.classList.remove('hidden');
    this.el.backdrop?.classList.remove('hidden');
    if (name === 'settings') this.syncSettingsControls();
    if (name === 'privacy') this.syncConsentControls();
    const focusable = el.querySelector('button, [href], input, select');
    focusable?.focus({ preventScroll: true });
  }

  closeModal(name) {
    const el = this.modals[name];
    if (!el || el.classList.contains('hidden')) return;
    el.classList.add('hidden');
    if (this.activeModal === name) this.activeModal = null;
    if (this._lastFocus && this._lastFocus.isConnected) {
      this._lastFocus.focus({ preventScroll: true });
      this._lastFocus = null;
    }
    if (name === 'settings') {
      const returnToPause = this._settingsFromPause;
      this._settingsFromPause = false;
      if (returnToPause && this.game.state === 'paused') {
        this.openModal('pause');
        return;
      }
    }
    if (!this.anyModalOpen()) this.el.backdrop?.classList.add('hidden');
  }

  closeAllModals() {
    for (const name of Object.keys(this.modals)) this.modals[name]?.classList.add('hidden');
    this.activeModal = null;
    this._settingsFromPause = false;
    this.el.backdrop?.classList.add('hidden');
  }

  anyModalOpen() { return this.activeModal !== null; }

  closeTopModal() {
    const name = this.activeModal;
    if (!name) return;
    if (name === 'pause') {
      this.closeModal('pause');
      this.game.resume();
      return;
    }
    if (['settings', 'howto', 'privacy'].includes(name)) {
      this.closeModal(name);
    }
  }

  // ----------------------------------------------------------
  // Eventos del juego
  // ----------------------------------------------------------
  handleGameEvent(type, payload = {}) {
    switch (type) {
      case 'levelStart':
        this.closeAllModals();
        this.showGame();
        this._hudCache = {};
        break;
      case 'pause':
        this.openModal('pause');
        break;
      case 'resume':
        this.closeModal('pause');
        break;
      case 'levelComplete':
        this._fillLevelModal(payload);
        this.openModal('level');
        this.refreshHighScores();
        break;
      case 'gameOver':
        this._fillGameOverModal(payload);
        this.openModal('gameover');
        this.refreshHighScores();
        break;
      case 'quit':
        this.closeAllModals();
        this.showHome();
        break;
      default:
        break;
    }
  }

  _fillLevelModal({ level, time, timeBonus, score }) {
    this.el.statLevel.textContent = String(level);
    this.el.statTime.textContent = fmtTime(time);
    this.el.statBonus.textContent = `+${fmt(timeBonus)}`;
    this.el.statScore.textContent = fmt(score);
  }

  _fillGameOverModal({ score, highScore, level, pops, isRecord }) {
    this.el.goScore.textContent = fmt(score);
    this.el.goHighscore.textContent = fmt(highScore);
    this.el.goLevel.textContent = String(level);
    this.el.goPops.textContent = fmt(pops);
    this.el.goRecord.classList.toggle('hidden', !isRecord);
  }

  // ----------------------------------------------------------
  // HUD
  // ----------------------------------------------------------
  updateHUD(game) {
    if (!this.isGameVisible()) return;
    const e = this.el;
    const setText = (key, el, value) => {
      if (!el) return;
      if (this._hudCache[key] === value) return;
      this._hudCache[key] = value;
      el.textContent = value;
    };
    const setHidden = (key, el, hidden) => {
      if (!el) return;
      if (this._hudCache[key] === hidden) return;
      this._hudCache[key] = hidden;
      el.classList.toggle('hidden', hidden);
    };

    setText('score', e.hudScore, fmt(game.score));
    setText('high', e.hudHighscore, fmt(game.highScore));
    setText('level', e.hudLevel, String(game.levelDisplay));
    setText('levelName', e.hudLevelName, game.levelName);
    setText('lives', e.hudLives, game.lives > 0 ? '♥'.repeat(Math.min(game.lives, 9)) : '♡');

    const weaponVisible = game.weapon.type !== 'simple';
    setHidden('weaponHidden', e.statusWeapon, !weaponVisible);
    if (weaponVisible) {
      setText('weapon', e.statusWeapon, `${WEAPONS[game.weapon.type].label} · ${Math.ceil(game.weapon.timeLeft)}s`);
    }
    const frozen = game.freezeTime > 0;
    setHidden('freezeHidden', e.statusFreeze, !frozen);
    if (frozen) setText('freeze', e.statusFreeze, `❄ Congelado · ${Math.ceil(game.freezeTime)}s`);
    setHidden('shieldHidden', e.statusShield, !game.player.shield);
    const comboVisible = game.combo > 1;
    setHidden('comboHidden', e.statusCombo, !comboVisible);
    if (comboVisible) setText('combo', e.statusCombo, `COMBO ×${game.combo}`);
  }

  // ----------------------------------------------------------
  // Fondo animado del menú
  // ----------------------------------------------------------
  drawMenuBackground(time) {
    if (!this.isHomeVisible()) return;
    const canvas = this.el.menuBg;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    const pw = Math.round(w * dpr);
    const ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bg = resolveBackground(this.settings.background, 1);
    drawBackground(ctx, w, h, bg, time, this.settings.theme);
  }

  // ----------------------------------------------------------
  // Audio
  // ----------------------------------------------------------
  toggleMute() {
    const muted = !this.settings.muted;
    this.updateSetting('muted', muted);
    this.toast(muted ? 'Audio silenciado' : 'Audio activado');
  }

  updateMuteButtons() {
    const muted = this.settings.muted;
    this.el.muteHome?.classList.toggle('is-muted', muted);
    this.el.muteGame?.classList.toggle('is-muted', muted);
    if (this.el.mutePause) this.el.mutePause.textContent = muted ? 'Activar audio' : 'Silenciar audio';
  }

  // ----------------------------------------------------------
  // Compartir
  // ----------------------------------------------------------
  async shareGame() {
    const url = location.href;
    const data = {
      title: 'Popp!',
      text: 'Un arcade de esferas con estética retro y neón. ¡Juega gratis!',
      url,
    };
    if (navigator.share) {
      try {
        await navigator.share(data);
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
        // sigue al fallback
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      this.toast('Enlace copiado al portapapeles');
    } catch {
      this._legacyCopy(url);
    }
  }

  _legacyCopy(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      this.toast('Enlace copiado al portapapeles');
    } catch {
      this.toast(text);
    }
  }

  // ----------------------------------------------------------
  // Consentimiento / privacidad
  // ----------------------------------------------------------
  _initConsent() {
    this.consent = loadConsent();
    this.syncConsentControls();
    this._syncAds();
    if (!this.consent) {
      setTimeout(() => {
        if (!this.consent) this.showConsentBanner();
      }, 900);
    }
  }

  /**
   * Carga AdSense SOLO si el usuario ha consentido publicidad y el
   * desarrollador ha definido window.POPP_ADSENSE_CLIENT (js/ads-config.js,
   * generado desde .env con `npm run config`).
   */
  _syncAds() {
    const existing = document.querySelector('script[data-popp-ads]');
    if (!this.consent?.ads) {
      existing?.remove();
      return;
    }
    const client = window.POPP_ADSENSE_CLIENT;
    if (!client || existing) return;
    const s = document.createElement('script');
    s.async = true;
    s.dataset.poppAds = 'true';
    s.crossOrigin = 'anonymous';
    s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
    document.head.appendChild(s);
  }

  showConsentBanner() { this.el.consentBanner?.classList.remove('hidden'); }
  hideConsentBanner() { this.el.consentBanner?.classList.add('hidden'); }

  syncConsentControls() {
    if (this.el.consentAds) this.el.consentAds.checked = Boolean(this.consent?.ads);
  }

  acceptConsent(ads) {
    saveConsent(ads);
    this.consent = loadConsent();
    this.hideConsentBanner();
    this.syncConsentControls();
    this._syncAds();
    this.toast(ads ? 'Preferencias guardadas: publicidad permitida' : 'Preferencias guardadas: solo esenciales');
  }

  // ----------------------------------------------------------
  // Varios
  // ----------------------------------------------------------
  refreshHighScores() {
    if (this.el.homeHighscore) this.el.homeHighscore.textContent = fmt(this.game.highScore);
    if (this.el.hudHighscore) this.el.hudHighscore.textContent = fmt(this.game.highScore);
    if (this.el.goHighscore) this.el.goHighscore.textContent = fmt(this.game.highScore);
  }

  toast(message, ms = 2600) {
    const el = this.el.toast;
    if (!el) return;
    el.textContent = message;
    el.classList.remove('hidden');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => el.classList.add('hidden'), ms);
  }
}
