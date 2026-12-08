# Popp!

> **Revienta. Rebota. Repite.**
> Arcade web de esferas inspirado en los clásicos de recreativa de los 80, con estética dual (Retro CRT / Neón Synthwave), audio procedural, PWA instalable y funcionamiento 100 % offline.

![Icono de Popp!](assets/icon.svg)

Hecho con HTML5, CSS3 y JavaScript moderno (ES Modules), **sin dependencias externas**: todos los gráficos, fondos, iconos y sonidos se generan por código (Canvas, SVG y Web Audio API).

## 🌐 Demo

**Juega ahora: [https://estimprog-del.github.io/Popp/](https://estimprog-del.github.io/Popp/)**

---

## ✨ Características

### Juego
- Física elástica de esferas con 4 tamaños: **XL · L · M · S**.
- Al impactar una esfera grande se divide en dos más pequeñas impulsadas en direcciones opuestas, con gravedad y rebote perfecto contra paredes, suelo y plataformas.
- Tipos de esfera: **normal**, **rápida** y **bonus** (suelta más power-ups).
- **10 niveles** progresivos con plataformas destructibles e indestructibles, y bucle infinito con dificultad creciente.
- **3 vidas** (4 en Fácil, 2 en Arcade Hardcore), combo encadenado, récord máximo persistente y bonus de tiempo al completar nivel.
- Pantallas de **Nivel Completado**, **Game Over** con reintento inmediato, pausa y resumen de puntuación.

### Armas y power-ups
| Elemento | Efecto |
| --- | --- |
| Arpón simple | Cable vertical que sube hasta reventar una esfera o tocar el techo |
| Doble arpón | Dos cables simultáneos durante 22 s |
| Ancla | Cable clavado en el techo 3 s que revienta la primera esfera que lo toque |
| Láser rápido | Ráfagas sin cable durante 12 s |
| ⏳ Reloj | Congela las esferas 5 s (parpadea antes de descongelar) |
| 💥 Dinamita | Divide todas las esferas hasta tamaño S |
| ◎ Escudo | Absorbe 1 impacto |
| 1UP | Vida extra |
| ◆ Gema | +250 puntos |

### Presentación
- **Dos estéticas** conmutables y persistentes: **Retro Arcade 80s** (monoespaciado, paleta cálida, borde pixelado) y **Neón Synthwave** (glow vectorial, geometría limpia).
- **4 fondos procedurales + modo automático** (cambia cada 2 niveles): Atardecer/Monte Fuji, Grid cyberpunk, Templo/Ruinas y Espacio/Nebulosa.
- Efecto **CRT/scanlines** opcional.
- **Modo accesibilidad**: alto contraste y patrones geométricos distintos dentro de cada esfera según tamaño y tipo.
- Animación de personaje, retroceso al disparar, partículas y textos flotantes.

### Audio (Web Audio API)
- SFX sintetizados: disparo, explosión (más aguda cuanto menor es la esfera), power-up, moneda, escudo, daño, victoria, Game Over y congelación.
- Música chiptune/synth secuenciada por código, con tempo que sube cuando quedan pocas esferas.
- Botón rápido de **mute** siempre accesible y volúmenes independientes de música/efectos.

### PWA
- `manifest.json` completo, iconos PNG reales 192/512 generados por script e icono SVG vectorial.
- **Service Worker Cache-First**: tras la primera visita, Popp! funciona 100 % offline.
- Botón “Instalar app” cuando el navegador lo permite.

### Privacidad y publicidad
- Banner de consentimiento RGPD con **Aceptar todas / Solo esenciales / Configurar**.
- Política de privacidad y cookies integrada.
- Espacios publicitarios **solo** en inicio, Game Over y resumen de nivel (nunca durante el gameplay).
- Carga de AdSense condicionada al consentimiento del usuario.

---

## 🕹️ Controles

| Acción | Teclado | Táctil |
| --- | --- | --- |
| Mover | `←` `→` o `A` `D` | Botones ◀ ▶ o arrastrar el dedo por el campo |
| Disparar | `Espacio`, `↑` o `W` | Botón FUEGO |
| Pausa | `P` o `Esc` | Botón de pausa |
| Silenciar | `M` | Botón de altavoz |

Los controles táctiles soportan **multitouch** (moverse y disparar a la vez), están pensados para evitar *ghost clicks* y se pueden forzar desde Ajustes (`Automático`, `Siempre visibles`, `Ocultos`).

---

## 🚀 Ejecutar en local

El juego usa módulos ES y Service Worker, así que necesita servirse por HTTP (no abras `index.html` con `file://`).

```bash
# Opción 1 · servidor incluido (Node 18+)
npm start

# Opción 2 · cualquier servidor estático
python -m http.server 4173
npx serve .

# Opción 3 · Vite u otro bundler con base './'
```

Abre `http://localhost:4173` (o el puerto que uses). El Service Worker solo se registra en `localhost` o HTTPS.

### Regenerar iconos

```bash
npm run icons
```

El script `tools/generate-icons.mjs` rasteriza el diseño del icono y escribe PNG reales usando únicamente `zlib` de Node (sin dependencias).

---

## 📦 Estructura

```
Popp/
├── index.html                 # Shell de la app y todos los modales
├── manifest.json              # Manifiesto PWA
├── sw.js                      # Service Worker (Cache-First)
├── package.json               # Scripts de desarrollo (sin dependencias)
├── README.md
├── assets/
│   ├── icon.svg               # Icono vectorial
│   ├── icon-192.png           # Generados por tools/generate-icons.mjs
│   └── icon-512.png
├── css/
│   └── styles.css             # Temas retro/neón y toda la interfaz
├── js/
│   ├── main.js                # Arranque y bucle principal (deltaTime)
│   ├── config.js              # Constantes, dificultades, power-ups
│   ├── levels.js              # Los 10 niveles
│   ├── game.js                # Lógica, física, colisiones, puntuación
│   ├── entities.js            # Esfera, arpón, power-up, partículas
│   ├── renderer.js            # Render Canvas de todo el juego
│   ├── backgrounds.js         # 4 fondos procedurales × 2 paletas
│   ├── audio.js               # Sintetizador + secuenciador chiptune
│   ├── input.js               # Teclado y multitouch
│   ├── ui.js                  # Menús, ajustes, HUD, RGPD, AdSense
│   ├── storage.js             # localStorage seguro (ajustes/récords/consentimiento)
│   └── pwa.js                 # Registro del SW e instalación
└── tools/
    ├── serve.mjs              # Servidor estático mínimo para pruebas
    └── generate-icons.mjs     # Rasterizador PNG sin dependencias
```

---

## 🎨 Estética y fondos

La estética se elige antes de jugar (chips rápidos en el inicio) y en **Ajustes**. Se guarda en `localStorage`.

El fondo se resuelve con `resolveBackground()`:

- `auto` → rota cada 2 niveles: Atardecer → Grid → Ruinas → Espacio.
- Cualquier selección manual se mantiene durante toda la partida.

Cada fondo tiene capa estática cacheada en un canvas offscreen y una capa animada en tiempo real (nubes, rejilla en perspectiva, niebla y polvo, estrellas y cometas), con paletas distintas para retro y neón.

---

## 📱 PWA

- `manifest.json`: `name`/`short_name` “Popp!”, `display: standalone`, `orientation: any`, colores de tema y fondo `#0b0616`, iconos SVG + PNG 192/512 (incluido `maskable`).
- `sw.js` precachea todo el app shell y responde **Cache-First**; las navegaciones caen a `index.html` si no hay red.
- **Al publicar cambios**, sube `CACHE_VERSION` en `sw.js` para invalidar la caché anterior.
- En iOS/iPadOS la instalación se hace con *Compartir → Añadir a pantalla de inicio* (Safari no implementa `beforeinstallprompt`).

---

## 💰 Publicidad (Google AdSense)

El juego **nunca** muestra publicidad durante el gameplay. Los contenedores están preparados en:

1. Inicio (`data-ad-slot="home"`).
2. Resumen de nivel (`data-ad-slot="level-complete"`).
3. Game Over (`data-ad-slot="game-over"`).

### Cómo activar AdSense

1. En `index.html`, descomenta y rellena tu ID de cliente:

   ```html
   <script>window.POPP_ADSENSE_CLIENT = 'ca-pub-XXXXXXXXXXXXXXXX';</script>
   ```

   El cargador de `js/ui.js` (`_syncAds`) **solo inyecta** el script de AdSense cuando el usuario ha aceptado publicidad.

2. Sustituye los placeholders de cada `.ad-slot` por tu bloque real:

   ```html
   <div class="ad-slot" data-ad-slot="home">
     <span class="ad-label">Publicidad</span>
     <ins class="adsbygoogle"
          style="display:block;width:100%;min-height:90px"
          data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
          data-ad-slot="1234567890"
          data-ad-format="auto"
          data-full-width-responsive="true"></ins>
   </div>
   ```

3. Tras cargar el script, inicializa cada bloque:

   ```js
   (adsbygoogle = window.adsbygoogle || []).push({});
   ```

4. Los contenedores reservan `320×50` (móvil) y `728×90` (escritorio) para evitar CLS.

> Si el usuario elige “Solo esenciales”, no se carga ningún script publicitario de terceros y los huecos permanecen como placeholder discreto.

---

## 🔒 Privacidad y RGPD

- **Responsable:** estimprog · [estimprog@gmail.com](mailto:estimprog@gmail.com).
- No hay registro ni datos enviados a servidores propios: ajustes, récord y consentimiento viven en `localStorage`.
- La publicidad personalizada solo se carga con consentimiento explícito; se puede retirar desde el modal de Privacidad.
- La política completa (finalidades, base legal, derechos, cookies de Google, AEPD) está integrada en la app.

---

## ♿ Accesibilidad

- Modo de alto contraste con patrones geométricos por tamaño y tipo de esfera (no depende solo del color).
- Controles táctiles grandes, foco visible, modales con `role="dialog"` y textos en español.
- Respeta `prefers-reduced-motion` (reduce animaciones CSS).
- `deltaTime` acotado para que el juego sea estable a distintos refrescos (60/120/144 Hz).

---

## 🧪 Verificación realizada

- Carga sin errores de consola y sin peticiones 404.
- Los 10 niveles arrancan sin solapamientos esfera/plataforma; el bucle 11+ escala la dificultad.
- Rebote elástico contra plataformas, destrucción de ladrillos, división de esferas y combo con multiplicador.
- Arpón simple, doble, ancla (3 s), láser, escudo, dinamita, reloj, 1UP, gemas.
- Pausa, reanudación, ajustes desde pausa y retorno a pausa, Game Over, reintento y avance de nivel.
- Ajustes persistentes tras recarga, restauración de valores y borrado de récords.
- Controles táctiles multitoque simulados, CRT, tema retro/neón y modo accesibilidad.
- **Service Worker verificado en modo offline real** (red cortada + recarga completa).
- Consentimiento: aceptar, solo esenciales, configurar, guardar y retirar.

---

## 🚢 Despliegue en GitHub Pages

1. Sube el contenido del proyecto a la rama que uses para Pages (`main` o `gh-pages`).
2. En GitHub: **Settings → Pages → Build and deployment → Deploy from a branch** y elige la raíz.
3. Todas las rutas son relativas (`./`), así que funciona tanto en `usuario.github.io` como en un subdirectorio del repositorio.

---

## 📄 Créditos

Desarrollado con cariño por **estimprog**.

- Web: [estimprog-del.github.io/web-personal](https://estimprog-del.github.io/web-personal/)
- Contacto: [estimprog@gmail.com](mailto:estimprog@gmail.com)

Gráficos, fondos, iconos y audio generados por código. Sin assets externos.
