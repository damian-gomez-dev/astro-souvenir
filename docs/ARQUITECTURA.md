# Arquitectura del Sistema — AstroApp Android (100% Offline · React Native + Expo)

## 1. Decisiones Rectoras Consolidadas

| Eje | Decisión Adoptada | Implicancia Técnica |
| :--- | :--- | :--- |
| **Plataforma** | **Android exclusivamente** con **React Native + Expo (TypeScript)** | Sin dependencias de iOS/macOS; compilación directa a `.apk` / `.aab` y prueba inmediata vía *Expo Go* o Android Emulator. |
| **A. Ejecución** | **100% Offline en el dispositivo** | Cero servidores en producción, cero consumo de datos móviles. Efemérides, geocodificador, husos horarios históricos IANA y base bibliográfica viajan empaquetados en la app. |
| **B. Hora Desconocida** | **Checkbox *"No conozco mi hora exacta"* con salvaguardas astrológicas** | Fija cálculo solar a las `12:00` locales, **desactiva Casas, Ascendente y Medio Cielo**, oculta las devoluciones por casas de Sasportas (evitando lecturas falsas) y muestra advertencia explícita sobre el rango diario de la Luna (`±6°`) y sus aspectos. |
| **C. Orbe de Cúspide** | **Regla de `3°` predeterminada con Modo Dual/Puente** | Si un planeta está a `≤ 3.0°` de la siguiente cúspide (configurable también a *Desplazamiento directo 3°* o *Matemático estricto*), la tarjeta muestra su casa matemática **y habilita en paralelo el bloque puente de la casa siguiente**, permitiendo contrastar ambas vivencias según la persona. |
| **D. Devolución** | **Bloques curados fijos (Cero IA generativa en tiempo de lectura)** | Textos deterministas, instantáneos y trazables página por página a los PDFs de `Bibliografia/`. |
| **E. Propósito y Perfiles** | **100% Gratuita, sin cuentas ni login obligatorio** | Agenda ilimitada de cartas natales guardadas localmente en el teléfono (`AsyncStorage` / `SQLite`). |

---

## 2. Diagrama General de Arquitectura (100% Offline + Toolchain de Bibliografía)

Se separan claramente dos entornos:
1. **Tiempo de Desarrollo / Ingesta (PC Windows · Python):** Convierte los PDFs de `Bibliografia/` en bloques JSON curados y genera tablas compactas de alta precisión desde Swiss Ephemeris (`pyswisseph`).
2. **Tiempo de Ejecución (Teléfono Android · Expo TypeScript 100% Offline):** Ejecuta todo localmente en el motor Hermes sin requerir internet.

```mermaid
flowchart TB
    subgraph DevPC["💻 Entorno de Desarrollo e Ingesta (Offline Build-Time en PC)"]
        PDF1["Bibliografia/Las doce casas - H. Sasportas.pdf"]
        PDF2["Futuros PDFs (Signos, Aspectos)"]
        PY_SWE["Validación Maestra Python\n(pyswisseph + Referencia/Aika.png)"]
        GEN["Scripts de Empaquetado\n(JSON Bibliográfico + Tabla Efemérides Quirón/Nodos)"]
        PDF1 --> GEN
        PDF2 -.-> GEN
        PY_SWE --> GEN
    end

    subgraph AndroidApp["📱 App Móvil Android — React Native + Expo (100% Offline)"]
        direction TB
        subgraph UI["Capa de Interfaz (Pantallas)"]
            S0["Mis Cartas Guardadas\n(Agenda Local Gratuita)"]
            S1["Instancia 1: Formulario Natal\n+ Check 'Hora desconocida'"]
            S2["Instancia 2: Carta en Crudo\n(Rueda SVG + Tablas + Matriz + Aspectario)"]
            S3["Instancia 3: Devolución Curada\n+ Selector Cúspide 3° (Dual / Puente)"]
            S0 <--> S1
            S1 --> S2
            S2 -->|" Selección del usuario "| S3
        end

        subgraph EngineTS["Motor Local TypeScript (src/core/)"]
            LOC["Gazetteer Offline\n(Ciudades + Búsqueda + Coordenadas manuales)"]
            TZ["Resolución Histórica IANA TZ\n(Intl ICU Android nativo)"]
            EPH["Motor Astronómico Offline\n(astronomy-engine DE405 + Tabla Quirón .se1 + Placidus)"]
            INT["Motor de Bloques Curados\n(Regla 3° Dual/Puente + Filtro Hora Desconocida)"]
        end

        subgraph LocalData["Datos Empaquetados y Persistencia Local"]
            KB_JSON["src/knowledge/\n(144 bloques Sasportas + manifest.json)"]
            STORAGE["AsyncStorageLocal\n(Perfiles natales guardados en el dispositivo)"]
        end

        S1 --> LOC
        LOC --> TZ
        TZ --> EPH
        EPH --> S2
        S2 --> INT
        KB_JSON --> INT
        INT --> S3
        S0 <--> STORAGE
        S1 --> STORAGE
    end

    GEN ==>|" Sincroniza assets JSON "| KB_JSON
    GEN ==>|" Sincroniza tabla Quirón "| EPH
```

