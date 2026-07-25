import { useState } from 'react';
import type { ReactNode } from 'react';
import { StoreProvider } from './store';
import Home from './screens/Home';
import Session from './screens/Session';
import Manage from './screens/Manage';
import History from './screens/History';

export type View =
  | { name: 'home' }
  | { name: 'session'; profileId: string }
  | { name: 'manage' }
  | { name: 'history' };

function Shell() {
  const [view, setView] = useState<View>({ name: 'home' });
  const [celebrateTrigger, setCelebrateTrigger] = useState(0);

  let screen: ReactNode;
  switch (view.name) {
    case 'session':
      screen = (
        <Session
          profileId={view.profileId}
          onDone={(completed) => {
            if (completed) setCelebrateTrigger((t) => t + 1);
            setView({ name: 'home' });
          }}
        />
      );
      break;
    case 'manage':
      screen = <Manage onBack={() => setView({ name: 'home' })} />;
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

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-md flex-col bg-slate-950 text-slate-100">
      {screen}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
