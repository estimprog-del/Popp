// ============================================================
// Popp! · i18n (Español / English)
// Claves planas + atributos data-i18n en el HTML.
// ============================================================

const ES = {
  // Inicio
  'home.tagline': 'Revienta. Rebota. Repite.',
  'home.record': 'RÉCORD',
  'theme.retro': 'Retro 80s',
  'theme.neon': 'Neón',
  'home.play': 'Jugar',
  'home.howto': 'Cómo jugar',
  'home.settings': 'Ajustes',
  'home.share': 'Compartir',
  'home.install': 'Instalar app',
  'home.developedBy': 'Desarrollado por',
  'home.contact': 'Contacto',
  'home.privacy': 'Privacidad y cookies',
  'home.visits': 'visitas',
  'ad.label': 'Publicidad',
  'ad.space': 'Espacio publicitario',
  'aria.mute': 'Silenciar audio',
  'aria.pause': 'Pausar',
  'aria.lives': 'Vidas',
  'aria.quickTheme': 'Estética rápida',
  'aria.menu': 'Menú',
  'aria.touchControls': 'Controles táctiles',

  // HUD y estado
  'hud.score': 'PUNTOS',
  'hud.record': 'RÉCORD',
  'hud.level': 'NIVEL',
  'hud.freeze': '❄ Congelado · {n}s',
  'hud.shield': '◎ Escudo',
  'hud.combo': 'COMBO ×{n}',
  'hud.weapon': '{name} · {n}s',

  // Armas
  'weapon.simple': 'Arpón simple',
  'weapon.double': 'Doble arpón',
  'weapon.anchor': 'Ancla',
  'weapon.laser': 'Láser rápido',

  // Pausa
  'pause.title': 'Pausa',
  'pause.sub': 'Respira. Las esferas te esperan.',
  'pause.resume': 'Continuar',
  'pause.settings': 'Ajustes',
  'pause.mute': 'Silenciar audio',
  'pause.unmute': 'Activar audio',
  'pause.restart': 'Reiniciar nivel',
  'pause.quit': 'Salir al menú',

  // Ajustes
  'settings.title': 'Ajustes',
  'settings.language': 'Idioma',
  'lang.auto': 'Automático',
  'settings.visual': 'Estética visual',
  'settings.retroName': 'Retro Arcade 80s',
  'settings.retroDesc': 'CRT, píxeles y calor de recreativa',
  'settings.neonName': 'Neón Synthwave',
  'settings.neonDesc': 'Glow vectorial y geometría limpia',
  'settings.background': 'Fondo de escenario',
  'bg.auto': 'Automático (cambia cada 2 niveles)',
  'bg.sunset': 'Atardecer Retro / Monte Fuji',
  'bg.grid': 'Ciudad Cyberpunk / Grid Neón',
  'bg.ruins': 'Templo Antiguo / Ruinas',
  'bg.space': 'Espacio Profundo / Nebulosa',
  'settings.crt': 'Efecto CRT / Scanlines',
  'settings.difficulty': 'Dificultad',
  'diff.easy': 'Fácil · 4 vidas · esferas lentas',
  'diff.normal': 'Normal · 3 vidas',
  'diff.hardcore': 'Arcade Hardcore · 2 vidas · esferas rápidas',
  'settings.audio': 'Audio',
  'settings.music': 'Música',
  'settings.sfx': 'Efectos',
  'settings.touch': 'Controles táctiles',
  'touch.auto': 'Automático (solo en pantallas táctiles)',
  'touch.always': 'Siempre visibles',
  'touch.hidden': 'Ocultos',
  'settings.a11y': 'Accesibilidad',
  'settings.a11yPatterns': 'Alto contraste y patrones geométricos en las esferas',
  'settings.haptics': 'Vibración en móvil',
  'settings.data': 'Datos',
  'settings.reset': 'Restaurar valores por defecto',
  'settings.clearRecords': 'Borrar récords',
  'settings.clearArmed': '¿Seguro? Pulsa otra vez',

  // Nivel completado
  'level.eyebrow': 'NIVEL COMPLETADO',
  'level.title': '¡Bien hecho!',
  'level.level': 'Nivel',
  'level.time': 'Tiempo',
  'level.timeBonus': 'Bonus de tiempo',
  'level.score': 'Puntuación',
  'level.next': 'Siguiente nivel',
  'level.home': 'Salir al menú',

  // Game over
  'gameover.eyebrow': 'FIN DE LA PARTIDA',
  'gameover.title': 'Game Over',
  'gameover.newRecord': '¡NUEVO RÉCORD!',
  'gameover.score': 'Puntuación',
  'gameover.best': 'Récord',
  'gameover.level': 'Nivel',
  'gameover.pops': 'Esferas reventadas',
  'gameover.retry': 'Reintentar ahora',
  'gameover.newGame': 'Nueva partida',
  'gameover.menu': 'Menú principal',
  'gameover.shareCard': 'Compartir tarjeta',

  // Cómo jugar
  'howto.title': 'Cómo jugar',
  'howto.keyboard': 'Teclado',
  'howto.mobile': 'Móvil',
  'howto.goal': 'Objetivo',
  'howto.powerups': 'Power-ups',
  'howto.kbMove': '<kbd>←</kbd> <kbd>→</kbd> o <kbd>A</kbd> <kbd>D</kbd> mover',
  'howto.kbShoot': '<kbd>Espacio</kbd> <kbd>↑</kbd> <kbd>W</kbd> disparar',
  'howto.kbPause': '<kbd>P</kbd> o <kbd>Esc</kbd> pausa',
  'howto.kbMute': '<kbd>M</kbd> silenciar',
  'howto.touchMove': '◀ ▶ o arrastra el dedo por el campo para moverte',
  'howto.touchFire': 'FUEGO para lanzar el arpón (mantén para disparo continuo)',
  'howto.touchMulti': 'Multitáctil: arrastra con un dedo y dispara con otro',
  'howto.goalText': 'Revienta todas las esferas antes de que te alcancen. Cada impacto grande se divide en dos más pequeñas. Encadena reventones para subir el combo.',
  'howto.pwClock': 'Reloj: congela las esferas 5 s',
  'howto.pwDyn': 'Dinamita: divide todo hasta tamaño S',
  'howto.pwShield': 'Escudo: aguanta 1 impacto',
  'howto.pwLife': 'Vida extra',
  'howto.pwGem': 'Gema: puntos bonus',
  'howto.pwWeapon': 'Arpón doble, ancla o láser',

  // Privacidad
  'privacy.title': 'Privacidad y cookies',
  'privacy.prefsTitle': 'Preferencias de consentimiento',
  'privacy.adsLabel': 'Publicidad y medición (Google AdSense)',
  'privacy.save': 'Guardar preferencias',
  'privacy.withdraw': 'Retirar consentimiento',
  'privacy.meta': 'Última actualización: diciembre de 2026 · Popp! v1.3 · Desarrollado por estimprog.',
  'privacy.body': `<p><strong>Responsable del tratamiento:</strong> estimprog · <a href="mailto:estimprog@gmail.com">estimprog@gmail.com</a></p>
<p>Popp! es un juego arcade gratuito. No pedimos registro, no recogemos tu nombre ni tu correo, y no subimos tus partidas a ningún servidor: todo se guarda en tu propio navegador.</p>
<h3>Qué se guarda en tu dispositivo</h3>
<ul>
<li><strong>Almacenamiento local (localStorage):</strong> puntuación máxima, ajustes visuales y de audio, dificultad, preferencias de controles, idioma y tu decisión sobre el consentimiento. No son datos personales identificables y puedes borrarlos cuando quieras desde Ajustes → Borrar récords o limpiando los datos del sitio.</li>
<li><strong>Service Worker:</strong> guarda en caché los archivos del juego para que funcione sin conexión.</li>
<li><strong>Almacenamiento de sesión (sessionStorage):</strong> una marca para no contar dos veces la misma visita al recargar. Se borra al cerrar la pestaña.</li>
</ul>
<h3>Contador de visitas</h3>
<p>Mostramos el número de visitas con <a href="https://abacus.jasoncameron.dev/" target="_blank" rel="noopener noreferrer">Abacus</a>, un contador sin cookies ni identificadores: solo se envía una petición que suma uno y devuelve el total, sin guardar nada sobre ti. Como en cualquier petición web, el servicio ve tu dirección IP, pero no se usa para identificarte ni para crear perfiles.</p>
<h3>Cookies y publicidad</h3>
<p>No usamos cookies propias de seguimiento. En el espacio publicitario pueden mostrarse anuncios de Google AdSense <em>solo si aceptas</em> la publicidad y la región lo permite. Google y sus socios pueden usar cookies o identificadores para personalizar y medir anuncios. Si eliges «Solo esenciales», no se carga ningún script publicitario de terceros.</p>
<ul>
<li>Puedes consultar cómo usa Google estos datos en <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">policies.google.com</a>.</li>
<li>Gestiona tus preferencias de anuncios en <a href="https://myadcenter.google.com/" target="_blank" rel="noopener noreferrer">myadcenter.google.com</a>.</li>
</ul>
<h3>Base legal y finalidad</h3>
<p>El consentimiento (art. 6.1.a RGPD) para publicidad no esencial; el interés legítimo en mantener el juego operativo y seguro para el almacenamiento técnico estrictamente necesario y en medir las visitas de forma agregada y anónima.</p>
<h3>Enlaces externos</h3>
<p>La web del desarrollador, Abacus y los enlaces a Google abren sitios de terceros con sus propias políticas de privacidad.</p>
<h3>Tus derechos</h3>
<p>Puedes acceder, rectificar, suprimir, limitar u oponerte al tratamiento, y retirar el consentimiento en cualquier momento desde esta misma pantalla o borrando los datos del sitio. También puedes reclamar ante la Agencia Española de Protección de Datos (<a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer">aepd.es</a>).</p>
<h3>Menores</h3>
<p>El juego no está dirigido a menores de 13 años ni solicita datos personales.</p>`,

  // Consentimiento
  'consent.title': 'Cookies y publicidad',
  'consent.desc': 'Guardamos tus ajustes en tu dispositivo. Solo cargaremos anuncios si nos das permiso.',
  'consent.more': 'Más información',
  'consent.acceptAll': 'Aceptar todas',
  'consent.essentials': 'Solo esenciales',
  'consent.configure': 'Configurar',

  // Actualización
  'update.available': 'Nueva versión disponible',
  'update.action': 'Actualizar',

  // Avisos
  'toast.muted': 'Audio silenciado',
  'toast.unmuted': 'Audio activado',
  'toast.linkCopied': 'Enlace copiado al portapapeles',
  'toast.consentAds': 'Preferencias guardadas: publicidad permitida',
  'toast.consentEssentials': 'Preferencias guardadas: solo esenciales',
  'toast.consentWithdrawn': 'Consentimiento retirado',
  'toast.recordsCleared': 'Récords borrados',
  'toast.settingsRestored': 'Ajustes restaurados',
  'toast.difficultyNext': 'La dificultad se aplicará en la próxima partida',
  'toast.installed': '¡Popp! instalado en tu dispositivo!',
  'toast.cardShared': 'Tarjeta compartida',
  'toast.cardDownloaded': 'Tarjeta descargada como imagen',

  // Textos del juego
  'game.frozen': '¡CONGELADO!',
  'game.shield': 'ESCUDO',
  'game.shieldBroken': '¡Escudo roto!',
  'game.boom': '¡BOOM!',

  // Tarjeta
  'card.score': 'PUNTUACIÓN',
  'card.level': 'NIVEL',
  'card.pops': 'ESFERAS',
  'card.best': 'RÉCORD',
  'card.newRecord': '¡NUEVO RÉCORD!',
  'card.footer': 'Desarrollado por estimprog · Arcade de esferas',
  'share.cardText': '¡He hecho {score} puntos en Popp!!',

  // Nombres de nivel
  'level.1.name': 'Primer impacto',
  'level.2.name': 'Doble filo',
  'level.3.name': 'Ruinas',
  'level.4.name': 'Lluvia',
  'level.5.name': 'Nido',
  'level.6.name': 'Fortaleza',
  'level.7.name': 'Rápidas',
  'level.8.name': 'Laberinto',
  'level.9.name': 'Enjambre',
  'level.10.name': 'El gran Popp!',
};

