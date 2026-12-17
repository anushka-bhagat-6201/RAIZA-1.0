import { CachedProfile, CategoryName, ScreeningRecord } from '../types/raiza';

// 2.5-hour profile cache duration (in milliseconds)
export const PROFILE_CACHE_TTL_MS = 2.5 * 60 * 60 * 1000;
export const PROFILE_CACHE_KEY = 'raiza_person_profiles_v1';
export const RECORDS_KEY = 'raiza_records';

export function makeProfileKey(name: string, age: string, category: string): string {
  return `${name.trim().toLowerCase()}|${String(age).trim()}|${category.trim().toLowerCase()}`;
}

export function loadProfileCache(): Record<string, CachedProfile> {
  try {
    return JSON.parse(localStorage.getItem(PROFILE_CACHE_KEY) || '{}');
  } catch {
    return {};
  }
}

export function saveProfileCache(cacheObj: Record<string, CachedProfile>): void {
  localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(cacheObj));
}

export function cleanExpiredProfiles(): void {
  const cache = loadProfileCache();
  const now = Date.now();
  let changed = false;
  for (const key of Object.keys(cache)) {
    if (!cache[key].expiresAt || now >= cache[key].expiresAt) {
      delete cache[key];
      changed = true;
    }
  }
  if (changed) saveProfileCache(cache);
}

export function getCachedPerson(
  name: string,
  age: string,
  category: string
): CachedProfile | null {
  cleanExpiredProfiles();
  const cache = loadProfileCache();
  const key = makeProfileKey(name, age, category);
  const entry = cache[key];
  if (entry && Date.now() < entry.expiresAt) {
    return entry;
  }
  return null;
}

export function storeCachedPerson(
  name: string,
  age: string,
  category: CategoryName,
  hb: number,
  temp: string
): void {
  const cache = loadProfileCache();
  const key = makeProfileKey(name, age, category);
  cache[key] = {
    name: name.trim(),
    age: String(age).trim(),
    category,
    hb,
    temp,
    createdAt: Date.now(),
    expiresAt: Date.now() + PROFILE_CACHE_TTL_MS,
  };
  saveProfileCache(cache);
}

export function loadStoredRecords(): ScreeningRecord[] {
  try {
    return JSON.parse(localStorage.getItem(RECORDS_KEY) || '[]');
  } catch {
    return [];
  }
}

export function exportRecordsCSV(records: ScreeningRecord[]): boolean {
  if (records.length === 0) return false;
  const headers = [
    'Timestamp',
    'Name',
    'Age',
    'Category',
    'Evaluation Type',
    'Hb Reading (g/dL)',
    'Temperature (C)',
  ];
  const rows = records.map((r) =>
    [
      `"${r.timestamp}"`,
      `"${r.name.replace(/"/g, '""')}"`,
      r.age,
      r.category,
      r.type,
      r.hb,
      r.temp,
    ].join(',')
  );

  const csvText = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', 'RAIZA_Screening_Records.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
}
