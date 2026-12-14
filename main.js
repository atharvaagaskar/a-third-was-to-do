const { app, BrowserWindow, Tray, Menu, nativeImage, ipcMain, screen, globalShortcut } = require('electron');
const path = require('path');
const fs = require('fs');
const { fetchEvents } = require('./src/calendar');

let tray, win;
const cfgPath = () => path.join(app.getPath('userData'), 'config.json');
const readCfg = () => { try { return JSON.parse(fs.readFileSync(cfgPath(), 'utf8')); } catch { return {}; } };
const writeCfg = c => fs.writeFileSync(cfgPath(), JSON.stringify(c));

const W = 360, H = 540;

function createWindow() {
  win = new BrowserWindow({
    width: W, height: H, show: false, frame: false, resizable: false,
    fullscreenable: false, skipTaskbar: true, alwaysOnTop: true,
    backgroundColor: '#18181b',
    webPreferences: { preload: path.join(__dirname, 'src', 'preload.js'), contextIsolation: true },
  });
  win.loadFile(path.join(__dirname, 'src', 'index.html'));
  win.on('blur', () => { if (!win.webContents.isDevToolsOpened()) win.hide(); });
}

function place() {
  const t = tray ? tray.getBounds() : { x: 0, y: 0, width: 0, height: 0 };
  if (t.width > 0 && t.x > 0) {
    const d = screen.getDisplayMatching(t).workArea;
    let x = Math.round(t.x + t.width / 2 - W / 2);
    x = Math.max(d.x + 8, Math.min(x, d.x + d.width - W - 8));
    win.setPosition(x, Math.round(t.y + t.height + 4), false);
  } else {
    const d = screen.getPrimaryDisplay().workArea;
    win.setPosition(d.x + d.width - W - 12, d.y + 8, false);
  }
}

function show() { place(); win.show(); win.focus(); win.webContents.send('shown'); }
function toggle() { win.isVisible() ? win.hide() : show(); }

app.whenReady().then(() => {
  const icon = nativeImage.createFromPath(path.join(__dirname, 'assets', 'iconTemplate.png'));
  icon.setTemplateImage(true);
  tray = new Tray(icon);
  tray.setToolTip('A Third Was To Do');
  tray.setTitle(' To-do');
  tray.on('click', toggle);
  tray.on('right-click', () => tray.popUpContextMenu(Menu.buildFromTemplate([
    { label: 'Open', click: show },
    { label: 'Quit', click: () => app.quit() },
  ])));
  createWindow();
  globalShortcut.register('CommandOrControl+Shift+E', toggle);
  setTimeout(show, 800);

  const todoFile = path.join(require('os').homedir(), 'a-third-was-to-do-todos.json');
  ipcMain.handle('todos:get', () => { try { return JSON.parse(fs.readFileSync(todoFile, 'utf8')); } catch { return null; } });
  ipcMain.handle('todos:set', (_, t) => { fs.writeFileSync(todoFile + '.tmp', JSON.stringify(t, null, 2)); fs.renameSync(todoFile + '.tmp', todoFile); });
  ipcMain.handle('cfg:get', () => readCfg());
  ipcMain.handle('cfg:set', (_, patch) => { const c = { ...readCfg(), ...patch }; writeCfg(c); return c; });
  ipcMain.handle('events', async (_, from, to) => {
    const cfg = readCfg();
    const urls = (cfg.icalUrls || (cfg.icalUrl ? [cfg.icalUrl] : [])).filter(Boolean);
    if (!urls.length) return { needsSetup: true, events: [] };
    const res = await Promise.allSettled(urls.map((u, i) =>
      fetchEvents(u, new Date(from), new Date(to)).then(ev => ev.map(e => ({ ...e, cal: i })))));
    const events = res.flatMap(r => (r.status === 'fulfilled' ? r.value : [])).sort((a, b) => a.start - b.start);
    const bad = res.filter(r => r.status === 'rejected');
    return { events, failed: bad.length, error: bad.length && !events.length ? bad[0].reason.message : undefined };
  });
});

app.on('activate', show);
app.on('window-all-closed', e => e.preventDefault());
