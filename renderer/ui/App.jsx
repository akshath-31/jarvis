import React, { useEffect, useState } from 'react';
import Avatar from './Avatar';
import './styles.css';

function App() {
  const [state, setState] = useState('idle');


  useEffect(() => {
    if (window.jarvisAPI) {
      window.jarvisAPI.onAssistantStateChange((newState) => {
        setState(newState);
      });

    }
  }, []);

  // Map state to human-readable label
  const stateLabels = {
    idle: 'Standing By',
    listening: 'Listening',
    thinking: 'Processing',
  };

  return (
    <div className="jarvis-app">
      {/* 3D Robot Avatar */}
      <Avatar assistantState={state} />

      {/* JARVIS badge — covers Spline watermark at bottom-right */}
      <div className="jarvis-brand-badge">J.A.R.V.I.S</div>

      {/* Glassmorphism Status Bar */}
      <div className="jarvis-status-bar">
        <div className={`status-indicator ${state}`} />
        <span className="status-label">{stateLabels[state] || state}</span>
      </div>
    </div>
  );
}

export default App;
