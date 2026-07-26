import { useState } from 'react';
import { useStore } from '../store';
import { supabase } from '../supabaseClient';
import { useGeofenceSettings } from '../useGeofence';
import { emojiForLabel } from '../emoji';
import DoorMascot from '../components/DoorMascot';
import type { ChecklistItem, Profile } from '../types';

interface Props {
  userId: string;
  userEmail: string;
  onBack: () => void;
}

type Tab = 'profiles' | 'items' | 'account';

const TAB_LABELS: Record<Tab, string> = {
  profiles: 'Checklists',
  items: 'All items',
  account: 'Account',
};

export default function Manage({ userId, userEmail, onBack }: Props) {
  const [tab, setTab] = useState<Tab>('profiles');
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);
  const { state } = useStore();

  if (editingProfileId) {
    const profile = state.profiles.find((p) => p.id === editingProfileId);
    if (profile) {
      return <ProfileItemsEditor profile={profile} onBack={() => setEditingProfileId(null)} />;
    }
    setEditingProfileId(null);
  }

  return (
    <div className="flex flex-1 flex-col px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <header className="mb-6 flex items-center justify-between">
        <button type="button" onClick={onBack} className="text-sm text-slate-400 active:scale-95">
          ← Back
        </button>
        <p className="text-sm font-medium text-slate-300">Manage</p>
        <span className="w-12" />
      </header>

      <div className="mb-6 flex gap-2 rounded-full border border-teal-800 bg-teal-950 p-1">
        {(['profiles', 'items', 'account'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`flex-1 rounded-full py-2 text-xs font-medium transition-colors sm:text-sm ${
              tab === t ? 'bg-fuchsia-600 text-white' : 'text-slate-400'
            }`}
          >
            {TAB_LABELS[t]}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto">
        {tab === 'profiles' ? (
          <ProfilesTab onEditItems={setEditingProfileId} />
        ) : tab === 'items' ? (
          <ItemsTab />
        ) : (
          <AccountTab userId={userId} userEmail={userEmail} />
        )}
      </div>
    </div>
  );
}

function ProfilesTab({ onEditItems }: { onEditItems: (id: string) => void }) {
  const { state, addProfile, updateProfile, deleteProfile, reorderProfile } = useStore();
  const [newName, setNewName] = useState('');

  return (
    <div className="flex flex-col gap-3">
      {state.profiles.map((profile, index) => (
        <div key={profile.id} className="rounded-2xl border border-teal-800 bg-teal-950 p-4">
          <div className="flex items-start gap-2">
            <input
              value={profile.name}
              onChange={(e) => updateProfile(profile.id, e.target.value)}
              className="w-full flex-1 bg-transparent text-base font-medium text-white outline-none"
            />
            <div className="flex shrink-0 gap-1">
              <button
                type="button"
                onClick={() => reorderProfile(profile.id, -1)}
                disabled={index === 0}
                className="text-slate-400 disabled:opacity-20"
                aria-label="Move up"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => reorderProfile(profile.id, 1)}
                disabled={index === state.profiles.length - 1}
                className="text-slate-400 disabled:opacity-20"
                aria-label="Move down"
              >
                ↓
              </button>
            </div>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            {profile.itemIds.length} item{profile.itemIds.length === 1 ? '' : 's'}
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => onEditItems(profile.id)}
              className="flex-1 rounded-xl border border-teal-700 py-2 text-sm text-slate-200 active:scale-95"
            >
              Edit items
            </button>
            <button
              type="button"
              disabled={state.profiles.length <= 1}
              onClick={() => deleteProfile(profile.id)}
              className="rounded-xl border border-red-900/50 px-3 py-2 text-sm text-red-400 active:scale-95 disabled:opacity-30"
            >
              Delete
            </button>
          </div>
        </div>
      ))}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          const name = newName.trim();
          if (!name) return;
          addProfile(name);
          setNewName('');
        }}
        className="flex gap-2"
      >
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New checklist name"
          className="flex-1 rounded-xl border border-teal-800 bg-teal-950 px-3 py-2 text-sm text-white outline-none placeholder:text-slate-500"
        />
        <button
          type="submit"
          className="rounded-xl bg-fuchsia-600 px-4 py-2 text-sm font-medium text-white active:scale-95"
        >
          Add
        </button>
      </form>

      <div className="flex flex-col items-center gap-2 py-6 opacity-70">
        <DoorMascot size={80} />
        <p className="text-xs text-slate-500">Your checklists, all in one place.</p>
      </div>
    </div>
  );
}

