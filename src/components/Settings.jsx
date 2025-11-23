import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, X, Check } from 'lucide-react';
import realDebrid from '../services/realDebrid';
import './Settings.css';

const Settings = ({ onClose }) => {
  const [tmdbKey, setTmdbKey] = useState('');
  const [rdKey, setRdKey] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    // Load saved keys from localStorage
    const savedTmdbKey = localStorage.getItem('tmdb_api_key') || '';
    const savedRdKey = localStorage.getItem('rd_api_key') || '';
    setTmdbKey(savedTmdbKey);
    setRdKey(savedRdKey);
  }, []);

  const handleSave = async () => {
    // Save to localStorage
    localStorage.setItem('tmdb_api_key', tmdbKey);
    localStorage.setItem('rd_api_key', rdKey);

    // Set Real-Debrid API key
    if (rdKey) {
      realDebrid.setApiKey(rdKey);
    }

    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="settings-overlay">
      <div className="settings-modal">
        <div className="settings-header">
          <div className="settings-title">
            <SettingsIcon size={20} />
            <h2>Settings</h2>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="settings-content">
          <div className="setting-group">
            <label>TMDB API Key</label>
            <input
              type="text"
              value={tmdbKey}
              onChange={(e) => setTmdbKey(e.target.value)}
              placeholder="Enter your TMDB API key"
            />
            <p className="setting-hint">
              Get your API key from{' '}
              <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noopener noreferrer">
                TMDB Settings
              </a>
            </p>
          </div>

          <div className="setting-group">
            <label>Real-Debrid API Key</label>
            <input
              type="text"
              value={rdKey}
              onChange={(e) => setRdKey(e.target.value)}
              placeholder="Enter your Real-Debrid API key"
            />
            <p className="setting-hint">
              Get your API key from{' '}
              <a href="https://real-debrid.com/apitoken" target="_blank" rel="noopener noreferrer">
                Real-Debrid API
              </a>
            </p>
          </div>

          <button className="save-btn" onClick={handleSave}>
            {saved ? <Check size={18} /> : null}
            {saved ? 'Saved!' : 'Save Settings'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
