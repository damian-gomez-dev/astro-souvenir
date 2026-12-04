# GEMINI.md — Contexto Maestro y Reglas del Proyecto AstroCarta (Android · 100% Offline)

Este archivo gobierna la arquitectura, las decisiones de producto cerradas y las reglas innegociables para continuar el desarrollo con el agente de Gemini.

---

## 1. Decisiones de Producto y Arquitectura Cerradas

1. **Plataforma y Stack:** **React Native + Expo (TypeScript)** orientado **exclusivamente a Android** (`mobile/`). Sin soporte iOS por ahora.
2. **Ejecución 100% Offline (`A`):** La app Android no depende de ningún servidor ni conexión a internet. Todo cálculo astronómico, geocodificación de ciudades, huso horario histórico IANA (`Intl.DateTimeFormat` ICU nativo de Android) y lectura bibliográfica corre localmente en el teléfono.
3. **Caso "Hora de nacimiento desconocida" (`B`):**
   - Incluye el interruptor *"No conozco mi hora exacta de nacimiento"*.
   - Cuando está activo: fija las `12:00` locales de referencia, **oculta las 12 Casas, el Ascendente (`AC`) y el Medio Cielo (`MC`)**, desactiva las interpretaciones de casas de H. Sasportas para evitar lecturas falsas y advierte explícitamente la variación diaria de la Luna (`±6.5°`) y de sus aspectos.
4. **Regla de Orbe de Cúspide de `3°` con Modo Dual/Puente (`C`):**
   - Umbral predeterminado: **`3.0°`** antes de la siguiente cúspide (`distanceToNextCusp <= 3.0`).
   - Modo predeterminado: **`Dual / Puente (bridge_3)`** — mantiene el bloque curado de su casa matemática principal y despliega en paralelo el **Bloque Puente hacia la Casa siguiente (`N+1`)**, ya que la vivencia depende de cada persona. También permite alternar en vivo a `Pasar a sig. (shift_3)` o `Estricto (strict)`.
5. **Devolución por Bloques Curados Fijos (`D`):**
   - Sin síntesis generativa en tiempo de ejecución. Toda devolución textual proviene exclusivamente de los bloques JSON curados extraídos de los PDFs en `Bibliografia/` con cita de autor, capítulo y página.
6. **Propósito y Perfiles (`E`):**
   - Aplicación **100% gratuita**, sin registro ni login obligatorio, con agenda ilimitada de cartas guardadas localmente en el dispositivo (`@react-native-async-storage/async-storage`).

---

## 2. Reglas Innegociables para el Agente

1. **Prohibido inventar significados astrológicos fuera de `Bibliografia/`:**
   - **Fuentes natales activas (5 libros integrados en `mobile/src/knowledge/`):**
     - `Howard Sasportas — Las doce casas`: Planetas, Quirón y Nodos en las 12 Casas + Cúspides (purificado con `conditional_notes`).
     - `Stephen Arroyo — Manual de Interpretación de la Carta Natal`: Planetas en los 12 Signos + nota generacional de transpersonales.
     - `Sue Tompkins — Los Aspectos en Astrología`: Aspectos mayores diferenciados por `core`, `conjunction`, `harmonious` y `tense`.
     - `Eugenio Carutti — Ascendentes en Astrología`: Los 12 Ascendentes.
     - `Alejandra Vidal — Signos Interceptados`: Los 6 ejes interceptados (mostrados solo si `ephemeris.ts` detecta intercepción real).
   - **Filtrado condicional obligatorio (`mobile/src/core/relevance.ts`):** Ningún texto condicional específico (ej. *"Tauro en el MC"*, *"Sol y AC en el mismo signo"*, *"matices de Trígono"* en una Cuadratura) puede mostrarse si la carta del usuario no cumple esa condición exacta.
   - **Técnicas dinámicas catalogadas para futuras instancias** (ver `manifest.json`): Tránsitos (10 archivos) y Revolución Solar / Atacires (12 archivos).