function ItemsTab() {
  const { state, addItem, updateItem, deleteItem } = useStore();
  const [newLabel, setNewLabel] = useState('');

  return (
    <div className="flex flex-col gap-2">
      {state.items.map((item) => (
        <div
          key={item.id}
          className="flex items-center gap-2 rounded-xl border border-teal-800 bg-teal-950 px-3 py-2"
        >
          <span className="text-lg">{emojiForLabel(item.label)}</span>
          <input
            value={item.label}
            onChange={(e) => updateItem(item.id, e.target.value)}
            className="flex-1 bg-transparent text-sm text-white outline-none"
          />
          <button
            type="button"
            onClick={() => deleteItem(item.id)}
            className="text-slate-500 active:scale-95"
            aria-label={`Delete ${item.label}`}
          >
            ✕
          </button>
        </div>
      ))}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          const label = newLabel.trim();
          if (!label) return;
          addItem(label);
          setNewLabel('');
        }}
        className="mt-2 flex gap-2"
      >
        <input
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          placeholder="New item, e.g. Basement door locked"
          className="flex-1 rounded-xl border border-teal-800 bg-teal-950 px-3 py-2 text-sm text-white outline-none placeholder:text-slate-500"
        />
        <button
          type="submit"
          className="rounded-xl bg-fuchsia-600 px-4 py-2 text-sm font-medium text-white active:scale-95"
        >
          Add
        </button>
      </form>
    </div>
  );
}

