export interface HistoryDay {
  samples: [number, number, number][];
}

export interface HistoryData {
  updatedAt: number;
  demo?: boolean;
  timezone?: string;
  days: Record<string, HistoryDay>;
}

export interface PlayerStats {
  totalMs: number;
  days: Record<string, number>;
  firstSeen: number;
  lastSeen: number;
  name?: string;
}

export interface LastSample {
  t: number;
  online: number;
  max: number;
  names: string[];
  source?: string;
}

export interface PlayersData {
  updatedAt: number;
  demo?: boolean;
  players: Record<string, PlayerStats>;
  lastSample?: LastSample;
}

export function dataUrl(file: string): string {
  return new URL("data/" + file, document.baseURI).toString();
}

export async function fetchData<T>(file: string): Promise<T> {
  const res = await fetch(dataUrl(file), { cache: "no-store" });
  if (!res.ok) throw new Error("HTTP " + res.status);
  return (await res.json()) as T;
}
