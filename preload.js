const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("ConsoleBridge", {
  launch: (appId) => ipcRenderer.invoke("launch", String(appId))
});
