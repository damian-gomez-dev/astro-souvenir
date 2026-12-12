import AsyncStorage from "@react-native-async-storage/async-storage";
import { HouseSystemCode, SavedBirthProfile } from "../types/astrology";
import { ASTRO_FIREBASE_CONFIG } from "./firebaseConfig";

const AUTH_SESSION_STORAGE_KEY = "@astro_souvenir_auth_session_v1";
const IDENTITY_BASE = "https://identitytoolkit.googleapis.com/v1";
const SECURE_TOKEN_URL = `https://securetoken.googleapis.com/v1/token?key=${ASTRO_FIREBASE_CONFIG.apiKey}`;
const FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/${ASTRO_FIREBASE_CONFIG.projectId}/databases/(default)/documents`;

export interface CloudUserSession {
  uid: string;
  email: string;
  displayName: string;
  idToken: string;
  refreshToken: string;
  expiresAt: number; // epoch ms
  providerLabel: string;
}

interface FirestoreFieldValue {
  stringValue?: string;
  booleanValue?: boolean;
  doubleValue?: number;
  integerValue?: string;
}

interface FirestoreDocResponse {
  name?: string;
  fields?: Record<string, FirestoreFieldValue>;
}

// Snapshot de nube para preservar createdAt inmutable (firestore.rules) y minimizar escrituras
const cloudDocsById = new Map<string, SavedBirthProfile>();

function sanitizeProfileId(rawId?: string): string {
  const clean = String(rawId || "")
    .replace(/[\/\s]+/g, "-")
    .replace(/[^a-zA-Z0-9._-]/g, "")
    .slice(0, 80);
  return clean || `prof-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function isSamePersonSignature(a: SavedBirthProfile, b: SavedBirthProfile): boolean {
  return (
    String(a.fullName || "").trim().toLowerCase() === String(b.fullName || "").trim().toLowerCase() &&
    String(a.birthDate || "").trim() === String(b.birthDate || "").trim() &&
    Boolean(a.unknownTime) === Boolean(b.unknownTime) &&
    (a.unknownTime || String(a.birthTime || "").trim() === String(b.birthTime || "").trim()) &&
    String(a.locationName || "").trim().toLowerCase() === String(b.locationName || "").trim().toLowerCase()
  );
}

