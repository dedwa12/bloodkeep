// Desktop window for Bloodkeep. The game itself is the page in app/.
const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('force_high_performance_gpu');

if (!app.requestSingleInstanceLock()) app.quit();
else {
  let win;
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    win = new BrowserWindow({
      width: 1280, height: 720, minWidth: 800, minHeight: 500,
      title: 'Bloodkeep', backgroundColor: '#07060c', show: false,
      fullscreen: !process.argv.includes('--windowed'),
      webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false },
    });
    win.once('ready-to-show', () => win.show());
    win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    win.webContents.on('will-navigate', e => e.preventDefault());
    win.webContents.on('before-input-event', (e, k) => {
      if (k.type !== 'keyDown') return;
      if (k.key === 'F11' || (k.key === 'Enter' && k.alt)) { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    });
    win.loadFile(path.join(__dirname, 'app', 'index.html'));
  });
  app.on('window-all-closed', () => app.quit());
}
