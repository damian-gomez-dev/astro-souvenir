# Astro Souvenir — A Starosta

Aplicación de astrología natal de alta precisión y lecturas curadas, disponible como **App Android nativa** (`mobile/`) y como **Web adaptativa para PC y Móvil lista para GitHub Pages** (`docs/`).

---

## 1. Publicar en GitHub Pages (`docs/` · PC y Móvil)

La carpeta `docs/` contiene la versión web completa y adaptativa (sin necesidad de servidor ni paso de compilación):
- **En Móvil (`< 920px`):** vista táctil a pantalla completa con barra inferior fija (*Datos · Carta natal · Lectura*) y pestañas de rueda/planetas/casas/elementos.
- **En PC (`≥ 920px`):** barra superior de navegación y vista dividida de *Carta natal* (rueda astrolabio interactiva fija a la izquierda + tablas de planetas, casas y elementos a la derecha).

### Cómo activarlo en GitHub Pages (3 pasos):
1. Sube este repositorio a GitHub (`git init`, `git add .`, `git commit -m "Astro Souvenir"`, `git push` a la rama `main`).
2. En tu repositorio de GitHub, abre **Settings → Pages**.
3. En **Build and deployment → Source**, elige **Deploy from a branch**, selecciona la rama **`main`** y la carpeta **`/docs`**, y presiona **Save**.

En ~1 minuto quedará publicada en `https://<tu-usuario>.github.io/<tu-repositorio>/` para abrir desde cualquier PC o celular. También puedes probarla localmente abriendo `docs/index.html` en tu navegador.

---

## 2. Ejecutar la App Android (`mobile/`)

Con *Expo Go* instalado en tu teléfono Android (o con un emulador Android abierto), ejecuta `iniciar_android_expo.bat` o corre:

```powershell
cd mobile
npm start
```

Escanea el código QR desde *Expo Go* en Android para probar la app nativa.

---

## 3. Simulador Móvil Rápido en PC (`maqueta/`)

Haz doble clic en `iniciar_maqueta.bat` o abre `maqueta/index.html` en tu navegador para previsualizar el marco móvil directamente en escritorio.

---

## 4. Documentación del Proyecto

- `GEMINI.md` — Decisiones de producto cerradas, arquitectura y reglas de desarrollo.
- `docs/ARQUITECTURA.md` — Diagramas de arquitectura y flujo de cálculo.
- `docs/MAQUETA_UX_UI.md` — Flujo de pantallas, modo hora desconocida y regla de cúspide de `3°`.
