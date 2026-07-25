import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import type { ReactNode } from 'react';
import type { AppState, HistoryEntry } from './types';
import { loadState, saveState, uid } from './storage';

type Action =
  | { type: 'ADD_ITEM'; label: string }
  | { type: 'ADD_ITEM_TO_PROFILE'; profileId: string; label: string }
  | { type: 'UPDATE_ITEM'; id: string; label: string }
  | { type: 'DELETE_ITEM'; id: string }
  | { type: 'ADD_PROFILE'; name: string }
  | { type: 'UPDATE_PROFILE'; id: string; name: string }
  | { type: 'DELETE_PROFILE'; id: string }
  | { type: 'SET_PROFILE_ITEMS'; profileId: string; itemIds: string[] }
  | { type: 'COMPLETE_SESSION'; entry: HistoryEntry };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'ADD_ITEM':
      return { ...state, items: [...state.items, { id: uid(), label: action.label }] };
    case 'ADD_ITEM_TO_PROFILE': {
      const item = { id: uid(), label: action.label };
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
        profiles: [...state.profiles, { id: uid(), name: action.name, itemIds: [] }],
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

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const value = useMemo<StoreValue>(
    () => ({
      state,
      addItem: (label) => dispatch({ type: 'ADD_ITEM', label }),
      addItemToProfile: (profileId, label) => dispatch({ type: 'ADD_ITEM_TO_PROFILE', profileId, label }),
      updateItem: (id, label) => dispatch({ type: 'UPDATE_ITEM', id, label }),
      deleteItem: (id) => dispatch({ type: 'DELETE_ITEM', id }),
      addProfile: (name) => dispatch({ type: 'ADD_PROFILE', name }),
      updateProfile: (id, name) => dispatch({ type: 'UPDATE_PROFILE', id, name }),
      deleteProfile: (id) => dispatch({ type: 'DELETE_PROFILE', id }),
      setProfileItems: (profileId, itemIds) => dispatch({ type: 'SET_PROFILE_ITEMS', profileId, itemIds }),
      completeSession: (entry) => dispatch({ type: 'COMPLETE_SESSION', entry }),
    }),
    [state],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within a StoreProvider');
  return ctx;
}
