/* tutorial.js — Astro Souvenir (A Starosta) · Tutorial Interactivo en 2 Partes (App + Astrología Básica) */
(function () {
  const TUTORIAL_SEEN_KEY = "astro_souvenir_tutorial_v1";

  const APP_STEPS = [
    {
      kicker: "TUTORIAL DE LA APP · PASO 1 DE 3",
      title: "Cargar datos para crear tu carta",
      videoLabel: "DEMO · CREAR Y GUARDAR CARTA",
      durationSec: 7,
      bullets: [
        "Toca <strong>+ Nueva carta</strong> en la pantalla de <strong>Datos</strong> para abrir el formulario.",
        "Completa nombre, fecha, hora y ciudad de nacimiento (si no sabes tu hora exacta, activa el casillero <strong>No conozco mi hora</strong>).",
        "Presiona <strong>Guardar carta</strong>: quedará en tu agenda para consultarla cuando quieras y puedes marcar tu carta principal con la estrella ★.",
      ],
      renderVideoSvg: () => `
        <svg viewBox="0 0 420 230" class="tut-anim-svg tut-scene-1" role="img" aria-label="Animación: crear y guardar carta natal">
          <defs>
            <linearGradient id="tBg1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#140D28"/>
              <stop offset="100%" stop-color="#0B0718"/>
            </linearGradient>
            <linearGradient id="tGold" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#E7C888"/>
              <stop offset="100%" stop-color="#C89F59"/>
            </linearGradient>
          </defs>
          <rect width="420" height="230" rx="12" fill="url(#tBg1)"/>
          <!-- Barra superior simulada -->
          <rect x="16" y="14" width="388" height="28" rx="7" fill="#1C1436" stroke="#36285E" stroke-width="1"/>
          <circle cx="32" cy="28" r="7" fill="#2A1F4A" stroke="#DFBE7D" stroke-width="1"/>
          <text x="46" y="31" font-family="Cinzel,Georgia,serif" font-size="9.5" fill="#F6E5BF" letter-spacing="1.4">ASTRO SOUVENIR</text>
          <!-- Botón + Nueva carta -->
          <g class="s1-newbtn">
            <rect x="294" y="20" width="100" height="17" rx="8" fill="#2B1F4C" stroke="#DFBE7D" stroke-width="1"/>
            <text x="344" y="31.5" text-anchor="middle" font-family="sans-serif" font-size="8.5" font-weight="700" fill="#F6E5BF">+ Nueva carta</text>
          </g>
          <!-- Fondo sutil de Datos -->
          <rect x="16" y="52" width="388" height="44" rx="8" fill="#17102E" stroke="#2D2250" stroke-width="1" opacity="0.65"/>
          <text x="28" y="70" font-family="sans-serif" font-size="8" fill="#A99EC7" letter-spacing="1">CARTAS GUARDADAS</text>
          <rect x="28" y="78" width="140" height="9" rx="4" fill="#2B214A"/>
          <rect x="16" y="106" width="388" height="106" rx="8" fill="#17102E" stroke="#2D2250" stroke-width="1" opacity="0.5"/>

          <!-- Modal emergente que aparece al hacer clic -->
          <g class="s1-modal">
            <rect x="58" y="36" width="304" height="176" rx="11" fill="#191134" stroke="#DFBE7D" stroke-width="1.3"/>
            <text x="74" y="56" font-family="Cinzel,Georgia,serif" font-size="10.5" font-weight="700" fill="#F6E5BF">Nueva carta natal</text>
            <text x="346" y="56" text-anchor="end" font-family="sans-serif" font-size="10" fill="#A99EC7">✕</text>
            <!-- Campo Nombre -->
            <text x="74" y="73" font-family="sans-serif" font-size="7.5" fill="#B9ADDB">NOMBRE</text>
            <rect x="74" y="77" width="272" height="22" rx="5" fill="#100A22" stroke="#3E3069" stroke-width="1"/>
            <text x="82" y="91" font-family="sans-serif" font-size="9.5" fill="#F8F3E8" class="s1-type-name">Sofía</text>
            <!-- Campos Fecha y Hora -->
            <text x="74" y="112" font-family="sans-serif" font-size="7.5" fill="#B9ADDB">FECHA Y HORA</text>
            <rect x="74" y="116" width="130" height="21" rx="5" fill="#100A22" stroke="#3E3069" stroke-width="1"/>
            <text x="82" y="130" font-family="monospace" font-size="9" fill="#F6E5BF" class="s1-type-date">15/06/1995</text>
            <rect x="212" y="116" width="134" height="21" rx="5" fill="#100A22" stroke="#3E3069" stroke-width="1"/>
            <text x="220" y="130" font-family="monospace" font-size="9" fill="#F6E5BF" class="s1-type-date">14:30 hs</text>
            <!-- Campo Ciudad -->
            <text x="74" y="150" font-family="sans-serif" font-size="7.5" fill="#B9ADDB">LUGAR DE NACIMIENTO</text>
            <rect x="74" y="154" width="272" height="21" rx="5" fill="#100A22" stroke="#3E3069" stroke-width="1"/>
            <text x="82" y="168" font-family="sans-serif" font-size="9" fill="#F8F3E8" class="s1-type-city">Santa Fe, Santa Fe, Argentina</text>
            <!-- Botón Guardar -->
            <g class="s1-savebtn">
              <rect x="194" y="183" width="152" height="21" rx="6" fill="url(#tGold)"/>
              <text x="270" y="196.5" text-anchor="middle" font-family="Cinzel,Georgia,serif" font-size="9" font-weight="700" fill="#140D28">Guardar carta</text>
            </g>
          </g>

          <!-- Confirmación Toast -->
          <g class="s1-toast">
            <rect x="122" y="192" width="176" height="24" rx="12" fill="#1B3A2F" stroke="#5AC48B" stroke-width="1.1"/>
            <text x="210" y="207" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="700" fill="#B8F5D2">✓ Carta guardada en tu agenda</text>
          </g>

          <!-- Cursor animado -->
          <g class="s1-cursor">
            <circle cx="0" cy="0" r="11" fill="#DFBE7D" opacity="0.22" class="tut-click-ring"/>
            <path d="M 0 0 L 0 15 L 4 11.5 L 7.5 17 L 9.8 15.8 L 6.4 10.2 L 11.5 10.2 Z" fill="#FFF7E2" stroke="#140D28" stroke-width="1.1"/>
          </g>
        </svg>
      `,
    },
    {
      kicker: "TUTORIAL DE LA APP · PASO 2 DE 3",
      title: "Visualizar tu carta y la rueda",
      videoLabel: "DEMO · EXPLORAR RUEDA Y DESCARGAR",
      durationSec: 7,
      bullets: [
        "Elige a la persona y el <strong>tipo de carta</strong> (Natal, Revolución Solar, Sinastría, etc.) y toca <strong>Ver Carta</strong>.",
        "Toca cualquier <strong>planeta</strong> en la rueda para iluminar al instante sus aspectos y ver su grado y casa.",
        "Usa las pestañas <strong>Planetas</strong>, <strong>Casas</strong> y <strong>Elementos</strong>, o toca <strong>↓ Descargar</strong> para guardar la lámina en alta resolución.",
      ],
      renderVideoSvg: () => `
        <svg viewBox="0 0 420 230" class="tut-anim-svg tut-scene-2" role="img" aria-label="Animación: visualizar rueda astral y descargar carta">
          <defs>
            <linearGradient id="tBg2" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#140D28"/>
              <stop offset="100%" stop-color="#0B0718"/>
            </linearGradient>
          </defs>
          <rect width="420" height="230" rx="12" fill="url(#tBg2)"/>
          <!-- Cabecera de Carta -->
          <rect x="16" y="14" width="388" height="28" rx="7" fill="#1C1436" stroke="#36285E" stroke-width="1"/>
          <text x="28" y="31" font-family="Cinzel,Georgia,serif" font-size="9.5" fill="#DFBE7D">ASTROLABIO · PLACIDUS</text>
          <g class="s2-dlbtn">
            <rect x="308" y="19" width="88" height="18" rx="6" fill="#2A1E4D" stroke="#DFBE7D" stroke-width="1.1"/>
            <text x="352" y="31" text-anchor="middle" font-family="sans-serif" font-size="8.5" font-weight="700" fill="#F6E5BF">↓ Descargar</text>
          </g>

          <!-- Rueda astrológica animada a la izquierda -->
          <g transform="translate(122, 132)">
            <circle cx="0" cy="0" r="76" fill="#120B26" stroke="#DFBE7D" stroke-width="1.2" opacity="0.9"/>
            <circle cx="0" cy="0" r="61" fill="none" stroke="#4D3D7B" stroke-width="0.9"/>
            <circle cx="0" cy="0" r="32" fill="#0E081F" stroke="#3A2D63" stroke-width="0.9"/>
            <!-- Divisiones de signos/casas -->
            <g stroke="#3A2D63" stroke-width="0.7" opacity="0.75">
              <line x1="-76" y1="0" x2="76" y2="0"/>
              <line x1="0" y1="-76" x2="0" y2="76"/>
              <line x1="-54" y1="-54" x2="54" y2="54"/>
              <line x1="-54" y1="54" x2="54" y2="-54"/>
            </g>
            <!-- Líneas de aspecto que se iluminan al tocar el Sol -->
            <g class="s2-aspects">
              <line x1="-30" y1="-28" x2="36" y2="-16" stroke="#75A3E0" stroke-width="1.7"/>
              <line x1="-30" y1="-28" x2="18" y2="38" stroke="#E0755C" stroke-width="1.7"/>
              <line x1="-30" y1="-28" x2="-36" y2="24" stroke="#DFBE7D" stroke-width="1.4" stroke-dasharray="3 2"/>
            </g>
            <!-- Planetas -->
            <g class="s2-planet-sun">
              <circle cx="-30" cy="-28" r="12" fill="#DFBE7D" opacity="0.22"/>
              <circle cx="-30" cy="-28" r="8" fill="#1E143B" stroke="#F6E5BF" stroke-width="1.4"/>
              <text x="-30" y="-24.5" text-anchor="middle" font-family="serif" font-size="11" fill="#F6E5BF">☉</text>
            </g>
            <circle cx="36" cy="-16" r="7" fill="#1A1233" stroke="#9B82DA" stroke-width="1"/>
            <text x="36" y="-12.5" text-anchor="middle" font-family="serif" font-size="10" fill="#DECFFF">☽</text>
            <circle cx="18" cy="38" r="7" fill="#1A1233" stroke="#DFBE7D" stroke-width="1"/>
            <text x="18" y="41.5" text-anchor="middle" font-family="serif" font-size="10" fill="#F6E5BF">♀</text>
            <circle cx="-36" cy="24" r="7" fill="#1A1233" stroke="#E0755C" stroke-width="1"/>
            <text x="-36" y="27.5" text-anchor="middle" font-family="serif" font-size="10" fill="#F4A38E">♂</text>
          </g>

          <!-- Panel derecho: Inspector de planeta + mini lámina descargada -->
          <g class="s2-inspector">
            <rect x="220" y="58" width="182" height="84" rx="9" fill="#1A1235" stroke="#DFBE7D" stroke-width="1.1"/>
            <text x="232" y="75" font-family="Cinzel,Georgia,serif" font-size="8" fill="#DFBE7D" letter-spacing="1">PLANETA SELECCIONADO</text>
            <text x="232" y="92" font-family="Cinzel,Georgia,serif" font-size="11.5" font-weight="700" fill="#F8F3E8">☉ Sol en Géminis</text>
            <text x="232" y="107" font-family="monospace" font-size="8.5" fill="#CFC4EC">24°18' · Casa 9</text>
            <rect x="232" y="116" width="70" height="16" rx="5" fill="#1A2C4A" stroke="#75A3E0" stroke-width="0.8"/>
            <text x="267" y="127" text-anchor="middle" font-family="sans-serif" font-size="7.8" fill="#B5D3FA">△ Luna 0.6°</text>
            <rect x="308" y="116" width="82" height="16" rx="5" fill="#3D1F25" stroke="#E0755C" stroke-width="0.8"/>
            <text x="349" y="127" text-anchor="middle" font-family="sans-serif" font-size="7.8" fill="#F7B7A8">□ Venus 2.1°</text>
          </g>

          <!-- Tarjeta de descarga lista -->
          <g class="s2-dlcard">
            <rect x="220" y="154" width="182" height="58" rx="9" fill="#162A27" stroke="#5AC48B" stroke-width="1.1"/>
            <text x="232" y="174" font-family="sans-serif" font-size="9" font-weight="700" fill="#B8F5D2">✓ Lámina lista en PNG</text>
            <text x="232" y="189" font-family="sans-serif" font-size="8" fill="#9DD6BC">Rueda + grados + tabla de casas</text>
            <text x="232" y="201" font-family="sans-serif" font-size="8" fill="#9DD6BC">y matriz de aspectos lista para imprimir.</text>
          </g>

          <!-- Cursor animado -->
          <g class="s2-cursor">
            <circle cx="0" cy="0" r="11" fill="#DFBE7D" opacity="0.22"/>
            <path d="M 0 0 L 0 15 L 4 11.5 L 7.5 17 L 9.8 15.8 L 6.4 10.2 L 11.5 10.2 Z" fill="#FFF7E2" stroke="#140D28" stroke-width="1.1"/>
          </g>
        </svg>
      `,
    },
    {
      kicker: "TUTORIAL DE LA APP · PASO 3 DE 3",
      title: "Lectura e interpretación de la carta",
      videoLabel: "DEMO · LECTURA Y ASPECTOS PARTILES",
      durationSec: 7,
      bullets: [
        "Entra en la pestaña <strong>Lectura</strong> (o toca el botón al pie de tu carta) para recorrer la interpretación completa.",
        "Alterna entre <strong>Signos</strong>, <strong>Casas</strong> y <strong>Aspectos</strong> (o afinidad e interaspectos si elegiste Sinastría).",
        "Presta especial atención a los avisos dorados <strong>★ PARTIL</strong>: marcan aspectos casi exactos (menos de 1°), los más intensos de la carta.",
      ],
      renderVideoSvg: () => `
        <svg viewBox="0 0 420 230" class="tut-anim-svg tut-scene-3" role="img" aria-label="Animación: recorrer la lectura astrológica">
          <defs>
            <linearGradient id="tBg3" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#140D28"/>
              <stop offset="100%" stop-color="#0B0718"/>
            </linearGradient>
          </defs>
          <rect width="420" height="230" rx="12" fill="url(#tBg3)"/>
          <!-- Pestañas de Lectura -->
          <rect x="20" y="16" width="380" height="28" rx="8" fill="#17102E" stroke="#33265A" stroke-width="1"/>
          <rect x="25" y="20" width="118" height="20" rx="6" fill="#211740"/>
          <text x="84" y="33" text-anchor="middle" font-family="sans-serif" font-size="8.5" fill="#B5A9D6">Signos y Asc.</text>
          <rect x="150" y="20" width="118" height="20" rx="6" fill="#211740"/>
          <text x="209" y="33" text-anchor="middle" font-family="sans-serif" font-size="8.5" fill="#B5A9D6">Casas y Ejes</text>
          <g class="s3-tab-asp">
            <rect x="275" y="20" width="120" height="20" rx="6" fill="#32235C" stroke="#DFBE7D" stroke-width="1.1"/>
            <text x="335" y="33" text-anchor="middle" font-family="sans-serif" font-size="8.5" font-weight="700" fill="#F6E5BF">Aspectos</text>
          </g>

          <!-- Tarjeta 1 cerrada / abierta -->
          <g class="s3-card1">
            <rect x="20" y="54" width="380" height="92" rx="9" fill="#1A1235" stroke="#DFBE7D" stroke-width="1.15"/>
            <text x="34" y="74" font-family="Cinzel,Georgia,serif" font-size="10.5" font-weight="700" fill="#F8F3E8">☉ Sol Trígono ☽ Luna</text>
            <g class="s3-partil">
              <rect x="192" y="62" width="58" height="16" rx="8" fill="#DFBE7D"/>
              <text x="221" y="73" text-anchor="middle" font-family="sans-serif" font-size="7.5" font-weight="800" fill="#140D28">★ PARTIL</text>
            </g>
            <text x="386" y="74" text-anchor="end" font-family="monospace" font-size="8.5" fill="#DFBE7D">0.4°</text>
            <g class="s3-card-body">
              <rect x="34" y="86" width="346" height="7" rx="3.5" fill="#3D3166"/>
              <rect x="34" y="99" width="318" height="7" rx="3.5" fill="#322757"/>
              <rect x="34" y="112" width="286" height="7" rx="3.5" fill="#322757"/>
              <text x="34" y="135" font-family="sans-serif" font-size="8" fill="#DFBE7D">✦ Contacto exacto: armonía directa entre voluntad y emoción.</text>
            </g>
          </g>

          <!-- Tarjeta 2 debajo -->
          <g class="s3-card2">
            <rect x="20" y="156" width="380" height="54" rx="9" fill="#160F2E" stroke="#36285E" stroke-width="1"/>
            <text x="34" y="177" font-family="Cinzel,Georgia,serif" font-size="10" font-weight="700" fill="#E8E1F7">♀ Venus en Casa 7 · Puente a Casa 8</text>
            <text x="34" y="195" font-family="sans-serif" font-size="8.5" fill="#A99EC7">Toca cada tarjeta para desplegar su interpretación completa ▾</text>
          </g>

          <!-- Cursor animado -->
          <g class="s3-cursor">
            <circle cx="0" cy="0" r="11" fill="#DFBE7D" opacity="0.22"/>
            <path d="M 0 0 L 0 15 L 4 11.5 L 7.5 17 L 9.8 15.8 L 6.4 10.2 L 11.5 10.2 Z" fill="#FFF7E2" stroke="#140D28" stroke-width="1.1"/>
          </g>
        </svg>
      `,
    },
  ];

  const ASTRO_STEPS = [
    {
      kicker: "ASTROLOGÍA BÁSICA · PASO 1 DE 3",
      title: "¿Qué es cada tipo de carta?",
      subtitle: "Cada consulta mira el cielo desde un ángulo distinto para acompañarte en distintos momentos.",
      visualHtml: `
        <div class="astro-diagram-banner">
          <div class="astro-pill-mini gold">☉ Carta Natal · Base</div>
          <div class="astro-pill-mini">↻ Rev. Solar · Tu año</div>
          <div class="astro-pill-mini amethyst">✦ Sinastría · Vínculo</div>
          <div class="astro-pill-mini">◎ Tránsitos · Hoy</div>
        </div>
      `,
      cards: [
        {
          icon: "☉",
          color: "#F6E5BF",
          name: "Carta Natal",
          desc: "Es la foto exacta del cielo en el momento y lugar en que naciste. Funciona como tu mapa base: muestra tu forma de sentir, pensar, vincularte y tus talentos principales.",
        },
        {
          icon: "↻",
          color: "#DFBE7D",
          name: "Revolución Solar",
          desc: "Se calcula cada año cuando el Sol vuelve al mismo grado en que estaba al nacer (cerca de tu cumpleaños). Muestra el clima y las áreas de vida que toman protagonismo durante ese año.",
        },
        {
          icon: "◎",
          color: "#C4A8FF",
          name: "Revolución Solar Compuesta",
          desc: "Compara la Revolución Solar de dos personas en un mismo año para ver cómo sintonizan sus ciclos anuales, qué temas comparten y dónde necesitan acompañarse.",
        },
        {
          icon: "✦",
          color: "#E09AD0",
          name: "Sinastría de Parejas",
          desc: "Superpone dos cartas natales para explorar la dinámica del vínculo: química afectiva, ritmo emocional, comunicación, convivencia y aprendizajes mutuos.",
        },
        {
          icon: "☄",
          color: "#75A3E0",
          name: "Tránsitos",
          desc: "Muestra dónde están hoy los planetas en el cielo y cómo dialogan con tu carta natal, señalando momentos de impulso, revisión o cambio.",
        },
      ],
    },
    {
      kicker: "ASTROLOGÍA BÁSICA · PASO 2 DE 3",
      title: "Signos, Planetas, Casas y Elementos",
      subtitle: "Una regla simple para leer cualquier posición: el Planeta es QUÉ actúa, el Signo es CÓMO y la Casa es DÓNDE.",
      visualHtml: `
        <div class="astro-formula-strip">
          <div class="astro-formula-box"><strong>Planeta</strong><span>QUÉ energía</span></div>
          <span class="astro-formula-op">+</span>
          <div class="astro-formula-box"><strong>Signo</strong><span>CÓMO actúa</span></div>
          <span class="astro-formula-op">+</span>
          <div class="astro-formula-box"><strong>Casa</strong><span>DÓNDE se vive</span></div>
        </div>
      `,
      cards: [
        {
          icon: "☉",
          color: "#F6E5BF",
          name: "Planetas (el «qué»)",
          desc: "Cada planeta simboliza una parte de ti: el Sol tu identidad, la Luna tus emociones, Mercurio tu mente, Venus cómo amas, Marte tu deseo e iniciativa, y los planetas lentos tus grandes procesos.",
        },
        {
          icon: "♈",
          color: "#DFBE7D",
          name: "Signos (el «cómo»)",
          desc: "Los 12 signos del zodíaco describen el estilo o personalidad con que se expresa un planeta. Por ejemplo, Marte en Libra actúa buscando acuerdos, mientras Marte en Aries va directo a la acción.",
        },
        {
          icon: "⌂",
          color: "#B99DF2",
          name: "Casas (el «dónde»)",
          desc: "Son los 12 escenarios concretos de la vida cotidiana: identidad (Casa 1), recursos (2), hogar (4), creatividad (5), pareja (7), vocación (10)... Se calculan gracias a tu hora exacta de nacimiento.",
        },
        {
          icon: "❖",
          color: "#75C496",
          name: "Los 4 Elementos (tu temperamento)",
          desc: "<strong>Fuego</strong> (impulso y entusiasmo), <strong>Tierra</strong> (estabilidad y concreción), <strong>Aire</strong> (ideas y diálogo) y <strong>Agua</strong> (sensibilidad e intuición). Ver cuáles predominan te muestra tu ritmo natural.",
        },
      ],
    },
    {
      kicker: "ASTROLOGÍA BÁSICA · PASO 3 DE 3",
      title: "Aspectos y Cúspides",
      subtitle: "Los aspectos muestran cómo conversan los planetas entre sí; las cúspides son las puertas donde empieza cada casa.",
      visualHtml: `
        <svg viewBox="0 0 380 112" class="astro-mini-svg" role="img" aria-label="Diagrama de aspectos y cúspides">
          <rect width="380" height="112" rx="10" fill="#120B25" stroke="#35285D" stroke-width="1"/>
          <!-- Mini rueda de aspectos a la izquierda -->
          <g transform="translate(64, 56)">
            <circle cx="0" cy="0" r="40" fill="#181031" stroke="#DFBE7D" stroke-width="1"/>
            <line x1="-26" y1="-16" x2="28" y2="-12" stroke="#75A3E0" stroke-width="1.8"/>
            <line x1="-26" y1="-16" x2="12" y2="30" stroke="#E0755C" stroke-width="1.8"/>
            <circle cx="-26" cy="-16" r="6" fill="#2A1D4D" stroke="#F6E5BF" stroke-width="1.2"/>
            <text x="-26" y="-13" text-anchor="middle" font-family="serif" font-size="8.5" fill="#F6E5BF">☉</text>
            <circle cx="28" cy="-12" r="5.5" fill="#1D2A4A" stroke="#75A3E0" stroke-width="1"/>
            <text x="28" y="-9" text-anchor="middle" font-family="serif" font-size="8" fill="#B5D3FA">☽</text>
            <circle cx="12" cy="30" r="5.5" fill="#3E1E24" stroke="#E0755C" stroke-width="1"/>
            <text x="12" y="33" text-anchor="middle" font-family="serif" font-size="8" fill="#F7B7A8">♂</text>
          </g>
          <!-- Leyenda clara a la derecha -->
          <text x="124" y="28" font-family="Cinzel,Georgia,serif" font-size="9" font-weight="700" fill="#F6E5BF">DIÁLOGO EN LA RUEDA</text>
          <circle cx="130" cy="44" r="4" fill="#DFBE7D"/>
          <text x="140" y="47" font-family="sans-serif" font-size="8.6" fill="#E9E2F8">Conjunción (0°): dos energías unidas</text>
          <circle cx="130" cy="63" r="4" fill="#75A3E0"/>
          <text x="140" y="66" font-family="sans-serif" font-size="8.6" fill="#E9E2F8">Trígono / Sextil: fluidez y facilidad</text>
          <circle cx="130" cy="82" r="4" fill="#E0755C"/>
          <text x="140" y="85" font-family="sans-serif" font-size="8.6" fill="#E9E2F8">Cuadratura / Oposición: reto y motor</text>
          <text x="124" y="101" font-family="sans-serif" font-size="8.2" font-weight="700" fill="#DFBE7D">★ Partil (&lt; 1°): aspecto exacto, el más intenso</text>
        </svg>
      `,
      cards: [
        {
          icon: "△",
          color: "#75A3E0",
          name: "Aspectos (diálogo entre planetas)",
          desc: "Son las distancias en grados que conectan dos planetas. Los <strong>armónicos</strong> (Trígono y Sextil) fluyen con naturalidad; los <strong>tensos</strong> (Cuadratura y Oposición) generan fricción que te impulsa a crecer; la <strong>Conjunción</strong> fusiona ambas energías.",
        },
        {
          icon: "★",
          color: "#F6E5BF",
          name: "Aspecto Partil (orbe menor a 1°)",
          desc: "Cuando dos planetas coinciden casi en el mismo grado exacto, el aspecto se llama <strong>Partil</strong>. Es la señal más directa y potente de toda la carta.",
        },
        {
          icon: "⟁",
          color: "#DFBE7D",
          name: "Cúspides (las puertas de cada casa)",
          desc: "Es la línea exacta donde empieza cada casa. Las más importantes son el <strong>Ascendente</strong> (cúspide de la Casa 1) y el <strong>Medio Cielo</strong> (cúspide de la Casa 10). Si un planeta está a menos de 3° de la casa siguiente, puede sentirse como un puente entre ambas.",
        },
      ],
    },
  ];

  const tutState = {
    track: "app", // "app" | "astro"
    step: 0,
    paused: false,
    progressTimer: null,
    progressPct: 0,
  };

  function hasSeenAppTutorial() {
    try {
      return localStorage.getItem(TUTORIAL_SEEN_KEY) === "1";
    } catch {
      return false;
    }
  }

  function markAppTutorialSeen() {
    try {
      localStorage.setItem(TUTORIAL_SEEN_KEY, "1");
    } catch {
      // Ignorar si almacenamiento local no está disponible
    }
  }

  function stopProgressTimer() {
    if (tutState.progressTimer) {
      clearInterval(tutState.progressTimer);
      tutState.progressTimer = null;
    }
  }

  function startProgressTimer() {
    stopProgressTimer();
    const fill = document.getElementById("tutProgressFill");
    const statusPill = document.getElementById("tutPlayStatus");
    const stage = document.getElementById("tutVideoStage");
    if (tutState.track !== "app" || !fill) return;
    const stepDef = APP_STEPS[tutState.step] || APP_STEPS[0];
    const stepMs = (stepDef.durationSec || 7) * 1000;
    const tickMs = 70;
    const deltaPct = (tickMs / stepMs) * 100;

    if (stage) stage.classList.toggle("is-paused", tutState.paused);
    if (statusPill) statusPill.textContent = tutState.paused ? "❚❚ PAUSA" : "● EN REPRODUCCIÓN";

    tutState.progressTimer = setInterval(() => {
      if (tutState.paused) return;
      tutState.progressPct = (tutState.progressPct + deltaPct) % 100;
      fill.style.width = `${tutState.progressPct.toFixed(1)}%`;
    }, tickMs);
  }

  function renderModal() {
    const overlay = document.getElementById("tutorialModalOverlay");
    if (!overlay) return;

    const isApp = tutState.track === "app";
    const steps = isApp ? APP_STEPS : ASTRO_STEPS;
    const idx = Math.max(0, Math.min(steps.length - 1, tutState.step));
    tutState.step = idx;
    const cur = steps[idx];

    document.getElementById("tutKicker").textContent = cur.kicker;
    document.getElementById("tutTitle").textContent = cur.title;

    // Resaltar pestaña de modo superior dentro del modal
    document.querySelectorAll("[data-tuttrack]").forEach((btn) => {
      const act = btn.dataset.tuttrack === tutState.track;
      btn.classList.toggle("active", act);
      btn.setAttribute("aria-pressed", act ? "true" : "false");
    });

    const bodyMount = document.getElementById("tutBodyMount");
    if (isApp) {
      tutState.paused = false;
      tutState.progressPct = 0;
      bodyMount.innerHTML = `
        <div id="tutVideoStage" class="tut-video-stage">
          <div class="tut-video-chrome">
            <span class="tut-video-label">${cur.videoLabel}</span>
            <span id="tutPlayStatus" class="tut-video-live">● EN REPRODUCCIÓN</span>
          </div>
          <div id="tutVideoViewport" class="tut-video-viewport">
            ${cur.renderVideoSvg()}
          </div>
          <div class="tut-video-controls">
            <button type="button" id="tutPlayPauseBtn" class="tut-ctrl-btn" aria-label="Pausar o reanudar demostración">❚❚ Pausa</button>
            <div class="tut-progress-track">
              <div id="tutProgressFill" class="tut-progress-fill" style="width:0%"></div>
            </div>
            <button type="button" id="tutReplayBtn" class="tut-ctrl-btn" aria-label="Reiniciar demostración">↻</button>
          </div>
        </div>
        <ul class="tut-bullets">
          ${cur.bullets.map((b) => `<li>${b}</li>`).join("")}
        </ul>
      `;

      const playPauseBtn = document.getElementById("tutPlayPauseBtn");
      const replayBtn = document.getElementById("tutReplayBtn");
      const stage = document.getElementById("tutVideoStage");
      const statusPill = document.getElementById("tutPlayStatus");

      if (playPauseBtn) {
        playPauseBtn.addEventListener("click", () => {
          tutState.paused = !tutState.paused;
          playPauseBtn.textContent = tutState.paused ? "▶ Reproducir" : "❚❚ Pausa";
          if (stage) stage.classList.toggle("is-paused", tutState.paused);
          if (statusPill) statusPill.textContent = tutState.paused ? "❚❚ PAUSA" : "● EN REPRODUCCIÓN";
        });
      }
      if (replayBtn) {
        replayBtn.addEventListener("click", () => {
          const vp = document.getElementById("tutVideoViewport");
          if (vp) {
            vp.innerHTML = cur.renderVideoSvg();
          }
          tutState.paused = false;
          tutState.progressPct = 0;
          if (playPauseBtn) playPauseBtn.textContent = "❚❚ Pausa";
          if (stage) stage.classList.remove("is-paused");
          if (statusPill) statusPill.textContent = "● EN REPRODUCCIÓN";
          const fill = document.getElementById("tutProgressFill");
          if (fill) fill.style.width = "0%";
        });
      }
      startProgressTimer();
    } else {
      stopProgressTimer();
      bodyMount.innerHTML = `
        <p class="tut-astro-sub">${cur.subtitle}</p>
        ${cur.visualHtml || ""}
        <div class="tut-astro-cards">
          ${cur.cards
            .map(
              (c) => `
            <div class="tut-astro-card">
              <div class="tut-astro-icon" style="color:${c.color};border-color:${c.color}55;">${c.icon}</div>
              <div class="tut-astro-copy">
                <strong>${c.name}</strong>
                <p>${c.desc}</p>
              </div>
            </div>`
            )
            .join("")}
        </div>
      `;
    }

    // Puntos de paso
    const dotsEl = document.getElementById("tutDotsMount");
    dotsEl.innerHTML = steps
      .map(
        (_, i) =>
          `<button type="button" class="tut-dot ${i === idx ? "active" : ""}" data-tutstep="${i}" aria-label="Ir al paso ${
            i + 1
          }"></button>`
      )
      .join("");
    dotsEl.querySelectorAll("[data-tutstep]").forEach((dot) => {
      dot.addEventListener("click", () => {
        tutState.step = Number(dot.dataset.tutstep) || 0;
        renderModal();
      });
    });

    const prevBtn = document.getElementById("tutPrevBtn");
    const nextBtn = document.getElementById("tutNextBtn");
    const crossBtn = document.getElementById("tutCrossTrackBtn");

    prevBtn.disabled = idx === 0;
    prevBtn.style.visibility = idx === 0 ? "hidden" : "visible";
    nextBtn.textContent = idx === steps.length - 1 ? "¡Entendido!" : "Siguiente →";

    if (crossBtn) {
      if (isApp && idx === steps.length - 1) {
        crossBtn.style.display = "inline-flex";
        crossBtn.textContent = "✦ Ver Astrología básica →";
      } else {
        crossBtn.style.display = "none";
      }
    }
  }

  function open(track, startStep) {
    const overlay = document.getElementById("tutorialModalOverlay");
    if (!overlay) return;
    tutState.track = track === "astro" ? "astro" : "app";
    tutState.step = typeof startStep === "number" ? startStep : 0;
    tutState.paused = false;
    overlay.style.display = "flex";
    renderModal();
  }

  function close() {
    const overlay = document.getElementById("tutorialModalOverlay");
    if (!overlay) return;
    stopProgressTimer();
    if (tutState.track === "app") {
      markAppTutorialSeen();
    }
    overlay.style.display = "none";
  }

  function init() {
    const appBtn = document.getElementById("openAppTutorialBtn");
    const astroBtn = document.getElementById("openAstroGuideBtn");
    const closeBtn = document.getElementById("closeTutorialModalBtn");
    const overlay = document.getElementById("tutorialModalOverlay");
    const prevBtn = document.getElementById("tutPrevBtn");
    const nextBtn = document.getElementById("tutNextBtn");
    const crossBtn = document.getElementById("tutCrossTrackBtn");

    if (appBtn) appBtn.addEventListener("click", () => open("app", 0));
    if (astroBtn) astroBtn.addEventListener("click", () => open("astro", 0));
    if (closeBtn) closeBtn.addEventListener("click", close);
    if (overlay) {
      overlay.addEventListener("click", (ev) => {
        if (ev.target.id === "tutorialModalOverlay") close();
      });
    }

    document.querySelectorAll("[data-tuttrack]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (tutState.track === "app") markAppTutorialSeen();
        tutState.track = btn.dataset.tuttrack === "astro" ? "astro" : "app";
        tutState.step = 0;
        renderModal();
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        if (tutState.step > 0) {
          tutState.step -= 1;
          renderModal();
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        const steps = tutState.track === "app" ? APP_STEPS : ASTRO_STEPS;
        if (tutState.step < steps.length - 1) {
          tutState.step += 1;
          renderModal();
        } else {
          close();
        }
      });
    }

    if (crossBtn) {
      crossBtn.addEventListener("click", () => {
        markAppTutorialSeen();
        tutState.track = "astro";
        tutState.step = 0;
        renderModal();
      });
    }
  }

  window.AstroTutorial = {
    init,
    open,
    close,
    hasSeenAppTutorial,
    markAppTutorialSeen,
    maybeOpenFirstTime() {
      if (!hasSeenAppTutorial()) {
        open("app", 0);
      }
    },
  };
})();
