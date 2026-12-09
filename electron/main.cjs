const { app, BrowserWindow, dialog, ipcMain, screen } = require('electron');
const path = require('node:path');

let mainWindow = null;
let serverHandle = null;
let isQuitting = false;

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) {
        mainWindow.restore();
      }
      mainWindow.focus();
    }
  });
}

function createWindow(port) {
  const { width: workWidth, height: workHeight } =
    screen.getPrimaryDisplay().workAreaSize;
  const targetWidth = Math.min(1440, workWidth);
  const targetHeight = Math.min(900, workHeight);

  mainWindow = new BrowserWindow({
    width: targetWidth,
    height: targetHeight,
    minWidth: Math.min(1024, workWidth),
    minHeight: Math.min(680, workHeight),
    center: true,
    title: 'SchoolBell – SMART SCHOOL BELL | مدرسة الحميدية الثانوية للبنين',
    backgroundColor: '#07142b',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.once('ready-to-show', () => {
    if (mainWindow) {
      if (workWidth <= 1440 || workHeight <= 900) {
        mainWindow.maximize();
      }
      mainWindow.show();
    }
  });

  mainWindow.webContents.on(
    'did-fail-load',
    (_event, errorCode, errorDescription) => {
      dialog.showErrorBox(
        'تعذر تحميل واجهة الجرس المدرسي',
        `حدث خطأ أثناء تحميل الصفحة (${errorCode}): ${errorDescription}`
      );
    }
  );

  mainWindow.loadURL(`http://127.0.0.1:${port}`);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

async function startEmbeddedServer() {
  const userDataDir = path.join(app.getPath('userData'), 'data');
  const distDir = path.join(__dirname, '..', 'dist');
  const serverBundlePath = path.join(__dirname, '..', 'dist-electron', 'server.cjs');

  process.env.NODE_ENV = 'production';
  process.env.SCHOOLBELL_NO_AUTO_START = '1';
  process.env.SCHOOLBELL_DATA_DIR = userDataDir;
  process.env.SCHOOLBELL_DIST_DIR = distDir;
  process.env.HOST = '127.0.0.1';
  process.env.PORT = '0';

  const { startServer } = require(serverBundlePath);
  serverHandle = await startServer({
    port: 0,
    host: '127.0.0.1',
    dataDir: userDataDir,
    distDir,
  });

  return serverHandle.port;
}

ipcMain.handle('schoolbell:set-autostart', (_event, enabled) => {
  if (process.platform === 'win32') {
    const exePath = process.env.PORTABLE_EXECUTABLE_FILE || process.execPath;
    app.setLoginItemSettings({
      openAtLogin: Boolean(enabled),
      path: exePath,
    });
  }
  return { ok: true };
});

app.whenReady().then(async () => {
  if (process.platform === 'win32') {
    app.setAppUserModelId('jo.edu.alhamidiya.schoolbell');
  }

  try {
    const port = await startEmbeddedServer();
    createWindow(port);
  } catch (err) {
    const message = err instanceof Error ? err.stack || err.message : String(err);
    dialog.showErrorBox(
      'خطأ في تشغيل الجرس المدرسي',
      `تعذر تشغيل الخادم المحلي للبرنامج:\n\n${message}`
    );
    app.quit();
  }
});

app.on('before-quit', async (event) => {
  if (serverHandle && !isQuitting) {
    event.preventDefault();
    isQuitting = true;
    const handle = serverHandle;
    serverHandle = null;
    try {
      await handle.close();
    } catch {
      // Ignore close error on exit
    }
    app.quit();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
