export type AvailabilityStatus = "IN" | "OUT" | "UNKNOWN";

type AvailabilityMap = Record<string, AvailabilityStatus>;

function key(playerId: string) {
  return `availability:v1:${playerId}`;
}

export function loadAvailability(playerId: string): AvailabilityMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(key(playerId));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return {};
    return parsed as AvailabilityMap;
  } catch {
    return {};
  }
}

export function saveAvailability(playerId: string, map: AvailabilityMap) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key(playerId), JSON.stringify(map));
}

