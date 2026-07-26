import { useEffect, useState, lazy, Suspense } from 'react';
import type { ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabaseClient';
import { StoreProvider, useStore } from './store';
import { useGeofenceSettings, useGeofenceWatcher } from './useGeofence';
import { todayLocal } from './storage';
import { checkedToday } from './selectors';
import BackgroundBlobs from './components/BackgroundBlobs';
import SparkleField from './components/SparkleField';
import Home from './screens/Home';

const Auth = lazy(() => import('./screens/Auth'));
const Session_ = lazy(() => import('./screens/Session'));
const Manage = lazy(() => import('./screens/Manage'));
const History = lazy(() => import('./screens/History'));

export type View =
  | { name: 'home' }
  | { name: 'session'; profileId: string }
  | { name: 'manage' }
  | { name: 'history' };

function Fallback() {
  return <div className="flex flex-1 items-center justify-center text-slate-500">Loading…</div>;
}

function GeofenceWatcher({ userId }: { userId: string }) {
  const { state } = useStore();
  const { settings } = useGeofenceSettings(userId);
  useGeofenceWatcher(settings, checkedToday(state.history, todayLocal()));
  return null;
}

function Shell({ userId, userEmail }: { userId: string; userEmail: string }) {
  const [view, setView] = useState<View>({ name: 'home' });
  const [celebrateTrigger, setCelebrateTrigger] = useState(0);

  let screen: ReactNode;
  switch (view.name) {
    case 'session':
      screen = (
        <Suspense fallback={<Fallback />}>
          <Session_
            profileId={view.profileId}
            onDone={(completed) => {
              if (completed) setCelebrateTrigger((t) => t + 1);
              setView({ name: 'home' });
            }}
          />
        </Suspense>
      );
      break;
    case 'manage':
      screen = (
        <Suspense fallback={<Fallback />}>
          <Manage userId={userId} userEmail={userEmail} onBack={() => setView({ name: 'home' })} />
        </Suspense>
      );
      break;
    case 'history':
      screen = (
        <Suspense fallback={<Fallback />}>
          <History onBack={() => setView({ name: 'home' })} />
        </Suspense>
      );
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

  return (
    <>
      {screen}
      <GeofenceWatcher userId={userId} />
    </>
  );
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
    content = <Fallback />;
  } else if (!session) {
    content = (
      <Suspense fallback={<Fallback />}>
        <Auth />
      </Suspense>
    );
  } else {
    content = (
      <StoreProvider userId={session.user.id} key={session.user.id}>
        <Shell userId={session.user.id} userEmail={session.user.email ?? ''} />
      </StoreProvider>
    );
  }

  return (
    <div className="relative mx-auto flex min-h-svh w-full max-w-md flex-col overflow-hidden bg-gradient-to-b from-[#0f3d38] via-[#0c2c28] to-[#050f0d] text-slate-100">
      <BackgroundBlobs />
      <SparkleField />
      <div className="relative z-10 flex flex-1 flex-col">{content}</div>
    </div>
  );
}
