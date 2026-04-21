import React from 'react';
import Weather from './Weather';
import './App.css';

function App() {
  const apiKey = '0b96a38693ab4e7f068db3ced93c24df';
  return (
    <div className="app-main">
      <Weather apiKey={apiKey} defaultCity="Hyderabad" />
    </div>
  );
}

export default App