---

## 3. Lógica de Negocio: Hora Desconocida y Regla de Cúspide de 3°

```mermaid
flowchart TD
    IN["Datos de entrada:\nNombre + Fecha + Ubicación + ¿Hora conocida?"] --> CHK{"¿Conoce su hora\nde nacimiento?"}

    CHK -->|"Sí (ej. 15:00 hs)"| FULL["Cálculo Completo:\n12 cuerpos + 12 Casas Placidus + AC/MC + Aspectos exactos"]
    CHK -->|"No (Hora desconocida)"| NO_TIME["Cálculo Solar 12:00 hs:\n12 cuerpos en Signos + Aspectos (sin AC/MC)\n⚠️ Alerta: Luna varía ±6° en el día"]

    FULL --> CUSP_CHK{"¿Planeta a ≤ 3.0° de\nla cúspide siguiente?"}
    CUSP_CHK -->|"Sí · Modo Dual/Puente (default)"| DUAL["Muestra bloque de Casa Matemática\n+ Bloque desplegable 'Puente hacia Casa N+1 (≤3°)'"]
    CUSP_CHK -->|"No (> 3.0°)"| SINGLE["Muestra bloque de su Casa Natal"]

    NO_TIME --> HIDE_HOUSES["Oculta pestañas de Casas y Cúspides\nDeshabilita Sasportas (Casas) para evitar lecturas erróneas\nMuestra Signos y Aspectos"]
```

---

## 4. Precisión Astronómica Offline en Android

Para lograr **paridad con Astrodienst (`Referencia/Aika.png`)** sin conexión a internet y sin depender de binarios C externos en cada teléfono Android, el motor TypeScript (`mobile/src/core/ephemeris.ts`) combina:

1. **Planetas (`☉` Sol a `♇` Plutón) y Nodo Lunar Verdadero (`☊`):**
   - Efemérides vectoriales **VSOP87 / JPL DE405 (`astronomy-engine`)** llevadas a coordenadas eclípticas geocéntricas aparentes de la fecha (incluyendo aberración anual, tiempo-luz y nutación verdadera $\Delta\psi$, $\Delta\varepsilon$).
2. **Quirón (`⚷` 2060 Chiron) y corrección fina de Nodo Verdadero:**
   - Tabla compacta offline (`chiron_1920_2050.json`, `< 90 KB`) precalculada directamente desde **Swiss Ephemeris (`seas_18.se1`)** con interpolación cúbica de Hermite sobre pasos de 5 días, alcanzando **error `0° 00' 00"`** frente a `pyswisseph`.
3. **Cúspides de Casas Placidus (`AC`, `MC`, Casas `2, 3, 11, 12`):**
   - Resolución trigonométrica esférica exacta del semiarco diurno/nocturno de Placidus sobre la oblicuidad verdadera de la eclíptica $\varepsilon$ y el `ARMC` (Tiempo Sidéreo aparente local).
4. **Husos Horarios Históricos Offline:**
   - Uso directo de la base **IANA `tzdata` integrada en Android (`Intl.DateTimeFormat`)**, que conoce cambios históricos de horario de verano en Argentina y el resto del mundo sin consultar internet.
