import React from 'react';
import { Minus, Maximize2, X } from 'lucide-react';
import './TitleBar.css';

const { ipcRenderer } = window.require ? window.require('electron') : { ipcRenderer: null };

const TitleBar = () => {
  const handleMinimize = () => {
    ipcRenderer?.send('window-minimize');
  };

  const handleMaximize = () => {
    ipcRenderer?.send('window-maximize');
  };

  const handleClose = () => {
    ipcRenderer?.send('window-close');
  };

  return (
    <div className="title-bar">
      <div className="title-bar-drag">
        <span className="app-title">Mohvies</span>
      </div>
      <div className="title-bar-controls">
        <button className="title-bar-button" onClick={handleMinimize}>
          <Minus size={14} />
        </button>
        <button className="title-bar-button" onClick={handleMaximize}>
          <Maximize2 size={14} />
        </button>
        <button className="title-bar-button close" onClick={handleClose}>
          <X size={14} />
        </button>
      </div>
    </div>
  );
};

export default TitleBar;
