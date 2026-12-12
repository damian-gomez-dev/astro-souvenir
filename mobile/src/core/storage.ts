import AsyncStorage from "@react-native-async-storage/async-storage";
import { BirthProfileInput, SavedBirthProfile } from "../types/astrology";

const PROFILES_STORAGE_KEY = "@astro_souvenir_profiles_v2";
const LEGACY_STORAGE_KEY = "@astrocarta_saved_profiles_v1";
const DISCLAIMER_STORAGE_KEY = "@astro_souvenir_disclaimer_v1";
const TUTORIAL_STORAGE_KEY = "@astro_souvenir_tutorial_v1";
const AI_WORKER_URL_STORAGE_KEY = "@astro_souvenir_ai_worker_url_v1";

export const EMPTY_BIRTH_FORM_INPUT: BirthProfileInput = {
  fullName: "",
  birthDate: "1995-06-15",
  birthTime: "12:00",
  unknownTime: false,
  locationName: "",
  latitude: -34.6037,
  longitude: -58.3816,
  timezone: "America/Argentina/Buenos_Aires",
  houseSystem: "P",
};

function normalizeProfiles(list: SavedBirthProfile[]): SavedBirthProfile[] {
  if (!list.length) return [];
  const nowIso = new Date().toISOString();
  const hasFav = list.some((p) => p.isFavorite);
  const normalized = list.map((p, idx) => ({
    ...p,
    createdAt: p.createdAt || nowIso,
    updatedAt: p.updatedAt || p.createdAt || nowIso,
    isFavorite: hasFav ? Boolean(p.isFavorite) : idx === 0,
  }));
  // Mantener la carta favorita (estrella) siempre primera en el desplegable
  const fav = normalized.find((p) => p.isFavorite);
  if (!fav) return normalized;
  return [fav, ...normalized.filter((p) => p.id !== fav.id)];
}

export function getFavoriteProfile(profiles: SavedBirthProfile[]): SavedBirthProfile | null {
  if (!profiles.length) return null;
  return profiles.find((p) => p.isFavorite) || profiles[0];
}

export async function loadSavedProfiles(): Promise<SavedBirthProfile[]> {
  try {
    const raw = await AsyncStorage.getItem(PROFILES_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw) as SavedBirthProfile[];
      if (Array.isArray(parsed)) {
        return normalizeProfiles(parsed);
      }
      return [];
    }

    // Migración única desde v1: descartar la carta semilla antigua (Aika) y conservar cartas reales del usuario
    const legacyRaw = await AsyncStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacyRaw) {
      const legacyParsed = JSON.parse(legacyRaw) as SavedBirthProfile[];
      const userOnly = Array.isArray(legacyParsed)
        ? legacyParsed.filter((p) => p.id !== "seed-aika-1997")
        : [];
      const migrated = normalizeProfiles(userOnly);
      await AsyncStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(migrated));
      return migrated;
    }

    return [];
  } catch {
    return [];
  }
}

function isSamePersonSignature(a: BirthProfileInput, b: BirthProfileInput): boolean {
  return (
    a.fullName.trim().toLowerCase() === b.fullName.trim().toLowerCase() &&
    a.birthDate.trim() === b.birthDate.trim() &&
    Boolean(a.unknownTime) === Boolean(b.unknownTime) &&
    (a.unknownTime || a.birthTime.trim() === b.birthTime.trim()) &&
    a.locationName.trim().toLowerCase() === b.locationName.trim().toLowerCase()
  );
}

export async function saveBirthProfile(
  input: BirthProfileInput
): Promise<{ profiles: SavedBirthProfile[]; saved: SavedBirthProfile }> {
  const current = await loadSavedProfiles();
  // Solo sobrescribimos si viene un id explícito de edición o si es exactamente la misma persona/datos
  const existingById = input.id ? current.find((p) => p.id === input.id) : undefined;
  const existingDuplicate = !existingById ? current.find((p) => isSamePersonSignature(p, input)) : undefined;
  const existing = existingById || existingDuplicate;
  const id = existing?.id || `profile-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const shouldBeFavorite =
    current.length === 0 ? true : input.isFavorite !== undefined ? Boolean(input.isFavorite) : Boolean(existing?.isFavorite);

  const nowIso = new Date().toISOString();
  const entry: SavedBirthProfile = {
    ...input,
    id,
    createdAt: existing?.createdAt || nowIso,
    updatedAt: nowIso,
    isFavorite: shouldBeFavorite,
  };

  const others = current
    .filter((p) => p.id !== id)
    .map((p) => (shouldBeFavorite && p.isFavorite ? { ...p, isFavorite: false, updatedAt: nowIso } : p));

  const updated = normalizeProfiles([entry, ...others]);
  await AsyncStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(updated));
  const saved = updated.find((p) => p.id === id) || entry;
  return { profiles: updated, saved };
}

export async function setFavoriteProfile(id: string): Promise<SavedBirthProfile[]> {
  const current = await loadSavedProfiles();
  if (!current.some((p) => p.id === id)) return current;
  const nowIso = new Date().toISOString();
  const updated = normalizeProfiles(
    current.map((p) => ({
      ...p,
      isFavorite: p.id === id,
      updatedAt: p.id === id || p.isFavorite ? nowIso : p.updatedAt || p.createdAt || nowIso,
    }))
  );
  await AsyncStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export async function replaceAllSavedProfiles(list: SavedBirthProfile[]): Promise<SavedBirthProfile[]> {
  const normalized = normalizeProfiles(list);
  await AsyncStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(normalized));
  return normalized;
}

export async function clearAllSavedProfiles(): Promise<void> {
  try {
    await AsyncStorage.removeItem(PROFILES_STORAGE_KEY);
  } catch {
    // Ignorar error de borrado
  }
}

export async function deleteSavedProfile(id: string): Promise<SavedBirthProfile[]> {
  const current = await loadSavedProfiles();
  const remaining = current.filter((p) => p.id !== id);
  const updated = normalizeProfiles(remaining);
  await AsyncStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export async function hasAcceptedDisclaimer(): Promise<boolean> {
  try {
    const val = await AsyncStorage.getItem(DISCLAIMER_STORAGE_KEY);
    return val === "1";
  } catch {
    return false;
  }
}

export async function markDisclaimerAccepted(): Promise<void> {
  try {
    await AsyncStorage.setItem(DISCLAIMER_STORAGE_KEY, "1");
  } catch {
    // Ignorar error de escritura
  }
}

export async function hasSeenAppTutorial(): Promise<boolean> {
  try {
    const val = await AsyncStorage.getItem(TUTORIAL_STORAGE_KEY);
    return val === "1";
  } catch {
    return false;
  }
}

export async function markAppTutorialSeen(): Promise<void> {
  try {
    await AsyncStorage.setItem(TUTORIAL_STORAGE_KEY, "1");
  } catch {
    // Ignorar error de escritura
  }
}

export async function loadAiWorkerUrl(): Promise<string> {
  try {
    return (await AsyncStorage.getItem(AI_WORKER_URL_STORAGE_KEY)) || "";
  } catch {
    return "";
  }
}

export async function saveAiWorkerUrl(url: string): Promise<void> {
  try {
    await AsyncStorage.setItem(AI_WORKER_URL_STORAGE_KEY, (url || "").trim());
  } catch {
    // Ignorar error de escritura
  }
}
