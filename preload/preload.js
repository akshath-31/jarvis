const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('jarvisAPI', {
  request: (intent, payload) => ipcRenderer.invoke('request', intent, payload),
  getSystemStatus: () => ipcRenderer.invoke('getSystemStatus'),
  updateSettings: (config) => ipcRenderer.invoke('updateSettings', config),
  setVoiceMode: (mode) => ipcRenderer.invoke('setVoiceMode', mode),
  
  onAssistantStateChange: (callback) => ipcRenderer.on('assistant-state-change', (_event, state) => callback(state)),
  onVoiceTranscript: (callback) => ipcRenderer.on('voice-transcript', (_event, text) => callback(text)),
  onNotification: (callback) => ipcRenderer.on('notification', (_event, data) => callback(data))
});
