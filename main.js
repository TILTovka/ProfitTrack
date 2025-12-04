const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('path');
const log = require('electron-log');
const fs = require('fs');
const isDev = !app.isPackaged;

// Configure logging
log.transports.file.level = 'info';
autoUpdater.logger = log;

let mainWindow;

const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      devTools: true
    },
    titleBarStyle: 'default',
    autoHideMenuBar: true,
    // icon: path.join(__dirname, 'icon.png') // Uncomment if you have an icon
  });

  if (isDev) {
    // In dev mode, connect to the Vite server
    mainWindow.loadURL('http://localhost:5173');
    
  } else {
    // In production, load the built files
    mainWindow.loadFile(path.join(__dirname, 'dist', 'index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    // Check for updates shortly after startup
    if (!isDev) autoUpdater.checkForUpdatesAndNotify();
  });
};

app.on('ready', createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

// --- Auto Updater Events ---

ipcMain.on('app_version', (event) => {
  event.sender.send('app_version', { version: app.getVersion() });
});

ipcMain.on('check_for_update', () => {
  if (!isDev) {
    autoUpdater.checkForUpdatesAndNotify();
  } else {
    // Simulate update in dev
    setTimeout(() => {
        mainWindow.webContents.send('update_error', 'Updates work in production build only');
    }, 1000);
  }
});

ipcMain.on('restart_app', () => {
  autoUpdater.quitAndInstall();
});

autoUpdater.on('update-available', () => {
  mainWindow.webContents.send('update_available');
});

autoUpdater.on('update-downloaded', () => {
  mainWindow.webContents.send('update_downloaded');
});

autoUpdater.on('error', (err) => {
  mainWindow.webContents.send('update_error', err.toString());
});

// --- File System / Backup Events ---

ipcMain.handle('select-backup-path', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
    title: 'Выберите папку для автосохранения'
  });
  if (result.canceled) return null;
  return result.filePaths[0];
});

ipcMain.on('save-backup-file', (event, { path: savePath, data, filename }) => {
  try {
    if (!fs.existsSync(savePath)) {
      event.sender.send('backup-error', 'Папка не существует');
      return;
    }
    const fullPath = path.join(savePath, filename);
    fs.writeFileSync(fullPath, JSON.stringify(data, null, 2));
    event.sender.send('backup-success', fullPath);
  } catch (err) {
    event.sender.send('backup-error', err.message);
  }
});