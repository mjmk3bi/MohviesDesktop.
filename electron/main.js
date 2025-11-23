import { app, BrowserWindow, ipcMain, shell } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 700,
    backgroundColor: '#0a0a0a',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
    titleBarStyle: 'hiddenInset',
    frame: false,
    show: false,
  });

  // Load the app
  // Check if we're in development mode (app is not packaged)
  const isDev = !app.isPackaged;
  const devServerURL = process.env.VITE_DEV_SERVER_URL || 'http://localhost:5173';

  if (isDev) {
    console.log('Development mode - Loading from dev server:', devServerURL);
    mainWindow.loadURL(devServerURL);
    mainWindow.webContents.openDevTools();
  } else {
    const distPath = path.join(__dirname, '../dist/index.html');
    console.log('Production mode - Loading from dist:', distPath);
    mainWindow.loadFile(distPath);
  }

  // Handle load failures
  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
    console.error('Failed to load:', errorDescription);
    if (isDev) {
      console.error('Make sure Vite dev server is running on http://localhost:5173');
      console.error('Run "npm run electron:dev" instead of running electron directly.');
    } else {
      console.error('Dist folder might not exist. Run "npm run build" first.');
    }
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Window controls for frameless window
ipcMain.on('window-minimize', () => {
  mainWindow?.minimize();
});

ipcMain.on('window-maximize', () => {
  if (mainWindow?.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow?.maximize();
  }
});

ipcMain.on('window-close', () => {
  mainWindow?.close();
});

// Open external links in browser
ipcMain.on('open-external', (event, url) => {
  shell.openExternal(url);
});

// Open with external player
ipcMain.on('open-with-player', async (event, url, playerName) => {
  try {
    if (playerName === 'vlc') {
      await shell.openExternal(`vlc://${url}`);
    } else if (playerName === 'mpv') {
      // MPV requires command line, you might need to use child_process
      await shell.openExternal(url);
    } else {
      await shell.openExternal(url);
    }
  } catch (error) {
    console.error('Error opening with player:', error);
  }
});

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
