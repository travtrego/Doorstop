import { useState } from 'react';
import { useStore } from '../store';
import { supabase } from '../supabaseClient';
import type { ChecklistItem, Profile } from '../types';

interface Props {
  userEmail: string;
  onBack: () => void;
}

type Tab = 'profiles' | 'items' | 'account';

const TAB_LABELS: Record<Tab, string> = {
  profiles: 'Checklists',
  items: 'All items',
  account: 'Account',
};

export default function Manage({ userEmail, onBack }: Props) {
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
        <button type="button" onClick={onBack} className="text-sm text-stone-400 active:scale-95">
          ← Back
        </button>
        <p className="text-sm font-medium text-stone-300">Manage</p>
        <span className="w-12" />
      </header>

      <div className="mb-6 flex gap-2 rounded-full border border-stone-800 bg-stone-900 p-1">
        {(['profiles', 'items', 'account'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`flex-1 rounded-full py-2 text-xs font-medium transition-colors sm:text-sm ${
              tab === t ? 'bg-amber-500 text-stone-950' : 'text-stone-400'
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
          <AccountTab userEmail={userEmail} />
        )}
      </div>
    </div>
  );
}

function ProfilesTab({ onEditItems }: { onEditItems: (id: string) => void }) {
  const { state, addProfile, updateProfile, deleteProfile } = useStore();
  const [newName, setNewName] = useState('');

  return (
    <div className="flex flex-col gap-3">
      {state.profiles.map((profile) => (
        <div key={profile.id} className="rounded-2xl border border-stone-800 bg-stone-900 p-4">
          <input
            value={profile.name}
            onChange={(e) => updateProfile(profile.id, e.target.value)}
            className="w-full bg-transparent text-base font-medium text-white outline-none"
          />
          <p className="mt-1 text-xs text-stone-400">
            {profile.itemIds.length} item{profile.itemIds.length === 1 ? '' : 's'}
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => onEditItems(profile.id)}
              className="flex-1 rounded-xl border border-stone-700 py-2 text-sm text-stone-200 active:scale-95"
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
          className="flex-1 rounded-xl border border-stone-800 bg-stone-900 px-3 py-2 text-sm text-white outline-none placeholder:text-stone-500"
        />
        <button
          type="submit"
          className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-medium text-stone-950 active:scale-95"
        >
          Add
        </button>
      </form>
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
          className="flex items-center gap-2 rounded-xl border border-stone-800 bg-stone-900 px-3 py-2"
        >
          <input
            value={item.label}
            onChange={(e) => updateItem(item.id, e.target.value)}
            className="flex-1 bg-transparent text-sm text-white outline-none"
          />
          <button
            type="button"
            onClick={() => deleteItem(item.id)}
            className="text-stone-500 active:scale-95"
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
          className="flex-1 rounded-xl border border-stone-800 bg-stone-900 px-3 py-2 text-sm text-white outline-none placeholder:text-stone-500"
        />
        <button
          type="submit"
          className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-medium text-stone-950 active:scale-95"
        >
          Add
        </button>
      </form>
    </div>
  );
}

function AccountTab({ userEmail }: { userEmail: string }) {
  const [newEmail, setNewEmail] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [emailSuccess, setEmailSuccess] = useState<string | null>(null);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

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

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl border border-stone-800 bg-stone-900 p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-stone-500">Signed in as</p>
        <p className="mt-1 text-sm text-white">{userEmail}</p>
      </div>

      <form onSubmit={handleChangeEmail} className="flex flex-col gap-2">
        <h2 className="text-xs font-medium uppercase tracking-wide text-stone-500">Change email</h2>
        <input
          type="email"
          required
          value={newEmail}
          onChange={(e) => setNewEmail(e.target.value)}
          placeholder="New email address"
          className="rounded-xl border border-stone-800 bg-stone-900 px-3 py-2 text-sm text-white outline-none placeholder:text-stone-500"
        />
        {emailError && <p className="text-sm text-orange-400">{emailError}</p>}
        {emailSuccess && <p className="text-sm text-lime-400">{emailSuccess}</p>}
        <button
          type="submit"
          disabled={emailLoading}
          className="rounded-xl bg-amber-500 py-2.5 text-sm font-medium text-stone-950 active:scale-95 disabled:opacity-50"
        >
          {emailLoading ? 'Please wait…' : 'Update email'}
        </button>
      </form>

      <form onSubmit={handleChangePassword} className="flex flex-col gap-2">
        <h2 className="text-xs font-medium uppercase tracking-wide text-stone-500">Change password</h2>
        <input
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="New password"
          className="rounded-xl border border-stone-800 bg-stone-900 px-3 py-2 text-sm text-white outline-none placeholder:text-stone-500"
        />
        <input
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Confirm new password"
          className="rounded-xl border border-stone-800 bg-stone-900 px-3 py-2 text-sm text-white outline-none placeholder:text-stone-500"
        />
        {passwordError && <p className="text-sm text-orange-400">{passwordError}</p>}
        {passwordSuccess && <p className="text-sm text-lime-400">{passwordSuccess}</p>}
        <button
          type="submit"
          disabled={passwordLoading}
          className="rounded-xl bg-amber-500 py-2.5 text-sm font-medium text-stone-950 active:scale-95 disabled:opacity-50"
        >
          {passwordLoading ? 'Please wait…' : 'Update password'}
        </button>
      </form>

      <button
        type="button"
        onClick={() => void supabase.auth.signOut()}
        className="rounded-xl border border-stone-800 py-3 text-sm text-stone-400 active:scale-95"
      >
        Sign out
      </button>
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
        <button type="button" onClick={onBack} className="text-sm text-stone-400 active:scale-95">
          ← Back
        </button>
        <p className="text-sm font-medium text-stone-300">{profile.name}</p>
        <span className="w-12" />
      </header>

      <div className="flex-1 overflow-y-auto">
        <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-stone-500">
          In this checklist
        </h2>
        {included.length === 0 && (
          <p className="mb-4 text-sm text-stone-500">No items yet — add some below.</p>
        )}
        <div className="mb-6 flex flex-col gap-2">
          {included.map((item, index) => (
            <div
              key={item.id}
              className="flex items-center gap-2 rounded-xl border border-stone-800 bg-stone-900 px-3 py-2"
            >
              <span className="flex-1 text-sm text-white">{item.label}</span>
              <button
                type="button"
                onClick={() => move(index, -1)}
                disabled={index === 0}
                className="text-stone-400 disabled:opacity-20"
                aria-label="Move up"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => move(index, 1)}
                disabled={index === included.length - 1}
                className="text-stone-400 disabled:opacity-20"
                aria-label="Move down"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => remove(item.id)}
                className="text-stone-500"
                aria-label={`Remove ${item.label}`}
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        {available.length > 0 && (
          <>
            <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-stone-500">
              Add existing item
            </h2>
            <div className="mb-6 flex flex-wrap gap-2">
              {available.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => add(item.id)}
                  className="rounded-full border border-stone-800 bg-stone-900 px-3 py-1.5 text-sm text-stone-300 active:scale-95"
                >
                  + {item.label}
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
            className="flex-1 rounded-xl border border-stone-800 bg-stone-900 px-3 py-2 text-sm text-white outline-none placeholder:text-stone-500"
          />
          <button
            type="submit"
            className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-medium text-stone-950 active:scale-95"
          >
            Create
          </button>
        </form>
      </div>
    </div>
  );
}