function AccountTab({ userId, userEmail }: { userId: string; userEmail: string }) {
  const { settings: geofence, loading: geofenceLoading, save: saveGeofence } = useGeofenceSettings(userId);
  const [geofenceStatus, setGeofenceStatus] = useState<string | null>(null);
  const [geofenceBusy, setGeofenceBusy] = useState(false);

  const [newEmail, setNewEmail] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [emailSuccess, setEmailSuccess] = useState<string | null>(null);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function handleChangeEmail(e: React.FormEvent) {
    e.preventDefault();
    setEmailLoading(true);
    setEmailError(null);
    setEmailSuccess(null);
    const { error } = await supabase.auth.updateUser({ email: newEmail });
    if (error) {
      setEmailError(error.message);
    } else {
      setEmailSuccess('Check your new email to confirm the change.');
      setNewEmail('');
    }
    setEmailLoading(false);
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);
    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords don't match.");
      return;
    }
    setPasswordLoading(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      setPasswordError(error.message);
    } else {
      setPasswordSuccess('Password updated.');
      setNewPassword('');
      setConfirmPassword('');
    }
    setPasswordLoading(false);
  }

  function handleUseCurrentLocation() {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeofenceStatus("This browser doesn't support location.");
      return;
    }
    setGeofenceBusy(true);
    setGeofenceStatus(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const error = await saveGeofence({
          homeLat: pos.coords.latitude,
          homeLng: pos.coords.longitude,
        });
        setGeofenceStatus(error ? error.message : 'Home location saved.');
        setGeofenceBusy(false);
      },
      () => {
        setGeofenceStatus('Could not get your location — check location permissions.');
        setGeofenceBusy(false);
      },
      { enableHighAccuracy: true, timeout: 15000 },
    );
  }

  async function handleToggleGeofence(enabled: boolean) {
    if (enabled && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
    setGeofenceStatus(null);
    const error = await saveGeofence({ enabled });
    if (error) setGeofenceStatus(error.message);
  }

  async function handleRadiusChange(radiusMeters: number) {
    const error = await saveGeofence({ radiusMeters });
    if (error) setGeofenceStatus(error.message);
  }

  async function handleDeleteAccount() {
    setDeleteLoading(true);
    setDeleteError(null);
    const { error } = await supabase.functions.invoke('delete-account');
    if (error) {
      setDeleteError(error.message);
      setDeleteLoading(false);
      return;
    }
    await supabase.auth.signOut();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl border border-teal-800 bg-teal-950 p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Signed in as</p>
        <p className="mt-1 text-sm text-white">{userEmail}</p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-teal-800 bg-teal-950 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Leaving-home alert
          </h2>
          <button
            type="button"
            role="switch"
            aria-checked={geofence.enabled}
            disabled={geofenceLoading || geofence.homeLat == null}
            onClick={() => void handleToggleGeofence(!geofence.enabled)}
            className={`h-6 w-11 rounded-full transition-colors disabled:opacity-30 ${
              geofence.enabled ? 'bg-fuchsia-600' : 'bg-teal-700'
            }`}
          >
            <span
              className={`block h-5 w-5 translate-x-0.5 rounded-full bg-white transition-transform ${
                geofence.enabled ? 'translate-x-5' : ''
              }`}
            />
          </button>
        </div>
        <p className="text-xs text-slate-400">
          Only while this app is open in your browser, get notified if you've left home without
          checking in today. A browser tab can't watch your location in the background — this
          isn't a substitute for a native app.
        </p>

        <button
          type="button"
          onClick={handleUseCurrentLocation}
          disabled={geofenceBusy}
          className="rounded-xl border border-teal-700 py-2 text-sm text-slate-200 active:scale-95 disabled:opacity-50"
        >
          {geofenceBusy
            ? 'Getting location…'
            : geofence.homeLat != null
              ? 'Update home location'
              : 'Use current location as home'}
        </button>

        {geofence.homeLat != null && (
          <label className="flex items-center justify-between text-sm text-slate-300">
            Radius
            <select
              value={geofence.radiusMeters}
              onChange={(e) => void handleRadiusChange(Number(e.target.value))}
              className="rounded-lg border border-teal-800 bg-teal-950 px-2 py-1 text-sm text-white"
            >
              <option value={100}>100 m</option>
              <option value={150}>150 m</option>
              <option value={250}>250 m</option>
              <option value={500}>500 m</option>
            </select>
          </label>
        )}

        {geofenceStatus && <p className="text-sm text-lime-400">{geofenceStatus}</p>}
      </div>

      <form onSubmit={handleChangeEmail} className="flex flex-col gap-2">
        <h2 className="text-xs font-medium uppercase tracking-wide text-slate-500">Change email</h2>
        <input
          type="email"
          required
          value={newEmail}
          onChange={(e) => setNewEmail(e.target.value)}
          placeholder="New email address"
          className="rounded-xl border border-teal-800 bg-teal-950 px-3 py-2 text-sm text-white outline-none placeholder:text-slate-500"
        />
        {emailError && <p className="text-sm text-amber-400">{emailError}</p>}
        {emailSuccess && <p className="text-sm text-lime-400">{emailSuccess}</p>}
        <button
          type="submit"
          disabled={emailLoading}
          className="rounded-xl bg-fuchsia-600 py-2.5 text-sm font-medium text-white active:scale-95 disabled:opacity-50"
        >
          {emailLoading ? 'Please wait…' : 'Update email'}
        </button>
      </form>

      <form onSubmit={handleChangePassword} className="flex flex-col gap-2">
        <h2 className="text-xs font-medium uppercase tracking-wide text-slate-500">Change password</h2>
        <input
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="New password"
          className="rounded-xl border border-teal-800 bg-teal-950 px-3 py-2 text-sm text-white outline-none placeholder:text-slate-500"
        />
        <input
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Confirm new password"
          className="rounded-xl border border-teal-800 bg-teal-950 px-3 py-2 text-sm text-white outline-none placeholder:text-slate-500"
        />
        {passwordError && <p className="text-sm text-amber-400">{passwordError}</p>}
        {passwordSuccess && <p className="text-sm text-lime-400">{passwordSuccess}</p>}
        <button
          type="submit"
          disabled={passwordLoading}
          className="rounded-xl bg-fuchsia-600 py-2.5 text-sm font-medium text-white active:scale-95 disabled:opacity-50"
        >
          {passwordLoading ? 'Please wait…' : 'Update password'}
        </button>
      </form>

      <button
        type="button"
        onClick={() => void supabase.auth.signOut()}
        className="rounded-xl border border-teal-800 py-3 text-sm text-slate-400 active:scale-95"
      >
        Sign out
      </button>

      <div className="flex flex-col gap-2 rounded-2xl border border-red-900/40 bg-red-950/10 p-4">
        <h2 className="text-xs font-medium uppercase tracking-wide text-red-400">Danger zone</h2>
        <p className="text-xs text-slate-400">
          Permanently deletes your account and all checklists, profiles, and history. This can't be
          undone.
        </p>
        {deleteError && <p className="text-sm text-amber-400">{deleteError}</p>}
        {!confirmingDelete ? (
          <button
            type="button"
            onClick={() => setConfirmingDelete(true)}
            className="rounded-xl border border-red-900/50 py-2.5 text-sm text-red-400 active:scale-95"
          >
            Delete account
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirmingDelete(false)}
              disabled={deleteLoading}
              className="flex-1 rounded-xl border border-teal-700 py-2.5 text-sm text-slate-300 active:scale-95 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDeleteAccount}
              disabled={deleteLoading}
              className="flex-1 rounded-xl bg-red-600 py-2.5 text-sm font-medium text-white active:scale-95 disabled:opacity-50"
            >
              {deleteLoading ? 'Deleting…' : 'Yes, delete everything'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function ProfileItemsEditor({ profile, onBack }: { profile: Profile; onBack: () => void }) {
  const { state, addItemToProfile, setProfileItems } = useStore();
  const [newLabel, setNewLabel] = useState('');

  const included: ChecklistItem[] = profile.itemIds
    .map((id) => state.items.find((i) => i.id === id))
    .filter((i): i is ChecklistItem => Boolean(i));
  const availableIds = new Set(profile.itemIds);
  const available = state.items.filter((i) => !availableIds.has(i.id));

  function move(index: number, dir: -1 | 1) {
    const next = [...profile.itemIds];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setProfileItems(profile.id, next);
  }

  function remove(id: string) {
    setProfileItems(profile.id, profile.itemIds.filter((i) => i !== id));
  }

  function add(id: string) {
    setProfileItems(profile.id, [...profile.itemIds, id]);
  }

  return (
    <div className="flex flex-1 flex-col px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <header className="mb-6 flex items-center justify-between">
        <button type="button" onClick={onBack} className="text-sm text-slate-400 active:scale-95">
          ← Back
        </button>
        <p className="text-sm font-medium text-slate-300">{profile.name}</p>
        <span className="w-12" />
      </header>

      <div className="flex-1 overflow-y-auto">
        <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">
          In this checklist
        </h2>
        {included.length === 0 && (
          <p className="mb-4 text-sm text-slate-500">No items yet — add some below.</p>
        )}
        <div className="mb-6 flex flex-col gap-2">
          {included.map((item, index) => (
            <div
              key={item.id}
              className="flex items-center gap-2 rounded-xl border border-teal-800 bg-teal-950 px-3 py-2"
            >
              <span className="text-lg">{emojiForLabel(item.label)}</span>
              <span className="flex-1 text-sm text-white">{item.label}</span>
              <button
                type="button"
                onClick={() => move(index, -1)}
                disabled={index === 0}
                className="text-slate-400 disabled:opacity-20"
                aria-label="Move up"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => move(index, 1)}
                disabled={index === included.length - 1}
                className="text-slate-400 disabled:opacity-20"
                aria-label="Move down"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => remove(item.id)}
                className="text-slate-500"
                aria-label={`Remove ${item.label}`}
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        {available.length > 0 && (
          <>
            <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">
              Add existing item
            </h2>
            <div className="mb-6 flex flex-wrap gap-2">
              {available.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => add(item.id)}
                  className="rounded-full border border-teal-800 bg-teal-950 px-3 py-1.5 text-sm text-slate-300 active:scale-95"
                >
                  + {emojiForLabel(item.label)} {item.label}
                </button>
              ))}
            </div>
          </>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const label = newLabel.trim();
            if (!label) return;
            addItemToProfile(profile.id, label);
            setNewLabel('');
          }}
          className="flex gap-2"
        >
          <input
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="New item"
            className="flex-1 rounded-xl border border-teal-800 bg-teal-950 px-3 py-2 text-sm text-white outline-none placeholder:text-slate-500"
          />
          <button
            type="submit"
            className="rounded-xl bg-fuchsia-600 px-4 py-2 text-sm font-medium text-white active:scale-95"
          >
            Create
          </button>
        </form>
      </div>
    </div>
  );
}
