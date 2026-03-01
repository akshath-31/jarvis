const { app, BrowserWindow, Tray, Menu, nativeImage, ipcMain } = require("electron");
const path = require("path");
const { routeCommand } = require("./core/router");
const { getSystemStatus } = require("./systems/resources");
const { initVoiceEngine } = require("./voice/voice-manager");
const { speak } = require("./voice/tts");
const { initLyzr } = require("./online/lyzr");
let mainWindow = null;
let tray = null;
let isQuitting = false;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    alwaysOnTop: true,
    webPreferences: {
      preload: path.join(__dirname, "../preload/preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // Only ignore mouse events if we don't need to click buttons
  // mainWindow.setIgnoreMouseEvents(true, { forward: true });

  mainWindow.loadFile(path.join(__dirname, "../dist/renderer/index.html"));

  mainWindow.on("close", (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });
}

function createTray() {
  const iconPath = path.join(__dirname, "../assets/tray-icon.png");
  let icon;
  try {
    icon = nativeImage.createFromPath(iconPath);
    if (icon.isEmpty()) {
      // fallback if the image is empty or invalid
      icon = nativeImage.createEmpty();
    }
  } catch (e) {
    icon = nativeImage.createEmpty();
  }

  tray = new Tray(icon);

  const contextMenu = Menu.buildFromTemplate([
    {
      label: "Show App",
      click: () => {
        if (mainWindow) {
          mainWindow.show();
        }
      },
    },
    {
      label: "Quit",
      action: "quit",
      click: () => {
        isQuitting = true;
        app.quit();
      },
    },
  ]);

  tray.setToolTip("JARVIS");
  tray.setContextMenu(contextMenu);

  tray.on("click", () => {
    if (mainWindow) {
      mainWindow.show();
    }
  });
}

// Single instance lock
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (mainWindow) {
      if (!mainWindow.isVisible()) mainWindow.show();
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    createWindow();
    createTray();

    // Init Lyzr API
    initLyzr('sk-default-evOknaKdakVzT8Fj5x5Z24b8ZmvmtPik', '69a422e2d04835c8e14a0fd4');

    // Start Wake Word Engine
    initVoiceEngine('sVBRBNOTlaHqCa3kYSmIAlqk9luKeLrvAL8eKlKAZ2mDTcrp08X6SQ==', 
      async () => {
        if (mainWindow) {
          mainWindow.webContents.send('assistant-state-change', 'listening');
        }
        await speak("Yes?");
      },
      async (partialText) => {
        if (mainWindow) {
          mainWindow.webContents.send('voice-transcript', partialText);
        }
      },
      async (finalCommand) => {
        if (mainWindow) {
          mainWindow.webContents.send('assistant-state-change', 'thinking');
        }
        if (finalCommand && finalCommand.trim().length > 0) {
          const response = await routeCommand(finalCommand);
          await speak(response);
        }
        if (mainWindow) {
          mainWindow.webContents.send('voice-transcript', '');
          mainWindow.webContents.send('assistant-state-change', 'idle');
        }
      }
    );

    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
      }
    });

    ipcMain.handle('request', async (event, intent, payload) => {
      let commandString = '';
      if (intent === 'SYS_OPEN_APP') {
        commandString = `open ${payload.appName}`;
      } else if (intent === 'SYS_GET_STATUS') {
        commandString = 'system status';
      }
      
      const response = await routeCommand(commandString);
      return response;
    });

    ipcMain.handle('getSystemStatus', async () => {
      return await getSystemStatus();
    });
  });
}

app.on("before-quit", () => {
  isQuitting = true;
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