const EN = {
  // Home
  'home.tagline': 'Pop. Bounce. Repeat.',
  'home.record': 'BEST',
  'theme.retro': 'Retro 80s',
  'theme.neon': 'Neon',
  'home.play': 'Play',
  'home.howto': 'How to play',
  'home.settings': 'Settings',
  'home.share': 'Share',
  'home.install': 'Install app',
  'home.developedBy': 'Made by',
  'home.contact': 'Contact',
  'home.privacy': 'Privacy & cookies',
  'home.visits': 'visits',
  'ad.label': 'Advertising',
  'ad.space': 'Ad space',
  'aria.mute': 'Mute audio',
  'aria.pause': 'Pause',
  'aria.lives': 'Lives',
  'aria.quickTheme': 'Quick style',
  'aria.menu': 'Menu',
  'aria.touchControls': 'Touch controls',

  // HUD
  'hud.score': 'SCORE',
  'hud.record': 'BEST',
  'hud.level': 'LEVEL',
  'hud.freeze': '❄ Frozen · {n}s',
  'hud.shield': '◎ Shield',
  'hud.combo': 'COMBO ×{n}',
  'hud.weapon': '{name} · {n}s',

  // Weapons
  'weapon.simple': 'Simple harpoon',
  'weapon.double': 'Double harpoon',
  'weapon.anchor': 'Anchor',
  'weapon.laser': 'Rapid laser',

  // Pause
  'pause.title': 'Paused',
  'pause.sub': 'Breathe. The balls are waiting.',
  'pause.resume': 'Resume',
  'pause.settings': 'Settings',
  'pause.mute': 'Mute audio',
  'pause.unmute': 'Unmute audio',
  'pause.restart': 'Restart level',
  'pause.quit': 'Quit to menu',

  // Settings
  'settings.title': 'Settings',
  'settings.language': 'Language',
  'lang.auto': 'Automatic',
  'settings.visual': 'Visual style',
  'settings.retroName': 'Retro Arcade 80s',
  'settings.retroDesc': 'CRT, pixels and arcade warmth',
  'settings.neonName': 'Neon Synthwave',
  'settings.neonDesc': 'Vector glow and clean geometry',
  'settings.background': 'Stage background',
  'bg.auto': 'Automatic (changes every 2 levels)',
  'bg.sunset': 'Retro Sunset / Mt. Fuji',
  'bg.grid': 'Cyberpunk City / Neon Grid',
  'bg.ruins': 'Ancient Temple / Ruins',
  'bg.space': 'Deep Space / Nebula',
  'settings.crt': 'CRT / Scanlines effect',
  'settings.difficulty': 'Difficulty',
  'diff.easy': 'Easy · 4 lives · slow balls',
  'diff.normal': 'Normal · 3 lives',
  'diff.hardcore': 'Arcade Hardcore · 2 lives · fast balls',
  'settings.audio': 'Audio',
  'settings.music': 'Music',
  'settings.sfx': 'Sound FX',
  'settings.touch': 'Touch controls',
  'touch.auto': 'Automatic (touch screens only)',
  'touch.always': 'Always visible',
  'touch.hidden': 'Hidden',
  'settings.a11y': 'Accessibility',
  'settings.a11yPatterns': 'High contrast and geometric patterns on the balls',
  'settings.haptics': 'Vibration on mobile',
  'settings.data': 'Data',
  'settings.reset': 'Restore defaults',
  'settings.clearRecords': 'Clear records',
  'settings.clearArmed': 'Sure? Press again',

  // Level complete
  'level.eyebrow': 'LEVEL CLEARED',
  'level.title': 'Well done!',
  'level.level': 'Level',
  'level.time': 'Time',
  'level.timeBonus': 'Time bonus',
  'level.score': 'Score',
  'level.next': 'Next level',
  'level.home': 'Quit to menu',

  // Game over
  'gameover.eyebrow': 'RUN OVER',
  'gameover.title': 'Game Over',
  'gameover.newRecord': 'NEW BEST!',
  'gameover.score': 'Score',
  'gameover.best': 'Best',
  'gameover.level': 'Level',
  'gameover.pops': 'Balls popped',
  'gameover.retry': 'Retry now',
  'gameover.newGame': 'New game',
  'gameover.menu': 'Main menu',
  'gameover.shareCard': 'Share card',

  // How to play
  'howto.title': 'How to play',
  'howto.keyboard': 'Keyboard',
  'howto.mobile': 'Mobile',
  'howto.goal': 'Goal',
  'howto.powerups': 'Power-ups',
  'howto.kbMove': '<kbd>←</kbd> <kbd>→</kbd> or <kbd>A</kbd> <kbd>D</kbd> move',
  'howto.kbShoot': '<kbd>Space</kbd> <kbd>↑</kbd> <kbd>W</kbd> shoot',
  'howto.kbPause': '<kbd>P</kbd> or <kbd>Esc</kbd> pause',
  'howto.kbMute': '<kbd>M</kbd> mute',
  'howto.touchMove': '◀ ▶ or drag your finger on the field to move',
  'howto.touchFire': 'FIRE shoots the harpoon (hold for continuous fire)',
  'howto.touchMulti': 'Multi-touch: drag with one finger, shoot with another',
  'howto.goalText': 'Pop every ball before it reaches you. Each big hit splits into two smaller balls. Chain pops to raise your combo.',
  'howto.pwClock': 'Clock: freezes balls for 5 s',
  'howto.pwDyn': 'Dynamite: splits everything down to size S',
  'howto.pwShield': 'Shield: blocks 1 hit',
  'howto.pwLife': 'Extra life',
  'howto.pwGem': 'Gem: bonus points',
  'howto.pwWeapon': 'Double harpoon, anchor or laser',

  // Privacy
  'privacy.title': 'Privacy & cookies',
  'privacy.prefsTitle': 'Consent preferences',
  'privacy.adsLabel': 'Advertising and measurement (Google AdSense)',
  'privacy.save': 'Save preferences',
  'privacy.withdraw': 'Withdraw consent',
  'privacy.meta': 'Last updated: December 2026 · Popp! v1.3 · Made by estimprog.',
  'privacy.body': `<p><strong>Data controller:</strong> estimprog · <a href="mailto:estimprog@gmail.com">estimprog@gmail.com</a></p>
<p>Popp! is a free arcade game. We do not require sign-up, we do not collect your name or email, and your runs never leave your browser.</p>
<h3>What is stored on your device</h3>
<ul>
<li><strong>Local storage (localStorage):</strong> high score, visual and audio settings, difficulty, control preferences, language and your consent choice. This is not personally identifiable data, and you can erase it anytime from Settings → Clear records or by clearing the site data.</li>
<li><strong>Service Worker:</strong> caches the game files so it works offline.</li>
<li><strong>Session storage (sessionStorage):</strong> a flag so the same visit is not counted twice on reload. It is erased when you close the tab.</li>
</ul>
<h3>Visit counter</h3>
<p>We show the number of visits with <a href="https://abacus.jasoncameron.dev/" target="_blank" rel="noopener noreferrer">Abacus</a>, a counter with no cookies or identifiers: it only receives a request that adds one and returns the total, storing nothing about you. As with any web request, the service sees your IP address, but it is not used to identify you or build profiles.</p>
<h3>Cookies and advertising</h3>
<p>We do not use our own tracking cookies. The ad space may show Google AdSense ads <em>only if you accept</em> advertising and your region allows it. Google and its partners may use cookies or identifiers to personalize and measure ads. If you choose "Essentials only", no third-party advertising script is loaded.</p>
<ul>
<li>See how Google uses this data at <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">policies.google.com</a>.</li>
<li>Manage your ad preferences at <a href="https://myadcenter.google.com/" target="_blank" rel="noopener noreferrer">myadcenter.google.com</a>.</li>
</ul>
<h3>Legal basis and purpose</h3>
<p>Consent (Art. 6.1.a GDPR) for non-essential advertising; legitimate interest in keeping the game secure and running for strictly necessary technical storage and in measuring visits in an aggregate, anonymous way.</p>
<h3>External links</h3>
<p>The developer's website, Abacus and Google links open third-party sites with their own privacy policies.</p>
<h3>Your rights</h3>
<p>You may access, rectify, erase, restrict or object to processing, and withdraw consent at any time from this screen or by clearing the site data. You may also lodge a complaint with the Spanish Data Protection Agency (<a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer">aepd.es</a>).</p>
<h3>Minors</h3>
<p>The game is not aimed at children under 13 and does not request personal data.</p>`,

  // Consent
  'consent.title': 'Cookies & ads',
  'consent.desc': 'We store your settings on your device. Ads will only load if you allow them.',
  'consent.more': 'More info',
  'consent.acceptAll': 'Accept all',
  'consent.essentials': 'Essentials only',
  'consent.configure': 'Configure',

  // Update
  'update.available': 'New version available',
  'update.action': 'Update',

  // Toasts
  'toast.muted': 'Audio muted',
  'toast.unmuted': 'Audio on',
  'toast.linkCopied': 'Link copied to clipboard',
  'toast.consentAds': 'Preferences saved: ads allowed',
  'toast.consentEssentials': 'Preferences saved: essentials only',
  'toast.consentWithdrawn': 'Consent withdrawn',
  'toast.recordsCleared': 'Records cleared',
  'toast.settingsRestored': 'Settings restored',
  'toast.difficultyNext': 'Difficulty will apply to the next game',
  'toast.installed': 'Popp! installed on your device!',
  'toast.cardShared': 'Card shared',
  'toast.cardDownloaded': 'Card downloaded as image',

  // In-game
  'game.frozen': 'FROZEN!',
  'game.shield': 'SHIELD',
  'game.shieldBroken': 'Shield broken!',
  'game.boom': 'BOOM!',

  // Card
  'card.score': 'SCORE',
  'card.level': 'LEVEL',
  'card.pops': 'BALLS',
  'card.best': 'BEST',
  'card.newRecord': 'NEW BEST!',
  'card.footer': 'Made by estimprog · Ball-popping arcade',
  'share.cardText': 'I scored {score} in Popp!',

  // Level names
  'level.1.name': 'First Impact',
  'level.2.name': 'Double Edge',
  'level.3.name': 'Ruins',
  'level.4.name': 'Rainfall',
  'level.5.name': 'The Nest',
  'level.6.name': 'Fortress',
  'level.7.name': 'Speedsters',
  'level.8.name': 'Labyrinth',
  'level.9.name': 'Swarm',
  'level.10.name': 'The Great Popp!',
};

const DICT = { es: ES, en: EN };
let current = 'es';

export function resolveLang(setting = 'auto') {
  if (setting === 'es' || setting === 'en') return setting;
  const nav = typeof navigator !== 'undefined' && navigator.language
    ? navigator.language.slice(0, 2).toLowerCase()
    : 'es';
  return nav === 'en' ? 'en' : 'es';
}

export function setLanguage(setting = 'auto') {
  current = resolveLang(setting);
  if (typeof document !== 'undefined') document.documentElement.lang = current;
  return current;
}

export function getLanguage() {
  return current;
}

export function t(key, vars) {
  const str = DICT[current]?.[key] ?? DICT.es[key] ?? key;
  if (!vars) return str;
  return str.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? String(vars[k]) : m));
}

export function applyTranslations(root = document) {
  if (!root || !root.querySelectorAll) return;
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  root.querySelectorAll('[data-i18n-html]').forEach((el) => {
    el.innerHTML = t(el.dataset.i18nHtml);
  });
  root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  });
  root.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.setAttribute('title', t(el.dataset.i18nTitle));
  });
}

export const LANGUAGE_IDS = ['auto', 'es', 'en'];
