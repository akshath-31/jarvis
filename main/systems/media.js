const { exec } = require('child_process');

/**
 * Simulates a media key press using PowerShell + .NET keybd_event.
 * @param {number} vkCode - The virtual key code to simulate
 * @param {string} description - Human-readable description for logging
 */
function pressMediaKey(vkCode, description) {
  return new Promise((resolve, reject) => {
    const hex = '0x' + vkCode.toString(16).toUpperCase();
    const psCommand = `
      Add-Type -TypeDefinition @"
using System.Runtime.InteropServices;
public class MediaKey {
  [DllImport("user32.dll")] public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, int dwExtraInfo);
}
"@;
[MediaKey]::keybd_event(${hex}, 0, 0, 0);
[MediaKey]::keybd_event(${hex}, 0, 2, 0);
    `;

    exec(`powershell -NoProfile -Command "${psCommand.replace(/"/g, '\\"')}"`, { windowsHide: true }, (error) => {
      if (error) {
        console.error(`Media key error (${description}):`, error);
        return reject(error);
      }
      resolve(`${description}.`);
    });
  });
}

// VK_MEDIA_PLAY_PAUSE = 0xB3
function playPause() {
  return pressMediaKey(0xB3, 'Toggled media playback');
}

// VK_MEDIA_NEXT_TRACK = 0xB0
function nextTrack() {
  return pressMediaKey(0xB0, 'Skipped to next track');
}

// VK_MEDIA_PREV_TRACK = 0xB1
function previousTrack() {
  return pressMediaKey(0xB1, 'Went back to previous track');
}

// VK_MEDIA_STOP = 0xB2
function stopMedia() {
  return pressMediaKey(0xB2, 'Stopped media playback');
}

module.exports = {
  playPause,
  nextTrack,
  previousTrack,
  stopMedia,
};
