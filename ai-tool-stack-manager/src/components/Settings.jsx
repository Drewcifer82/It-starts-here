import { useState } from 'react';

export default function Settings({ apiKey, onApiKeyChange }) {
  const [input, setInput] = useState(apiKey || '');
  const [saved, setSaved] = useState(false);
  const [show, setShow] = useState(false);

  const save = () => {
    onApiKeyChange(input.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const clear = () => {
    setInput('');
    onApiKeyChange('');
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p className="page-subtitle">Configure your API key to unlock AI features</p>
        </div>
      </div>

      <div className="settings-card">
        <h2>Claude API Key</h2>
        <p className="settings-description">
          The Overlap Detection, Gap Finder, and Compare features use the Claude API directly from your browser.
          Your key is stored in localStorage and never sent anywhere except Anthropic's API.
        </p>

        <div className="api-key-steps">
          <div className="step">
            <span className="step-num">1</span>
            <span>Go to <strong>console.anthropic.com</strong> → API Keys</span>
          </div>
          <div className="step">
            <span className="step-num">2</span>
            <span>Create a new key and copy it</span>
          </div>
          <div className="step">
            <span className="step-num">3</span>
            <span>Paste it below</span>
          </div>
        </div>

        <div className="api-key-input-row">
          <div className="api-key-input-wrapper">
            <input
              type={show ? 'text' : 'password'}
              className="api-key-input"
              placeholder="sk-ant-api03-..."
              value={input}
              onChange={e => setInput(e.target.value)}
            />
            <button className="show-toggle" onClick={() => setShow(s => !s)}>
              {show ? 'Hide' : 'Show'}
            </button>
          </div>
          <button className="btn-primary" onClick={save} disabled={!input.trim()}>
            {saved ? '✓ Saved' : 'Save Key'}
          </button>
          {apiKey && (
            <button className="btn-secondary" onClick={clear}>Clear</button>
          )}
        </div>

        {apiKey && (
          <div className="key-status">
            <span className="key-status-dot" />
            API key saved — AI features are enabled
          </div>
        )}

        <div className="settings-note">
          <strong>Note:</strong> This app uses <code>claude-sonnet-4-20250514</code> for all AI features.
          Typical analysis costs a few cents per request. Your key is only stored in your browser's localStorage.
        </div>
      </div>

      <div className="settings-card">
        <h2>Data</h2>
        <p className="settings-description">Your tool stack is stored in your browser's localStorage — no account or backend needed.</p>
        <button className="btn-danger" onClick={() => {
          if (window.confirm('Clear all data? This removes your stack and settings.')) {
            localStorage.clear();
            window.location.reload();
          }
        }}>
          Clear all data
        </button>
      </div>
    </div>
  );
}
