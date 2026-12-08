/* tutorial.js — Astro Souvenir (A Starosta) · Tutorial Interactivo Uniforme con Swipe (App + Astrología Básica) */
(function () {
  const TUTORIAL_SEEN_KEY = "astro_souvenir_tutorial_v1";

  const APP_STEPS = [
    {
      kicker: "CÓMO USAR LA APP · PASO 1 DE 3",
      title: "Cargar datos para crear tu carta",
      videoLabel: "DEMO · CREAR Y GUARDAR CARTA",
      durationSec: 7,
      bullets: [
        "Toca <strong>+ Nueva carta</strong> en <strong>Datos</strong> para abrir el registro.",
        "Carga nombre, fecha, hora y ciudad (o marca <strong>No conozco mi hora</strong>).",
        "Pulsa <strong>Guardar carta</strong>: queda en tu agenda y puedes destacarla con ★.",
      ],
      renderVideoSvg: () => `
        <svg viewBox="0 0 420 206" class="tut-anim-svg tut-scene-1" role="img" aria-label="Animación: crear y guardar carta natal">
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
          <rect width="420" height="206" rx="10" fill="url(#tBg1)"/>
          <rect x="16" y="12" width="388" height="26" rx="7" fill="#1C1436" stroke="#36285E" stroke-width="1"/>
          <circle cx="32" cy="25" r="6.5" fill="#2A1F4A" stroke="#DFBE7D" stroke-width="1"/>
          <text x="45" y="28" font-family="Cinzel,Georgia,serif" font-size="9" fill="#F6E5BF" letter-spacing="1.4">ASTRO SOUVENIR</text>
          <g class="s1-newbtn">
            <rect x="296" y="17" width="98" height="16" rx="8" fill="#2B1F4C" stroke="#DFBE7D" stroke-width="1"/>
            <text x="345" y="28" text-anchor="middle" font-family="sans-serif" font-size="8.2" font-weight="700" fill="#F6E5BF">+ Nueva carta</text>
          </g>
          <rect x="16" y="46" width="388" height="40" rx="8" fill="#17102E" stroke="#2D2250" stroke-width="1" opacity="0.65"/>
          <text x="28" y="63" font-family="sans-serif" font-size="7.8" fill="#A99EC7" letter-spacing="1">CARTAS GUARDADAS</text>
          <rect x="28" y="70" width="136" height="8" rx="4" fill="#2B214A"/>
          <rect x="16" y="94" width="388" height="98" rx="8" fill="#17102E" stroke="#2D2250" stroke-width="1" opacity="0.5"/>

          <g class="s1-modal">
            <rect x="58" y="28" width="304" height="162" rx="10" fill="#191134" stroke="#DFBE7D" stroke-width="1.25"/>
            <text x="74" y="47" font-family="Cinzel,Georgia,serif" font-size="10" font-weight="700" fill="#F6E5BF">Nueva carta natal</text>
            <text x="346" y="47" text-anchor="end" font-family="sans-serif" font-size="9.5" fill="#A99EC7">✕</text>
            <text x="74" y="63" font-family="sans-serif" font-size="7.2" fill="#B9ADDB">NOMBRE</text>
            <rect x="74" y="67" width="272" height="20" rx="5" fill="#100A22" stroke="#3E3069" stroke-width="1"/>
            <text x="82" y="80" font-family="sans-serif" font-size="9" fill="#F8F3E8" class="s1-type-name">Sofía</text>
            <text x="74" y="99" font-family="sans-serif" font-size="7.2" fill="#B9ADDB">FECHA Y HORA</text>
            <rect x="74" y="103" width="130" height="19" rx="5" fill="#100A22" stroke="#3E3069" stroke-width="1"/>
            <text x="82" y="116" font-family="monospace" font-size="8.6" fill="#F6E5BF" class="s1-type-date">15/06/1995</text>
            <rect x="212" y="103" width="134" height="19" rx="5" fill="#100A22" stroke="#3E3069" stroke-width="1"/>
            <text x="220" y="116" font-family="monospace" font-size="8.6" fill="#F6E5BF" class="s1-type-date">14:30 hs</text>
            <text x="74" y="134" font-family="sans-serif" font-size="7.2" fill="#B9ADDB">LUGAR DE NACIMIENTO</text>
            <rect x="74" y="138" width="272" height="19" rx="5" fill="#100A22" stroke="#3E3069" stroke-width="1"/>
            <text x="82" y="151" font-family="sans-serif" font-size="8.6" fill="#F8F3E8" class="s1-type-city">Santa Fe, Santa Fe, Argentina</text>
            <g class="s1-savebtn">
              <rect x="194" y="164" width="152" height="19" rx="5" fill="url(#tGold)"/>
              <text x="270" y="176.5" text-anchor="middle" font-family="Cinzel,Georgia,serif" font-size="8.6" font-weight="700" fill="#140D28">Guardar carta</text>
            </g>
          </g>

          <g class="s1-toast">
            <rect x="122" y="172" width="176" height="22" rx="11" fill="#1B3A2F" stroke="#5AC48B" stroke-width="1.1"/>
            <text x="210" y="186" text-anchor="middle" font-family="sans-serif" font-size="8.6" font-weight="700" fill="#B8F5D2">✓ Carta guardada en tu agenda</text>
          </g>

          <g class="s1-cursor">
            <circle cx="0" cy="0" r="10" fill="#DFBE7D" opacity="0.22"/>
            <path d="M 0 0 L 0 14 L 3.8 10.8 L 7 16 L 9.2 14.8 L 6 9.6 L 10.8 9.6 Z" fill="#FFF7E2" stroke="#140D28" stroke-width="1.1"/>
          </g>
        </svg>
      `,
    },
    {
      kicker: "CÓMO USAR LA APP · PASO 2 DE 3",
      title: "Visualizar tu carta y la rueda",
      videoLabel: "DEMO · EXPLORAR RUEDA Y DESCARGAR",
      durationSec: 7,
      bullets: [
        "Elige persona y <strong>tipo de carta</strong> y toca <strong>Ver Carta</strong>.",
        "Toca cualquier <strong>planeta</strong> en la rueda para iluminar sus aspectos y grado.",
        "Alterna Planetas, Casas y Elementos o pulsa <strong>↓ Descargar</strong> para bajar la lámina.",
      ],
      renderVideoSvg: () => `
        <svg viewBox="0 0 420 206" class="tut-anim-svg tut-scene-2" role="img" aria-label="Animación: visualizar rueda astral y descargar carta">
          <defs>
            <linearGradient id="tBg2" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#140D28"/>
              <stop offset="100%" stop-color="#0B0718"/>
            </linearGradient>
          </defs>
          <rect width="420" height="206" rx="10" fill="url(#tBg2)"/>
          <rect x="16" y="12" width="388" height="26" rx="7" fill="#1C1436" stroke="#36285E" stroke-width="1"/>
          <text x="28" y="28" font-family="Cinzel,Georgia,serif" font-size="9" fill="#DFBE7D">ASTROLABIO · PLACIDUS</text>
          <g class="s2-dlbtn">
            <rect x="310" y="16.5" width="86" height="17" rx="5" fill="#2A1E4D" stroke="#DFBE7D" stroke-width="1.1"/>
            <text x="353" y="28" text-anchor="middle" font-family="sans-serif" font-size="8.2" font-weight="700" fill="#F6E5BF">↓ Descargar</text>
          </g>

          <g transform="translate(120, 121)">
            <circle cx="0" cy="0" r="70" fill="#120B26" stroke="#DFBE7D" stroke-width="1.2" opacity="0.9"/>
            <circle cx="0" cy="0" r="56" fill="none" stroke="#4D3D7B" stroke-width="0.9"/>
            <circle cx="0" cy="0" r="29" fill="#0E081F" stroke="#3A2D63" stroke-width="0.9"/>
            <g stroke="#3A2D63" stroke-width="0.7" opacity="0.75">
              <line x1="-70" y1="0" x2="70" y2="0"/>
              <line x1="0" y1="-70" x2="0" y2="70"/>
              <line x1="-49" y1="-49" x2="49" y2="49"/>
              <line x1="-49" y1="49" x2="49" y2="-49"/>
            </g>
            <g class="s2-aspects">
              <line x1="-27" y1="-25" x2="33" y2="-15" stroke="#75A3E0" stroke-width="1.6"/>
              <line x1="-27" y1="-25" x2="16" y2="35" stroke="#E0755C" stroke-width="1.6"/>
              <line x1="-27" y1="-25" x2="-33" y2="22" stroke="#DFBE7D" stroke-width="1.3" stroke-dasharray="3 2"/>
            </g>
            <g class="s2-planet-sun">
              <circle cx="-27" cy="-25" r="11" fill="#DFBE7D" opacity="0.22"/>
              <circle cx="-27" cy="-25" r="7.5" fill="#1E143B" stroke="#F6E5BF" stroke-width="1.3"/>
              <text x="-27" y="-21.5" text-anchor="middle" font-family="serif" font-size="10.5" fill="#F6E5BF">☉</text>
            </g>
            <circle cx="33" cy="-15" r="6.5" fill="#1A1233" stroke="#9B82DA" stroke-width="1"/>
            <text x="33" y="-11.5" text-anchor="middle" font-family="serif" font-size="9.5" fill="#DECFFF">☽</text>
            <circle cx="16" cy="35" r="6.5" fill="#1A1233" stroke="#DFBE7D" stroke-width="1"/>
            <text x="16" y="38.5" text-anchor="middle" font-family="serif" font-size="9.5" fill="#F6E5BF">♀</text>
            <circle cx="-33" cy="22" r="6.5" fill="#1A1233" stroke="#E0755C" stroke-width="1"/>
            <text x="-33" y="25.5" text-anchor="middle" font-family="serif" font-size="9.5" fill="#F4A38E">♂</text>
          </g>

          <g class="s2-inspector">
            <rect x="216" y="50" width="186" height="78" rx="8" fill="#1A1235" stroke="#DFBE7D" stroke-width="1.1"/>
            <text x="228" y="66" font-family="Cinzel,Georgia,serif" font-size="7.8" fill="#DFBE7D" letter-spacing="1">PLANETA SELECCIONADO</text>
            <text x="228" y="82" font-family="Cinzel,Georgia,serif" font-size="11" font-weight="700" fill="#F8F3E8">☉ Sol en Géminis</text>
            <text x="228" y="96" font-family="monospace" font-size="8.2" fill="#CFC4EC">24°18' · Casa 9</text>
            <rect x="228" y="104" width="70" height="15" rx="4" fill="#1A2C4A" stroke="#75A3E0" stroke-width="0.8"/>
            <text x="263" y="114.5" text-anchor="middle" font-family="sans-serif" font-size="7.5" fill="#B5D3FA">△ Luna 0.6°</text>
            <rect x="304" y="104" width="84" height="15" rx="4" fill="#3D1F25" stroke="#E0755C" stroke-width="0.8"/>
            <text x="346" y="114.5" text-anchor="middle" font-family="sans-serif" font-size="7.5" fill="#F7B7A8">□ Venus 2.1°</text>
          </g>

          <g class="s2-dlcard">
            <rect x="216" y="138" width="186" height="54" rx="8" fill="#162A27" stroke="#5AC48B" stroke-width="1.1"/>
            <text x="228" y="157" font-family="sans-serif" font-size="8.8" font-weight="700" fill="#B8F5D2">✓ Lámina lista en PNG</text>
            <text x="228" y="171" font-family="sans-serif" font-size="7.8" fill="#9DD6BC">Rueda + grados + tabla de casas</text>
            <text x="228" y="182" font-family="sans-serif" font-size="7.8" fill="#9DD6BC">en alta resolución para astrólogos.</text>
          </g>

          <g class="s2-cursor">
            <circle cx="0" cy="0" r="10" fill="#DFBE7D" opacity="0.22"/>
            <path d="M 0 0 L 0 14 L 3.8 10.8 L 7 16 L 9.2 14.8 L 6 9.6 L 10.8 9.6 Z" fill="#FFF7E2" stroke="#140D28" stroke-width="1.1"/>
          </g>
        </svg>
      `,
    },
    {
      kicker: "CÓMO USAR LA APP · PASO 3 DE 3",
      title: "Lectura e interpretación de la carta",
      videoLabel: "DEMO · LECTURA Y ASPECTOS PARTILES",
      durationSec: 7,
      bullets: [
        "Abre la pestaña <strong>Lectura</strong> para recorrer la interpretación completa.",
        "Cambia entre <strong>Signos</strong>, <strong>Casas</strong> y <strong>Aspectos</strong> (o afinidad en Sinastría).",
        "Los avisos dorados <strong>★ PARTIL</strong> señalan aspectos exactos (&lt; 1°), los más intensos.",
      ],
      renderVideoSvg: () => `
        <svg viewBox="0 0 420 206" class="tut-anim-svg tut-scene-3" role="img" aria-label="Animación: recorrer la lectura astrológica">
          <defs>
            <linearGradient id="tBg3" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#140D28"/>
              <stop offset="100%" stop-color="#0B0718"/>
            </linearGradient>
          </defs>
          <rect width="420" height="206" rx="10" fill="url(#tBg3)"/>
          <rect x="20" y="14" width="380" height="26" rx="7" fill="#17102E" stroke="#33265A" stroke-width="1"/>
          <rect x="25" y="18" width="118" height="18" rx="5" fill="#211740"/>
          <text x="84" y="30" text-anchor="middle" font-family="sans-serif" font-size="8.2" fill="#B5A9D6">Signos y Asc.</text>
          <rect x="150" y="18" width="118" height="18" rx="5" fill="#211740"/>
          <text x="209" y="30" text-anchor="middle" font-family="sans-serif" font-size="8.2" fill="#B5A9D6">Casas y Ejes</text>
          <g class="s3-tab-asp">
            <rect x="275" y="18" width="120" height="18" rx="5" fill="#32235C" stroke="#DFBE7D" stroke-width="1.1"/>
            <text x="335" y="30" text-anchor="middle" font-family="sans-serif" font-size="8.2" font-weight="700" fill="#F6E5BF">Aspectos</text>
          </g>

          <g class="s3-card1">
            <rect x="20" y="48" width="380" height="84" rx="8" fill="#1A1235" stroke="#DFBE7D" stroke-width="1.15"/>
            <text x="34" y="67" font-family="Cinzel,Georgia,serif" font-size="10" font-weight="700" fill="#F8F3E8">☉ Sol Trígono ☽ Luna</text>
            <g class="s3-partil">
              <rect x="190" y="55" width="56" height="15" rx="7" fill="#DFBE7D"/>
              <text x="218" y="65.5" text-anchor="middle" font-family="sans-serif" font-size="7.2" font-weight="800" fill="#140D28">★ PARTIL</text>
            </g>
            <text x="386" y="67" text-anchor="end" font-family="monospace" font-size="8.2" fill="#DFBE7D">0.4°</text>
            <g class="s3-card-body">
              <rect x="34" y="78" width="346" height="6.5" rx="3" fill="#3D3166"/>
              <rect x="34" y="90" width="314" height="6.5" rx="3" fill="#322757"/>
              <rect x="34" y="102" width="280" height="6.5" rx="3" fill="#322757"/>
              <text x="34" y="122" font-family="sans-serif" font-size="7.8" fill="#DFBE7D">✦ Contacto exacto: armonía directa entre voluntad y emoción.</text>
            </g>
          </g>

          <g class="s3-card2">
            <rect x="20" y="142" width="380" height="48" rx="8" fill="#160F2E" stroke="#36285E" stroke-width="1"/>
            <text x="34" y="161" font-family="Cinzel,Georgia,serif" font-size="9.5" font-weight="700" fill="#E8E1F7">♀ Venus en Casa 7 · Puente a Casa 8</text>
            <text x="34" y="177" font-family="sans-serif" font-size="8" fill="#A99EC7">Toca cada bloque para desplegar su interpretación completa ▾</text>
          </g>

          <g class="s3-cursor">
            <circle cx="0" cy="0" r="10" fill="#DFBE7D" opacity="0.22"/>
            <path d="M 0 0 L 0 14 L 3.8 10.8 L 7 16 L 9.2 14.8 L 6 9.6 L 10.8 9.6 Z" fill="#FFF7E2" stroke="#140D28" stroke-width="1.1"/>
          </g>
        </svg>
      `,
    },
  ];

  const ASTRO_STEPS = [
    {
      kicker: "ASTROLOGÍA BÁSICA · PASO 1 DE 3",
      title: "¿Qué es cada tipo de carta?",
      subtitle: "Cada modalidad observa el cielo desde un ángulo distinto según tu consulta.",
      visualHtml: "",
      cards: [
        {
          icon: "☉",
          color: "#F6E5BF",
          name: "Carta Natal",
          desc: "Foto del cielo al nacer: tu mapa base de temperamento, talentos y forma de vincularte.",
        },
        {
          icon: "↻",
          color: "#DFBE7D",
          name: "Revolución Solar",
          desc: "Mapa de tu año personal (de cumpleaños a cumpleaños) y las áreas que toman foco.",
        },
        {
          icon: "◎",
          color: "#C4A8FF",
          name: "Revolución Solar Compuesta",
          desc: "Compara el año solar de dos personas para ver cómo sintonizan sus ciclos juntos.",
        },
        {
          icon: "✦",
          color: "#E09AD0",
          name: "Sinastría de Parejas",
          desc: "Superpone dos cartas natales para ver química afectiva, ritmo emocional y desafíos.",
        },
        {
          icon: "☄",
          color: "#75A3E0",
          name: "Tránsitos",
          desc: "Movimiento actual de los planetas hoy y qué puntos de tu carta natal activan.",
        },
      ],
    },
    {
      kicker: "ASTROLOGÍA BÁSICA · PASO 2 DE 3",
      title: "Signos, Planetas, Casas y Elementos",
      subtitle: "Regla clave: Planeta = QUÉ actúa · Signo = CÓMO se expresa · Casa = DÓNDE se vive.",
      visualHtml: `
        <div class="astro-formula-strip">
          <div class="astro-formula-box"><strong>Planeta</strong><span>QUÉ</span></div>
          <span class="astro-formula-op">+</span>
          <div class="astro-formula-box"><strong>Signo</strong><span>CÓMO</span></div>
          <span class="astro-formula-op">+</span>
          <div class="astro-formula-box"><strong>Casa</strong><span>DÓNDE</span></div>
        </div>
      `,
      cards: [
        {
          icon: "☉",
          color: "#F6E5BF",
          name: "Planetas",
          desc: "Funciones humanas: Sol (identidad), Luna (emoción), Mercurio (mente), Venus (afecto), Marte (acción).",
        },
        {
          icon: "♈",
          color: "#DFBE7D",
          name: "Signos",
          desc: "Los 12 estilos con los que se expresa cada planeta (ej. Marte en Libra busca acuerdos; en Aries actúa directo).",
        },
        {
          icon: "⌂",
          color: "#B99DF2",
          name: "Casas",
          desc: "Los 12 escenarios de la vida (yo, hogar, pareja, vocación…). Dependen de tu hora exacta de nacimiento.",
        },
        {
          icon: "❖",
          color: "#75C496",
          name: "Elementos",
          desc: "<strong>Fuego</strong> (impulso), <strong>Tierra</strong> (estabilidad), <strong>Aire</strong> (ideas) y <strong>Agua</strong> (sensibilidad).",
        },
      ],
    },
    {
      kicker: "ASTROLOGÍA BÁSICA · PASO 3 DE 3",
      title: "Aspectos y Cúspides",
      subtitle: "Cómo dialogan los planetas entre sí y dónde empieza cada casa.",
      visualHtml: `
        <svg viewBox="0 0 380 86" class="astro-mini-svg" role="img" aria-label="Diagrama de aspectos y cúspides">
          <rect width="380" height="86" rx="8" fill="#120B25" stroke="#35285D" stroke-width="1"/>
          <g transform="translate(52, 43)">
            <circle cx="0" cy="0" r="31" fill="#181031" stroke="#DFBE7D" stroke-width="1"/>
            <line x1="-20" y1="-12" x2="22" y2="-9" stroke="#75A3E0" stroke-width="1.6"/>
            <line x1="-20" y1="-12" x2="9" y2="23" stroke="#E0755C" stroke-width="1.6"/>
            <circle cx="-20" cy="-12" r="5" fill="#2A1D4D" stroke="#F6E5BF" stroke-width="1.1"/>
            <text x="-20" y="-9.5" text-anchor="middle" font-family="serif" font-size="7.5" fill="#F6E5BF">☉</text>
            <circle cx="22" cy="-9" r="4.8" fill="#1D2A4A" stroke="#75A3E0" stroke-width="1"/>
            <text x="22" y="-6.5" text-anchor="middle" font-family="serif" font-size="7" fill="#B5D3FA">☽</text>
            <circle cx="9" cy="23" r="4.8" fill="#3E1E24" stroke="#E0755C" stroke-width="1"/>
            <text x="9" y="25.5" text-anchor="middle" font-family="serif" font-size="7" fill="#F7B7A8">♂</text>
          </g>
          <circle cx="106" cy="23" r="3.5" fill="#DFBE7D"/>
          <text x="116" y="26" font-family="sans-serif" font-size="8.4" fill="#E9E2F8">Conjunción (0°): energías unidas</text>
          <circle cx="106" cy="41" r="3.5" fill="#75A3E0"/>
          <text x="116" y="44" font-family="sans-serif" font-size="8.4" fill="#E9E2F8">Trígono / Sextil: fluidez y facilidad</text>
          <circle cx="106" cy="59" r="3.5" fill="#E0755C"/>
          <text x="116" y="62" font-family="sans-serif" font-size="8.4" fill="#E9E2F8">Cuadratura / Oposición: reto y motor</text>
          <text x="102" y="77" font-family="sans-serif" font-size="8.1" font-weight="700" fill="#DFBE7D">★ Partil (&lt; 1°): grado exacto, máxima intensidad</text>
        </svg>
      `,
      cards: [
        {
          icon: "△",
          color: "#75A3E0",
          name: "Aspectos",
          desc: "Ángulos entre planetas: <strong>armónicos</strong> traen fluidez, <strong>tensos</strong> impulsan acción y la <strong>conjunción</strong> fusiona.",
        },
        {
          icon: "★",
          color: "#F6E5BF",
          name: "Aspecto Partil (&lt; 1°)",
          desc: "Cuando dos planetas coinciden casi en el mismo grado exacto; se manifiesta con fuerza directa.",
        },
        {
          icon: "⟁",
          color: "#DFBE7D",
          name: "Cúspides y Puente 3°",
          desc: "Borde donde inicia cada casa (Ascendente = Casa 1, MC = Casa 10). A &lt; 3° de la siguiente actúa como puente.",
        },
      ],
    },
  ];

  const tutState = {
    track: "app",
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

  function goStep(delta) {
    const steps = tutState.track === "app" ? APP_STEPS : ASTRO_STEPS;
    const next = tutState.step + delta;
    if (next >= 0 && next < steps.length) {
      tutState.step = next;
      renderModal();
    }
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
          if (vp) vp.innerHTML = cur.renderVideoSvg();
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
    prevBtn.disabled = idx === 0;
    prevBtn.style.visibility = idx === 0 ? "hidden" : "visible";
    nextBtn.textContent = idx === steps.length - 1 ? "¡Entendido!" : "Siguiente →";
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

  function bindSwipeNavigation(targetEl) {
    if (!targetEl) return;
    let startX = null;
    let startY = null;
    let pointerDown = false;

    const finishSwipe = (endX, endY) => {
      if (startX === null || startY === null) return;
      const dx = endX - startX;
      const dy = endY - startY;
      startX = null;
      startY = null;
      if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        if (dx < 0) goStep(1);
        else goStep(-1);
      }
    };

    targetEl.addEventListener(
      "touchstart",
      (ev) => {
        if (!ev.touches || !ev.touches.length) return;
        startX = ev.touches[0].clientX;
        startY = ev.touches[0].clientY;
      },
      { passive: true }
    );
    targetEl.addEventListener(
      "touchend",
      (ev) => {
        if (!ev.changedTouches || !ev.changedTouches.length) return;
        finishSwipe(ev.changedTouches[0].clientX, ev.changedTouches[0].clientY);
      },
      { passive: true }
    );

    targetEl.addEventListener("pointerdown", (ev) => {
      if (ev.pointerType === "touch") return;
      if (ev.target && ev.target.closest("button")) return;
      pointerDown = true;
      startX = ev.clientX;
      startY = ev.clientY;
    });
    targetEl.addEventListener("pointerup", (ev) => {
      if (!pointerDown || ev.pointerType === "touch") return;
      pointerDown = false;
      finishSwipe(ev.clientX, ev.clientY);
    });
    targetEl.addEventListener("pointercancel", () => {
      pointerDown = false;
      startX = null;
      startY = null;
    });
  }

  function init() {
    const appBtn = document.getElementById("openAppTutorialBtn");
    const closeBtn = document.getElementById("closeTutorialModalBtn");
    const overlay = document.getElementById("tutorialModalOverlay");
    const prevBtn = document.getElementById("tutPrevBtn");
    const nextBtn = document.getElementById("tutNextBtn");
    const bodyMount = document.getElementById("tutBodyMount");

    if (appBtn) appBtn.addEventListener("click", () => open("app", 0));
    if (closeBtn) closeBtn.addEventListener("click", close);
    if (overlay) {
      overlay.addEventListener("click", (ev) => {
        if (ev.target.id === "tutorialModalOverlay") close();
      });
    }

    bindSwipeNavigation(bodyMount);

    document.addEventListener("keydown", (ev) => {
      if (!overlay || overlay.style.display !== "flex") return;
      if (ev.key === "ArrowRight") goStep(1);
      else if (ev.key === "ArrowLeft") goStep(-1);
      else if (ev.key === "Escape") close();
    });

    document.querySelectorAll("[data-tuttrack]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (tutState.track === "app") markAppTutorialSeen();
        tutState.track = btn.dataset.tuttrack === "astro" ? "astro" : "app";
        tutState.step = 0;
        renderModal();
      });
    });

    if (prevBtn) prevBtn.addEventListener("click", () => goStep(-1));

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
