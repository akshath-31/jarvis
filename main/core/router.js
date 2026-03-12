const { executeApplication } = require('../systems/applications');
const {
  getSystemStatus,
  getBatteryStatus,
  getDiskUsage,
  getNetworkInfo,
  getTopProcesses,
  getGpuInfo,
  getUptime,
} = require('../systems/resources');
const {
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
} = require('../systems/os-level');
const {
  getWeather,
  getNewsHeadline,
  openUrl,
  googleSearch,
  youtubeSearch,
  wikipediaLookup,
} = require('../online/data-fetch');
const {
  getCurrentDateTime,
  setTimer,
  setReminder,
  calculate,
  readClipboard,
} = require('../systems/productivity');
const {
  playPause,
  nextTrack,
  previousTrack,
  stopMedia,
} = require('../systems/media');
const { askLyzr } = require('../online/lyzr');

// ── Action Handlers Map ─────────────────────────────────────────────
// Maps action strings from Lyzr to their handler functions.
// Each handler receives (aiData) and returns a spoken reply string.
const actionHandlers = {
  // App Control
  SYS_OPEN_APP: async (data) => {
    await executeApplication(data.target);
    return data.reply;
  },
  SYS_CLOSE_APP: async (data) => {
    await closeApplication(data.target);
    return data.reply;
  },

  // System Info
  SYS_GET_STATUS: async (data) => {
    const status = await getSystemStatus();
    if (!status) return 'Could not retrieve system status.';
    return `CPU Load: ${status.cpuLoad} percent. Memory Used: ${status.memoryUsed} of ${status.memoryTotal} GB.`;
  },
  SYS_BATTERY: async () => {
    return await getBatteryStatus();
  },
  SYS_DISK: async () => {
    return await getDiskUsage();
  },
  SYS_NETWORK: async () => {
    return await getNetworkInfo();
  },
  SYS_PROCESSES: async () => {
    return await getTopProcesses();
  },
  SYS_GPU: async () => {
    return await getGpuInfo();
  },
  SYS_UPTIME: async () => {
    return await getUptime();
  },

  // OS Controls
  SYS_LOCK: async () => {
    await lockScreen();
    return 'Screen locked.';
  },
  SYS_SHUTDOWN: async () => {
    await shutdown();
    return 'Shutting down in 5 seconds.';
  },
  SYS_RESTART: async () => {
    await restart();
    return 'Restarting in 5 seconds.';
  },
  SYS_SLEEP: async () => {
    await sleep();
    return 'Entering sleep mode.';
  },
  SYS_VOLUME: async (data) => {
    await setVolume(data.target);
    return `Volume: ${data.target}.`;
  },
  SYS_BRIGHTNESS: async (data) => {
    return await setBrightness(data.target);
  },
  SYS_SCREENSHOT: async () => {
    return await takeScreenshot();
  },
  SYS_RECYCLE_BIN: async () => {
    return await emptyRecycleBin();
  },
  SYS_WIFI: async (data) => {
    return await toggleWifi(data.target);
  },

  // Web & Online
  WEB_SEARCH: async (data) => {
    return googleSearch(data.target);
  },
  WEB_YOUTUBE: async (data) => {
    return youtubeSearch(data.target);
  },
  WEB_OPEN_URL: async (data) => {
    return openUrl(data.target);
  },
  WEB_WEATHER: async (data) => {
    return await getWeather(data.target);
  },
  WEB_NEWS: async () => {
    return await getNewsHeadline();
  },
  WEB_WIKIPEDIA: async (data) => {
    return await wikipediaLookup(data.target);
  },

  // Productivity
  UTIL_TIME: async () => {
    return getCurrentDateTime();
  },
  UTIL_TIMER: async (data) => {
    return setTimer(data.target);
  },
  UTIL_REMINDER: async (data) => {
    return setReminder(data.target, data.delay || 10);
  },
  UTIL_CALCULATE: async (data) => {
    return calculate(data.target);
  },
  UTIL_CLIPBOARD_READ: async () => {
    return readClipboard();
  },

  // Media Controls
  MEDIA_PLAY_PAUSE: async () => {
    return await playPause();
  },
  MEDIA_NEXT: async () => {
    return await nextTrack();
  },
  MEDIA_PREV: async () => {
    return await previousTrack();
  },
  MEDIA_STOP: async () => {
    return await stopMedia();
  },
};

// ── Fuzzy Patches for STT Misrecognitions ───────────────────────────
const fuzzyPatches = {
  'not bad': 'notepad',
  'note bad': 'notepad',
  'white list': 'whitelist',
  'shut down': 'shutdown',
  'screen shot': 'screenshot',
  'recycle been': 'recycle bin',
  'why fi': 'wifi',
  'wi fi': 'wifi',
  'you tube': 'youtube',
  'v s code': 'vscode',
  'vs code': 'vscode',
  'play pause': 'play or pause',
  'bright ness': 'brightness',
  'time her': 'timer',
  'cal culator': 'calculator',
  'clip board': 'clipboard',
};

// ── Main Router ─────────────────────────────────────────────────────
async function routeCommand(commandString) {
  console.log(`Routing command: ${commandString}`);

  // 1. Input Normalization & Fuzzy Patching
  let normalized = commandString.toLowerCase().trim().replace(/[^\w\s]/gi, '');
  for (const [mistake, correction] of Object.entries(fuzzyPatches)) {
    if (normalized.includes(mistake)) {
      normalized = normalized.replace(mistake, correction);
    }
  }

  // 2. Delegate classification entirely to Lyzr Agent
  try {
    const aiResponseString = await askLyzr(normalized);
    let aiData;

    try {
      aiData = JSON.parse(aiResponseString);
    } catch (parseError) {
      console.error('Failed to parse Lyzr JSON:', aiResponseString);
      return "I'm sorry, my neural processor returned a malformed sequence.";
    }

    let finalSpokenReply = aiData.reply;

    // 3. Execute System Commands if Intent is COMMAND
    if (aiData.intent === 'COMMAND' && aiData.action && aiData.action !== 'NONE') {
      const handler = actionHandlers[aiData.action];

      if (handler) {
        try {
          finalSpokenReply = await handler(aiData);
        } catch (actionError) {
          console.error(`Action ${aiData.action} failed:`, actionError);
          finalSpokenReply = `I encountered an error executing ${aiData.action}: ${actionError.message}`;
        }
      } else {
        console.warn(`Unknown action: ${aiData.action}`);
        finalSpokenReply = `I don't know how to handle the action: ${aiData.action}.`;
      }
    }

    return finalSpokenReply || 'Task complete.';

  } catch (error) {
    console.error('Execution error:', error);
    return `Error: ${error.message}`;
  }
}

module.exports = {
  routeCommand,
};