function toSanitizedProfile(raw: SavedBirthProfile, forcedCreatedAt?: string): SavedBirthProfile {
  const nowIso = new Date().toISOString();
  const id = sanitizeProfileId(raw.id);
  const existingCloud = cloudDocsById.get(id);
  const createdAt = String(forcedCreatedAt || existingCloud?.createdAt || raw.createdAt || nowIso).slice(0, 40) || nowIso;
  const updatedAt = String(raw.updatedAt || nowIso).slice(0, 40) || nowIso;

  const fullName = String(raw.fullName || "").trim().slice(0, 120) || "Carta natal";
  const birthDate = /^\d{4}-\d{2}-\d{2}$/.test(String(raw.birthDate || "")) ? String(raw.birthDate) : "1995-06-15";
  const birthTime = /^\d{2}:\d{2}$/.test(String(raw.birthTime || "")) ? String(raw.birthTime) : "12:00";
  const unknownTime = Boolean(raw.unknownTime);
  const locationName = String(raw.locationName || "").trim().slice(0, 160);
  const rawLat = Number(raw.latitude);
  const rawLon = Number(raw.longitude);
  const latitude = Number.isFinite(rawLat) ? Math.max(-90, Math.min(90, rawLat)) : -34.6037;
  const longitude = Number.isFinite(rawLon) ? Math.max(-180, Math.min(180, rawLon)) : -58.3816;
  const timezone = String(raw.timezone || "America/Argentina/Buenos_Aires").trim().slice(0, 80) || "America/Argentina/Buenos_Aires";
  const houseSystem: HouseSystemCode =
    raw.houseSystem === "W" || raw.houseSystem === "E" || raw.houseSystem === "P" ? raw.houseSystem : "P";
  const isFavorite = Boolean(raw.isFavorite);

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

function toFirestoreFields(profile: SavedBirthProfile): Record<string, FirestoreFieldValue> {
  return {
    id: { stringValue: profile.id },
    fullName: { stringValue: profile.fullName },
    birthDate: { stringValue: profile.birthDate },
    birthTime: { stringValue: profile.birthTime },
    unknownTime: { booleanValue: profile.unknownTime },
    locationName: { stringValue: profile.locationName },
    latitude: { doubleValue: profile.latitude },
    longitude: { doubleValue: profile.longitude },
    timezone: { stringValue: profile.timezone },
    houseSystem: { stringValue: profile.houseSystem },
    isFavorite: { booleanValue: profile.isFavorite },
    createdAt: { stringValue: profile.createdAt },
    updatedAt: { stringValue: profile.updatedAt || profile.createdAt },
  };
}

function readNum(v?: FirestoreFieldValue, fallback = 0): number {
  if (!v) return fallback;
  if (typeof v.doubleValue === "number" && Number.isFinite(v.doubleValue)) return v.doubleValue;
  if (typeof v.integerValue === "string") {
    const n = Number(v.integerValue);
    if (Number.isFinite(n)) return n;
  }
  return fallback;
}

function fromFirestoreDoc(doc: FirestoreDocResponse): SavedBirthProfile | null {
  const f = doc.fields;
  if (!f || !f.id?.stringValue) return null;
  const rawHs = f.houseSystem?.stringValue;
  const houseSystem: HouseSystemCode = rawHs === "W" || rawHs === "E" || rawHs === "P" ? rawHs : "P";
  const createdAt = f.createdAt?.stringValue || new Date().toISOString();
  return {
    id: f.id.stringValue,
    fullName: f.fullName?.stringValue || "Carta natal",
    birthDate: f.birthDate?.stringValue || "1995-06-15",
    birthTime: f.birthTime?.stringValue || "12:00",
    unknownTime: Boolean(f.unknownTime?.booleanValue),
    locationName: f.locationName?.stringValue || "",
    latitude: readNum(f.latitude, -34.6037),
    longitude: readNum(f.longitude, -58.3816),
    timezone: f.timezone?.stringValue || "America/Argentina/Buenos_Aires",
    houseSystem,
    isFavorite: Boolean(f.isFavorite?.booleanValue),
    createdAt,
    updatedAt: f.updatedAt?.stringValue || createdAt,
  };
}

export function mapFirebaseRestErrorEs(rawMessage: string): string {
  const msg = String(rawMessage || "").toUpperCase();
  if (msg.includes("INVALID_LOGIN_CREDENTIALS") || msg.includes("INVALID_PASSWORD") || msg.includes("EMAIL_NOT_FOUND")) {
    return "Correo o contraseña incorrectos. Verificá tus datos o creá una cuenta nueva.";
  }
  if (msg.includes("EMAIL_EXISTS")) {
    return "Ya existe una cuenta registrada con ese correo. Probá iniciar sesión.";
  }
  if (msg.includes("WEAK_PASSWORD")) {
    return "La contraseña debe tener al menos 6 caracteres.";
  }
  if (msg.includes("INVALID_EMAIL")) {
    return "El formato del correo electrónico no es válido.";
  }
  if (msg.includes("TOO_MANY_ATTEMPTS_TRY_LATER")) {
    return "Demasiados intentos seguidos. Esperá unos minutos y volvé a intentar.";
  }
  if (msg.includes("USER_DISABLED")) {
    return "Esta cuenta fue deshabilitada.";
  }
  if (msg.includes("NETWORK") || msg.includes("FAILED TO FETCH")) {
    return "Sin conexión a internet. Podés seguir usando tus cartas guardadas localmente.";
  }
  return "No se pudo completar la operación. Revisá tu conexión e intentá nuevamente.";
}

async function saveSessionToStorage(session: CloudUserSession | null): Promise<void> {
  try {
    if (!session) {
      await AsyncStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
    } else {
      await AsyncStorage.setItem(AUTH_SESSION_STORAGE_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignorar error de persistencia local
  }
}

export async function restoreCloudSession(): Promise<CloudUserSession | null> {
  try {
    const raw = await AsyncStorage.getItem(AUTH_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CloudUserSession;
    if (!parsed || !parsed.uid || !parsed.refreshToken) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function ensureFreshToken(session: CloudUserSession): Promise<CloudUserSession> {
  // Refrescar si faltan menos de 2 minutos para expirar
  if (session.idToken && session.expiresAt > Date.now() + 120_000) {
    return session;
  }
  const res = await fetch(SECURE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(session.refreshToken)}`,
  });
  const data = await res.json();
  if (!res.ok || !data.id_token) {
    throw new Error(data?.error?.message || "SESSION_EXPIRED");
  }
  const expiresSec = Number(data.expires_in) || 3600;
  const refreshed: CloudUserSession = {
    ...session,
    idToken: String(data.id_token),
    refreshToken: String(data.refresh_token || session.refreshToken),
    expiresAt: Date.now() + expiresSec * 1000,
  };
  await saveSessionToStorage(refreshed);
  return refreshed;
}

export async function signInWithEmail(email: string, password: string): Promise<CloudUserSession> {
  const res = await fetch(`${IDENTITY_BASE}/accounts:signInWithPassword?key=${ASTRO_FIREBASE_CONFIG.apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email.trim(), password, returnSecureToken: true }),
  });
  const data = await res.json();
  if (!res.ok || !data.idToken) {
    throw new Error(mapFirebaseRestErrorEs(data?.error?.message || "LOGIN_ERROR"));
  }
  const expiresSec = Number(data.expiresIn) || 3600;
  const session: CloudUserSession = {
    uid: String(data.localId),
    email: String(data.email || email.trim()),
    displayName: String(data.displayName || "").trim() || String(data.email || email.trim()).split("@")[0],
    idToken: String(data.idToken),
    refreshToken: String(data.refreshToken),
    expiresAt: Date.now() + expiresSec * 1000,
    providerLabel: "Correo electrónico",
  };
  await saveSessionToStorage(session);
  return session;
}

export async function registerWithEmail(
  displayName: string,
  email: string,
  password: string
): Promise<CloudUserSession> {
  const cleanName = displayName.trim().slice(0, 40);
  const res = await fetch(`${IDENTITY_BASE}/accounts:signUp?key=${ASTRO_FIREBASE_CONFIG.apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email.trim(), password, returnSecureToken: true }),
  });
  const data = await res.json();
  if (!res.ok || !data.idToken) {
    throw new Error(mapFirebaseRestErrorEs(data?.error?.message || "REGISTER_ERROR"));
  }
  const idToken = String(data.idToken);
  const expiresSec = Number(data.expiresIn) || 3600;

  if (cleanName) {
    try {
      await fetch(`${IDENTITY_BASE}/accounts:update?key=${ASTRO_FIREBASE_CONFIG.apiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken, displayName: cleanName, returnSecureToken: false }),
      });
    } catch {
      // Si falla la actualización opcional del nombre, la cuenta ya quedó creada
    }
  }

  const session: CloudUserSession = {
    uid: String(data.localId),
    email: String(data.email || email.trim()),
    displayName: cleanName || String(data.email || email.trim()).split("@")[0],
    idToken,
    refreshToken: String(data.refreshToken),
    expiresAt: Date.now() + expiresSec * 1000,
    providerLabel: "Correo electrónico",
  };
  await saveSessionToStorage(session);
  return session;
}

