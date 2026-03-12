const { exec } = require('child_process');

// ── Process name mapping for SYS_CLOSE_APP ──────────────────────────
const processMap = {
  'notepad': 'notepad.exe',
  'calculator': 'CalculatorApp.exe',
  'calc': 'CalculatorApp.exe',
  'chrome': 'chrome.exe',
  'google chrome': 'chrome.exe',
  'firefox': 'firefox.exe',
  'edge': 'msedge.exe',
  'microsoft edge': 'msedge.exe',
  'word': 'WINWORD.EXE',
  'excel': 'EXCEL.EXE',
  'powerpoint': 'POWERPNT.EXE',
  'outlook': 'OUTLOOK.EXE',
  'paint': 'mspaint.exe',
  'task manager': 'Taskmgr.exe',
  'spotify': 'Spotify.exe',
  'discord': 'Discord.exe',
  'vscode': 'Code.exe',
  'visual studio code': 'Code.exe',
  'teams': 'ms-teams.exe',
  'vlc': 'vlc.exe',
  'obs': 'obs64.exe',
  'steam': 'steam.exe',
  'whatsapp': 'WhatsApp.exe',
  'cmd': 'cmd.exe',
  'terminal': 'WindowsTerminal.exe',
  'explorer': 'explorer.exe',
};

// ── Close Application ───────────────────────────────────────────────
function closeApplication(appName) {
  return new Promise((resolve, reject) => {
    const processName = processMap[appName.toLowerCase()];

    if (!processName) {
      // Fallback: try appName.exe directly
      const fallback = appName.toLowerCase().replace(/\s+/g, '') + '.exe';
      exec(`taskkill /IM ${fallback} /F`, { windowsHide: true }, (error) => {
        if (error) return reject(new Error(`Could not close ${appName}. Process not found.`));
        resolve(`Successfully closed ${appName}.`);
      });
      return;
    }

    exec(`taskkill /IM ${processName} /F`, { windowsHide: true }, (error) => {
      if (error) {
        console.error(`Error closing ${appName}:`, error);
        return reject(new Error(`Could not close ${appName}.`));
      }
      resolve(`Successfully closed ${appName}.`);
    });
  });
}

// ── Lock Screen ─────────────────────────────────────────────────────
function lockScreen() {
  return new Promise((resolve, reject) => {
    exec('rundll32.exe user32.dll,LockWorkStation', { windowsHide: true }, (error) => {
      if (error) return reject(error);
      resolve('Screen locked.');
    });
  });
}

// ── Shutdown (5s delay for safety) ──────────────────────────────────
function shutdown() {
  return new Promise((resolve, reject) => {
    exec('shutdown /s /t 5', { windowsHide: true }, (error) => {
      if (error) return reject(error);
      resolve('Shutting down in 5 seconds.');
    });
  });
}

// ── Restart (5s delay) ──────────────────────────────────────────────
function restart() {
  return new Promise((resolve, reject) => {
    exec('shutdown /r /t 5', { windowsHide: true }, (error) => {
      if (error) return reject(error);
      resolve('Restarting in 5 seconds.');
    });
  });
}

// ── Sleep ────────────────────────────────────────────────────────────
function sleep() {
  return new Promise((resolve, reject) => {
    exec('rundll32.exe powrprof.dll,SetSuspendState 0,1,0', { windowsHide: true }, (error) => {
      if (error) return reject(error);
      resolve('Entering sleep mode.');
    });
  });
}