2. **Paridad con la Carta de Referencia (`Referencia/Aika.png`):**
   - Caso testigo: **Aika · 15/12/1997 · 15:00 hs · Haedo, Buenos Aires, Argentina (`34°39'S, 58°36'W`) · Placidus**.
   - Cualquier cambio en `mobile/src/core/ephemeris.ts` o `interpreter.ts` debe validar sin errores `mobile/tests/verify_offline_astro.ts` y `tsc --noEmit`.

---

## 3. Estructura del Repositorio

```text
Astro/
├── GEMINI.md                         # Reglas maestras de continuidad para Gemini
├── README.md                         # Guía rápida de ejecución (Android Expo + Maqueta)
├── iniciar_android_expo.bat          # Inicia Metro Bundler de Expo para Android / Expo Go
├── iniciar_maqueta.bat               # Abre la maqueta web 100% offline en 1 clic
├── Referencia/
│   └── Aika.png                      # Carta testigo oficial (Astrodienst, Placidus)
├── Bibliografia/
│   └── Las doce casas - Howard Sasportas.pdf
├── docs/
│   ├── ARQUITECTURA.md               # Diagramas Mermaid de arquitectura 100% offline
│   └── MAQUETA_UX_UI.md              # Flujo UX/UI, Hora Desconocida y Cúspide 3°
├── mobile/                           # 📱 APP ANDROID REAL (React Native + Expo + TypeScript)
│   ├── App.tsx                       # Shell principal + navegación de las 3 instancias
│   ├── app.json                      # Configuración Android (com.astrocarta.offline)
│   ├── src/
│   │   ├── types/astrology.ts        # Contratos estrictos TypeScript
│   │   ├── theme/colors.ts           # Tokens visuales Obsidiana + Oro Astral
│   │   ├── core/
│   │   │   ├── ephemeris.ts          # Motor astronómico 100% offline (DE405 + Quirón + Placidus)
│   │   │   ├── locations.ts          # Buscador offline de ciudades + coord. manuales
│   │   │   ├── interpreter.ts        # Motor de bloques curados + Regla 3° Dual/Puente
│   │   │   └── storage.ts            # Guardado local gratuito de perfiles (AsyncStorage)
│   │   ├── components/
│   │   │   └── NatalWheelSvg.tsx     # Rueda natal interactiva en react-native-svg
│   │   ├── screens/
│   │   │   ├── BirthFormScreen.tsx   # Instancia 1 + Mis Cartas + Check Hora Desconocida
│   │   │   ├── RawChartScreen.tsx    # Instancia 2 (Rueda, Planetas, Casas, Matriz/Aspectos)
│   │   │   └── AnalysisScreen.tsx    # Instancia 3 (Sasportas + Selector Cúspide 3°)
│   │   └── knowledge/                # Assets offline empaquetados (Sasportas JSON + Quirón)
│   └── tests/
│       └── verify_offline_astro.ts   # Suite de validación astronómica, sin hora y cúspide 3°
├── maqueta/                          # Simulador visual rápido en navegador (100% offline)
│   ├── index.html
│   ├── offline_engine.js             # Motor TypeScript compilado para navegador sin servidor
│   ├── wheel.js
│   ├── app.js
│   └── styles.css
└── backend/                          # Toolchain Python de desarrollo e ingesta de PDFs
    ├── scripts/build_offline_assets.py # Sincroniza tabla Quirón (.se1) y JSONs hacia mobile/
    └── tests/test_aika_reference.py  # Validación maestra contra Swiss Ephemeris C
```

---

## 4. Comandos Clave de Desarrollo

- **Verificar tipado estricto TypeScript en `mobile/`:**
  ```powershell
  .\mobile\node_modules\.bin\tsc.cmd -p .\mobile\tsconfig.json --noEmit
  ```
- **Correr la app Android en teléfono físico (*Expo Go*) o Emulador Android:**
  ```powershell
  npm --prefix mobile run android
  ```
- **Re-sincronizar assets offline tras agregar nuevos PDFs en `Bibliografia/`:**
  ```powershell
  .\backend\.venv\Scripts\python.exe .\backend\scripts\build_offline_assets.py
  ```
