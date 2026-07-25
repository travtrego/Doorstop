import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabaseClient';
import { StoreProvider } from './store';
import Auth from './screens/Auth';
import Home from './screens/Home';
import Session_ from './screens/Session';
import Manage from './screens/Manage';
import History from './screens/History';

export type View =
  | { name: 'home' }
  | { name: 'session'; profileId: string }
  | { name: 'manage' }
  | { name: 'history' };

function Shell({ userEmail }: { userEmail: string }) {
  const [view, setView] = useState<View>({ name: 'home' });
  const [celebrateTrigger, setCelebrateTrigger] = useState(0);

  let screen: ReactNode;
  switch (view.name) {
    case 'session':
      screen = (
        <Session_
          profileId={view.profileId}
          onDone={(completed) => {
            if (completed) setCelebrateTrigger((t) => t + 1);
            setView({ name: 'home' });
          }}
        />
      );
      break;
    case 'manage':
      screen = <Manage userEmail={userEmail} onBack={() => setView({ name: 'home' })} />;
      break;
    case 'history':
      screen = <History onBack={() => setView({ name: 'home' })} />;
      break;
    default:
      screen = (
        <Home
          celebrateTrigger={celebrateTrigger}
          onStartSession={(profileId) => setView({ name: 'session', profileId })}
          onManage={() => setView({ name: 'manage' })}
          onHistory={() => setView({ name: 'history' })}
        />
      );
  }

  return screen;
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setCheckingSession(false);
    });
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => subscription.subscription.unsubscribe();
  }, []);

  let content: ReactNode;
  if (checkingSession) {
    content = <div className="flex flex-1 items-center justify-center text-stone-500">Loading…</div>;
  } else if (!session) {
    content = <Auth />;
  } else {
    content = (
      <StoreProvider userId={session.user.id} key={session.user.id}>
        <Shell userEmail={session.user.email ?? ''} />
      </StoreProvider>
    );
  }

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-md flex-col bg-stone-950 text-stone-100">
      {content}
    </div>
  );
}