export async function sendPasswordReset(email: string): Promise<void> {
  const res = await fetch(`${IDENTITY_BASE}/accounts:sendOobCode?key=${ASTRO_FIREBASE_CONFIG.apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ requestType: "PASSWORD_RESET", email: email.trim() }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(mapFirebaseRestErrorEs(data?.error?.message || "RESET_ERROR"));
  }
}

export async function signOutCloud(): Promise<void> {
  cloudDocsById.clear();
  await saveSessionToStorage(null);
}

async function patchProfileDoc(session: CloudUserSession, profile: SavedBirthProfile): Promise<void> {
  const url = `${FIRESTORE_BASE}/users/${encodeURIComponent(session.uid)}/profiles/${encodeURIComponent(profile.id)}`;
  const res = await fetch(url, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.idToken}`,
    },
    body: JSON.stringify({ fields: toFirestoreFields(profile) }),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(errText || `HTTP_${res.status}`);
  }
  cloudDocsById.set(profile.id, profile);
}

async function deleteProfileDoc(session: CloudUserSession, profileId: string): Promise<void> {
  const cleanId = sanitizeProfileId(profileId);
  const url = `${FIRESTORE_BASE}/users/${encodeURIComponent(session.uid)}/profiles/${encodeURIComponent(cleanId)}`;
  const res = await fetch(url, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${session.idToken}`,
    },
  });
  if (!res.ok && res.status !== 404) {
    const errText = await res.text().catch(() => "");
    throw new Error(errText || `HTTP_${res.status}`);
  }
  cloudDocsById.delete(cleanId);
}

export async function syncProfilesWithCloud(
  session: CloudUserSession,
  localProfiles: SavedBirthProfile[]
): Promise<{ session: CloudUserSession; merged: SavedBirthProfile[] }> {
  const fresh = await ensureFreshToken(session);
  const listUrl = `${FIRESTORE_BASE}/users/${encodeURIComponent(fresh.uid)}/profiles?pageSize=200`;
  const res = await fetch(listUrl, {
    method: "GET",
    headers: { Authorization: `Bearer ${fresh.idToken}` },
  });
  if (!res.ok) {
    const errBody = await res.text().catch(() => "");
    throw new Error(errBody || `HTTP_${res.status}`);
  }
  const payload = (await res.json()) as { documents?: FirestoreDocResponse[] };

  cloudDocsById.clear();
  const cloudList: SavedBirthProfile[] = [];
  for (const doc of payload.documents || []) {
    const parsed = fromFirestoreDoc(doc);
    if (parsed) {
      cloudDocsById.set(parsed.id, parsed);
      cloudList.push(parsed);
    }
  }

  const mergedMap = new Map<string, SavedBirthProfile>();
  cloudList.forEach((cp) => mergedMap.set(cp.id, cp));
  const toUpload = new Map<string, SavedBirthProfile>();

  for (const loc of localProfiles) {
    const locId = sanitizeProfileId(loc.id);
    if (mergedMap.has(locId)) {
      const cp = mergedMap.get(locId)!;
      const locUpd = String(loc.updatedAt || "");
      const cpUpd = String(cp.updatedAt || "");
      if (locUpd && cpUpd && locUpd > cpUpd) {
        const clean = toSanitizedProfile({ ...loc, id: locId }, cp.createdAt);
        mergedMap.set(locId, clean);
        toUpload.set(locId, clean);
      }
      continue;
    }
    const dupInCloud = cloudList.find((cp) => isSamePersonSignature(cp, loc));
    if (dupInCloud) continue;

    const clean = toSanitizedProfile({ ...loc, id: locId });
    mergedMap.set(locId, clean);
    toUpload.set(locId, clean);
  }

  let merged = Array.from(mergedMap.values());
  if (merged.length > 0) {
    const cloudFav = cloudList.find((p) => p.isFavorite);
    const chosenFavId = (cloudFav || merged.find((p) => p.isFavorite) || merged[0]).id;
    const nowIso = new Date().toISOString();

    merged = merged.map((p) => {
      const desiredFav = p.id === chosenFavId;
      if (Boolean(p.isFavorite) !== desiredFav) {
        const updatedDoc = toSanitizedProfile(
          { ...p, isFavorite: desiredFav, updatedAt: nowIso },
          cloudDocsById.get(p.id)?.createdAt || p.createdAt
        );
        toUpload.set(updatedDoc.id, updatedDoc);
        return updatedDoc;
      }
      return p;
    });

    merged.sort((a, b) => {
      if (a.isFavorite && !b.isFavorite) return -1;
      if (!a.isFavorite && b.isFavorite) return 1;
      return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
    });
  }

  for (const item of toUpload.values()) {
    await patchProfileDoc(fresh, item);
  }

  return { session: fresh, merged };
}

export async function syncSingleProfileToCloud(
  session: CloudUserSession,
  profile: SavedBirthProfile,
  allProfiles: SavedBirthProfile[]
): Promise<CloudUserSession> {
  const fresh = await ensureFreshToken(session);
  const nowIso = new Date().toISOString();
  const cleanMain = toSanitizedProfile({ ...profile, updatedAt: nowIso });
  await patchProfileDoc(fresh, cleanMain);

  for (const p of allProfiles) {
    if (p.id === cleanMain.id) continue;
    const prevCloud = cloudDocsById.get(p.id);
    if (prevCloud && Boolean(prevCloud.isFavorite) !== Boolean(p.isFavorite)) {
      const cleanOther = toSanitizedProfile({ ...p, updatedAt: nowIso }, prevCloud.createdAt);
      await patchProfileDoc(fresh, cleanOther);
    }
  }
  return fresh;
}

export async function syncFavoriteToCloud(
  session: CloudUserSession,
  favId: string,
  allProfiles: SavedBirthProfile[]
): Promise<CloudUserSession> {
  const fresh = await ensureFreshToken(session);
  const nowIso = new Date().toISOString();
  for (const p of allProfiles) {
    const prevCloud = cloudDocsById.get(p.id);
    const shouldFav = p.id === favId;
    if (!prevCloud || Boolean(prevCloud.isFavorite) !== shouldFav) {
      const clean = toSanitizedProfile({ ...p, isFavorite: shouldFav, updatedAt: nowIso }, prevCloud?.createdAt);
      await patchProfileDoc(fresh, clean);
    }
  }
  return fresh;
}

export async function deleteProfileFromCloud(
  session: CloudUserSession,
  delId: string,
  remainingProfiles: SavedBirthProfile[]
): Promise<CloudUserSession> {
  const fresh = await ensureFreshToken(session);
  await deleteProfileDoc(fresh, delId);

  const nowIso = new Date().toISOString();
  for (const p of remainingProfiles) {
    const prevCloud = cloudDocsById.get(p.id);
    if (prevCloud && Boolean(prevCloud.isFavorite) !== Boolean(p.isFavorite)) {
      const clean = toSanitizedProfile({ ...p, updatedAt: nowIso }, prevCloud.createdAt);
      await patchProfileDoc(fresh, clean);
    }
  }
  return fresh;
}