// ── Volume Control ──────────────────────────────────────────────────
function setVolume(target) {
  return new Promise((resolve, reject) => {
    let psCommand;

    if (target === 'mute') {
      psCommand = `
        Add-Type -TypeDefinition @"
using System.Runtime.InteropServices;
public class Audio {
  [DllImport("user32.dll")] public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, int dwExtraInfo);
}
"@;
[Audio]::keybd_event(0xAD, 0, 0, 0);
[Audio]::keybd_event(0xAD, 0, 2, 0);
      `;
    } else if (target === 'unmute') {
      // Same as mute — VK_VOLUME_MUTE toggles
      psCommand = `
        Add-Type -TypeDefinition @"
using System.Runtime.InteropServices;
public class Audio {
  [DllImport("user32.dll")] public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, int dwExtraInfo);
}
"@;
[Audio]::keybd_event(0xAD, 0, 0, 0);
[Audio]::keybd_event(0xAD, 0, 2, 0);
      `;
    } else if (target === 'up') {
      // Press volume up 5 times (~10% increase)
      psCommand = `
        Add-Type -TypeDefinition @"
using System.Runtime.InteropServices;
public class Audio {
  [DllImport("user32.dll")] public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, int dwExtraInfo);
}
"@;
for ($i = 0; $i -lt 5; $i++) {
  [Audio]::keybd_event(0xAF, 0, 0, 0);
  [Audio]::keybd_event(0xAF, 0, 2, 0);
}
      `;
    } else if (target === 'down') {
      // Press volume down 5 times (~10% decrease)
      psCommand = `
        Add-Type -TypeDefinition @"
using System.Runtime.InteropServices;
public class Audio {
  [DllImport("user32.dll")] public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, int dwExtraInfo);
}
"@;
for ($i = 0; $i -lt 5; $i++) {
  [Audio]::keybd_event(0xAE, 0, 0, 0);
  [Audio]::keybd_event(0xAE, 0, 2, 0);
}
      `;
    } else {
      // Numeric value 0-100: use nircmd-style approach via PowerShell COM
      const level = Math.max(0, Math.min(100, parseInt(target) || 50));
      const scalar = (level / 100).toFixed(2);
      psCommand = `
        Add-Type -TypeDefinition @"
using System.Runtime.InteropServices;
[Guid("5CDF2C82-841E-4546-9722-0CF74078229A"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IAudioEndpointVolume {
  int _0(); int _1(); int _2(); int _3(); int _4(); int _5(); int _6(); int _7(); int _8(); int _9(); int _10(); int _11();
  int SetMasterVolumeLevelScalar(float fLevel, System.Guid pguidEventContext);
}
[Guid("D666063F-1587-4E43-81F1-B948E807363F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IMMDevice { int Activate(ref System.Guid iid, int dwClsCtx, System.IntPtr pActivationParams, [MarshalAs(UnmanagedType.IUnknown)] out object ppInterface); }
[Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IMMDeviceEnumerator { int GetDefaultAudioEndpoint(int dataFlow, int role, out IMMDevice ppDevice); }
[ComImport, Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")] class MMDeviceEnumeratorCom {}
public class Vol {
  public static void Set(float level) {
    var enumerator = (IMMDeviceEnumerator)(new MMDeviceEnumeratorCom());
    IMMDevice dev; enumerator.GetDefaultAudioEndpoint(0, 1, out dev);
    var iid = typeof(IAudioEndpointVolume).GUID; object o; dev.Activate(ref iid, 1, System.IntPtr.Zero, out o);
    ((IAudioEndpointVolume)o).SetMasterVolumeLevelScalar(level, System.Guid.Empty);
  }
}
"@;
[Vol]::Set(${scalar});
      `;
    }

    exec(`powershell -NoProfile -Command "${psCommand.replace(/"/g, '\\"')}"`, { windowsHide: true }, (error) => {
      if (error) {
        console.error('Volume control error:', error);
        return reject(error);
      }
      resolve(`Volume set to ${target}.`);
    });
  });
}

// ── Brightness Control ──────────────────────────────────────────────
function setBrightness(level) {
  return new Promise((resolve, reject) => {
    const brightness = Math.max(0, Math.min(100, parseInt(level) || 50));
    const psCommand = `(Get-WmiObject -Namespace root/WMI -Class WmiMonitorBrightnessMethods).WmiSetBrightness(1,${brightness})`;

    exec(`powershell -NoProfile -Command "${psCommand}"`, { windowsHide: true }, (error) => {
      if (error) {
        console.error('Brightness control error:', error);
        return reject(error);
      }
      resolve(`Brightness set to ${brightness} percent.`);
    });
  });
}

// ── Take Screenshot ─────────────────────────────────────────────────
function takeScreenshot() {
  return new Promise((resolve, reject) => {
    const psCommand = `
      Add-Type -AssemblyName System.Windows.Forms;
      [System.Windows.Forms.SendKeys]::SendWait('{PRTSC}');
    `;

    exec(`powershell -NoProfile -Command "${psCommand.replace(/"/g, '\\"')}"`, { windowsHide: true }, (error) => {
      if (error) {
        console.error('Screenshot error:', error);
        return reject(error);
      }
      resolve('Screenshot captured to clipboard.');
    });
  });
}

// ── Empty Recycle Bin ────────────────────────────────────────────────
function emptyRecycleBin() {
  return new Promise((resolve, reject) => {
    exec('powershell -NoProfile -Command "Clear-RecycleBin -Force -ErrorAction SilentlyContinue"', { windowsHide: true }, (error) => {
      if (error) {
        console.error('Recycle bin error:', error);
        return reject(error);
      }
      resolve('Recycle bin emptied.');
    });
  });
}

// ── Toggle Wi-Fi ────────────────────────────────────────────────────
function toggleWifi(state) {
  return new Promise((resolve, reject) => {
    let cmd;
    if (state === 'off') {
      cmd = 'netsh wlan disconnect';
    } else {
      cmd = 'netsh wlan connect name=""';
    }

    exec(cmd, { windowsHide: true }, (error) => {
      if (error) {
        console.error('WiFi toggle error:', error);
        return reject(error);
      }
      resolve(`Wi-Fi turned ${state}.`);
    });
  });
}

module.exports = {
  closeApplication,
  lockScreen,
  shutdown,
  restart,
  sleep,
  setVolume,
  setBrightness,
  takeScreenshot,
  emptyRecycleBin,
  toggleWifi,
};
