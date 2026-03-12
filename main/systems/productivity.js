// Safe Electron clipboard import
let clipboard;
try {
  clipboard = require('electron').clipboard;
} catch (e) {
  clipboard = null;
}

const { speak } = require('../voice/tts');

// ── Active Timers Store ─────────────────────────────────────────────
const activeTimers = [];

// ── Get Current Date & Time ─────────────────────────────────────────
function getCurrentDateTime() {
  const now = new Date();

  const timeStr = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const dateStr = now.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return `It is ${timeStr} on ${dateStr}.`;
}

// ── Set Timer ───────────────────────────────────────────────────────
function setTimer(seconds) {
  const duration = parseInt(seconds);

  if (isNaN(duration) || duration <= 0) {
    return 'Invalid timer duration. Please specify a positive number of seconds.';
  }

  const timerId = setTimeout(async () => {
    console.log(`Timer complete: ${duration} seconds`);
    try {
      await speak('Your timer has finished, sir.');
    } catch (e) {
      console.error('Timer TTS error:', e);
    }
  }, duration * 1000);

  activeTimers.push(timerId);

  // Format for speech
  if (duration >= 60) {
    const mins = Math.floor(duration / 60);
    const secs = duration % 60;
    const minStr = mins === 1 ? '1 minute' : `${mins} minutes`;
    const secStr = secs > 0 ? ` and ${secs} seconds` : '';
    return `Timer set for ${minStr}${secStr}.`;
  }
  return `Timer set for ${duration} seconds.`;
}

// ── Set Reminder ────────────────────────────────────────────────────
function setReminder(text, delayMinutes) {
  const delay = parseInt(delayMinutes) || 10; // Default 10 minutes

  setTimeout(async () => {
    console.log(`Reminder: ${text}`);
    try {
      await speak(`Reminder: ${text}`);
    } catch (e) {
      console.error('Reminder TTS error:', e);
    }
  }, delay * 60 * 1000);

  return `Reminder set: "${text}" in ${delay} minutes.`;
}

// ── Safe Math Calculator ────────────────────────────────────────────
function calculate(expression) {
  try {
    // Sanitize: only allow digits, operators, parentheses, dots, and spaces
    const sanitized = expression.replace(/[^0-9+\-*/.()% ]/g, '');

    if (!sanitized || sanitized.trim().length === 0) {
      return 'Invalid math expression.';
    }

    // Use Function constructor instead of eval for slightly safer execution
    const result = new Function(`return (${sanitized})`)();

    if (typeof result !== 'number' || isNaN(result)) {
      return 'Could not compute that expression.';
    }

    // Round to reasonable precision
    const rounded = parseFloat(result.toFixed(8));
    return `The answer is ${rounded}.`;
  } catch (error) {
    console.error('Calculation error:', error);
    return 'Could not compute that expression.';
  }
}

// ── Clipboard Read ──────────────────────────────────────────────────
function readClipboard() {
  try {
    if (!clipboard) return 'Clipboard access is not available.';
    const text = clipboard.readText();
    if (!text || text.trim().length === 0) {
      return 'Your clipboard is empty.';
    }
    // Limit for TTS
    const preview = text.length > 200 ? text.substring(0, 200) + '...' : text;
    return `Your clipboard contains: ${preview}`;
  } catch (error) {
    console.error('Clipboard read error:', error);
    return 'Could not read clipboard contents.';
  }
}

module.exports = {
  getCurrentDateTime,
  setTimer,
  setReminder,
  calculate,
  readClipboard,
};
