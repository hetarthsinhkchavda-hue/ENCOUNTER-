const { app, BrowserWindow, ipcMain } = require("electron");
const { spawn } = require("child_process");
const http = require("http"), fs = require("fs"), path = require("path");

const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, "config.json"), "utf8"));
let apps = {};
try { apps = JSON.parse(fs.readFileSync(path.join(__dirname, "local-apps.json"), "utf8")); } catch {}
let win;

const types = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg" };
function serve(dir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let p = path.join(dir, decodeURIComponent(req.url.split("?")[0]));
      if (p.endsWith(path.sep)) p += "index.html";
      if (!p.startsWith(dir)) { res.writeHead(403); return res.end(); }
      fs.readFile(p, (err, data) => {
        if (err) { res.writeHead(404); return res.end(); }
        res.writeHead(200, { "Content-Type": types[path.extname(p)] || "application/octet-stream" });
        res.end(data);
      });
    });
    server.listen(0, "127.0.0.1", () => resolve(server.address().port));
  });
}

async function createWindow() {
  win = new BrowserWindow({
    fullscreen: cfg.fullscreen !== false, autoHideMenuBar: true, backgroundColor: "#12101c",
    webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, nodeIntegration: false }
  });
  const url = cfg.launcherUrl || `http://127.0.0.1:${await serve(path.join(__dirname, "..", "console"))}/index.html`;
  win.loadURL(url);
}

/* Games can only start apps listed in THIS device's local-apps.json.
   The online games.json only names an appId, so a hacked manifest cannot run commands. */
ipcMain.handle("launch", (event, appId) => new Promise((resolve) => {
  const a = apps[appId];
  if (!a) return resolve({ error: "This game is not installed on this handheld." });
  win.hide();
  const child = spawn(a.command, a.args || [], { stdio: "ignore" });
  const back = (r) => { win.show(); win.focus(); resolve(r); };
  child.on("error", () => back({ error: "Could not start the game." }));
  child.on("exit", () => back({ ok: true }));
}));

app.whenReady().then(createWindow);
app.on("window-all-closed", () => app.quit());
