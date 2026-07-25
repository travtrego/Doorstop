import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import type { ReactNode } from 'react';
import type { AppState, ChecklistItem, HistoryEntry, Profile } from './types';
import { uid } from './storage';
import { supabase } from './supabaseClient';

type Action =
  | { type: 'HYDRATE'; state: AppState }
  | { type: 'ADD_ITEM'; id: string; label: string }
  | { type: 'ADD_ITEM_TO_PROFILE'; id: string; profileId: string; label: string }
  | { type: 'UPDATE_ITEM'; id: string; label: string }
  | { type: 'DELETE_ITEM'; id: string }
  | { type: 'ADD_PROFILE'; id: string; name: string }
  | { type: 'UPDATE_PROFILE'; id: string; name: string }
  | { type: 'DELETE_PROFILE'; id: string }
  | { type: 'SET_PROFILE_ITEMS'; profileId: string; itemIds: string[] }
  | { type: 'COMPLETE_SESSION'; entry: HistoryEntry };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'HYDRATE':
      return action.state;
    case 'ADD_ITEM':
      return { ...state, items: [...state.items, { id: action.id, label: action.label }] };
    case 'ADD_ITEM_TO_PROFILE': {
      const item = { id: action.id, label: action.label };
      return {
        ...state,
        items: [...state.items, item],
        profiles: state.profiles.map((p) =>
          p.id === action.profileId ? { ...p, itemIds: [...p.itemIds, item.id] } : p,
        ),
      };
    }
    case 'UPDATE_ITEM':
      return {
        ...state,
        items: state.items.map((i) => (i.id === action.id ? { ...i, label: action.label } : i)),
      };
    case 'DELETE_ITEM':
      return {
        ...state,
        items: state.items.filter((i) => i.id !== action.id),
        profiles: state.profiles.map((p) => ({
          ...p,
          itemIds: p.itemIds.filter((id) => id !== action.id),
        })),
      };
    case 'ADD_PROFILE':
      return {
        ...state,
        profiles: [...state.profiles, { id: action.id, name: action.name, itemIds: [] }],
      };
    case 'UPDATE_PROFILE':
      return {
        ...state,
        profiles: state.profiles.map((p) => (p.id === action.id ? { ...p, name: action.name } : p)),
      };
    case 'DELETE_PROFILE':
      if (state.profiles.length <= 1) return state;
      return { ...state, profiles: state.profiles.filter((p) => p.id !== action.id) };
    case 'SET_PROFILE_ITEMS':
      return {
        ...state,
        profiles: state.profiles.map((p) =>
          p.id === action.profileId ? { ...p, itemIds: action.itemIds } : p,
        ),
      };
    case 'COMPLETE_SESSION':
      return { ...state, history: [action.entry, ...state.history] };
    default:
      return state;
  }
}

const SEED_ITEM_LABELS = [
  'Stove off',
  'Iron unplugged',
  'Garage closed',
  'Doors locked',
  'Windows closed',
  'Lights off',
  'Unplug appliances',
  'Adjust thermostat',
  'Hold mail / stop delivery',
];

