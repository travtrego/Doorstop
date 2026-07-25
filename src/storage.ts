import type { AppState, ChecklistItem, Profile } from './types';

const STORAGE_KEY = 'doorstop:v1';

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function todayLocal(): string {
  const d = new Date();
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 10);
}

function seedState(): AppState {
  const items: ChecklistItem[] = [
    { id: uid(), label: 'Stove off' },
    { id: uid(), label: 'Iron unplugged' },
    { id: uid(), label: 'Garage closed' },
    { id: uid(), label: 'Doors locked' },
    { id: uid(), label: 'Windows closed' },
    { id: uid(), label: 'Lights off' },
    { id: uid(), label: 'Unplug appliances' },
    { id: uid(), label: 'Adjust thermostat' },
    { id: uid(), label: 'Hold mail / stop delivery' },
  ];
  const byLabel = (label: string) => items.find((i) => i.label === label)!.id;

  const profiles: Profile[] = [
    {
      id: uid(),
      name: 'Leaving for work',
      itemIds: [
        byLabel('Stove off'),
        byLabel('Iron unplugged'),
        byLabel('Garage closed'),
        byLabel('Doors locked'),
        byLabel('Windows closed'),
      ],
    },
    {
      id: uid(),
      name: 'Leaving for vacation',
      itemIds: [
        byLabel('Stove off'),
        byLabel('Iron unplugged'),
        byLabel('Garage closed'),
        byLabel('Doors locked'),
        byLabel('Windows closed'),
        byLabel('Lights off'),
        byLabel('Unplug appliances'),
        byLabel('Adjust thermostat'),
        byLabel('Hold mail / stop delivery'),
      ],
    },
  ];

  return { items, profiles, history: [] };
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed.items || !parsed.profiles || !parsed.history) return seedState();
    return parsed;
  } catch {
    return seedState();
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // storage unavailable (private browsing quota, etc.) — fail silently, session state still works in memory
  }
}
