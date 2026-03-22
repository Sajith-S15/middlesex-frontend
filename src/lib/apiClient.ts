const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

export async function fetchMatches() {
  const res = await fetch(`${API_BASE}/matches`);
  if (!res.ok) throw new Error("Failed to fetch matches");
  return res.json();
}

export async function fetchMatchById(id: string) {
  const res = await fetch(`${API_BASE}/matches/${id}`);
  if (!res.ok) throw new Error("Failed to fetch match");
  return res.json();
}

export async function fetchPlayers() {
  const res = await fetch(`${API_BASE}/players`);
  if (!res.ok) throw new Error("Failed to fetch players");
  return res.json();
}

export async function fetchPlayerById(id: string) {
  const res = await fetch(`${API_BASE}/players/${id}`);
  if (!res.ok) throw new Error("Failed to fetch player");
  return res.json();
}

export async function fetchAnalyticsSample() {
  const res = await fetch(`${API_BASE}/analytics/sample`);
  if (!res.ok) throw new Error("Failed to fetch analytics sample");
  return res.json();
}
