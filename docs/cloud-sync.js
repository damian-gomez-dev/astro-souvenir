/* cloud-sync.js — Cuentas opcionales (Google / Email) + Sincronización Cloud Firestore (Plan Spark) */
(function () {
  const FIREBASE_SDK_VER = "10.14.1";
  const FIREBASE_CONFIG = {
    apiKey: "AIzaSyB1_Q2VRu7WV-WE-E-O4VH6BT5caF4VMIw",
    authDomain: "astro-souvenir.firebaseapp.com",
    projectId: "astro-souvenir",
    storageBucket: "astro-souvenir.firebasestorage.app",
    messagingSenderId: "277795417577",
    appId: "1:277795417577:web:2c6191a76807b2338baf78",
  };

  let sdk = null;
  let auth = null;
  let db = null;
  let initPromise = null;

  let currentUser = null;
  let authMode = "login"; // "login" | "register"
  let syncStatus = "idle"; // "idle" | "syncing" | "synced" | "offline" | "error"
  let lastSyncAt = null;
  let syncedCount = 0;
  let callbacks = null;

  // Conserva createdAt y snapshot de nube para respetar inmutabilidad en firestore.rules y minimizar escrituras
  const cloudDocsById = new Map();

  function isFileProtocol() {
    return window.location.protocol === "file:";
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function isSamePersonSignature(a, b) {
    return (
      String(a.fullName || "").trim().toLowerCase() === String(b.fullName || "").trim().toLowerCase() &&
      String(a.birthDate || "").trim() === String(b.birthDate || "").trim() &&
      Boolean(a.unknownTime) === Boolean(b.unknownTime) &&
      (a.unknownTime || String(a.birthTime || "").trim() === String(b.birthTime || "").trim()) &&
      String(a.locationName || "").trim().toLowerCase() === String(b.locationName || "").trim().toLowerCase()
    );
  }

  function sanitizeProfileId(rawId) {
    const clean = String(rawId || "")
      .replace(/[\/\s]+/g, "-")
      .replace(/[^a-zA-Z0-9._-]/g, "")
      .slice(0, 80);
    return clean || `prof-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function toFirestoreProfileDoc(rawProfile, forcedCreatedAt) {
    const nowIso = new Date().toISOString();
    const id = sanitizeProfileId(rawProfile.id);
    const existingCloud = cloudDocsById.get(id);
    const createdCandidate = forcedCreatedAt || (existingCloud && existingCloud.createdAt) || rawProfile.createdAt || nowIso;
    const createdAt = String(createdCandidate).slice(0, 40) || nowIso;
    const updatedCandidate = rawProfile.updatedAt || nowIso;
    const updatedAt = String(updatedCandidate).slice(0, 40) || nowIso;

    const fullName = String(rawProfile.fullName || "").trim().slice(0, 120) || "Carta natal";
    const birthDate = /^\d{4}-\d{2}-\d{2}$/.test(String(rawProfile.birthDate || "")) ? String(rawProfile.birthDate) : "1995-06-15";
    const birthTime = /^\d{2}:\d{2}$/.test(String(rawProfile.birthTime || "")) ? String(rawProfile.birthTime) : "12:00";
    const unknownTime = Boolean(rawProfile.unknownTime);
    const locationName = String(rawProfile.locationName || "").trim().slice(0, 160);
    const rawLat = Number(rawProfile.latitude);
    const rawLon = Number(rawProfile.longitude);
    const latitude = Number.isFinite(rawLat) ? Math.max(-90, Math.min(90, rawLat)) : -34.6037;
    const longitude = Number.isFinite(rawLon) ? Math.max(-180, Math.min(180, rawLon)) : -58.3816;
    const timezone = String(rawProfile.timezone || "America/Argentina/Buenos_Aires").trim().slice(0, 80) || "America/Argentina/Buenos_Aires";
    const houseSystem = ["P", "W", "E"].includes(rawProfile.houseSystem) ? rawProfile.houseSystem : "P";
    const isFavorite = Boolean(rawProfile.isFavorite);

    return {
      id,
      fullName,
      birthDate,
      birthTime,
      unknownTime,
      locationName,
      latitude,
      longitude,
      timezone,
      houseSystem,
      isFavorite,
      createdAt,
      updatedAt,
    };
  }

  function mapAuthErrorEs(err) {
    const code = (err && err.code) || "";
    switch (code) {
      case "auth/invalid-credential":
      case "auth/wrong-password":
      case "auth/user-not-found":
        return "Correo o contraseña incorrectos. Verificá tus datos o creá una cuenta nueva.";
      case "auth/email-already-in-use":
        return "Ya existe una cuenta registrada con ese correo. Probá iniciar sesión.";
      case "auth/weak-password":
        return "La contraseña debe tener al menos 6 caracteres.";
      case "auth/invalid-email":
        return "El formato del correo electrónico no es válido.";
      case "auth/popup-closed-by-user":
      case "auth/cancelled-popup-request":
        return "Cancelaste la ventana de acceso con Google.";
      case "auth/popup-blocked":
        return "Tu navegador bloqueó la ventana emergente. Redirigiendo a Google...";
      case "auth/too-many-requests":
        return "Demasiados intentos seguidos. Esperá unos minutos y volvé a intentar.";
      case "auth/network-request-failed":
        return "Sin conexión a internet. Podés seguir usando tus cartas guardadas localmente.";
      case "auth/unauthorized-domain":
        return "Este dominio no está autorizado en Firebase Auth.";
      case "auth/account-exists-with-different-credential":
        return "Este correo ya está vinculado a otro método de acceso (por ejemplo Google o correo/clave).";
      case "permission-denied":
        return "Permiso denegado en Firestore. Verificá que las reglas de seguridad estén publicadas.";
      default:
        return (err && err.message) ? `No se pudo completar la operación (${code || "error de red"}).` : "No se pudo completar la operación.";
    }
  }

  async function ensureFirebase() {
    if (isFileProtocol()) return false;
    if (auth && db && sdk) return true;
    if (initPromise) return initPromise;

    initPromise = (async () => {
      try {
        const base = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VER}`;
        const [appMod, authMod, fsMod] = await Promise.all([
          import(`${base}/firebase-app.js`),
          import(`${base}/firebase-auth.js`),
          import(`${base}/firebase-firestore.js`),
        ]);
        const app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(FIREBASE_CONFIG);
        auth = authMod.getAuth(app);
        auth.languageCode = "es";
        db = fsMod.getFirestore(app);
        sdk = { authMod, fsMod };

        // Procesar regreso desde signInWithRedirect en navegadores móviles que bloquean popups
        try {
          await authMod.getRedirectResult(auth);
        } catch (redirErr) {
          if (redirErr && redirErr.code !== "auth/no-auth-event") {
            setModalFeedback(mapAuthErrorEs(redirErr), "error");
          }
        }

        authMod.onAuthStateChanged(auth, async (user) => {
          const prevUid = currentUser ? currentUser.uid : null;
          currentUser = user || null;
          if (!currentUser) {
            cloudDocsById.clear();
            syncStatus = "idle";
            syncedCount = 0;
            renderHeaderButton();
            renderModalContent();
            return;
          }
          renderHeaderButton();
          renderModalContent();
          if (prevUid !== currentUser.uid) {
            await syncWithCloud();
          }
        });

        return true;
      } catch (_err) {
        syncStatus = "offline";
        initPromise = null;
        return false;
      }
    })();

    return initPromise;
  }

  function formatHourMinute(dateObj) {
    if (!dateObj) return "";
    return `${String(dateObj.getHours()).padStart(2, "0")}:${String(dateObj.getMinutes()).padStart(2, "0")}`;
  }

  function getUserDisplayName(user) {
    if (!user) return "";
    if (user.displayName && user.displayName.trim()) {
      return user.displayName.trim().split(/\s+/)[0];
    }
    if (user.email) {
      return user.email.split("@")[0];
    }
    return "Mi cuenta";
  }

  function getUserInitials(user) {
    const name = getUserDisplayName(user);
    return (name || "U").slice(0, 1).toUpperCase();
  }

  function getProviderLabel(user) {
    if (!user || !Array.isArray(user.providerData)) return "Cuenta";
    if (user.providerData.some((p) => p.providerId === "google.com")) return "Google";
    return "Correo electrónico";
  }

  function setModalFeedback(msg, kind = "info") {
    const el = document.getElementById("accountModalFeedback");
    if (!el) return;
    if (!msg) {
      el.style.display = "none";
      el.textContent = "";
      el.className = "account-feedback";
      return;
    }
    el.style.display = "block";
    el.textContent = msg;
    el.className = `account-feedback ${kind}`;
  }

  function setAuthBusy(busy) {
    const overlay = document.getElementById("accountModalOverlay");
    if (!overlay) return;
    overlay.querySelectorAll("button[data-auth-action], #accountEmailForm button[type='submit']").forEach((btn) => {
      btn.disabled = busy;
    });
  }

  function renderHeaderButton() {
    const btn = document.getElementById("accountHeaderBtn");
    if (!btn) return;

    if (currentUser) {
      const label = getUserDisplayName(currentUser);
      const initial = getUserInitials(currentUser);
      btn.classList.add("signed-in");
      btn.title = `${currentUser.email || label} · Sincronización activa`;
      btn.innerHTML = `
        <span class="account-avatar-dot ${syncStatus === "syncing" ? "syncing" : "synced"}">${escapeHtml(initial)}</span>
        <span class="account-btn-label">${escapeHtml(label)}</span>
      `;
    } else {
      btn.classList.remove("signed-in");
      btn.title = "Iniciar sesión para sincronizar tus cartas (opcional)";
      btn.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="8" r="4"/>
          <path d="M 4.5 20 C 5.5 15.8 8.4 14 12 14 C 15.6 14 18.5 15.8 19.5 20"/>
        </svg>
        <span class="account-btn-label">Cuenta</span>
      `;
    }
  }

  function renderModalContent() {
    const loggedOutView = document.getElementById("accountLoggedOutView");
    const loggedInView = document.getElementById("accountLoggedInView");
    const fileWarn = document.getElementById("accountFileModeWarn");
    if (!loggedOutView || !loggedInView) return;

    if (isFileProtocol()) {
      if (fileWarn) fileWarn.style.display = "block";
    } else if (fileWarn) {
      fileWarn.style.display = "none";
    }

    if (currentUser) {
      loggedOutView.style.display = "none";
      loggedInView.style.display = "block";

      const nameEl = document.getElementById("accountProfileName");
      const emailEl = document.getElementById("accountProfileEmail");
      const avatarEl = document.getElementById("accountProfileAvatar");
      const provEl = document.getElementById("accountProviderBadge");
      const statusEl = document.getElementById("accountSyncStatusText");

      if (nameEl) nameEl.textContent = currentUser.displayName || getUserDisplayName(currentUser);
      if (emailEl) emailEl.textContent = currentUser.email || "";
      if (avatarEl) avatarEl.textContent = getUserInitials(currentUser);
      if (provEl) provEl.textContent = getProviderLabel(currentUser);
      if (statusEl) {
        if (syncStatus === "syncing") {
          statusEl.textContent = "Sincronizando cartas con la nube...";
        } else if (syncStatus === "error") {
          statusEl.textContent = "Error al sincronizar. Tocá «Sincronizar ahora» para reintentar.";
        } else if (syncStatus === "offline") {
          statusEl.textContent = "Sin conexión. Tus cartas siguen disponibles localmente.";
        } else {
          const countTxt = syncedCount === 1 ? "1 carta sincronizada" : `${syncedCount} cartas sincronizadas`;
          const timeTxt = lastSyncAt ? ` · ${formatHourMinute(lastSyncAt)} hs` : "";
          statusEl.textContent = `✓ ${countTxt} en la nube${timeTxt}`;
        }
      }
    } else {
      loggedOutView.style.display = "block";
      loggedInView.style.display = "none";

      document.querySelectorAll("[data-auth-tab]").forEach((t) => {
        const active = t.dataset.authTab === authMode;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });

      const nameGroup = document.getElementById("accountDisplayNameGroup");
      const nameInput = document.getElementById("accountDisplayNameInput");
      const submitBtn = document.getElementById("accountEmailSubmitBtn");
      const resetBtn = document.getElementById("accountResetPwdBtn");
      const pwdInput = document.getElementById("accountPasswordInput");
      if (nameGroup) nameGroup.style.display = authMode === "register" ? "flex" : "none";
      if (nameInput) nameInput.required = authMode === "register";
      if (submitBtn) submitBtn.textContent = authMode === "register" ? "Crear cuenta gratis" : "Iniciar sesión";
      if (resetBtn) resetBtn.style.display = authMode === "login" ? "inline-block" : "none";
      if (pwdInput) pwdInput.setAttribute("autocomplete", authMode === "register" ? "new-password" : "current-password");
    }
  }

  function openModal() {
    const overlay = document.getElementById("accountModalOverlay");
    if (!overlay) return;
    setModalFeedback(null);
    renderModalContent();
    overlay.style.display = "flex";
    ensureFirebase();
  }

  function closeModal() {
    const overlay = document.getElementById("accountModalOverlay");
    if (!overlay) return;
    overlay.style.display = "none";
    setModalFeedback(null);
  }

  async function syncWithCloud() {
    if (!currentUser || !db || !sdk) return;
    const { collection, getDocs, doc, writeBatch } = sdk.fsMod;
    syncStatus = "syncing";
    renderHeaderButton();
    renderModalContent();

    try {
      const uid = currentUser.uid;
      const colRef = collection(db, "users", uid, "profiles");
      const snap = await getDocs(colRef);

      cloudDocsById.clear();
      const cloudList = [];
      snap.forEach((d) => {
        const data = d.data();
        if (data && data.id) {
          cloudDocsById.set(d.id, data);
          cloudList.push({ ...data, id: d.id });
        }
      });

      const localList = callbacks && typeof callbacks.getLocalProfiles === "function" ? callbacks.getLocalProfiles() : [];
      const mergedMap = new Map();
      cloudList.forEach((cp) => mergedMap.set(cp.id, cp));

      const toUpload = new Map();

      localList.forEach((loc) => {
        const locId = sanitizeProfileId(loc.id);
        if (mergedMap.has(locId)) {
          const cp = mergedMap.get(locId);
          const locUpd = String(loc.updatedAt || "");
          const cpUpd = String(cp.updatedAt || "");
          if (locUpd && cpUpd && locUpd > cpUpd) {
            const clean = toFirestoreProfileDoc({ ...loc, id: locId }, cp.createdAt);
            mergedMap.set(locId, clean);
            toUpload.set(locId, clean);
          }
          return;
        }
        // Evitar duplicados si la misma persona ya existe en la nube con otro id
        const dupInCloud = cloudList.find((cp) => isSamePersonSignature(cp, loc));
        if (dupInCloud) return;

        // Carta local nueva: subir a la nube del usuario
        const clean = toFirestoreProfileDoc({ ...loc, id: locId });
        mergedMap.set(locId, clean);
        toUpload.set(locId, clean);
      });

      // Normalizar favorita única en la lista fusionada
      let mergedList = Array.from(mergedMap.values());
      if (mergedList.length > 0) {
        const cloudFav = cloudList.find((p) => p.isFavorite);
        const anyFav = cloudFav || mergedList.find((p) => p.isFavorite) || mergedList[0];
        const chosenFavId = anyFav.id;

        mergedList = mergedList.map((p) => {
          const desiredFav = p.id === chosenFavId;
          if (Boolean(p.isFavorite) !== desiredFav) {
            const updatedDoc = toFirestoreProfileDoc(
              { ...p, isFavorite: desiredFav, updatedAt: new Date().toISOString() },
              (cloudDocsById.get(p.id) && cloudDocsById.get(p.id).createdAt) || p.createdAt
            );
            toUpload.set(updatedDoc.id, updatedDoc);
            return updatedDoc;
          }
          return p;
        });

        // Ordenar favorita primero, luego por createdAt descendente
        mergedList.sort((a, b) => {
          if (a.isFavorite && !b.isFavorite) return -1;
          if (!a.isFavorite && b.isFavorite) return 1;
          return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
        });
      }

      if (toUpload.size > 0) {
        const entries = Array.from(toUpload.values());
        for (let i = 0; i < entries.length; i += 400) {
          const batch = writeBatch(db);
          entries.slice(i, i + 400).forEach((item) => {
            const ref = doc(db, "users", uid, "profiles", item.id);
            batch.set(ref, item);
            cloudDocsById.set(item.id, item);
          });
          await batch.commit();
        }
      }

      syncedCount = mergedList.length;
      lastSyncAt = new Date();
      syncStatus = "synced";

      if (callbacks && typeof callbacks.onCloudProfilesMerged === "function") {
        callbacks.onCloudProfilesMerged(mergedList);
      }

      renderHeaderButton();
      renderModalContent();
    } catch (err) {
      syncStatus = navigator.onLine ? "error" : "offline";
      renderHeaderButton();
      renderModalContent();
      setModalFeedback(mapAuthErrorEs(err), "error");
    }
  }

  async function saveProfile(profile, allProfiles) {
    if (!currentUser || !db || !sdk) return;
    const { doc, writeBatch } = sdk.fsMod;
    try {
      const uid = currentUser.uid;
      const batch = writeBatch(db);
      const cleanMain = toFirestoreProfileDoc({ ...profile, updatedAt: new Date().toISOString() });
      batch.set(doc(db, "users", uid, "profiles", cleanMain.id), cleanMain);
      cloudDocsById.set(cleanMain.id, cleanMain);

      // Si cambió la favorita, actualizar también los perfiles que dejaron de ser favoritos
      if (Array.isArray(allProfiles)) {
        allProfiles.forEach((p) => {
          if (p.id === cleanMain.id) return;
          const prevCloud = cloudDocsById.get(p.id);
          if (prevCloud && Boolean(prevCloud.isFavorite) !== Boolean(p.isFavorite)) {
            const cleanOther = toFirestoreProfileDoc(
              { ...p, updatedAt: new Date().toISOString() },
              prevCloud.createdAt
            );
            batch.set(doc(db, "users", uid, "profiles", cleanOther.id), cleanOther);
            cloudDocsById.set(cleanOther.id, cleanOther);
          }
        });
      }

      await batch.commit();
      syncedCount = Array.isArray(allProfiles) ? allProfiles.length : cloudDocsById.size;
      lastSyncAt = new Date();
      syncStatus = "synced";
      renderHeaderButton();
      renderModalContent();
    } catch (_err) {
      syncStatus = navigator.onLine ? "error" : "offline";
      renderHeaderButton();
      renderModalContent();
    }
  }

  async function syncFavoriteChange(favId, allProfiles) {
    if (!currentUser || !db || !sdk || !Array.isArray(allProfiles)) return;
    const { doc, writeBatch } = sdk.fsMod;
    try {
      const uid = currentUser.uid;
      const batch = writeBatch(db);
      let ops = 0;
      const nowIso = new Date().toISOString();

      allProfiles.forEach((p) => {
        const prevCloud = cloudDocsById.get(p.id);
        const shouldFav = p.id === favId;
        if (!prevCloud || Boolean(prevCloud.isFavorite) !== shouldFav) {
          const clean = toFirestoreProfileDoc(
            { ...p, isFavorite: shouldFav, updatedAt: nowIso },
            prevCloud && prevCloud.createdAt
          );
          batch.set(doc(db, "users", uid, "profiles", clean.id), clean);
          cloudDocsById.set(clean.id, clean);
          ops += 1;
        }
      });

      if (ops > 0) {
        await batch.commit();
      }
      syncedCount = allProfiles.length;
      lastSyncAt = new Date();
      syncStatus = "synced";
      renderHeaderButton();
      renderModalContent();
    } catch (_err) {
      syncStatus = navigator.onLine ? "error" : "offline";
      renderHeaderButton();
      renderModalContent();
    }
  }

  async function deleteProfile(delId, remainingProfiles) {
    if (!currentUser || !db || !sdk) return;
    const { doc, writeBatch } = sdk.fsMod;
    try {
      const uid = currentUser.uid;
      const batch = writeBatch(db);
      const cleanDelId = sanitizeProfileId(delId);
      batch.delete(doc(db, "users", uid, "profiles", cleanDelId));
      cloudDocsById.delete(cleanDelId);

      // Si al borrar la favorita se promovió otra, sincronizar ese cambio
      if (Array.isArray(remainingProfiles)) {
        const nowIso = new Date().toISOString();
        remainingProfiles.forEach((p) => {
          const prevCloud = cloudDocsById.get(p.id);
          if (prevCloud && Boolean(prevCloud.isFavorite) !== Boolean(p.isFavorite)) {
            const clean = toFirestoreProfileDoc({ ...p, updatedAt: nowIso }, prevCloud.createdAt);
            batch.set(doc(db, "users", uid, "profiles", clean.id), clean);
            cloudDocsById.set(clean.id, clean);
          }
        });
      }

      await batch.commit();
      syncedCount = Array.isArray(remainingProfiles) ? remainingProfiles.length : cloudDocsById.size;
      lastSyncAt = new Date();
      syncStatus = "synced";
      renderHeaderButton();
      renderModalContent();
    } catch (_err) {
      syncStatus = navigator.onLine ? "error" : "offline";
      renderHeaderButton();
      renderModalContent();
    }
  }

  async function handleGoogleLogin() {
    if (isFileProtocol()) {
      setModalFeedback("El acceso con Google funciona en la web publicada (HTTPS) o servidor local.", "error");
      return;
    }
    setModalFeedback(null);
    setAuthBusy(true);
    try {
      const ready = await ensureFirebase();
      if (!ready) {
        setModalFeedback("Sin conexión con el servidor de cuentas. Verificá tu internet.", "error");
        return;
      }
      const { GoogleAuthProvider, signInWithPopup, signInWithRedirect } = sdk.authMod;
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      try {
        await signInWithPopup(auth, provider);
        setModalFeedback("¡Sesión iniciada! Sincronizando tus cartas...", "ok");
      } catch (popErr) {
        if (popErr && (popErr.code === "auth/popup-blocked" || popErr.code === "auth/operation-not-supported-in-this-environment")) {
          setModalFeedback("Redirigiendo a Google para iniciar sesión...", "info");
          await signInWithRedirect(auth, provider);
        } else {
          throw popErr;
        }
      }
    } catch (err) {
      setModalFeedback(mapAuthErrorEs(err), "error");
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleEmailSubmit(ev) {
    ev.preventDefault();
    if (isFileProtocol()) {
      setModalFeedback("El acceso con correo funciona en la web publicada (HTTPS) o servidor local.", "error");
      return;
    }
    const nameEl = document.getElementById("accountDisplayNameInput");
    const emailEl = document.getElementById("accountEmailInput");
    const pwdEl = document.getElementById("accountPasswordInput");
    const displayName = (nameEl ? nameEl.value : "").trim().slice(0, 40);
    const email = (emailEl ? emailEl.value : "").trim();
    const password = pwdEl ? pwdEl.value : "";

    if (authMode === "register" && displayName.length < 2) {
      setModalFeedback("Ingresá un nombre de usuario (al menos 2 caracteres).", "error");
      return;
    }
    if (!email || !email.includes("@")) {
      setModalFeedback("Ingresá un correo electrónico válido.", "error");
      return;
    }
    if (password.length < 6) {
      setModalFeedback("La contraseña debe tener al menos 6 caracteres.", "error");
      return;
    }

    setModalFeedback(null);
    setAuthBusy(true);
    try {
      const ready = await ensureFirebase();
      if (!ready) {
        setModalFeedback("Sin conexión con el servidor de cuentas. Verificá tu internet.", "error");
        return;
      }
      const { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } = sdk.authMod;
      if (authMode === "register") {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        try {
          await updateProfile(cred.user, { displayName });
        } catch (_) {
          // Si falla la actualización opcional del perfil, la cuenta ya quedó creada
        }
        currentUser = auth.currentUser || cred.user;
        renderHeaderButton();
        renderModalContent();
        setModalFeedback(`¡Cuenta creada, ${displayName}! Sincronizando tus cartas...`, "ok");
        if (nameEl) nameEl.value = "";
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        setModalFeedback("¡Bienvenido! Sincronizando tus cartas...", "ok");
      }
      if (pwdEl) pwdEl.value = "";
    } catch (err) {
      setModalFeedback(mapAuthErrorEs(err), "error");
    } finally {
      setAuthBusy(false);
    }
  }

  async function handlePasswordReset() {
    if (isFileProtocol()) {
      setModalFeedback("Disponible en la web publicada (HTTPS) o servidor local.", "error");
      return;
    }
    const emailEl = document.getElementById("accountEmailInput");
    const email = (emailEl ? emailEl.value : "").trim();
    if (!email || !email.includes("@")) {
      setModalFeedback("Escribí tu correo arriba y volvé a tocar «¿Olvidaste tu contraseña?».", "error");
      return;
    }
    setModalFeedback(null);
    setAuthBusy(true);
    try {
      const ready = await ensureFirebase();
      if (!ready) {
        setModalFeedback("Sin conexión con el servidor de cuentas.", "error");
        return;
      }
      await sdk.authMod.sendPasswordResetEmail(auth, email);
      setModalFeedback("Te enviamos un enlace para restablecer tu contraseña. Revisá tu bandeja o spam.", "ok");
    } catch (err) {
      setModalFeedback(mapAuthErrorEs(err), "error");
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleSignOut() {
    if (!auth || !sdk) return;
    setAuthBusy(true);
    try {
      await sdk.authMod.signOut(auth);
      currentUser = null;
      cloudDocsById.clear();
      syncedCount = 0;
      lastSyncAt = null;
      syncStatus = "idle";
      if (callbacks && typeof callbacks.onSignedOut === "function") {
        callbacks.onSignedOut();
      }
      renderHeaderButton();
      renderModalContent();
      setModalFeedback("Sesión cerrada. Tus cartas siguen seguras en tu cuenta.", "info");
    } catch (err) {
      setModalFeedback(mapAuthErrorEs(err), "error");
    } finally {
      setAuthBusy(false);
    }
  }

  function wireDomEvents() {
    const headerBtn = document.getElementById("accountHeaderBtn");
    if (headerBtn) headerBtn.addEventListener("click", openModal);

    const closeBtn = document.getElementById("closeAccountModalBtn");
    if (closeBtn) closeBtn.addEventListener("click", closeModal);

    const overlay = document.getElementById("accountModalOverlay");
    if (overlay) {
      overlay.addEventListener("click", (ev) => {
        if (ev.target === overlay) closeModal();
      });
    }

    document.querySelectorAll("[data-auth-tab]").forEach((tab) => {
      tab.addEventListener("click", () => {
        authMode = tab.dataset.authTab === "register" ? "register" : "login";
        setModalFeedback(null);
        renderModalContent();
      });
    });

    const googleBtn = document.getElementById("accountGoogleBtn");
    if (googleBtn) googleBtn.addEventListener("click", handleGoogleLogin);

    const emailForm = document.getElementById("accountEmailForm");
    if (emailForm) emailForm.addEventListener("submit", handleEmailSubmit);

    const resetBtn = document.getElementById("accountResetPwdBtn");
    if (resetBtn) resetBtn.addEventListener("click", handlePasswordReset);

    const syncNowBtn = document.getElementById("accountSyncNowBtn");
    if (syncNowBtn) {
      syncNowBtn.addEventListener("click", async () => {
        setModalFeedback(null);
        await syncWithCloud();
        if (syncStatus === "synced") {
          setModalFeedback("Tus cartas están actualizadas con la nube.", "ok");
        }
      });
    }

    const signOutBtn = document.getElementById("accountSignOutBtn");
    if (signOutBtn) signOutBtn.addEventListener("click", handleSignOut);
  }

  window.AstroCloudSync = {
    init(cbs) {
      callbacks = cbs || {};
      wireDomEvents();
      renderHeaderButton();
      renderModalContent();
      // Cargar Firebase en segundo plano sin bloquear el arranque offline
      if (!isFileProtocol()) {
        ensureFirebase();
      }
    },
    isSignedIn() {
      return Boolean(currentUser);
    },
    openModal,
    saveProfile,
    syncFavoriteChange,
    deleteProfile,
    syncWithCloud,
  };
})();
