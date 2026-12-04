# Especificación UX/UI — AstroApp Android (100% Offline · Gratuita)

## 1. Mapa de Navegación Android

```mermaid
stateDiagram-v2
    [*] --> NuevaCarta

    state "Pestaña 1 · Datos y Perfiles" as NuevaCarta {
        AgendaLocal: Mis Cartas Guardadas (Offline, ilimitadas y gratuitas)
        Formulario: Nombre + Fecha + Check "No conozco mi hora"
        UbicacionOffline: Buscador Offline de Ciudades + Coordenadas manuales
    }

    NuevaCarta --> CartaEnCrudo: Calcular Carta Natal

    state "Pestaña 2 · Carta Armada en Crudo" as CartaEnCrudo {
        BannerAdvertencia: Si Hora Desconocida -> Aviso Luna ±6° y sin Casas/AC
        SubRueda: Rueda Natal SVG Interactiva (react-native-svg)
        SubPlanetas: Posiciones al segundo + Rx + Casa (o "—" si sin hora)
        SubCasas: 12 Cúspides Placidus (oculta si hora desconocida)
        SubMatriz: Matriz Elementos x Modalidades + Aspectario (A/S)
    }

    CartaEnCrudo --> AnalisisCurado: Usuario toca "Ver Devolución y Análisis"

    state "Pestaña 3 · Devolución Bibliográfica Curada" as AnalisisCurado {
        SelectorModoCuspide: Modo Dual/Puente 3° (default) | Directo 3° | Estricto
        BloquesEnCasas: Sasportas Activo (oculto con aviso claro si no hay hora)
        BloquesCuspides: Signos en Cúspides (Sasportas)
        BloquesSignos: Planetas en Signos (En espera de PDF)
        BloquesAspectos: Aspectos Planetarios (En espera de PDF)
    }
```

---

## 2. Nuevos Componentes de Experiencia de Usuario

### A. Modo "No conozco mi hora de nacimiento"
- **En el Formulario (Instancia 1):**
  - Interruptor claro debajo del campo Hora: `[ ] No conozco mi hora exacta de nacimiento`.
  - Al activarlo, el campo de hora se atenúa (`12:00 mediodía solar de referencia`) y aparece una tarjeta informativa ámbar explicando qué se calculará y qué se omitirá por rigor astrológico.
- **En Carta en Crudo (Instancia 2):**
  - La rueda natal dibuja el anillo zodiacal, los 12 cuerpos celestes y sus cuerdas de aspectos, **sin divisiones de casas ni ejes `AC/MC`** para no inducir a error visual.
  - En la tabla de planetas, la Luna muestra la etiqueta `±6° (sin hora)` y la columna Casa muestra `Sin hora`.
- **En Devolución y Análisis (Instancia 3):**
  - Las pestañas *En Casas* y *Cúspides* muestran un aviso pedagógico: *"Como la hora de nacimiento es desconocida, se omiten las interpretaciones de Casas de H. Sasportas para evitar devoluciones inexactas. Puedes consultar Planetas en Signos y Aspectos."*

### B. Regla de Cúspide de `3°` con Modo Dual / Puente
- **Configuración predeterminada (`Dual / Puente ≤ 3°`):**
  - Todo planeta cuya distancia angular a la siguiente cúspide sea **menor o igual a `3.0°`** mantiene su casa matemática principal, pero despliega dentro de su tarjeta un **panel puente interactivo** con la lectura completa de Sasportas para la **casa siguiente (`Casa N+1`)**, explicando que en los últimos `3°` la energía suele vivirse como transición entre ambas áreas según la persona.
- **Selector rápido en cabecera de Análisis:**
  - Permite alternar al vuelo entre:
    1. **`Dual / Puente (3°)`** *(Predeterminado)* — muestra ambas casas en casos límite `≤ 3°`.
    2. **`Desplazar a sig. (3°)`** — pasa directamente el planeta a la casa siguiente si está a `≤ 3°`.
    3. **`Matemático estricto (0°)`** — interpreta únicamente la casa geométrica exacta.

### C. Agenda Local 100% Gratuita ("Mis Cartas")
- Barra superior en la Pantalla 1 con acceso rápido a las cartas guardadas en el teléfono (con botón *"Guardar en Mis Cartas"* y carga en 1 toque, incluyendo la carta testigo de *Aika* precargada).
