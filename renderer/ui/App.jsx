import React, { useEffect, useState } from 'react';
import Avatar from './Avatar';

function App() {
  const [state, setState] = useState('idle');

  useEffect(() => {
    if (window.jarvisAPI) {
      window.jarvisAPI.onAssistantStateChange((newState) => {
        setState(newState);
      });
    }
  }, []);

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'rgba(255, 255, 255, 0.8)' }}>
      <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <Avatar assistantState={state} />
      </div>
    </div>
  );
}

export default App;
