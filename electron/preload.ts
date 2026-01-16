import { contextBridge, ipcRenderer } from 'electron'

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
    getSources: () => ipcRenderer.invoke('get-sources'),
    getDeviceId: () => ipcRenderer.invoke('get-id'),
    onMainMessage: (callback: (message: string) => void) =>
        ipcRenderer.on('main-process-message', (_event, value) => callback(value)),
})