function buildSeed(): AppState {
  const items: ChecklistItem[] = SEED_ITEM_LABELS.map((label) => ({ id: uid(), label }));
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

function mapItem(row: { id: string; label: string }): ChecklistItem {
  return { id: row.id, label: row.label };
}

function mapProfile(row: { id: string; name: string; item_ids: string[] | null }): Profile {
  return { id: row.id, name: row.name, itemIds: row.item_ids ?? [] };
}

function mapHistory(row: {
  id: string;
  profile_id: string;
  profile_name: string;
  date: string;
  completed_at: string;
  results: HistoryEntry['results'];
}): HistoryEntry {
  return {
    id: row.id,
    profileId: row.profile_id,
    profileName: row.profile_name,
    date: row.date,
    completedAt: new Date(row.completed_at).getTime(),
    results: row.results ?? [],
  };
}

function logIfError<T extends { error: { message: string } | null }>(res: T) {
  if (res.error) console.error(res.error.message);
  return res;
}

interface StoreValue {
  state: AppState;
  addItem: (label: string) => void;
  addItemToProfile: (profileId: string, label: string) => void;
  updateItem: (id: string, label: string) => void;
  deleteItem: (id: string) => void;
  addProfile: (name: string) => void;
  updateProfile: (id: string, name: string) => void;
  deleteProfile: (id: string) => void;
  setProfileItems: (profileId: string, itemIds: string[]) => void;
  completeSession: (entry: HistoryEntry) => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ userId, children }: { userId: string; children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { items: [], profiles: [], history: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [itemsRes, profilesRes, historyRes] = await Promise.all([
        supabase.from('items').select('*'),
        supabase.from('profiles').select('*'),
        supabase.from('history').select('*').order('completed_at', { ascending: false }),
      ]);

      let items = (itemsRes.data ?? []).map(mapItem);
      let profiles = (profilesRes.data ?? []).map(mapProfile);
      const history = (historyRes.data ?? []).map(mapHistory);

      if (items.length === 0 && profiles.length === 0) {
        const seed = buildSeed();
        items = seed.items;
        profiles = seed.profiles;
        await Promise.all([
          supabase.from('items').insert(items.map((i) => ({ id: i.id, user_id: userId, label: i.label }))),
          supabase
            .from('profiles')
            .insert(profiles.map((p) => ({ id: p.id, user_id: userId, name: p.name, item_ids: p.itemIds }))),
        ]);
      }

      if (!cancelled) {
        dispatch({ type: 'HYDRATE', state: { items, profiles, history } });
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const addItem = useCallback(
    (label: string) => {
      const id = uid();
      dispatch({ type: 'ADD_ITEM', id, label });
      void supabase.from('items').insert({ id, user_id: userId, label }).then(logIfError);
    },
    [userId],
  );

  const addItemToProfile = useCallback(
    (profileId: string, label: string) => {
      const id = uid();
      const profile = state.profiles.find((p) => p.id === profileId);
      const nextItemIds = [...(profile?.itemIds ?? []), id];
      dispatch({ type: 'ADD_ITEM_TO_PROFILE', id, profileId, label });
      void supabase
        .from('items')
        .insert({ id, user_id: userId, label })
        .then(logIfError)
        .then(() => supabase.from('profiles').update({ item_ids: nextItemIds }).eq('id', profileId))
        .then(logIfError);
    },
    [userId, state.profiles],
  );

  const updateItem = useCallback((id: string, label: string) => {
    dispatch({ type: 'UPDATE_ITEM', id, label });
    void supabase.from('items').update({ label }).eq('id', id).then(logIfError);
  }, []);

  const deleteItem = useCallback(
    (id: string) => {
      const affected = state.profiles
        .filter((p) => p.itemIds.includes(id))
        .map((p) => ({ id: p.id, itemIds: p.itemIds.filter((i) => i !== id) }));
      dispatch({ type: 'DELETE_ITEM', id });
      void Promise.all([
        ...affected.map((p) => supabase.from('profiles').update({ item_ids: p.itemIds }).eq('id', p.id)),
        supabase.from('items').delete().eq('id', id),
      ]);
    },
    [state.profiles],
  );

  const addProfile = useCallback(
    (name: string) => {
      const id = uid();
      dispatch({ type: 'ADD_PROFILE', id, name });
      void supabase.from('profiles').insert({ id, user_id: userId, name, item_ids: [] }).then(logIfError);
    },
    [userId],
  );

  const updateProfile = useCallback((id: string, name: string) => {
    dispatch({ type: 'UPDATE_PROFILE', id, name });
    void supabase.from('profiles').update({ name }).eq('id', id).then(logIfError);
  }, []);

  const deleteProfile = useCallback(
    (id: string) => {
      if (state.profiles.length <= 1) return;
      dispatch({ type: 'DELETE_PROFILE', id });
      void supabase.from('profiles').delete().eq('id', id).then(logIfError);
    },
    [state.profiles],
  );

  const setProfileItems = useCallback((profileId: string, itemIds: string[]) => {
    dispatch({ type: 'SET_PROFILE_ITEMS', profileId, itemIds });
    void supabase.from('profiles').update({ item_ids: itemIds }).eq('id', profileId).then(logIfError);
  }, []);

  const completeSession = useCallback(
    (entry: HistoryEntry) => {
      dispatch({ type: 'COMPLETE_SESSION', entry });
      void supabase
        .from('history')
        .insert({
          id: entry.id,
          user_id: userId,
          profile_id: entry.profileId,
          profile_name: entry.profileName,
          date: entry.date,
          completed_at: new Date(entry.completedAt).toISOString(),
          results: entry.results,
        })
        .then(logIfError);
    },
    [userId],
  );

  const value = useMemo<StoreValue>(
    () => ({
      state,
      addItem,
      addItemToProfile,
      updateItem,
      deleteItem,
      addProfile,
      updateProfile,
      deleteProfile,
      setProfileItems,
      completeSession,
    }),
    [state, addItem, addItemToProfile, updateItem, deleteItem, addProfile, updateProfile, deleteProfile, setProfileItems, completeSession],
  );

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center text-stone-500">
        Loading your checklists…
      </div>
    );
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within a StoreProvider');
  return ctx;
}
