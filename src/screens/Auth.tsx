import { useState } from 'react';
import { supabase } from '../supabaseClient';
import DoorMascot from '../components/DoorMascot';

type Mode = 'signin' | 'signup';

export default function Auth() {
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setNotice(null);

    if (mode === 'signin') {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) setError(signInError.message);
    } else {
      const { data, error: signUpError } = await supabase.auth.signUp({ email, password });
      if (signUpError) {
        setError(signUpError.message);
      } else if (!data.session) {
        setNotice('Check your email to confirm your account, then sign in.');
        setMode('signin');
      }
    }
    setLoading(false);
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6">
      <DoorMascot size={130} />
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-white">Doorstop</h1>
        <p className="mt-1 text-sm text-slate-400">Did I actually do that?</p>
      </div>

      <form onSubmit={handleSubmit} className="flex w-full max-w-sm flex-col gap-3">
        <div className="mb-2 flex gap-2 rounded-full border border-teal-800 bg-teal-950 p-1">
          {(['signin', 'signup'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setError(null);
                setNotice(null);
              }}
              className={`flex-1 rounded-full py-2 text-sm font-medium transition-colors ${
                mode === m ? 'bg-fuchsia-600 text-white' : 'text-slate-400'
              }`}
            >
              {m === 'signin' ? 'Sign in' : 'Sign up'}
            </button>
          ))}
        </div>

        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="rounded-xl border border-teal-800 bg-teal-950 px-4 py-3 text-white outline-none placeholder:text-slate-500"
        />
        <input
          type="password"
          required
          minLength={6}
          autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          className="rounded-xl border border-teal-800 bg-teal-950 px-4 py-3 text-white outline-none placeholder:text-slate-500"
        />

        {error && <p className="text-sm text-amber-400">{error}</p>}
        {notice && <p className="text-sm text-lime-400">{notice}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 rounded-xl bg-fuchsia-600 py-3 font-medium text-white active:scale-95 disabled:opacity-50"
        >
          {loading ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 max-w-sm text-center text-xs text-slate-500">
        Your checklists, profiles, and history sync to this account and are available on any
        device you sign into.
      </p>
    </div>
  );
}
