// Blick für den Mac: ein Fenster mit der Web-Version, plus echte Bildschirmfreigabe.
const { app, BrowserWindow, session, desktopCapturer, shell, Menu } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 520,
    height: 700,
    minWidth: 380,
    minHeight: 520,
    backgroundColor: '#0d0e0f',
    titleBarStyle: 'hiddenInset',
    title: 'Blick',
    webPreferences: { contextIsolation: true, sandbox: true }
  });
  win.loadFile(path.join(__dirname, 'web', 'index.html'));

  // Fenster an freien Flächen verschiebbar machen (es hat keine Titelleiste).
  win.webContents.on('did-finish-load', () => win.webContents.insertCSS(
    '.screen{-webkit-app-region:drag} button,input,a,.code{-webkit-app-region:no-drag}'
  ));

  // Links nach außen im normalen Browser öffnen, nicht im App-Fenster.
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });

  // Beim Zuschauen das Fenster groß machen.
  win.webContents.on('enter-html-full-screen', () => win.setFullScreen(true));
}

app.whenReady().then(() => {
  // „Bildschirm zeigen“: ab macOS 15 kommt das Apple-Auswahlfenster,
  // auf älteren Macs wird der Hauptbildschirm genommen.
  session.defaultSession.setDisplayMediaRequestHandler(async (request, callback) => {
    try {
      const sources = await desktopCapturer.getSources({ types: ['screen'] });
      callback(sources.length ? { video: sources[0] } : {});
    } catch (e) {
      console.warn('desktopCapturer', e);
      callback({});
    }
  }, { useSystemPicker: true });

  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { role: 'appMenu' }, { role: 'editMenu' }, { role: 'viewMenu' }, { role: 'windowMenu' }
  ]));

  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => app.quit());
