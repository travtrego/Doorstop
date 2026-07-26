import { useState } from 'react';
import { motion } from 'framer-motion';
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
        <h1 className="font-display text-4xl tracking-tight text-ink">Doorstop</h1>
        <p className="mt-2 text-sm font-medium text-ink/60">Did I actually do that?</p>
      </div>

      <form onSubmit={handleSubmit} className="flex w-full max-w-sm flex-col gap-3">
        <div className="mb-2 flex gap-1 rounded-full border-[3px] border-ink bg-white p-1 shadow-[4px_4px_0_0_#141414]">
          {(['signin', 'signup'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setError(null);
                setNotice(null);
              }}
              className={`flex-1 rounded-full py-2 text-sm font-bold transition-colors ${
                mode === m ? 'bg-brutal-pink text-ink' : 'text-ink/50'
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
          className="rounded-xl border-[3px] border-ink bg-white px-4 py-3 text-ink outline-none placeholder:text-ink/40"
        />
        <input
          type="password"
          required
          minLength={6}
          autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          className="rounded-xl border-[3px] border-ink bg-white px-4 py-3 text-ink outline-none placeholder:text-ink/40"
        />

        {error && (
          <p className="rounded-lg border-2 border-ink bg-brutal-orange px-3 py-2 text-sm font-medium text-ink">
            {error}
          </p>
        )}
        {notice && (
          <p className="rounded-lg border-2 border-ink bg-brutal-lime px-3 py-2 text-sm font-medium text-ink">
            {notice}
          </p>
        )}

        <motion.button
          type="submit"
          disabled={loading}
          whileTap={{ x: 3, y: 3, boxShadow: '0px 0px 0 0 #141414' }}
          className="mt-2 rounded-xl border-[3px] border-ink bg-brutal-blue py-3 font-display text-lg text-ink shadow-[4px_4px_0_0_#141414] disabled:opacity-50"
        >
          {loading ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
        </motion.button>
      </form>

      <p className="mt-6 max-w-sm text-center text-xs font-medium text-ink/50">
        Your checklists, profiles, and history sync to this account and are available on any
        device you sign into.
      </p>
    </div>
  );
}
