import AsyncStorage from "@react-native-async-storage/async-storage";
import { BirthProfileInput, SavedBirthProfile } from "../types/astrology";

const PROFILES_STORAGE_KEY = "@astro_souvenir_profiles_v2";
const LEGACY_STORAGE_KEY = "@astrocarta_saved_profiles_v1";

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
  const hasFav = list.some((p) => p.isFavorite);
  const normalized = list.map((p, idx) => ({
    ...p,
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

export async function saveBirthProfile(
  input: BirthProfileInput
): Promise<{ profiles: SavedBirthProfile[]; saved: SavedBirthProfile }> {
  const current = await loadSavedProfiles();
  const existing = input.id ? current.find((p) => p.id === input.id) : undefined;
  const id = existing?.id || input.id || `profile-${Date.now()}`;
  const shouldBeFavorite =
    current.length === 0 ? true : input.isFavorite !== undefined ? Boolean(input.isFavorite) : Boolean(existing?.isFavorite);

  const entry: SavedBirthProfile = {
    ...input,
    id,
    createdAt: existing?.createdAt || new Date().toISOString(),
    isFavorite: shouldBeFavorite,
  };

  const others = current
    .filter((p) => p.id !== id)
    .map((p) => (shouldBeFavorite ? { ...p, isFavorite: false } : p));

  const updated = normalizeProfiles([entry, ...others]);
  await AsyncStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(updated));
  const saved = updated.find((p) => p.id === id) || entry;
  return { profiles: updated, saved };
}

export async function setFavoriteProfile(id: string): Promise<SavedBirthProfile[]> {
  const current = await loadSavedProfiles();
  if (!current.some((p) => p.id === id)) return current;
  const updated = normalizeProfiles(
    current.map((p) => ({
      ...p,
      isFavorite: p.id === id,
    }))
  );
  await AsyncStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export async function deleteSavedProfile(id: string): Promise<SavedBirthProfile[]> {
  const current = await loadSavedProfiles();
  const remaining = current.filter((p) => p.id !== id);
  const updated = normalizeProfiles(remaining);
  await AsyncStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(updated));
  return updated;
}
