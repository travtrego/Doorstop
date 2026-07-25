export interface ChecklistItem {
  id: string;
  label: string;
}

export interface Profile {
  id: string;
  name: string;
  /** Ordered ids into the global item pool. */
  itemIds: string[];
}

export type ItemStatus = 'confirmed' | 'flagged';

export interface HistoryResult {
  itemId: string;
  label: string;
  status: ItemStatus;
}

export interface HistoryEntry {
  id: string;
  profileId: string;
  profileName: string;
  /** Local calendar date, YYYY-MM-DD, used for streak calculation. */
  date: string;
  completedAt: number;
  results: HistoryResult[];
}

export interface AppState {
  items: ChecklistItem[];
  profiles: Profile[];
  history: HistoryEntry[];
}
